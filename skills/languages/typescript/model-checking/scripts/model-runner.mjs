#!/usr/bin/env node
// Side-effect shell of the Model Runner: discovery, tsprover and everystate processes,
// temporary files and output. Every verdict comes from model-runner-core.mjs.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  USAGE, checkReport, compareReport, describeFailure, driftReport, driftSummary, driftTargets,
  failedModel, hiddenSteps, modelResult, moduleName, parseCommand, planModel, probeSource, renderCheck, renderCompare,
  renderDrift, splitEmitted, timeLimitSeconds, wantsTextTrace,
} from "./model-runner-core.mjs";

/** @typedef {import("./model-runner-core.mjs").RunOutcome} RunOutcome */
/** @typedef {import("./model-runner-core.mjs").ModelResult} ModelResult */

const SKIPPED = new Set(["node_modules", ".agents", ".git"]);
/** The short-lived probe Model that loadModel writes beside a Model; never a Model itself. */
const probeFile = (/** @type {string} */ file) =>
  path.join(path.dirname(file), `.${path.basename(file, ".proof.ts")}.model-runner-probe-${process.pid}.proof.ts`);
const PROBE = /^\..+\.model-runner-probe-\d+\.proof\.ts$/u;
/** @type {Set<import("node:child_process").ChildProcess>} */
const children = new Set();
/** @type {Set<string>} */
const scratch = new Set();

const removeScratch = () => {
  for (const entry of scratch) fs.rmSync(entry, { force: true, recursive: true });
  scratch.clear();
};
const killGroup = (/** @type {import("node:child_process").ChildProcess} */ child) => {
  try {
    if (child.pid !== undefined) process.kill(-child.pid, "SIGKILL");
  } catch {
    // The group already exited.
  }
};
for (const signal of /** @type {const} */ (["SIGINT", "SIGTERM"])) {
  process.on(signal, () => {
    for (const child of children) killGroup(child);
    removeScratch();
    process.exit(1);
  });
}

/** Every *.proof.ts but a probe, and every .tla with a sibling .cfg, below `root`. @param {string} root @returns {string[]} */
const discover = (root) =>
  fs.readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(root, entry.name);
    if (entry.isDirectory()) return SKIPPED.has(entry.name) ? [] : discover(file);
    if (entry.name.endsWith(".proof.ts")) return PROBE.test(entry.name) ? [] : [file];
    return entry.name.endsWith(".tla") && fs.existsSync(file.replace(/\.tla$/u, ".cfg")) ? [file] : [];
  });

/** @param {readonly string[]} paths @param {string} cwd */
const modelsOf = (paths, cwd) =>
  (paths.length === 0 ? ["."] : paths).flatMap((given) => {
    const file = path.resolve(cwd, given);
    return fs.existsSync(file) && fs.statSync(file).isDirectory() ? discover(file).sort() : [file];
  });

/**
 * The installed binary: node_modules/.bin from the Model's directory upwards (its workspace
 * package first), then from `cwd` upwards, then PATH.
 * @param {string} name @param {string} model @param {string} cwd
 */
const resolveTool = (name, model, cwd) => {
  const executable = (/** @type {string} */ file) => {
    try {
      fs.accessSync(file, fs.constants.X_OK);
      return fs.statSync(file).isFile();
    } catch {
      return false;
    }
  };
  /** @type {string[]} */
  const ancestors = [];
  for (const start of [path.dirname(model), cwd]) {
    for (let dir = start; !ancestors.includes(dir); dir = path.dirname(dir)) ancestors.push(dir);
  }
  const candidates = [
    ...ancestors.map((dir) => path.join(dir, "node_modules", ".bin", name)),
    ...(process.env.PATH ?? "").split(path.delimiter).filter(Boolean).map((dir) => path.join(dir, name)),
  ];
  return candidates.find(executable) ?? null;
};

/**
 * Runs one tool in its own process group and kills the whole group at the deadline;
 * the everystate launcher starts a native child that a plain kill would leave running.
 * @param {string} bin @param {readonly string[]} args @param {string} cwd @param {{ deadline: number, seconds: number }} limit
 * @returns {Promise<RunOutcome>}
 */
const runTool = (bin, args, cwd, limit) =>
  new Promise((resolve) => {
    const remaining = limit.deadline - Date.now();
    if (remaining <= 0) return void resolve({ kind: "timeout", seconds: limit.seconds });
    const child = spawn(bin, args, { cwd, detached: true, stdio: ["ignore", "pipe", "pipe"] });
    children.add(child);
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    const timer = setTimeout(() => {
      timedOut = true;
      killGroup(child);
    }, remaining);
    const settle = (/** @type {RunOutcome} */ outcome) => {
      clearTimeout(timer);
      children.delete(child);
      resolve(outcome);
    };
    child.on("error", (error) => settle({ kind: "crashed", reason: error.message }));
    child.on("close", (code, signal) => {
      if (timedOut) settle({ kind: "timeout", seconds: limit.seconds });
      else if (signal !== null || code === null) settle({ kind: "crashed", reason: `killed by ${signal ?? "an unknown signal"}` });
      else settle({ kind: "exited", code, stdout, stderr });
    });
  });

