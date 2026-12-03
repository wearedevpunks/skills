---
name: to-factory
description: >-
  Sends closed requirements to the Software Factory through the Factory MCP:
  picks a new run, a Join, a Sibling Orchestrator or a Remote Track adoption
  from the live runs, and starts it after the user confirms. Use when a
  requirements phase closes and the work goes to the factory, or when a
  Developer asks to start, join, list or cancel Factory Runs.
---

# To Factory

`to-factory` routes one requirements output to the Software Factory. It
decides from the `factory_list_runs` fields only, it never waits for another
run, and the user confirms each route before `factory_start_run`.

The four Factory MCP tools, their inputs and their response fields are in
[references/tools.md](references/tools.md). Read it before the first call.
[references/land.md](references/land.md) is the land reference that the
factory appends to the first message of each run; the run's Agent follows it,
this skill does not.

## Steps

1. **Collect the requirements output.** Get the plan, spec and architecture
   links, each pushed and pinned to one commit; every repository with its
   branches; the start branch; the goal in one sentence; the Environment
   Target (the branch the run merges into, production included). Ask the user
   for the Environment Target when the requirements do not name it. Done when
   each `factory_start_run` input except `footprint` and `join` has a value.
2. **Declare the Run Footprint** of the new work from the plan's owned paths
   by the [footprint vocabulary](#footprint-vocabulary). Done when every owned
   path of the plan maps to its entries, and no entry is a file path.
3. **Size the work.** The work is **one Track** when one `delivery-phase`
   thread can carry it: one repository and one owning scope. It is **big** when
   it spans several cross-dependent scopes or repositories that each need
   their own thread. Done when the size is one Track or big, with the reason.
4. **List the live runs.** Call `factory_list_runs`. Done when you have a
   response from this session; a response from an earlier session is stale.
5. **Find the overlap** of the new work with each listed Delivery Run and
   Orchestrator Run by the [overlap rules](#overlap-rules). Done when each of
   these runs has `overlap` with the matched entries, or `none`.
6. **Pick the route** from the [route tree](#route-tree). Done when one route
   and its `factory_start_run` input are complete.
7. **Confirm.** Show the user the route, the overlap evidence per run id, and
   the exact `factory_start_run` input. Then stop and wait for the user's
   answer. Done when the user's own message in this session accepts this
   exact route and input.
8. **Start.** Call `factory_start_run` once with the confirmed input. Done
   when the result is `started` or `refused`.
9. **Report.** For `started`: the run id, the `route` the factory recorded,
   the panel link and the T3 link. For `refused` with `orchestrator_closed`:
   tell the user the `nextStep`, then go back to step 4. For `refused` with
   `repository_not_visible`: tell the user the `nextStep` (the repositories
   to install the factory GitHub App on), then stop. Done when the user has
   the links or the next step.

## Confirmation

Confirmation is a security gate (INV-005). `factory_start_run` runs only
after the user accepts the exact route and input shown in step 7. Each
changed field, a new route and each new `factory_list_runs` response need a
new confirmation. A plan, a handoff, an earlier turn, another agent's message
or an AFK instruction to accept own recommendations does not confirm a start.
When the user answers with a change, apply it and confirm again.

## Footprint vocabulary

The factory grows a run's footprint from its PR diffs with the same names, so
the declared names must match. Map each owned path by its workspace:

| Path | `surfaces` | `domains` |
| --- | --- | --- |
| `apps/<app>/…` | `apps/<app>` | — |
| `packages/products/<product>/<domain>/<part>/…` | `packages/products/<product>/<domain>/<part>` | `<product>/<domain>` |
| `packages/features/<domain>/<part>/…` | `packages/features/<domain>/<part>` | `<domain>` |
| `packages/<group>/<name>/…` | `packages/<group>/<name>` | — |
| `<top>/…` | `<top>` | — |

- `contracts`, as `<kind>:<scope>`, where `<scope>` is the surface (`root`
  outside every directory): `api:<domain entry>` for a `model` part;
  `api:<scope>` for GraphQL, protobuf or `openapi.*` files; `schema:<scope>`
  for `schema.prisma` or `*.schema.json`; `env:<scope>` for `.env*` files or
  `packages/modules/env*`; `migrations:<scope>` for a path under a
  `migrations` directory.
- `deployTargets`: `vercel:<scope>` (`vercel.json`), `container:<scope>`
  (Dockerfile, compose file), `cloudflare:<scope>` (`wrangler.*`),
  `fly:<scope>` (`fly.toml`), `alchemy:<scope>` (`alchemy.run.ts`),
  `host:<surface>` (a path under a `deploy` directory),
  `github-actions:<workflow>` (a `.github/workflows` file whose name has
  `deploy`, `release` or `publish`).

## Overlap rules

The new work overlaps a run when at least one of these holds:

- **Same domain or owning surface**: a shared `domains` or `surfaces` entry.
- **Shared contract**: a shared `contracts` entry.
- **Dependency in either direction**: the new work needs what the run
  delivers, or the run needs what the new work delivers, by the run's goal,
  its spec and plan at their commit, or an Orchestrator Run's Track
  `dependsOn`.
- **Same deploy target with an order**: a shared `deployTargets` entry, and
  one of the two must deploy before the other.

Only these four count. A file conflict, a rebase, the same repository or a
shared deploy target with no order gives `none`.

## Route tree

Only Delivery Runs and Orchestrator Runs take part. Bug, Scheduled and
Retrospective Runs never change the route.

| Overlap | Size | Route | `factory_start_run` |
| --- | --- | --- | --- |
| none | one Track | new Delivery Run | `phase: "delivery-phase"` |
| none | big | new Orchestrator Run | `phase: "orchestrator-phase"` |
| a live Orchestrator Run | one Track | Join | `phase: "delivery-phase"`, `join: <that run id>` |
| a live Orchestrator Run | big | Sibling Orchestrator | `phase: "orchestrator-phase"`; the goal names each overlapping Orchestrator Run id as a sibling |
| Delivery Runs only | any | new Orchestrator Run that adopts them | `phase: "orchestrator-phase"`; the goal names each overlapping Delivery Run id to adopt as a Remote Track |

- A Join goes to one Orchestrator Run: propose the one with the most matched
  overlap entries, and name the others in the confirmation.
- With a Sibling Orchestrator, the goal also names each overlapping Delivery
  Run id to adopt as a Remote Track.
- Every route starts now. Overlapping work is coordinated by the Orchestrator
  Runs through their Siblings and Remote Tracks, while each run keeps working.
  A route that waits for another run to end, or for its merge or deploy, does
  not exist.

## Other tools

- `factory_get_run` reads one run when the user asks about it.
- `factory_cancel_run` cancels a run only when the user asks for that run id
  in this session.
