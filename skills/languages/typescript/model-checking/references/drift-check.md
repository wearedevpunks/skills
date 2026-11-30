# Drift Check

The **Drift Check** compares **Recorded Runs** of the code with the Model of the same flow. A stateful test records each run through a **Run Recorder**; `model-runner.mjs drift` checks each run with `everystate conform`. A Model proves the design; the Drift Check shows that the code still behaves as the Model says.

## Run Recorder

Record only inside the stateful test's command loop. Production code stays unchanged.

- `RunRecorder` is a service declared with `Context.Service` (`effect/Context`, effect `4.1.4`) with one method, `record(observation)`.
- Its test Layer, built with `Layer.effect` (`effect/Layer`), writes one JSON Lines file per run: `.model-runs/<flow>/<run>.jsonl`. Add `.model-runs/` to `.gitignore`.
- `<flow>.observe.ts` sits beside the stateful test and maps the code to the Model: `toModelState(real)` returns the Model variables, `toAction(command)` returns the Model action name or `undefined`.

```ts
// <flow>.recorder.ts, test code only
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Context, Effect, Exit, Layer, Ref } from "effect";

export interface Observation {
  readonly action?: string;
  readonly params?: readonly unknown[];
  readonly state: Readonly<Record<string, unknown>>;
}

export class RunRecorder extends Context.Service<
  RunRecorder,
  { readonly record: (observation: Observation) => Effect.Effect<void> }
>()("test/RunRecorder") {}

/** Writes the run when the test passes; a failed test leaves no file. */
export const recordRun = (flow: string, run: string) =>
  Layer.effect(
    RunRecorder,
    Effect.gen(function* () {
      const lines = yield* Ref.make<readonly string[]>([]);
      yield* Effect.addFinalizer((exit) =>
        Exit.isSuccess(exit)
          ? Effect.flatMap(Ref.get(lines), (all) =>
              Effect.sync(() => {
                const dir = path.join(".model-runs", flow);
                mkdirSync(dir, { recursive: true });
                writeFileSync(path.join(dir, `${run}.jsonl`), `${all.join("\n")}\n`);
              }),
            )
          : Effect.void,
      );
      return RunRecorder.of({
        record: (observation) => Ref.update(lines, (all) => [...all, JSON.stringify(observation)]),
      });
    }),
  );

// In the command loop: the first line is the initial state.
const recorder = yield* RunRecorder;
yield* recorder.record({ state: toModelState(real) });
for (const command of commands) {
  yield* command.run(real);
  const action = toAction(command);
  yield* recorder.record(
    action === undefined
      ? { state: toModelState(real) }
      : { action, params: command.params, state: toModelState(real) },
  );
}
// Provide recordRun("<flow>", "<test name>-<sample index>") to each run.
```

## Line contents

- `state` holds only the Model variables that the code can observe. Leave out Model-only variables such as `ghost` variables; everystate treats a left-out variable as unconstrained.
- `action` names the Model action only when one test command is exactly one Model action. For any other command, write a state-only line.
- When one command spans several Model actions, add `Drift: hidden=<N>` to the Model scope block: up to `N` unlogged steps may happen before each line. The default is `0`.

## Run lifetime

- Write the runs fresh on each test run: remove `.model-runs/` before the tests start.
- Commit no run.
- A failed test drops its run (the finalizer above writes only on success).
- A retried test keeps only its last attempt: name the run from the test name and sample index, so each attempt overwrites the same file.

## The `drift` command

Run it from the package root:

```text
node <this skill>/scripts/model-runner.mjs drift [--json]
```

For each `.model-runs/<flow>/*.jsonl`, it finds the Model `<flow>.proof.ts` or `<flow>.tla` + `<flow>.cfg` below the package root and runs `everystate conform -json -hidden <N> -trace <run> <Model>`. Each run gets one verdict:

- **conforms**: everystate exited 0.
- **mismatch**: everystate exited 20. The report gives the mismatching line, the nearest Model step, the steps the Model allows there, and a Trace Diagram.
- **error**: any other outcome, including a time limit, a crash, too many candidate states, a run that breaks an Invariant, and a run with no Model of its name. An error is never a pass.

A Model with no Recorded Runs reports **no Recorded Runs**: neither a pass nor a failure.

**Advisory mode**, the current default: the runner report and the CI job summary (the file in `GITHUB_STEP_SUMMARY`) show each mismatch with its line and Trace Diagram; nothing is posted on the pull request; `drift` exits 0. **Blocking mode**, the default after the pilot: a mismatch or an error makes `drift` exit 1.

## CI

Run `drift` in the same CI job as the tests that write the runs, as the step right after them. Each shard then checks only the runs that it wrote, and no artifact moves between jobs.

```yaml
- run: rm -rf .model-runs && bun run test --shard=${{ matrix.shard }}/${{ strategy.job-total }}
- run: node .agents/skills/model-checking/scripts/model-runner.mjs drift
```
