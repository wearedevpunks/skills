// Pure Model Runner policy: command parsing, the emitted-action rewrite, the run
// split, the verdict per Claim, trace parsing, the Trace Diagram, compare labels, drift
// verdicts and report text. model-runner.mjs injects every input; this module does no I/O.

/** @typedef {"invariant" | "liveness" | "deadlock" | "model"} ClaimKind */
/** @typedef {{ readonly kind: ClaimKind, readonly name: string }} Claim */
/** @typedef {{ readonly action: string | null, readonly params: readonly string[], readonly state: Readonly<Record<string, string>> }} TraceStep */
/** @typedef {{ readonly kind: "stutter" } | { readonly kind: "back", readonly to: number, readonly action: string | null, readonly params: readonly string[] }} TraceLoop */
/** @typedef {{ readonly steps: readonly TraceStep[], readonly loop: TraceLoop | null }} Trace */
/**
 * A Claim holds only after a completed everystate run reported no error (INV-001).
 * @typedef {{ readonly status: "holds", readonly distinct: number }
 *   | { readonly status: "violated", readonly distinct: number, readonly trace: Trace, readonly diagram: string }
 *   | { readonly status: "unchecked", readonly reason: string }
 *   | { readonly status: "error", readonly reason: string }} Verdict
 */
/** @typedef {Claim & { readonly verdict: Verdict }} ClaimResult */
/** @typedef {"no-type-set" | "dependent-domain" | "unparsed"} UnnamedReason */
/** @typedef {{ readonly action: string, readonly reason: UnnamedReason }} UnnamedAction */
/** @typedef {{ readonly path: string, readonly bounds: readonly string[], readonly unnamed: readonly UnnamedAction[], readonly claims: readonly ClaimResult[] }} ModelResult */
/** @typedef {{ readonly command: "check", readonly ok: boolean, readonly models: readonly ModelResult[] }} CheckReport */
/** @typedef {"fixed" | "still broken" | "broken by the change" | "holds" | "not checked" | "unmatched"} CompareLabel */
/** @typedef {Claim & { readonly label: CompareLabel }} ComparedClaim */
/** @typedef {{ readonly command: "compare", readonly ok: boolean, readonly boundsMatch: boolean, readonly claims: readonly ComparedClaim[], readonly before: ModelResult, readonly after: ModelResult }} CompareReport */
/**
 * What one everystate process did.
 * @typedef {{ readonly kind: "exited", readonly code: number, readonly stdout: string, readonly stderr: string }
 *   | { readonly kind: "timeout", readonly seconds: number }
 *   | { readonly kind: "crashed", readonly reason: string }} RunOutcome
 */
/** @typedef {{ readonly id: string, readonly cfg: string, readonly claims: readonly Claim[] }} Run */
/** @typedef {{ readonly tla: string, readonly runs: readonly Run[], readonly bounds: readonly string[], readonly unnamed: readonly UnnamedAction[] }} ModelPlan */
/**
 * @typedef {{ readonly command: "check", readonly paths: readonly string[], readonly json: boolean }
 *   | { readonly command: "compare", readonly before: string, readonly after: string, readonly json: boolean }
 *   | { readonly command: "drift", readonly json: boolean }
 *   | { readonly command: "usage", readonly error: string }} Command
 */

/** The slowest consumer Model takes about 108 s; a run past this limit is a failure. */
export const TIME_LIMIT_SECONDS = 600;
const SOUND = "ModelRunnerRewriteSound";

export const USAGE = `model-runner.mjs: check Models with everystate; exit 0 when every Claim holds, 1 otherwise.

  check [paths...] [--json]          check each *.proof.ts and each .tla with a sibling .cfg
                                     (default: every Model below the current directory)
  compare <before> <after> [--json]  check two Models with the same bounds and label each Claim
                                     fixed, still broken or broken by the change
  drift [--json]                     check each Recorded Run .model-runs/<flow>/*.jsonl against the
                                     Model <flow>.proof.ts or <flow>.tla with everystate conform;
                                     exit 1 only in blocking mode on a mismatch or a tool error
`;

/** @param {readonly string[]} argv @returns {Command} */
export const parseCommand = (argv) => {
  const json = argv.includes("--json");
  const [command, ...rest] = argv.filter((arg) => arg !== "--json");
  const flag = rest.find((arg) => arg.startsWith("-"));
  if (flag !== undefined) return { command: "usage", error: `unknown option ${flag}` };
  if (command === "check") return { command, paths: rest, json };
  if (command === "compare") {
    const [before, after, extra] = rest;
    if (before === undefined || after === undefined || extra !== undefined) {
      return { command: "usage", error: "compare takes exactly two Models" };
    }
    return { command, before, after, json };
  }
  if (command === "drift") return rest.length === 0 ? { command, json } : { command: "usage", error: "drift takes no paths" };
  return { command: "usage", error: command === undefined ? "missing command" : `unknown command ${command}` };
};

/** The per-Model time limit; MODEL_RUNNER_TIME_LIMIT_SECONDS is a test seam. @param {Readonly<Record<string, string | undefined>>} env */
export const timeLimitSeconds = (env) => {
  const seconds = Number(env.MODEL_RUNNER_TIME_LIMIT_SECONDS);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : TIME_LIMIT_SECONDS;
};

// ---------------------------------------------------------------------------
// TLA+ text helpers. tsprover@0.0.2 is frozen, so its emitted layout is fixed.

const OPEN = new Map([["(", ")"], ["[", "]"], ["{", "}"], ["<<", ">>"]]);

