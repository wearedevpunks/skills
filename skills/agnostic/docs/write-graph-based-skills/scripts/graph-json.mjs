#!/usr/bin/env node
// Produces and checks `graph.json` for a graph-based skill. `parseGraph` is pure;
// the command shell at the bottom reads and writes files.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** @typedef {"terminal" | "blocked" | "checkpoint"} OutcomeKind */
/**
 * @typedef {object} Gate
 * @property {string} id File name of the gate without `.md`.
 * @property {string} file Gate path relative to the skill folder.
 * @property {string} title First `#` heading of the gate file.
 * @property {string[]} inputs Items of the gate's `Inputs` section.
 * @property {string[]} outputs Items of the gate's exit, output or completion section.
 */
/** @typedef {{ id: string, kind: OutcomeKind }} Outcome */
/** @typedef {{ from: "router", to: string, when: string }} Edge */
/**
 * @typedef {object} Graph
 * @property {1} schemaVersion
 * @property {string} skill
 * @property {string} router
 * @property {Gate[]} gates
 * @property {Outcome[]} outcomes
 * @property {Edge[]} edges
 */
/**
 * @typedef {{ kind: "heading", level: number, text: string }
 *   | { kind: "item", indent: number, text: string }
 *   | { kind: "row", text: string }
 *   | { kind: "paragraph", text: string }} Block
 */

const USAGE = "usage: graph-json.mjs generate <skill-dir> | check <skill-dir...>";
const HEADING = /^(#{1,6})\s+(.*)$/u;
const ITEM = /^(\s*)(?:[-*]|\d+\.)\s+(.*)$/u;
const FENCE = /^\s*(?:```|~~~)/u;
const LINK = /\[([^\]]*)\]\(([^)\s]*)\)/gu;
const OUTCOME = /(?<![\w`])(terminal|blocked|checkpoint)\s+((?:`[a-z][a-z0-9_]*`(?:,\s*or\s+|,\s*|\s+or\s+)?)+)/gu;
const OUTCOME_ID = /`([a-z][a-z0-9_]*)`/gu;
const INPUTS_HEADING = /^inputs\b/iu;
const OUTPUTS_HEADING = /^(?:declared exits|exits?|outputs?|output contract|completion state|completion)$/iu;

/** Splits markdown into headings, list items, table rows and paragraphs; skips fenced code. @param {string} markdown */
const blocksOf = (markdown) => {
  /** @type {Block[]} */
  const blocks = [];
  /** @type {{ text: string } | undefined} */
  let open;
  let fenced = false;
  for (const line of markdown.split(/\r?\n/u)) {
    if (FENCE.test(line)) fenced = !fenced;
    const heading = HEADING.exec(line);
    const item = ITEM.exec(line);
    /** @type {Block | undefined} */
    let block;
    if (fenced || FENCE.test(line) || line.trim() === "") {
      open = undefined;
    } else if (heading) {
      blocks.push({ kind: "heading", level: heading[1]?.length ?? 1, text: plain(heading[2] ?? "") });
      open = undefined;
    } else if (line.trimStart().startsWith("|")) {
      blocks.push({ kind: "row", text: line.trim() });
      open = undefined;
    } else if (item) {
      block = { kind: "item", indent: item[1]?.length ?? 0, text: item[2] ?? "" };
    } else if (open) {
      open.text += ` ${line.trim()}`;
    } else {
      block = { kind: "paragraph", text: line.trim() };
    }
    if (block) {
      blocks.push(block);
      open = block;
    }
  }
  return blocks;
};

/** Markdown text with each link reduced to its label and whitespace collapsed. @param {string} text */
const plain = (text) => text.replace(LINK, "$1").replace(/\s+/gu, " ").trim();

/** Cells of a table row; `\|` stays inside its cell. @param {string} row */
const cellsOf = (row) =>
  row
    .replace(/^\|/u, "")
    .replace(/(?<!\\)\|$/u, "")
    .split(/(?<!\\)\|/u)
    .map((cell) => cell.trim());

/**
 * Routes named in one router block, in text order: links to a sibling gate file and
 * outcome names after `terminal`, `blocked` or `checkpoint`.
 * @param {string} text @param {ReadonlySet<string>} gateIds
 */
