# Host Binding

The only file of this skill that names host tools. Each table maps a
Capability to the host's tool and its known failure modes. The Charter names
the host a run uses.

When a non-core Capability is missing (watch a PR, ask a secret), the
Orchestrator reads the PR state at each Listen event, or lists the secret as a
Needs-you access item. When spawn or send is missing, the host cannot
orchestrate: Intake records `go_solo`.

## T3 Code

The host on a developer machine.

| Capability | Tool | Notes and failure modes |
| --- | --- | --- |
| spawn a thread in a project with a brief | `t3_thread_launch` with `projectId`, `workspaceStrategy` (worktree, base ref), `modelSelection` and `message` | Starts with only its brief, no history. Returns `status: "preparing"`. Worktree provisioning can fail (for example a git credential error) with no signal to the sender; later sends queue and never run. The Start check catches it. `modelSelection` needs `instanceId`. |
| fork a thread | `t3_thread_transfer` with `action: "fork"` | The fork keeps the source's full history and project. |
| send a line to a thread | `t3_thread_send` with `mode: "auto"` | `steer` and `restart` fail on an idle thread. A Track's line reaches the Orchestrator as a user turn prefixed `[T3 Code: the agent in T3 thread "<id>" sent this message, not the user.]`. Top-level threads never wake their parent on completion; only these lines do. |
| send a line to another run | `t3_thread_send` with `mode: "auto"` to the Thread of the Siblings row or Track row, text in the [Relay Envelope](#relay-envelope) | The T3 prefix names the sending thread; it must match the Thread of the row that the envelope's sender names. |
| read a thread | `t3_thread_read` | Page with `afterPosition`; `activity` view shows provisioning errors. |
| read a thread's live state | `t3_thread_list` with `projectId` | One call lists every Track of a project: `status` (`running` is an active run; `completed` is an ended turn), `latestRunId` and `updatedAt`. An ended Track turn sends nothing, so only this read shows it. |
| run a Worker that wakes the Orchestrator | `delegate_task` | Completion arrives as a "Delegated task … [completed]" user turn. From a home project that is not a git repository, it cannot open a worktree or run in another project ("A local task runs in this thread's project"; "Unable to resolve the parent checkout commit"): code Workers belong to the owning Track. |
| watch a PR | `watch_pull_request` | Updates arrive as "Update on pull request #N" user turns until merge; `unwatch_pull_request` before settling. |
| ask the human for a secret | `request_secret` | A private card; the value never enters the chat. |
| settle a thread | `t3_thread_organize` | Archives finished threads. |

Messages queue while the Orchestrator's turn runs and arrive after it ends; a
blocking question dialog holds them all.

Secret stores seen with this host: a Vaultwarden CLI vault, `$secrets-cli`
project envs, and the deploy platform's env manager. The Charter names the
run's own.

## Factory

The host of a Factory Run. The run's VM has its own T3 server: inside the
run, every Capability uses the [T3 Code](#t3-code) table. Between Factory
Runs, the relay is the only path.

| Capability | Tool | Notes and failure modes |
| --- | --- | --- |
| send a line to another run | `factory_send_message(run, text)` on the run-scoped MCP, `run` = the Run of the Siblings row or of the Remote Track, text in the [Relay Envelope](#relay-envelope) | The factory persists the message and writes one `run_events` row before it acknowledges. While the target run is gated and its VM is stopped, the message stays unread and arrives when the VM runs again. After the run's end state its run token is revoked and the call gets nothing. |
| receive a line from another run | the factory delivers it into the Orchestrator thread as a user turn | The envelope names the sender; the factory's `run_events` row is the record. |
| adopt a Remote Track | send the adopt brief as a `brief` line through the relay to the Delivery Run | The Remote Track sends its Track lines back as `track-line` lines through the same relay. |
| read a Remote Track's live state | none across VMs | Its newest relayed line and its send time stand in; Listen gives the `remote` verdict. |
| settle a Remote Track | none | The Remote Track is its own Factory Run; the factory settles it. |

## Relay Envelope

Every line between two runs, on any host, is one envelope line:

```text
[<kind>] from <from-run> to <to-run>[/<track>] at <send time>: <text>
```

`<from-run>` and `<to-run>` are Ledger Run values. `/<track>` names a Track
of `<to-run>` and appears only on a Track command. `<send time>` is the
sender's ISO time; Listen judges the line by it.

| Kind | From → to | Use |
| --- | --- | --- |
| `overlap` | Orchestrator → Sibling Orchestrator | The shared overlap and this run's Tracks in it. |
| `agreement` | Orchestrator → Sibling Orchestrator | One proposed deploy order or dependency, in the Ledger agreement form; the same text sent back accepts it. |
| `status` | Orchestrator → Sibling Orchestrator | A state change of an own Track that an agreement or a sibling dependency names, or the run's close. |
| `request` | Orchestrator → Sibling Orchestrator | A need in the sibling's scope; the sibling decides and routes it to its own Track. |
| `track-line` | Remote Track → its Orchestrator | One Track line under the brief. |
| Track command | Orchestrator → its own Remote Track | One of the command verbs below. |

**Command verbs:** `brief`, `run`, `restart`, `rebase`, `fix`, `need`,
`charter`, `park`, `resume`.