/** Splits `text` at each top-level `separator`, outside brackets and strings. @param {string} text @param {string} separator */
const splitTopLevel = (text, separator) => {
  /** @type {string[]} */
  const parts = [];
  /** @type {string[]} */
  const closers = [];
  let start = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"') {
      index += 1;
      while (index < text.length && text[index] !== '"') index += text[index] === "\\" ? 2 : 1;
      continue;
    }
    const pair = text.startsWith("<<", index) || text.startsWith(">>", index) ? text.slice(index, index + 2) : char;
    const closer = OPEN.get(pair);
    if (closer !== undefined) {
      closers.push(closer);
      index += pair.length - 1;
    } else if (pair === closers.at(-1)) {
      closers.pop();
      index += pair.length - 1;
    } else if (closers.length === 0 && text.startsWith(separator, index)) {
      parts.push(text.slice(start, index));
      start = index + separator.length;
      index += separator.length - 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim());
};

const withoutStrings = (/** @type {string} */ text) => text.replaceAll(/"(?:[^"\\]|\\.)*"/gu, '""');
const identifiers = (/** @type {string} */ text) => new Set(withoutStrings(text).match(/[A-Za-z_]\w*/gu) ?? []);

/**
 * Top-level definitions `Name(params) ==` with their indented body lines.
 * @param {readonly string[]} lines
 */
const definitionsOf = (lines) => {
  /** @type {Map<string, { start: number, end: number, params: string[], inline: string }>} */
  const definitions = new Map();
  lines.forEach((line, index) => {
    const match = /^([A-Za-z_]\w*)(?:\(([^)]*)\))? ==(.*)$/u.exec(line);
    if (match === null) return;
    let end = index + 1;
    while (end < lines.length && /^\s+\S/u.test(lines[end] ?? "")) end += 1;
    const params = match[2] === undefined ? [] : match[2].split(",").map((param) => param.trim());
    definitions.set(match[1] ?? "", { start: index, end, params, inline: (match[3] ?? "").trim() });
  });
  return definitions;
};

/** @param {readonly string[]} lines */
const variablesOf = (lines) =>
  new Set(lines.flatMap((line) => /^VARIABLES? (.+)$/u.exec(line)?.[1]?.split(",").map((name) => name.trim()) ?? []));

/** `\E b \in D, ... : body` or `\A ...` → bindings and body; null for another shape. @param {string} text @param {"E" | "A"} quantifier */
const parseQuantified = (text, quantifier) => {
  if (!text.startsWith(`\\${quantifier} `)) return null;
  const [binders, ...body] = splitTopLevel(text.slice(3), " : ");
  if (binders === undefined || body.length === 0) return null;
  const bindings = splitTopLevel(binders, ",").map((binding) => /^([A-Za-z_]\w*) \\in (.+)$/u.exec(binding));
  if (bindings.some((binding) => binding === null)) return null;
  return {
    bindings: bindings.map((binding) => ({ name: binding?.[1] ?? "", domain: binding?.[2] ?? "" })),
    body: body.join(" : "),
  };
};

/** `A(x, y)` → name and argument identifiers. @param {string} text */
const parseCall = (text) => {
  const match = /^([A-Za-z_]\w*)\((.*)\)$/u.exec(text.trim());
  if (match === null) return null;
  const args = splitTopLevel(match[2] ?? "", ",");
  return args.every((arg) => /^[A-Za-z_]\w*$/u.test(arg)) ? { name: match[1] ?? "", args } : null;
};

/**
 * Type sets per action parameter from fairness conjuncts `\A p \in T : WF_vars(guards /\ A(p))`.
 * @param {string} tla
 */
const typeSetsOf = (tla) => {
  const lines = tla.split("\n");
  const spec = definitionsOf(lines).get("Spec");
  /** @type {Map<string, (string | undefined)[]>} */
  const typeSets = new Map();
  for (const line of spec === undefined ? [] : lines.slice(spec.start + 1, spec.end)) {
    const quantified = parseQuantified(line.replace(/^\s*\/\\ /u, ""), "A");
    const fairness = quantified === null ? null : /^[WS]F_vars\((.*)\)$/u.exec(quantified.body);
    const call = fairness === null ? null : parseCall(splitTopLevel(fairness?.[1] ?? "", "/\\").at(-1) ?? "");
    if (quantified === null || call === null) continue;
    const domains = new Map(quantified.bindings.map(({ name, domain }) => [name, domain]));
    typeSets.set(call.name, call.args.map((arg) => domains.get(arg)));
  }
  return typeSets;
};

/**
 * Rewrites each Next step `\E x \in <state> : A(x)` to `\E x \in <TypeSet> : A(x)` with
 * `x \in <state>` as the first conjunct of A, so everystate names the step A instead of Next.
 * Type sets come from the Model's fairness conjuncts, then from a probe emit in which every
 * parameterised action is fair. ModelRunnerRewriteSound checks that each state domain stays
 * inside its type set, so the rewrite cannot drop a transition unnoticed.
 * @param {string} tla @param {string | null} probeTla
 * @returns {{ readonly tla: string, readonly unnamed: readonly UnnamedAction[], readonly rewritten: boolean }}
 */