/**
 * The TLA+ module and configuration of one Model: emitted (with a probe emit for type sets)
 * for a *.proof.ts, read for a .tla; sibling .tla modules are copied into `work`.
 * @param {string} file @param {string} cwd @param {{ deadline: number, seconds: number }} limit @param {string} work
 * @returns {Promise<{ model: { tla: string, cfg: string, probeTla: string | null }, name: string } | { error: string }>}
 */
const loadModel = async (file, cwd, limit, work) => {
  const dir = path.dirname(file);
  if (!fs.existsSync(file)) return { error: "the Model file does not exist" };
  if (!file.endsWith(".tla")) {
    if (!file.endsWith(".proof.ts")) return { error: "a Model is a *.proof.ts or a .tla file" };
    const tsprover = resolveTool("tsprover", file, cwd);
    if (tsprover === null) return { error: "tsprover is not installed (add tsprover 0.0.2 as a devDependency)" };
    const emitted = await runTool(tsprover, ["--emit", file], dir, limit);
    if (emitted.kind !== "exited" || emitted.code !== 0) return { error: describeFailure("tsprover --emit", emitted) };
    const model = splitEmitted(emitted.stdout);
    /** @type {string | null} */
    let probeTla = null;
    if (model !== null && planModel(model).unnamed.some(({ reason }) => reason === "no-type-set")) {
      const probe = probeFile(file);
      scratch.add(probe);
      try {
        fs.writeFileSync(probe, probeSource(fs.readFileSync(file, "utf8")));
        const probed = await runTool(tsprover, ["--emit", probe], dir, limit);
        probeTla = probed.kind === "exited" && probed.code === 0 ? splitEmitted(probed.stdout)?.tla ?? null : null;
      } finally {
        fs.rmSync(probe, { force: true });
        scratch.delete(probe);
      }
    }
    const name = model === null ? null : moduleName(model.tla);
    return model === null || name === null ? { error: "the Model has no TLA+ module" } : { model: { ...model, probeTla }, name };
  }
  const cfg = file.replace(/\.tla$/u, ".cfg");
  if (!fs.existsSync(cfg)) return { error: "a .tla Model needs a sibling .cfg" };
  for (const sibling of fs.readdirSync(dir).filter((entry) => entry.endsWith(".tla"))) {
    fs.copyFileSync(path.join(dir, sibling), path.join(work, sibling));
  }
  const model = { tla: fs.readFileSync(file, "utf8"), cfg: fs.readFileSync(cfg, "utf8"), probeTla: null };
  const name = moduleName(model.tla);
  return name === null ? { error: "the Model has no TLA+ module" } : { model, name };
};

/** A scratch directory that the signal handlers also remove. @template T @param {(work: string) => Promise<T>} use */
const withWork = async (use) => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "model-runner-"));
  scratch.add(work);
  try {
    return await use(work);
  } finally {
    fs.rmSync(work, { force: true, recursive: true });
    scratch.delete(work);
  }
};

/**
 * Emits (for *.proof.ts) and checks one Model with everystate. One search checks every Claim; only
 * when it does not pass do separate searches run, with their own time limit, to name what failed.
 * @param {string} file @param {string} cwd @param {number} seconds @returns {Promise<ModelResult>}
 */
const checkModel = (file, cwd, seconds) =>
  withWork(async (work) => {
    const limit = { deadline: Date.now() + seconds * 1000, seconds };
    const shown = path.relative(cwd, file) || file;
    const loaded = await loadModel(file, cwd, limit, work);
    if ("error" in loaded) return failedModel(shown, loaded.error);
    const everystate = resolveTool("everystate", file, cwd);
    if (everystate === null) return failedModel(shown, "everystate is not installed (add everystate 0.4.3 as a devDependency)");
    const plan = planModel(loaded.model);
    const spec = path.join(work, `${loaded.name}.tla`);
    fs.writeFileSync(spec, plan.tla);
    /** @param {import("./model-runner-core.mjs").Run} run @param {{ deadline: number, seconds: number }} within */
    const search = async (run, within) => {
      const cfg = path.join(work, `${run.id}.cfg`);
      fs.writeFileSync(cfg, run.cfg);
      return { cfg, outcome: await runTool(everystate, ["-json", "-config", cfg, spec], work, within) };
    };
    let violated = false;
    if (plan.runs.length > 1) {
      const combined = planModel(loaded.model, true);
      const [run] = combined.runs;
      const { outcome } = await search(run, limit);
      const result = modelResult({ path: shown, plan: combined, runs: [{ run, outcome, text: "" }] });
      if (checkReport([result]).ok) return result;
      violated = wantsTextTrace(outcome);
    }
    const within = { deadline: Date.now() + seconds * 1000, seconds };
    const runs = [];
    for (const run of plan.runs) {
      const { cfg, outcome } = await search(run, within);
      const rerun = wantsTextTrace(outcome) ? await runTool(everystate, ["-config", cfg, spec], work, within) : null;
      runs.push({ run, outcome, text: rerun?.kind === "exited" ? rerun.stdout : "" });
    }
    const result = modelResult({ path: shown, plan, runs });
    return violated && checkReport([result]).ok
      ? failedModel(shown, "the search over all Claims found a violation that the separate searches do not show")
      : result;
  });

