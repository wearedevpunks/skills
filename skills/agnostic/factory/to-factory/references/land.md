## Land through the factory

This run lands its own work: you merge each of your pull requests into the
Environment Target named above, and into no other branch. In this run these
rules replace "the human merges" in your phase skill. The factory watches
each pull request, its checks and its deploys, and it alone settles this run.

### Before the pull request opens

1. Write the body with `$pr`. Fill Merge Danger: Door, Blast Radius, How to
   revert, Alignment (the diff against the spec and the ticket, and every
   Autonomous Decision of this run), Error detection and Risk.
2. Fill Evidence. When `verify-behavior` walks a path in a browser, attach
   the `agent-browser` recording of that walk and its before and after
   screenshots as durable links. Otherwise give the execution before and
   after.

### Merge Danger loop

A **fixable item** is one of: a `Missing:` Error detection, recorded tech
debt of this change, an open review finding, or missing or `Pending:`
evidence.

1. While fixable items remain, run a pass: fix them, push, and fill Merge
   Danger again from the new diff. Run at most three passes; count each pass.
2. After the loop, read Risk:
   - **High**: write a `Needs You` item that names the pull request, its
     Risk and the approval you need. Write it in your phase's durable state:
     the `blocker` field of `.devpunks/delivery/<goal>/handoff.md`, or a
     `gate` row in the Needs You table of the Orchestrator Track Ledger. Do
     not merge. The run goes `gated` for every Environment Target, and a
     human approves or rejects in the Factory Panel. Merge only after the
     factory tells you that a human approved.
   - **Low** or **Medium**: list each remaining fixable item in the pull
     request under Merge Danger, then land.

### Land

1. Watch the pull request until it is mergeable: required checks pass and no
   blocker remains.
2. Merge it into the Environment Target.
3. Wait for the post-merge pipelines of the Environment Target at your merge
   commit. When one fails, fix forward: a new pull request from the
   Environment Target through this same reference. Never revert.

The landing is done when every post-merge pipeline of your last merge commit
passes. Write your phase's handoff; the factory confirms the outcome and
settles the run and its T3 thread.