export const rewriteActions = (tla, probeTla) => {
  const lines = tla.split("\n");
  const definitions = definitionsOf(lines);
  const next = definitions.get("Next");
  const moduleEnd = lines.findLastIndex((line) => line.trim() === "====");
  if (next === undefined || moduleEnd < 0) return { tla, unnamed: [], rewritten: false };
  const stateful = variablesOf(lines);
  for (let grown = true; grown; ) {
    grown = false;
    for (const [name, { start, end, inline }] of definitions) {
      const body = [inline, ...lines.slice(start + 1, end)].join("\n");
      if (!stateful.has(name) && [...identifiers(body)].some((word) => stateful.has(word))) {
        stateful.add(name);
        grown = true;
      }
    }
  }
  const dependsOnState = (/** @type {string} */ text) => [...identifiers(text)].some((word) => stateful.has(word));
  const typeSets = [typeSetsOf(tla), typeSetsOf(probeTla ?? "")];
  const first = next.inline === "" ? next.start + 1 : next.start;
  const steps = next.inline === "" ? lines.slice(first, next.end).map((line) => /^ {2}\\\/ (.*)$/u.exec(line)?.[1]) : [next.inline];
  /** @type {UnnamedAction[]} */
  const unnamed = [];
  /** @type {Map<number, string>} */
  const replaced = new Map();
  /** @type {Map<string, string[]>} */
  const guards = new Map();
  /** @type {string[]} */
  const sound = [];
  steps.forEach((step, offset) => {
    // The trailing call names the action, which reads state; only the domains matter here.
    if (step === undefined || !step.startsWith("\\E ") || !dependsOnState(step.replace(/[A-Za-z_]\w*\([^()]*\)$/u, ""))) return;
    const quantified = parseQuantified(step, "E");
    const call = quantified === null ? null : parseCall(quantified.body);
    const action = call?.name ?? /([A-Za-z_]\w*)\([^()]*\)$/u.exec(step)?.[1] ?? "Next";
    const definition = definitions.get(action);
    const blockBody = definition !== undefined && definition.inline === "" && definition.end > definition.start + 1;
    if (quantified === null || call === null || !blockBody || definition.params.length !== call.args.length) {
      return void unnamed.push({ action, reason: quantified?.body.startsWith("\\E ") === true ? "dependent-domain" : "unparsed" });
    }
    const bindings = quantified.bindings.map((binding) => {
      if (!dependsOnState(binding.domain)) return { ...binding, typeSet: binding.domain, param: undefined };
      const position = call.args.indexOf(binding.name);
      const typeSet = typeSets.map((sets) => sets.get(action)?.[position]).find((set) => set !== undefined && !dependsOnState(set));
      return { ...binding, typeSet, param: definition.params[position] };
    });
    if (bindings.some(({ typeSet }) => typeSet === undefined)) return void unnamed.push({ action, reason: "no-type-set" });
    const rewritten = `\\E ${bindings.map(({ name, typeSet }) => `${name} \\in ${typeSet}`).join(", ")} : ${quantified.body}`;
    replaced.set(first + offset, next.inline === "" ? `  \\/ ${rewritten}` : `Next == ${rewritten}`);
    for (const { domain, typeSet, param } of bindings) {
      if (param === undefined) continue;
      guards.set(action, [...(guards.get(action) ?? []), `${param} \\in ${domain}`]);
      sound.push(`(${domain}) \\subseteq (${typeSet})`);
    }
  });
  if (replaced.size === 0) return { tla, unnamed, rewritten: false };
  /** @type {string[]} */
  const output = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    const definition = [...guards].map(([name, conjuncts]) => ({ conjuncts, ...definitions.get(name) })).find(({ start }) => start === index);
    if (index === moduleEnd) output.push(`${SOUND} ==`, ...sound.map((condition) => `  /\\ ${condition}`));
    if (definition?.end === undefined) {
      output.push(replaced.get(index) ?? line);
      continue;
    }
    const [head = "", ...rest] = lines.slice(index + 1, definition.end);
    output.push(line, ...definition.conjuncts.map((conjunct) => `  /\\ ${conjunct}`), `  /\\ ${head.slice(2)}`, ...rest.map((more) => `   ${more}`));
    index = definition.end - 1;
  }
  return { tla: output.join("\n"), unnamed, rewritten: true };
};

/**
 * A copy of a *.proof.ts source in which every exported action with parameters is @fair,
 * so its tsprover emit states the type set of each parameter in a fairness conjunct.
 * @param {string} source
 */
export const probeSource = (source) =>
  source.replaceAll(
    /^export (?:const [A-Za-z_]\w*\s*(?::[^=\n]+)?=\s*(?:async\s*)?\(\s*[A-Za-z_]|function [A-Za-z_]\w*\s*\(\s*[A-Za-z_])/gmu,
    (declaration) => `/** @fair */\n${declaration}`,
  );

/** Splits `tsprover --emit` output into the module and its configuration. @param {string} stdout */
export const splitEmitted = (stdout) => {
  const lines = stdout.split("\n");
  const start = lines.findIndex((line) => /^-{4,} MODULE \S+ -{4,}$/u.test(line));
  const end = lines.findIndex((line, index) => index > start && line.trim() === "====");
  if (start < 0 || end < 0) return null;
  return { tla: `${lines.slice(start, end + 1).join("\n")}\n`, cfg: `${lines.slice(end + 1).join("\n").trim()}\n` };
};

/** @param {string} tla */
export const moduleName = (tla) => /^-{4,} MODULE (\S+) -{4,}$/mu.exec(tla)?.[1] ?? null;

// ---------------------------------------------------------------------------
// Configuration files and the run split.

const CFG_KEYWORDS = new Set([
  "SPECIFICATION", "INIT", "NEXT", "CONSTANT", "CONSTANTS", "INVARIANT", "INVARIANTS", "PROPERTY", "PROPERTIES",
  "CONSTRAINT", "CONSTRAINTS", "ACTION_CONSTRAINT", "ACTION_CONSTRAINTS", "SYMMETRY", "VIEW", "CHECK_DEADLOCK",
  "POSTCONDITION", "POSTCONDITIONS", "ALIAS",
]);
const CLAIM_KEYWORDS = new Set(["INVARIANT", "INVARIANTS", "PROPERTY", "PROPERTIES", "CHECK_DEADLOCK"]);

/** Sections of a TLC configuration: keyword, text span and value tokens. @param {string} cfg */
const cfgSections = (cfg) => {
  /** @type {{ keyword: string, start: number, end: number, values: string[] }[]} */
  const sections = [];
  const tokens = /\\\*[^\n]*|\(\*[\s\S]*?\*\)|"(?:[^"\\]|\\.)*"|\S+/gu;
  for (const match of cfg.matchAll(tokens)) {
    const token = match[0];
    if (token.startsWith("\\*") || token.startsWith("(*")) continue;
    if (CFG_KEYWORDS.has(token)) {
      const previous = sections.at(-1);
      if (previous !== undefined) previous.end = match.index;
      sections.push({ keyword: token, start: match.index, end: cfg.length, values: [] });
    } else {
      sections.at(-1)?.values.push(token);
    }
  }
  return sections;
};