/**
 * Runs `everystate conform` on each Recorded Run of one flow against its Model, which is
 * emitted and rewritten as for `check` so that recorded action names match.
 * @param {import("./model-runner-core.mjs").DriftTarget} target @param {string} cwd @param {number} seconds
 * @returns {Promise<import("./model-runner-core.mjs").DriftRunInput[]>}
 */
const conformRuns = (target, cwd, seconds) =>
  withWork(async (work) => {
    const failAll = (/** @type {string} */ error) => target.runs.map((run) => ({ path: run, error }));
    if (target.model === null) return failAll(target.problem);
    if (target.runs.length === 0) return [];
    const limit = { deadline: Date.now() + seconds * 1000, seconds };
    const file = path.resolve(cwd, target.model);
    const loaded = await loadModel(file, cwd, limit, work);
    if ("error" in loaded) return failAll(loaded.error);
    const everystate = resolveTool("everystate", file, cwd);
    if (everystate === null) return failAll("everystate is not installed (add everystate 0.4.3 as a devDependency)");
    const spec = path.join(work, `${loaded.name}.tla`);
    fs.writeFileSync(spec, planModel(loaded.model).tla);
    fs.writeFileSync(path.join(work, `${loaded.name}.cfg`), loaded.model.cfg);
    const hidden = String(hiddenSteps(fs.readFileSync(file, "utf8")));
    const inputs = [];
    for (const run of target.runs) {
      const trace = path.resolve(cwd, run);
      const outcome = await runTool(everystate, ["conform", "-json", "-hidden", hidden, "-trace", trace, spec], work, limit);
      inputs.push({ path: run, recorded: fs.readFileSync(trace, "utf8"), outcome });
    }
    return inputs;
  });

/** Every `.model-runs/<flow>/*.jsonl` below `cwd`, relative to it. @param {string} cwd */
const recordedRuns = (cwd) => {
  const root = path.join(cwd, ".model-runs");
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => fs.readdirSync(path.join(root, entry.name))
      .filter((name) => name.endsWith(".jsonl"))
      .map((name) => path.join(".model-runs", entry.name, name)))
    .sort();
};

/** @param {string} cwd @param {number} seconds @param {boolean} json */
const drift = async (cwd, seconds, json) => {
  const targets = driftTargets({ models: discover(cwd).map((file) => path.relative(cwd, file)), runs: recordedRuns(cwd) });
  const flows = [];
  for (const target of targets) flows.push({ flow: target.flow, model: target.model, runs: await conformRuns(target, cwd, seconds) });
  const report = driftReport({ flows });
  const summary = driftSummary(report);
  if (summary !== null && process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  process.stdout.write(`${json ? JSON.stringify(report) : renderDrift(report)}\n`);
  return report.ok ? 0 : 1;
};

const main = async () => {
  const command = parseCommand(process.argv.slice(2));
  if (command.command === "usage") {
    process.stderr.write(`${command.error}\n\n${USAGE}`);
    return 1;
  }
  const cwd = process.cwd();
  const seconds = timeLimitSeconds(process.env);
  if (command.command === "drift") return drift(cwd, seconds, command.json);
  if (command.command === "check") {
    const models = [];
    for (const file of modelsOf(command.paths, cwd)) models.push(await checkModel(file, cwd, seconds));
    const report = checkReport(models);
    process.stdout.write(`${command.json ? JSON.stringify(report) : renderCheck(report)}\n`);
    return report.ok ? 0 : 1;
  }
  const before = await checkModel(path.resolve(cwd, command.before), cwd, seconds);
  const after = await checkModel(path.resolve(cwd, command.after), cwd, seconds);
  const report = compareReport(before, after);
  process.stdout.write(`${command.json ? JSON.stringify(report) : renderCompare(report)}\n`);
  return report.ok ? 0 : 1;
};

process.exitCode = await main().catch((/** @type {unknown} */ error) => {
  removeScratch();
  process.stderr.write(`model-runner: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  return 1;
});