const routesIn = (text, gateIds) => {
  const links = [...text.matchAll(LINK)].flatMap((match) => {
    const file = path.posix.normalize((match[2] ?? "").split("#")[0] ?? "");
    const id = file.replace(/\.md$/u, "");
    return file.endsWith(".md") && !file.includes("/") && gateIds.has(id) ? [{ index: match.index, to: id }] : [];
  });
  const outcomes = [...text.matchAll(OUTCOME)].flatMap((match) =>
    [...(match[2] ?? "").matchAll(OUTCOME_ID)].map((id) => ({
      index: match.index,
      to: id[1] ?? "",
      kind: /** @type {OutcomeKind} */ (match[1]),
    })),
  );
  return { routes: [...links, ...outcomes].toSorted((a, b) => a.index - b.index), outcomes };
};

/** The condition of a router block: a table row keeps only the cells that name no route and are no priority number. @param {Block} block @param {ReadonlySet<string>} gateIds */
const conditionOf = (block, gateIds) => {
  if (block.kind !== "row") return plain(block.text);
  const cells = cellsOf(block.text).filter(
    (cell) => !/^\d+$/u.test(cell) && routesIn(cell, gateIds).routes.length === 0,
  );
  return plain(cells.length === 0 ? block.text : cells.join(" | "));
};

/** Items of the first section whose heading matches: top-level list items, else paragraphs. @param {Block[]} blocks @param {RegExp} heading */
const sectionItems = (blocks, heading) => {
  const start = blocks.findIndex((block) => block.kind === "heading" && block.level > 1 && heading.test(block.text));
  if (start === -1) return [];
  const end = blocks.findIndex((block, index) => index > start && block.kind === "heading");
  const section = blocks.slice(start + 1, end === -1 ? undefined : end);
  const items = section.flatMap((block) => (block.kind === "item" ? [block] : []));
  const indent = Math.min(...items.map((item) => item.indent));
  const chosen = items.length > 0 ? items.filter((item) => item.indent === indent) : section.filter((block) => block.kind === "paragraph");
  return chosen.map((block) => plain(block.text));
};

/**
 * Parses a graph-based skill into its graph: every gate file in `phases/`, the outcomes
 * the router names, and one edge per route that a router block selects.
 * @param {{ skill: string, router: string, gates: Readonly<Record<string, string>> }} source
 *   `gates` maps each gate file name in `phases/` (not `router.md`) to its text.
 * @returns {Graph}
 */
export const parseGraph = ({ skill, router, gates }) => {
  const gateIds = new Set(Object.keys(gates).map((file) => file.replace(/\.md$/u, "")));
  /** @type {Map<string, Outcome>} */
  const outcomes = new Map();
  /** @type {Map<string, Edge>} */
  const edges = new Map();
  for (const block of blocksOf(router)) {
    if (block.kind === "heading") continue;
    const found = routesIn(block.text, gateIds);
    for (const outcome of found.outcomes) {
      if (!outcomes.has(outcome.to)) outcomes.set(outcome.to, { id: outcome.to, kind: outcome.kind });
    }
    const when = conditionOf(block, gateIds);
    for (const route of found.routes) {
      /** @type {Edge} */
      const edge = { from: "router", to: route.to, when };
      edges.set(edgeLabel(edge), edge);
    }
  }
  return {
    schemaVersion: 1,
    skill,
    router: "phases/router.md",
    gates: Object.entries(gates)
      .map(([file, text]) => {
        const blocks = blocksOf(text);
        const id = file.replace(/\.md$/u, "");
        const title = blocks.find((block) => block.kind === "heading" && block.level === 1)?.text ?? id;
        return { id, file: `phases/${file}`, title, inputs: sectionItems(blocks, INPUTS_HEADING), outputs: sectionItems(blocks, OUTPUTS_HEADING) };
      })
      .toSorted((a, b) => a.id.localeCompare(b.id)),
    outcomes: [...outcomes.values()],
    edges: [...edges.values()],
  };
};

/** @param {{ from?: unknown, to?: unknown, when?: unknown }} edge */
const edgeLabel = (edge) => `${String(edge.from)} -> ${String(edge.to)} when ${JSON.stringify(edge.when)}`;

/** @param {unknown} value @returns {Record<string, unknown>[]} */
const records = (value) =>
  Array.isArray(value) ? value.filter((item) => typeof item === "object" && item !== null) : [];