/** @param {ReturnType<typeof cfgSections>} sections @param {readonly string[]} keywords */
const valuesOf = (sections, keywords) => sections.filter(({ keyword }) => keywords.includes(keyword)).flatMap(({ values }) => values);

/**
 * Splits one Model into everystate runs: one run for every Invariant and the deadlock check,
 * and one run per Liveness Check whose .cfg holds only that property, because everystate
 * names a failed liveness property only when the .cfg has exactly one.
 * @param {{ readonly tla: string, readonly cfg: string, readonly probeTla?: string | null }} model
 * @returns {ModelPlan}
 */
export const planModel = ({ tla, cfg, probeTla = null }) => {
  const sections = cfgSections(cfg);
  const rewrite = rewriteActions(tla, probeTla);
  const kept = sections.length === 0 ? cfg : cfg.slice(0, sections[0]?.start) +
    sections.filter(({ keyword }) => !CLAIM_KEYWORDS.has(keyword)).map(({ start, end }) => cfg.slice(start, end).trimEnd()).join("\n");
  const sound = rewrite.rewritten ? [SOUND] : [];
  const runCfg = (/** @type {readonly string[]} */ invariants, /** @type {string | null} */ property, /** @type {boolean} */ deadlock) =>
    [kept.trimEnd(), ...invariants.length > 0 ? [`INVARIANTS ${invariants.join(" ")}`] : [], ...property === null ? [] : [`PROPERTIES ${property}`], ...deadlock ? [] : ["CHECK_DEADLOCK FALSE"], ""].join("\n");
  const invariants = valuesOf(sections, ["INVARIANT", "INVARIANTS"]);
  const properties = valuesOf(sections, ["PROPERTY", "PROPERTIES"]);
  const deadlock = valuesOf(sections, ["CHECK_DEADLOCK"]).at(-1) !== "FALSE";
  /** @type {Claim[]} */
  const safety = [...invariants.map((name) => ({ kind: /** @type {const} */ ("invariant"), name })), ...deadlock ? [{ kind: /** @type {const} */ ("deadlock"), name: "deadlock" }] : []];
  /** @type {Run[]} */
  const runs = [
    ...safety.length > 0 || properties.length === 0
      ? [{ id: "safety", cfg: runCfg([...invariants, ...sound], null, deadlock), claims: safety.length > 0 ? safety : [{ kind: /** @type {const} */ ("model"), name: "model" }] }]
      : [],
    ...properties.map((name, index) => ({ id: `liveness-${index + 1}`, cfg: runCfg(sound, name, false), claims: [{ kind: /** @type {const} */ ("liveness"), name }] })),
  ];
  const lines = tla.split("\n");
  const definitions = definitionsOf(lines);
  const bounds = [
    ...sections.filter(({ keyword }) => keyword.startsWith("CONSTANT")).map(({ values }) => `CONSTANTS ${values.join(" ")}`),
    ...valuesOf(sections, ["CONSTRAINT", "CONSTRAINTS", "ACTION_CONSTRAINT", "ACTION_CONSTRAINTS"]).map((name) => {
      const definition = definitions.get(name);
      const body = definition === undefined ? "" : [definition.inline, ...lines.slice(definition.start + 1, definition.end)].join(" ");
      return `${name} == ${body.replaceAll(/\s+/gu, " ").trim()}`;
    }),
  ];
  return { tla: rewrite.tla, runs, bounds, unnamed: rewrite.unnamed };
};

// ---------------------------------------------------------------------------
// Verdicts.

const VIOLATIONS = new Map([
  ["invariant", 12], ["invariant-init", 12], ["deadlock", 11], ["liveness", 13], ["action-property", 13], ["implied-init", 13],
]);
const isRecord = (/** @type {unknown} */ value) => typeof value === "object" && value !== null && !Array.isArray(value);

/** The last line of `everystate -json` output, or null. @param {string} stdout */
const resultOf = (stdout) => {
  try {
    /** @type {unknown} */
    const value = JSON.parse(stdout.trim().split("\n").at(-1) ?? "");
    if (!isRecord(value) || typeof value.status !== "string") return null;
    return /** @type {{ status: string, name?: unknown, message?: unknown, distinct?: unknown, trace?: unknown, loopTo?: unknown }} */ (value);
  } catch {
    return null;
  }
};

/** True when the run found a violation, so a text-mode rerun can read action parameters. @param {RunOutcome} outcome */
export const wantsTextTrace = (outcome) =>
  outcome.kind === "exited" && VIOLATIONS.get(resultOf(outcome.stdout)?.status ?? "") === outcome.code;

/** Why a tool run gave no verdict. @param {string} tool @param {RunOutcome} outcome */
export const describeFailure = (tool, outcome) => {
  if (outcome.kind === "timeout") return `the per-Model time limit of ${outcome.seconds} s was reached`;
  if (outcome.kind === "crashed") return `${tool} crashed: ${outcome.reason}`;
  const result = resultOf(outcome.stdout);
  const detail = typeof result?.message === "string" ? result.message : (outcome.stderr.trim() || outcome.stdout.trim()).split("\n").at(-1)?.trim() ?? "";
  return `${tool} ${result?.status ?? "failed"} (exit ${outcome.code})${detail === "" ? "" : `: ${detail}`}`;
};

