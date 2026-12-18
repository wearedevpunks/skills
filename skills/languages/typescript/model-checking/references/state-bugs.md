# State Bugs

The code-first intake of `model-checking`: sweep code for Implicit State Machines and turn each suspect into a Lead. Source of the idea, rewritten for HI: [`statelyai/skills` `references/state-bugs.md`](https://github.com/statelyai/skills/blob/main/skills/stately/references/state-bugs.md).

A **State Bug** is a failure that needs a named state plus an event or a sequence of events. Test it like this: if the code is correct for one call on clean state, and goes wrong only after a prior event, an interleaving, or data left by a prior run, the failure is a State Bug. A crash on bad input to one clean call is an ordinary bug.

## Sweep

1. **List** each Implicit State Machine in scope: flags (booleans that together stand for one lifecycle), statuses (enum or string fields), storage (rows, files, keys, caches that one run writes and a later run reads) and queues (jobs, messages, retries, timers). Done when each one has every writer and reader cited by `path:line`.
2. **Match** each one against the nine kinds, then run the absence checks. Done when each suspect is a Lead in the Lead Ledger; a suspect that fits two kinds gets one Lead, under the kind of its root cause.
3. **Close** each Lead as the Lead Ledger section of `SKILL.md` says. Done when no Lead is open.

## Nine kinds

The **Kind** column of the Lead Ledger uses these names exactly.

| Kind | Look for |
| --- | --- |
| impossible states | Values that the product forbids together can coexist: `isLoading` with `error`, `status: "done"` with `pendingJob`, a selected id of a deleted row, a `succeeded` run whose result was never saved. N booleans for one lifecycle give 2^N combinations. |
| unchecked transitions | A write sets a status without reading the current one, or a diff deletes that read. Only the UI blocks an event, and a double click, a second tab or a retry sends it anyway. A blind overwrite erases a value that another writer set. |
| unhandled states | A new status, enum member or message type that some `switch`, lookup map, filter, label, serializer or permission check does not list, or that a `default` branch handles as a different state. |
| stuck states | A busy, lock or loading value that an error, early return, cancel, timeout or unmount leaves in place. A wait with no timeout. An error with no way out except a reload. A retry with no limit. |
| event order | Duplicate deliveries, late arrivals after the phase closed, reversed pairs, two starts that overlap. An old response that lands after a new one and wins. A snapshot of ids that goes stale before use. Batching or deferral that drops or reorders updates. |
| check then act | A read of a phase, then an `await`, callback, message, unlock or commit, then a write based on the old read. No generation, request id or owner comparison after the boundary, so a result reaches the wrong owner or attempt. |
| stale copies | A stored value that other state determines, with one writer that does not refresh it: a cache, mirror, counter or index out of step with its source; an optimistic update that stays after the request fails; two modules that compute one phase from different inputs. |
| lifecycle order | Use before start, use after close or unmount, teardown that never runs. A timer, subscription, listener, promise or child process that survives its phase and writes into the next. Start and stop paths that interleave. Startup, recovery, reconnect and shutdown order. |
| stored state | Persisted data that new code reads with no migration or version check. A reload that restores an in-flight phase, such as a lock of a dead process. A crash that separates a state write from its side effect. A per-item write loop with no transaction or checkpoint. A reused row, key or file with old content, or an old version that readers can still pick. |

## Absence checks

Most missed State Bugs are lines that nobody wrote. Find them by comparison, not by reading the diff alone:

- **Exits:** for each function that sets a flag, lock, status, counter or resource, list every way out (return, early return, throw, rejected `await`, `catch`, cancel, timeout, unmount). Each one must restore the value. A reset in `finally` covers all of them; a reset as the last line covers only the main path.
- **Writers:** for each value, list its writers side by side with their extra calls (persist, emit, invalidate, revision bump, acquire and release). A writer that omits a call the others make is a Lead.
- **Fallbacks:** for each error that the code catches, logs and continues past, name the end state the flow then reaches. A success state without the work's result is an impossible-states Lead, even when a comment calls the fallback intended.
- **Pairs and inverses:** each path that does one half of a pair (add/remove, open/close, increment/decrement) also does the other half; each undo removes all that its forward step wrote.
- **New paths:** a new route to an old job (a bulk version, a fast path, another entrypoint) repeats every effect of the old route.
- **Suspensions:** for each `await` that resumes into a shared write, list what can happen during the wait: the same operation again, a reset, a reconnect, a new attempt, the last consumer leaving. Each one that the resumed code cannot detect is its own Lead; in the Model, it is an action that is enabled during the wait.
- **Cases:** a new status value must appear at every branch that names its sibling values.

## Evidence

A source finding has all five items below; a Lead that lacks one closes as a grill question:

- **State:** the phase or combination, with the variables that store it.
- **Event:** the trigger.
- **Sequence:** numbered steps, each with `path:line`, from an entrypoint that an outside actor (user, client, scheduler, peer) can call.
- **Acting line:** where the code writes or acts without the check, reset or extra call it needs.
- **Consequence:** the end result for the user, the data or the system.

A step that depends on unread code (another module, a framework guarantee, a delivery contract) is assumed: cite its documentation, or close the Lead as a grill question.

## Clearing a Lead

A cleared Lead cites the blocking `path:line` that you read, for example a `finally` block with the reset, or an id comparison placed after the `await`. None of these is a blocking line:

- A disabled control: the handler still takes the event.
- Unlikely timing: retries, networks and users produce it.
- An existing test, unless it drives the same sequence.
- A single caller today: exported handlers, jobs and retries are callers too.
- A retry that recovers, unless you traced every effect running again.
- A safe event order: put the order in a Model; the Model Runner gives the verdict.
- A callee that handles it, unless you opened the callee.
