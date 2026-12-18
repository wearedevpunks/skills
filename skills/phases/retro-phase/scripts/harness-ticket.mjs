// Harness ticket renderer of retro-phase (INV-002): the body of a Harness ticket whose source
// project is not the Harness project. It reads identifier fields only and checks each against
// its identifier form, so no quote, statement or other domain text reaches the ticket.
//
//   node harness-ticket.mjs < finding.json   prints {"title","body"} on stdout, or exits 1
//                                            with the field that broke its form on stderr
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// The fields it reads, each checked against its form; it reads no other field:
//   kind        `Bug` or `Fog`
//   sourceKey   `retro:<goal>:<finding id>`
//   observedAt  ISO-8601 UTC time the retro started
//   criteria    `Fix 1-4` or `Escalate <n>`
//   skill, step the Harness skill name and its gate or step id
//   pattern     one of PATTERNS
//   runs        the run ids that show the pattern (one or more)
//   decisions   the Autonomous Decision ids (optional)
//   panelUrl    the run panel origin, for run links (optional)

export class HarnessTicketError extends Error {}

const PATTERNS = ["signal-cause", "steering-correction", "reversed-decision", "precedent-promotion"];
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const FORMS = {
  kind: (value) => value === "Bug" || value === "Fog",
  sourceKey: (value) => /^retro:[A-Za-z0-9_-]+:F\d+$/u.test(value),
  observedAt: (value) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z$/u.test(value),
  criteria: (value) => /^(?:Fix 1-4|Escalate \d+)$/u.test(value),
  skill: (value) => NAME.test(value),
  step: (value) => NAME.test(value),
  pattern: (value) => PATTERNS.includes(value),
};
const RUN_ID = /^[A-Za-z0-9_-]+$/u;
const DECISION_ID = /^AD-[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)?-\d+$/u;
const PANEL_ORIGIN = /^https:\/\/[a-z0-9.-]+(?::\d+)?$/u;

// The error names the field and its form, never the value: the value may be domain text.
const refuse = (field, form) => {
  throw new HarnessTicketError(`${field}: must be ${form}`);
};

const idList = (finding, field, form, pattern, minLength) => {
  const list = finding[field] ?? [];
  if (!Array.isArray(list) || list.length < minLength) refuse(field, `a list of ${minLength} or more ${form}`);
  list.forEach((id, index) => {
    if (typeof id !== "string" || !pattern.test(id)) refuse(`${field}[${index}]`, form);
  });
  return list;
};

/**
 * @param {Readonly<Record<string, unknown>>} finding one finding, untrusted
 * @returns {{ title: string, body: string }}
 */
export const renderHarnessTicket = (finding) => {
  for (const [field, isForm] of Object.entries(FORMS)) {
    if (typeof finding[field] !== "string" || !isForm(finding[field])) refuse(field, `a ${field} identifier`);
  }
  const runs = idList(finding, "runs", "run ids", RUN_ID, 1);
  const decisions = idList(finding, "decisions", "Autonomous Decision ids", DECISION_ID, 0);
  const panel = finding.panelUrl;
  if (panel !== undefined && !(typeof panel === "string" && PANEL_ORIGIN.test(panel))) {
    refuse("panelUrl", "an https origin with no path");
  }

  const { kind, sourceKey, observedAt, criteria, skill, step, pattern } = finding;
  const code = (id) => `\`${id}\``;
  const run = (id) => (panel === undefined ? code(id) : `[${code(id)}](${panel}/runs/${id})`);
  const evidence = [...runs.map((id) => `- run ${run(id)}`), ...decisions.map((id) => `- decision ${code(id)}`)];
  const gap = `Skill gap in ${code(skill)} step ${code(step)}: pattern ${code(pattern)} in ${runs.length} run(s).`;
  const source = [
    "- Ticket Source: Retrospective Run",
    `- Source key: ${code(sourceKey)}`,
    `- Observed at: ${observedAt}`,
    "- Environment: unknown",
    "- Content: identifiers only; the source project keeps the evidence",
  ];
  const sections =
    kind === "Bug"
      ? [
          ["Signal", gap],
          ["Expected", "unknown"],
          ["Evidence", evidence.join("\n")],
          ["Reproduction", "1. unknown"],
          ["Source", source.join("\n")],
          ["Links", runs.map((id) => `- ${run(id)}`).join("\n")],
        ]
      : [
          ["Decision", `${gap} Decide the structural change to ${code(skill)}.`],
          ["Escalation", code(criteria)],
          ["Evidence", evidence.join("\n")],
          ["Source", source.join("\n")],
          ["Links", runs.map((id) => `- ${run(id)}`).join("\n")],
        ];
  return {
    title: `${skill}/${step}: ${pattern}`,
    body: `${sections.map(([heading, text]) => `## ${heading}\n\n${text}`).join("\n\n")}\n`,
  };
};

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.stdout.write(`${JSON.stringify(renderHarnessTicket(JSON.parse(readFileSync(0, "utf8"))))}\n`);
  } catch (error) {
    process.stderr.write(`${error instanceof HarnessTicketError ? error.message : "input: must be one finding as JSON"}\n`);
    process.exitCode = 1;
  }
}