/** `name(a, b)` from a text-trace label such as `<save("b") line 14, col 3 to ... of module Spec>`. @param {string} label */
const parseLabel = (label) => {
  const head = /^<(.*) line \d+, col \d+ to line \d+, col \d+ of module \S+>$/u.exec(label.trim())?.[1];
  const call = head === undefined ? null : /^([^(]+?)(?:\((.*)\))?$/u.exec(head);
  if (call === null) return { action: null, params: [] };
  return { action: call[1] ?? null, params: call[2] === undefined || call[2] === "" ? [] : splitTopLevel(call[2], ",") };
};

/** Action names and parameters per step of an everystate text-mode trace. @param {string} text */
export const parseTextTrace = (text) => {
  /** @type {{ action: string | null, params: readonly string[] }[]} */
  const steps = [];
  /** @type {TraceLoop | null} */
  let loop = null;
  for (const line of text.split("\n")) {
    const state = /^State \d+: (.*)$/u.exec(line)?.[1];
    const back = /^Back to state (\d+): (.*)$/u.exec(line);
    if (state === "Stuttering") loop = { kind: "stutter" };
    else if (state !== undefined) steps.push(parseLabel(state));
    else if (back !== null) loop = { kind: "back", to: Number(back[1]) - 1, ...parseLabel(back[2] ?? "") };
  }
  return { steps, loop };
};

/** @param {unknown} trace @param {unknown} loopTo @param {string} text @returns {Trace} */
const traceOf = (trace, loopTo, text) => {
  const json = Array.isArray(trace) ? trace.filter(isRecord) : [];
  const parsed = parseTextTrace(text);
  const named = parsed.steps.length === json.length;
  const steps = json.map((step, index) => {
    const state = isRecord(step.state) ? Object.fromEntries(Object.entries(step.state).map(([name, value]) => [name, String(value)])) : {};
    const text = named ? parsed.steps[index] : undefined;
    return { action: text?.action ?? (typeof step.action === "string" ? step.action : null), params: text?.params ?? [], state };
  });
  if (typeof loopTo !== "number") return { steps, loop: null };
  if (loopTo < 0) return { steps, loop: { kind: "stutter" } };
  return { steps, loop: parsed.loop?.kind === "back" ? parsed.loop : { kind: "back", to: loopTo, action: null, params: [] } };
};

const MERMAID_ESCAPE = /[#";:{}<>]/gu;
const mermaidText = (/** @type {string} */ text) => text.replaceAll(MERMAID_ESCAPE, (char) => `#${char.codePointAt(0)};`);
const stepLabel = (/** @type {{ action: string | null, params: readonly string[] }} */ step) =>
  step.action === null ? "Initial state" : step.params.length === 0 ? step.action : `${step.action}(${step.params.join(", ")})`;

/**
 * The Counterexample as a Mermaid stateDiagram-v2 in a Markdown fence.
 * @param {Trace} trace @param {Claim} claim
 */
export const traceDiagram = (trace, claim) => {
  const lines = ["```mermaid", "stateDiagram-v2", "  [*] --> s1"];
  trace.steps.forEach((step, index) => {
    const id = `s${index + 1}`;
    const previous = trace.steps[index - 1]?.state ?? {};
    lines.push(`  ${id} : ${mermaidText(`State ${index + 1}`)}`);
    for (const [name, value] of Object.entries(step.state)) {
      if (index === 0 || previous[name] !== value) lines.push(`  ${id} : ${mermaidText(`${name} = ${value}`)}`);
    }
    if (index > 0) lines.push(`  s${index} --> ${id} : ${mermaidText(stepLabel(step))}`);
  });
  const last = `s${trace.steps.length}`;
  if (trace.loop?.kind === "stutter") lines.push(`  ${last} --> ${last} : stutters forever`);
  if (trace.loop?.kind === "back") lines.push(`  ${last} --> s${trace.loop.to + 1} : ${mermaidText(trace.loop.action === null ? "loop" : stepLabel(trace.loop))}`);
  lines.push(`  note right of ${last} : ${mermaidText(`${claim.kind} ${claim.name} is violated`)}`, "```");
  return lines.join("\n");
};

/**
 * The verdict of each Claim of one run. A Claim holds only when everystate exited 0 with
 * status "ok"; a time limit, a crash, an error exit or unreadable output fails every Claim
 * of the run (INV-001).
 * @param {{ readonly run: Run, readonly outcome: RunOutcome, readonly text?: string }} input
 * @returns {ClaimResult[]}
 */
export const judgeRun = ({ run, outcome, text = "" }) => {
  const all = (/** @type {Verdict} */ verdict) => run.claims.map((claim) => ({ ...claim, verdict }));
  const result = outcome.kind === "exited" ? resultOf(outcome.stdout) : null;
  if (outcome.kind !== "exited" || result === null) return all({ status: "error", reason: describeFailure("everystate", outcome) });
  const distinct = typeof result.distinct === "number" ? result.distinct : 0;
  if (result.status === "ok" && outcome.code === 0) return all({ status: "holds", distinct });
  if (VIOLATIONS.get(result.status) !== outcome.code) return all({ status: "error", reason: describeFailure("everystate", outcome) });
  if (result.name === SOUND) return all({ status: "error", reason: "the action rewrite dropped a value of a state domain; report this Model" });
  const kind = result.status === "deadlock" ? "deadlock" : result.status.startsWith("invariant") ? "invariant" : "liveness";
  const liveness = run.claims.filter((claim) => claim.kind === "liveness");
  const failed = run.claims.find((claim) =>
    claim.kind === kind && (kind === "deadlock" || claim.name === result.name || (kind === "liveness" && result.name === undefined && liveness.length === 1)));
  if (failed === undefined) return all({ status: "error", reason: describeFailure("everystate", outcome) });
  const trace = traceOf(result.trace, result.loopTo, text);
  return run.claims.map((claim) => ({
    ...claim,
    verdict: claim === failed
      ? { status: "violated", distinct, trace, diagram: traceDiagram(trace, claim) }
      : { status: "unchecked", reason: `the run stopped at the violation of ${failed.kind} ${failed.name}` },
  }));
};

/**
 * @param {{ readonly path: string, readonly plan: ModelPlan, readonly runs: readonly { readonly run: Run, readonly outcome: RunOutcome, readonly text?: string }[] }} input
 * @returns {ModelResult}
 */
export const modelResult = ({ path, plan, runs }) => ({
  path,
  bounds: plan.bounds,
  unnamed: plan.unnamed,
  claims: runs.flatMap(judgeRun),
});

/** A Model that produced no runs, such as a failed emit. @param {string} path @param {string} reason @returns {ModelResult} */
export const failedModel = (path, reason) => ({
  path,
  bounds: [],
  unnamed: [],
  claims: [{ kind: "model", name: "model", verdict: { status: "error", reason } }],
});

const holds = (/** @type {ModelResult} */ model) => model.claims.every(({ verdict }) => verdict.status === "holds");

/** No Model found is a failure: a gate that checks nothing must not pass. @param {readonly ModelResult[]} models @returns {CheckReport} */
export const checkReport = (models) => ({ command: "check", ok: models.length > 0 && models.every(holds), models });

/**
 * Labels each Claim of two Models checked with the same bounds. The compare passes when the
 * bounds match, the Claims match, the before Model completed its runs and the after Model holds.
 * @param {ModelResult} before @param {ModelResult} after @returns {CompareReport}
 */
export const compareReport = (before, after) => {
  const key = (/** @type {Claim} */ claim) => `${claim.kind} ${claim.name}`;
  const afterClaims = new Map(after.claims.map((claim) => [key(claim), claim]));
  const beforeKeys = new Set(before.claims.map(key));
  /** @type {(old: Verdict | undefined, now: Verdict | undefined) => CompareLabel} */
  const label = (old, now) => {
    if (old === undefined || now === undefined) return "unmatched";
    const checked = [old, now].every(({ status }) => status === "holds" || status === "violated");
    if (!checked) return "not checked";
    if (old.status === "holds") return now.status === "holds" ? "holds" : "broken by the change";
    return now.status === "holds" ? "fixed" : "still broken";
  };
  const claims = [
    ...before.claims.map((claim) => ({ kind: claim.kind, name: claim.name, label: label(claim.verdict, afterClaims.get(key(claim))?.verdict) })),
    ...after.claims.filter((claim) => !beforeKeys.has(key(claim))).map((claim) => ({ kind: claim.kind, name: claim.name, label: label(undefined, claim.verdict) })),
  ];
  const boundsMatch = before.bounds.join("\n") === after.bounds.join("\n");
  // A before Claim left unchecked by an earlier violation in the same run does not block a fix.
  const ok = boundsMatch && holds(after) && before.claims.every(({ verdict }) => verdict.status !== "error") &&
    claims.every((claim) => claim.label !== "unmatched");
  return { command: "compare", ok, boundsMatch, claims, before, after };
};

// ---------------------------------------------------------------------------
// Text reports.

const REASONS = { "no-type-set": "no finite type set", "dependent-domain": "dependent parameter domain", unparsed: "unrecognised step" };

/** @param {ModelResult} model */
const renderModel = (model) => {
  const lines = [`${holds(model) ? "ok  " : "FAIL"} ${model.path}`];
  for (const claim of model.claims) {
    const { verdict } = claim;
    const states = verdict.status === "holds" || verdict.status === "violated" ? ` (${verdict.distinct} distinct states)` : "";
    const reason = verdict.status === "error" || verdict.status === "unchecked" ? `: ${verdict.reason}` : "";
    lines.push(`  ${verdict.status.padEnd(9)} ${claim.kind} ${claim.name}${states}${reason}`);
    if (verdict.status !== "violated") continue;
    verdict.trace.steps.forEach((step, index) => {
      const previous = verdict.trace.steps[index - 1]?.state ?? {};
      const changed = Object.entries(step.state).filter(([name, value]) => index === 0 || previous[name] !== value);
      lines.push(`    ${index + 1}. ${stepLabel(step)}: ${changed.map(([name, value]) => `${name} = ${value}`).join(", ")}`);
    });
    if (verdict.trace.loop?.kind === "stutter") lines.push("    ... then no action runs, forever");
    if (verdict.trace.loop?.kind === "back") lines.push(`    ... then back to state ${verdict.trace.loop.to + 1}, forever`);
    lines.push(...verdict.diagram.split("\n").map((line) => `    ${line}`));
  }
  if (model.unnamed.length > 0) {
    lines.push(`  note: traces show these actions as Next: ${model.unnamed.map(({ action, reason }) => `${action} (${REASONS[reason]})`).join(", ")}`);
  }
  return lines.join("\n");
};

/** @param {CheckReport} report */
export const renderCheck = (report) => {
  const failed = report.models.filter((model) => !holds(model)).length;
  const summary = report.models.length === 0 ? "no Models found" : `${report.models.length} Models, ${failed} failed`;
  return [`model-runner check: ${summary}`, ...report.models.map(renderModel)].join("\n\n");
};

/** @param {CompareReport} report */
export const renderCompare = (report) =>
  [
    `model-runner compare: ${report.before.path} -> ${report.after.path}`,
    report.boundsMatch ? "bounds: same" : `bounds differ:\n  before: ${report.before.bounds.join("; ")}\n  after:  ${report.after.bounds.join("; ")}`,
    report.claims.map((claim) => `  ${claim.label.padEnd(20)} ${claim.kind} ${claim.name}`).join("\n"),
    renderModel(report.before),
    renderModel(report.after),
  ].join("\n\n");

// ---------------------------------------------------------------------------
// Drift Check: Recorded Runs of the code against their Model.

/** @typedef {"advisory" | "blocking"} DriftMode */
/**
 * A Recorded Run conforms only after everystate conform exited 0 with status "conforms" (INV-001).
 * @typedef {{ readonly status: "conforms" }
 *   | { readonly status: "mismatch", readonly line: number, readonly observation: string, readonly message: string,
 *       readonly nearest: readonly string[], readonly enabled: readonly string[], readonly diagram: string }
 *   | { readonly status: "error", readonly reason: string }} DriftVerdict
 */
/** @typedef {{ readonly path: string, readonly verdict: DriftVerdict }} RecordedRun */
/** A flow with no runs reports "no Recorded Runs": neither a pass nor a failure. @typedef {{ readonly flow: string, readonly model: string | null, readonly runs: readonly RecordedRun[] }} FlowDrift */
/** @typedef {{ readonly command: "drift", readonly mode: DriftMode, readonly ok: boolean, readonly flows: readonly FlowDrift[] }} DriftReport */
/**
 * A flow with its Recorded Runs and its one Model, or the problem that leaves it without one.
 * @typedef {{ readonly flow: string, readonly runs: readonly string[] } & ({ readonly model: string, readonly problem: null } | { readonly model: null, readonly problem: string })} DriftTarget
 */
/** @typedef {{ readonly path: string, readonly recorded: string, readonly outcome: RunOutcome } | { readonly path: string, readonly error: string }} DriftRunInput */

/** MIG-1: drift stays advisory until the Steering Message pilot passes; T10 makes blocking the only mode. */
export const DRIFT_MODE = "advisory";

/** MODEL_RUNNER_DRIFT_MODE=blocking is a test seam. @param {Readonly<Record<string, string | undefined>>} env @returns {DriftMode} */
export const driftMode = (env) => (env.MODEL_RUNNER_DRIFT_MODE === "blocking" ? "blocking" : DRIFT_MODE);

/** Unlogged steps allowed before each observation, from the scope block line `Drift: hidden=<N>`. @param {string} source */
export const hiddenSteps = (source) => Number(/^[\s*/\\(]*Drift: hidden=(\d+)\b/mu.exec(source)?.[1] ?? 0);

const flowOfModel = (/** @type {string} */ file) => (file.split(/[\\/]/u).at(-1) ?? "").replace(/\.(?:proof\.ts|tla)$/u, "");
const flowOfRun = (/** @type {string} */ file) => file.split(/[\\/]/u).at(-2) ?? "";

/**
 * Pairs each Recorded Run `.model-runs/<flow>/*.jsonl` with the one Model named `<flow>`.
 * @param {{ readonly models: readonly string[], readonly runs: readonly string[] }} input @returns {DriftTarget[]}
 */
export const driftTargets = ({ models, runs }) => {
  const flows = [...new Set([...models.map(flowOfModel), ...runs.map(flowOfRun)])].sort();
  return flows.map((flow) => {
    const named = models.filter((model) => flowOfModel(model) === flow);
    const own = runs.filter((run) => flowOfRun(run) === flow);
    const [model] = named;
    if (named.length === 1 && model !== undefined) return { flow, runs: own, model, problem: null };
    const problem = named.length === 0 ? `no Model named ${flow}.proof.ts or ${flow}.tla` : `${named.length} Models are named ${flow}: ${named.join(", ")}`;
    return { flow, runs: own, model: null, problem };
  });
};

const showValue = (/** @type {unknown} */ value) => (typeof value === "string" ? value : JSON.stringify(value));
const assignments = (/** @type {unknown} */ state) =>
  isRecord(state) ? Object.entries(state).map(([name, value]) => `${name} = ${JSON.stringify(value)}`) : [];

/** Recorded Run lines up to `last` as file line number and observation. @param {string} recorded @param {number} last */
const observationsOf = (recorded, last) =>
  recorded.split("\n").slice(0, last).flatMap((text, index) => {
    try {
      /** @type {unknown} */
      const value = JSON.parse(text);
      return isRecord(value) ? [{ line: index + 1, observation: value }] : [];
    } catch {
      return [];
    }
  });

/**
 * The Recorded Run up to the mismatching line, and the steps the Model allows there, as a
 * Mermaid stateDiagram-v2 in a Markdown fence.
 * @param {string} recorded @param {number} line @param {readonly { action?: unknown, produces?: unknown }[]} enabled
 */
export const driftDiagram = (recorded, line, enabled) => {
  const lines = ["```mermaid", "stateDiagram-v2"];
  const observed = observationsOf(recorded, line);
  observed.forEach(({ line: at, observation }, index) => {
    const id = `l${at}`;
    const previous = observed[index - 1];
    lines.push(previous === undefined ? `  [*] --> ${id}` : `  l${previous.line} --> ${id} : ${mermaidText(typeof observation.action === "string" ? observation.action : "any action")}`);
    lines.push(`  ${id} : ${mermaidText(`line ${at}`)}`, ...assignments(observation.state).map((text) => `  ${id} : ${mermaidText(text)}`));
  });
  const from = observed.at(-2)?.line;
  enabled.forEach((step, index) => {
    const id = `m${index + 1}`;
    lines.push(`  ${id} : ${mermaidText("the Model allows")}`, ...assignments(step.produces).map((text) => `  ${id} : ${mermaidText(text)}`));
    lines.push(`  ${from === undefined ? "[*]" : `l${from}`} --> ${id} : ${mermaidText(showValue(step.action ?? "any action"))}`);
  });
  lines.push(`  note right of l${line} : ${mermaidText(`line ${line} does not match the Model`)}`, "```");
  return lines.join("\n");
};

/**
 * The verdict of one `everystate conform -json` run. It conforms only on exit 0 with status
 * "conforms"; a mismatch needs exit 20 with status "mismatch"; every other outcome is a tool
 * error (INV-001).
 * @param {{ readonly recorded: string, readonly outcome: RunOutcome }} input @returns {DriftVerdict}
 */
export const judgeRecordedRun = ({ recorded, outcome }) => {
  const result = outcome.kind === "exited" ? resultOf(outcome.stdout) : null;
  if (outcome.kind === "exited" && outcome.code === 0 && result?.status === "conforms") return { status: "conforms" };
  const mismatch = /** @type {{ line?: unknown, failed?: { observation?: unknown }, nearest?: unknown, enabled?: unknown } | null} */ (result);
  if (outcome.kind !== "exited" || outcome.code !== 20 || result?.status !== "mismatch" || typeof mismatch?.line !== "number") {
    return { status: "error", reason: describeFailure("everystate conform", outcome) };
  }
  const { line } = mismatch;
  const records = (/** @type {unknown} */ list) => (Array.isArray(list) ? list.filter(isRecord) : []);
  const enabled = records(mismatch.enabled);
  return {
    status: "mismatch",
    line,
    observation: recorded.split("\n")[line - 1]?.trim() || JSON.stringify(mismatch.failed?.observation ?? null),
    message: typeof result.message === "string" ? result.message : "",
    nearest: records(mismatch.nearest).map((step) =>
      `${showValue(step.action ?? "any action")}: ${records(step.differs).map((diff) => `${showValue(diff.var)} is ${JSON.stringify(diff.expected)} in the Model, ${JSON.stringify(diff.observed)} in the run`).join("; ")}`),
    enabled: enabled.map((step) => `${showValue(step.action ?? "any action")} -> ${assignments(step.produces).join(", ")}`),
    diagram: driftDiagram(recorded, line, enabled),
  };
};

/**
 * @param {{ readonly mode: DriftMode, readonly flows: readonly { readonly flow: string, readonly model: string | null, readonly runs: readonly DriftRunInput[] }[] }} input
 * @returns {DriftReport}
 */
export const driftReport = ({ mode, flows }) => {
  const judged = flows.map(({ flow, model, runs }) => ({
    flow,
    model,
    runs: runs.map((run) => ({
      path: run.path,
      verdict: "error" in run ? /** @type {DriftVerdict} */ ({ status: "error", reason: run.error }) : judgeRecordedRun(run),
    })),
  }));
  const ok = judged.every(({ runs }) => runs.every(({ verdict }) => verdict.status === "conforms"));
  return { command: "drift", mode, ok, flows: judged };
};

/** Advisory drift never fails; blocking drift fails on a mismatch or a tool error. @param {DriftReport} report */
export const driftExitCode = (report) => (report.mode === "blocking" && !report.ok ? 1 : 0);

/** @param {RecordedRun} run */
const renderRecordedRun = ({ path, verdict }) => {
  if (verdict.status === "conforms") return [`  conforms  ${path}`];
  if (verdict.status === "error") return [`  error     ${path}: ${verdict.reason}`];
  return [
    `  mismatch  ${path} line ${verdict.line}: ${verdict.message}`,
    `    line ${verdict.line}: ${verdict.observation}`,
    ...verdict.nearest.map((text) => `    nearest: ${text}`),
    ...verdict.enabled.map((text) => `    the Model allows: ${text}`),
    ...verdict.diagram.split("\n").map((text) => `    ${text}`),
  ];
};

/** @param {DriftReport} report */
export const renderDrift = (report) => {
  const runs = report.flows.flatMap((flow) => flow.runs);
  const failed = runs.filter(({ verdict }) => verdict.status !== "conforms").length;
  const effect = report.ok ? "" : report.mode === "advisory" ? "; advisory, so the build does not fail" : "; blocking, so the build fails";
  return [
    `model-runner drift (${report.mode}): ${runs.length} Recorded Runs, ${failed} failed${effect}`,
    ...report.flows.map((flow) => {
      const model = flow.model ?? "no Model";
      if (flow.runs.length === 0) return `no Recorded Runs: ${flow.flow} (${model})`;
      const ok = flow.runs.every(({ verdict }) => verdict.status === "conforms");
      return [`${ok ? "ok  " : "FAIL"} ${flow.flow} (${model})`, ...flow.runs.flatMap(renderRecordedRun)].join("\n");
    }),
  ].join("\n\n");
};

/** The CI job summary section for each failed Recorded Run, or null when every run conforms. @param {DriftReport} report */
export const driftSummary = (report) => {
  const sections = report.flows.flatMap(({ flow, model, runs }) => runs.flatMap(({ path, verdict }) => {
    if (verdict.status === "conforms") return [];
    if (verdict.status === "error") return [`**Tool error** \`${path}\`: ${verdict.reason}`];
    return [[
      `**Mismatch** \`${path}\` line ${verdict.line} against \`${model ?? flow}\`: ${verdict.message}`,
      "", "```json", verdict.observation, "```", "", verdict.diagram,
    ].join("\n")];
  }));
  return sections.length === 0 ? null : [`## Drift Check (${report.mode})`, ...sections, ""].join("\n\n");
};