/** Named differences between the expected graph and a committed one. @param {Graph} expected @param {Record<string, unknown>} actual */
const driftOf = (expected, actual) => {
  /** @param {string} noun @param {readonly Record<string, unknown>[]} want @param {unknown} have @param {(item: Record<string, unknown>) => string} key */
  const compare = (noun, want, have, key) => {
    const wanted = new Map(want.map((item) => [key(item), item]));
    const had = new Map(records(have).map((item) => [key(item), item]));
    return [
      ...[...wanted].flatMap(([label, item]) => {
        if (!had.has(label)) return [`missing ${noun} ${label}`];
        return JSON.stringify(item) === JSON.stringify(had.get(label)) ? [] : [`changed ${noun} ${label}`];
      }),
      ...[...had.keys()].filter((label) => !wanted.has(label)).map((label) => `unexpected ${noun} ${label}`),
    ];
  };
  const fields = /** @type {const} */ (["schemaVersion", "skill", "router"]).flatMap((field) =>
    expected[field] === actual[field] ? [] : [`changed ${field}: expected ${JSON.stringify(expected[field])}`],
  );
  return [
    ...fields,
    ...compare("gate", expected.gates, actual.gates, (gate) => String(gate.id)),
    ...compare("outcome", expected.outcomes, actual.outcomes, (outcome) => `${String(outcome.kind)} ${String(outcome.id)}`),
    ...compare("edge", expected.edges, actual.edges, edgeLabel),
  ];
};

/** @param {string} dir */
const routerOf = (dir) => path.join(dir, "phases", "router.md");

/** @param {string} dir */
const graphOf = (dir) => {
  const phases = path.join(dir, "phases");
  const files = fs.readdirSync(phases).filter((name) => name.endsWith(".md") && name !== "router.md");
  return parseGraph({
    skill: path.basename(path.resolve(dir)),
    router: fs.readFileSync(routerOf(dir), "utf-8"),
    gates: Object.fromEntries(files.map((name) => [name, fs.readFileSync(path.join(phases, name), "utf-8")])),
  });
};

/** @param {string} dir @returns {string[]} the problems; empty when the committed graph.json matches. */
const checkSkill = (dir) => {
  const file = path.join(dir, "graph.json");
  if (!fs.existsSync(routerOf(dir))) return fs.existsSync(file) ? ["graph.json exists, but phases/router.md does not"] : [];
  if (!fs.existsSync(file)) return ["graph.json is missing; run generate"];
  /** @type {unknown} */
  let actual;
  try {
    actual = JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    return ["graph.json is not valid JSON; run generate"];
  }
  if (typeof actual !== "object" || actual === null) return ["graph.json is not a JSON object; run generate"];
  const expected = graphOf(dir);
  const drift = driftOf(expected, /** @type {Record<string, unknown>} */ (actual));
  if (drift.length > 0) return drift;
  return JSON.stringify(expected) === JSON.stringify(actual)
    ? []
    : ["graph.json differs from the router in order or extra fields; run generate"];
};

/** @param {readonly string[]} args @returns {number} the exit code */
const main = ([command, ...dirs]) => {
  if (command === "generate" && dirs.length === 1) {
    const dir = dirs[0] ?? "";
    if (!fs.existsSync(routerOf(dir))) {
      process.stderr.write(`${dir}: no phases/router.md; not a graph-based skill\n`);
      return 1;
    }
    fs.writeFileSync(path.join(dir, "graph.json"), `${JSON.stringify(graphOf(dir), null, 2)}\n`);
    process.stdout.write(`wrote ${path.join(dir, "graph.json")}\n`);
    return 0;
  }
  if (command === "check" && dirs.length > 0) {
    let failed = false;
    for (const dir of dirs) {
      const problems = checkSkill(dir);
      if (problems.length === 0) {
        process.stdout.write(`${fs.existsSync(routerOf(dir)) ? "ok" : "skip (no phases/router.md)"} ${dir}\n`);
        continue;
      }
      failed = true;
      process.stderr.write(`graph.json drift in ${dir}:\n${problems.map((problem) => `  - ${problem}\n`).join("")}`);
    }
    return failed ? 1 : 0;
  }
  process.stderr.write(`${USAGE}\n`);
  return 2;
};

const invoked = process.argv[1];
if (invoked !== undefined && fs.realpathSync(invoked) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = main(process.argv.slice(2));
}
