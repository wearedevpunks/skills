# hi-cli Commands

The command is `hi`; `hint` is an alias. The npm package remains `@punks/cli`. This reference describes CLI 6.0.0 and newer.

## Terms

- **Registry:** the public, versioned source of every Baseline. Default URL `https://api.harness-intelligence.devpunks.com/r`; override with `HI_REGISTRY_URL` or the `registry` field in `.devpunks/settings.json`. The CLI sends no credential.
- **Baseline:** one immutable Registry version, named `YYYY.MM.DD-<short sha>`. The catalog `latest` pointer names the newest one. Each Baseline declares a compatible CLI range.
- **Registry Item:** one named bundle of files in the Registry. A Pack selects Registry Items.
- **Project settings** (`.devpunks/settings.json`): intent only. Packs, `lint.scopes`/`lint.exclude`, providers, required tools, `commitGate`, optional `registry`. A human, `hi init`, or the agent on request writes it. `hi update` writes only `packs`: the one-time migration rewrite, and newly detected Packs.
- **Installed Record** (`.devpunks/installed.json`): written only by the installer, last. Installed Baseline, Recorded Shape (workspaces excluding the wiki root, Pack ids, detected technologies, wiki root), `detectedPacks` (the Packs detection proposed on that run), Registry Items, path-to-item map, added devDependencies, failed links. It contains no content hash.
- **Managed Artifact kinds:** a **Copied Artifact** is written verbatim and overwritten on update. A **Built Artifact** is rendered from a template, Project settings, and the Recorded Shape, and re-rendered on update. An **Authored Artifact** is written once when absent and never compared or overwritten. `AGENTS.md` starters, `.agents/subagents/manifest.mjs`, `.codex/config.toml`, and Project Skills are Authored. The Registry installs no wiki; wiki setup belongs to the project.
- **Project Skill:** a skill under `.agents/skills/<id>` that no Registry Item provides. The installer never removes, compares, or overwrites it.

## `hi init`

Use once per repository, or again to reconfigure settings. Flags: `--yes`, `--json`. It needs network access.

1. Fetch the catalog and check the CLI range. When the Registry is unreachable or the range refuses the CLI, it writes nothing.
2. Detect the repository once and propose Packs and Software Scopes (TypeScript workspaces, excluding the wiki root and a monorepo root).
3. Propose providers from the git remote; `hi init` proposes no default backlog provider; the operator picks one. A re-run pre-fills from existing settings; an empty backlog project URL answer clears a stored URL.
4. Confirm interactively only on a TTY without `--yes`; otherwise accept the proposal, including the proposed Software Scopes.
5. Run the update pipeline in init mode. It writes `.devpunks/settings.json` only after merge-target validation, so a refused, unavailable, or invalid-target run writes nothing.

At `hi init`, detection only proposes. Later, `hi update` adopts newly detected Packs (see below). A detected Pack that is not in settings `packs` is information, not drift. Exit code: 0 only when the Baseline is applied; 1 for `partial`, `refused`, or `unavailable`.

Skills that exist before Harness under `.claude/skills`, `.codex/skills`, `.cursor/skills`, or `.opencode/skills` move to `.agents/skills/<id>` as Project Skills and stay reachable through the harness links.

After `init`, follow the Init branch in [post-command-flow.md](post-command-flow.md).

## `hi update`

Use to install or refresh the latest Baseline. Flags: `--yes`, `--json`. It never prompts.

The pipeline runs in this order:

1. Fetch the catalog. If the running CLI is outside the Baseline's CLI range, write nothing and report the required range; run `hi upgrade`.
2. Plan, in memory, the migration of an older manifest-based repository that has no `installed.json` (see [Migration of older repositories](#migration-of-older-repositories-historical-files)).
3. Detect the Packs. From CLI 6.2.0, a Pack detected now that the previous Installed Record's `detectedPacks` does not list (for example after the repository adds `expo`) is added to settings `packs` and reported in `adoptedPacks`. A Pack removed from settings by hand stays removed. A record without `detectedPacks` adopts nothing on that run. Then resolve the Packs in settings to Registry Items.
4. Plan every path. Validate that every JSON or YAML merge target parses and is not a symlink. One invalid target stops the run before any write. Only then write settings (`hi init`'s selection, the migration rewrite, or adopted Packs) and the migration's skill moves and deletions.
5. Write Copied Artifacts (identical content is `skipped`), render Built Artifacts, write absent Authored Artifacts, apply merges (a rewritten file keeps its mode), create symlinks, add required workspace devDependencies and remove stale ones, remove stale Copied Artifacts and report stale Authored Artifacts.
6. Write the Installed Record last.
7. Run managed lint on the real repository when Software Scopes exist. Lint findings do not change the update exit code.
8. Report one row per path.

Rules to know:

- Without `--yes`, a locally edited Copied Artifact is kept (`kept`). If the Baseline also changed it, the run is `partial` (exit 1) and says to run `hi update --yes`. With `--yes`, the edit is overwritten and reported (`overwritten-local-edit`); git keeps the local version.
- When devDependencies change, the package-manager install runs once with `--ignore-scripts` (`dependencyInstall`). When the Commit Gate adds `lefthook`, the report prints a hint to run `node .agents/scripts/activate-git-hooks.mjs`, then `hi commit-gate verify`. `hi init` and `hi update` also run that Hook Activation script once; with settings `commitGate: "disabled"`, `hi update` runs the Commit Gate Opt-Out instead (removes the Managed Hook Script `.githooks/pre-commit` when its digest matches, unsets `core.hooksPath` only when it is `.githooks`, and keeps an old `.git/hooks/pre-commit`).
- Authored Artifacts are never overwritten, with or without `--yes`.
- Without `--yes`, a stale Copied file with a local edit is kept, reported `stale-reported`, and stays in the Installed Record.
- `hi update` runs no post-install command and patches nothing in `node_modules`. Managed lint runs Effect rules through `effect-tsgo oxlint` when `@effect/tsgo` 0.59.0 or later is installed. An older Baseline item's `postInstall` key is ignored.
- A Project Skill whose id a Registry Item now provides is renamed to `.agents/skills/[DEPRECATED] <id>`, the Registry skill installs under the original id, and the rename is reported.
- A stale devDependency is removed only when no first-party source in that workspace imports it; otherwise it is kept and reported.
- A symlink that cannot be created is reported with its path and target. No copy is made. The next update retries.
- The harness agent files under `.claude/agents`, `.codex/agents`, `.cursor/agents`, and `.opencode/agents` are Built from `.agents/subagents/manifest.mjs` by the Harness Adapters. Edit the manifest (self-contained, no relative imports), then run `hi update`.
- A failed or interrupted run converges when you run it again.
- Exit code: 0 only when `status` is `applied`; 1 for `partial`, `refused`, or an unavailable Registry. Lint findings never change it.

Row actions: `written`, `skipped`, `overwritten-local-edit`, `created`, `kept`, `merged`, `merge-reported`, `linked`, `link-failed`, `dependency-added`, `dependency-removed`, `dependency-kept`, `removed`, `stale-reported`, `moved-project-skill`, `renamed-project-skill`, `migrated-deleted`, `migrated-skipped` (a migration path whose parent resolves outside the repository is skipped, never followed). The report also has `mode`, `status` (`applied`, `partial`, `refused`), previous and applied Baseline, `lint` (`passed`, `findings`, `failed`, or `skipped`), `dependencyInstall`, `failedLinks`, `requiredTools`, `adoptedPacks`, `refusal`, and the migration summary.


## Migration of older repositories (historical files)

The first `hi update` in a repository that has `.devpunks/scaffold-manifest.json` and no Installed Record migrates in the same run. The migration is planned in memory and applied after merge-target validation. A Copied file whose raw bytes differ from the sha256 the old manifest recorded is a local edit and is kept unless `--yes`. The migration copies the old selected Packs into settings `packs` once, builds the Recorded Shape, moves `.devpunks/pre-existing-skills` into `.agents/skills` as Project Skills, keeps every Authored Artifact, and deletes the old files: `scaffold-manifest.json`, `harness-projection-receipt.json`, `context-plan.json`, `specs/lint/assets.json`, `commit-gate-lifecycle-receipt.json`, `required-tools.json`, `specs/subagents/manifest-spec.json`, the `replaced-scaffold` and `replaced-skills` archives, `.devpunks-cache/`, `.agents/scripts/sync-subagents.mjs`, and `.agents/scripts/harness-projection/`. Each deletion is a report row. There is no separate migrate command.

## `hi diff`

Use to see drift without writing. Flag: `--json`.

It compares each managed path three ways: local bytes, the Registry Item at the installed Baseline, and the Registry Item at the latest Baseline. It writes nothing. Offline, it works from the download cache at the installed Baseline.

| Class | Meaning | Usual action |
| --- | --- | --- |
| `update-available` | Local matches the installed Baseline; the latest Baseline differs. | `hi update`. |
| `local-edit` | Local differs from the installed Baseline; upstream is unchanged. | Keep the edit, or restore it with `hi update --yes`. |
| `conflict` | Local edit and an upstream change on the same Copied Artifact. | Decide; `hi update --yes` overwrites and git keeps the local version. |
| `shape-drift` | A Built Artifact renders differently with the current repository shape (for example, a new workspace). | `hi update`. |
| `missing` | A recorded path is absent, or a scope's `tsconfig.json` lacks a required language-service plugin (`merge` row). | `hi update` recreates the path or adds the plugin entry. |
| `stale` | Output no longer matches its input, for example harness agent files after a `manifest.mjs` edit. | `hi update`. |
| `link-failed` | A recorded symlink is missing or could not be created. | Fix the filesystem cause, then `hi update`. |

Copied Artifacts compare after normalizing line endings and trailing whitespace only. Authored Artifacts are never byte-compared. Exit code: 1 when any row is not current; information rows never change it.

## `hi check`

Use as the cheap read-only status. Flag: `--json`.

It fetches only the root catalog, compares the installed Baseline with `latest`, checks the CLI range, and checks the tools in settings `requiredTools`. It reads `installed.json` and settings, plus the lint `selection.json` and the selected scopes' tsconfigs for `tsconfigPluginFindings` (advisory, as `dependencyFindings`). It returns `status`:

| `status` | Meaning |
| --- | --- |
| `current` | The installed Baseline is `latest`. |
| `update-available` | A newer Baseline exists. |
| `unavailable` | The Registry could not be reached. The output names the installed Baseline. Drift is unknown, not absent. |
| `not-installed` | No `.devpunks/installed.json`. |

`hi check` does not run the Drift Check. Use `hi diff` for per-path drift. Exit code: 0 for all four statuses; 1 only when a local state file cannot be read.

## `hi tools ensure`

Use to install or refresh the external tools named in settings `requiredTools` and in the installed Registry Items. This command may mutate global or external tool installations. Manual platform CLIs such as `gh`, `az`, and `glab` are validation-only; the command does not upgrade them.

Report each failed tool with the exact failed command or recovery guidance from the result. Do not convert a tool failure into settings or update work.

## `hi commit-gate verify`

Use after Hook Activation (`node .agents/scripts/activate-git-hooks.mjs` sets `core.hooksPath` to `.githooks`) to verify the live Managed Hook Script, lefthook dependency, lockfile, and configuration. It only observes and writes no file. It passes only for the `managed` state: `core.hooksPath` is `.githooks` and the `.githooks/pre-commit` digest matches the shipped script. `inactive` (`core.hooksPath` unset) names the activation command. `other` (another hook path, such as `.husky`, or an edited script) means another hook manager owns the hook; never override it. A warning `commit-gate-inert-hook` names an old `.git/hooks/pre-commit` that Git ignores; do not delete it unless the user asks.

## `hi report`

Use to submit reusable Harness friction for GitHub-backed maintainer triage. Reports are for shared Harness, docs, tooling, skill, or workflow issues, not ordinary project backlog.

Before submitting, activate `$retro` scoped to only the issue the user wants to report: read only the session moments for that report area, and put its findings into `--steps`, `--expected`, and `--actual` instead of proposing project-environment fixes.

Include `--type`, `--severity`, `--area`, `--skill-pack`, `--command`, `--expected`, `--actual`, `--steps`, and `--labels` when applicable. Success requires a returned GitHub issue URL.

## `hi upgrade`

Use to update the installed CLI executable through its detected global package manager. Use `--tag next` for prerelease channels, `--force` to reinstall the selected tag, and `--json` for structured output.

The command bypasses package-manager minimum-release-age gates for the selected CLI release. Startup update checks remain advisory and do not replace `hi upgrade`.

## `hi operator status`

Report global and project `hi-cli` installations plus legacy `dp-cli` installations without changing them.

With CLI 5.0.1 or newer, each install or update command resolves the newest canonical shared-skills `main` revision once and verifies installed files against that source content. Report and use the exact revision returned by the command. On CLI 5.0.0 or 4.x, run `hi upgrade` before requesting the newest operator skill.

## `hi operator install`

Install the global copy when absent and verify its files against the revision resolved for this command.

## `hi operator update`

Update every detected global or project `hi-cli` copy and verify its files against the revision resolved for this command.

## `hi operator migrate`

Verify replacement `hi-cli` copies before removing detected legacy `dp-cli` copies.

Operator writes require Skills CLI 1.5.20 or newer. After successful install, update, or migration, reload or reactivate `$hi-cli` before relying on its instructions.

`hi skills rename` is a deprecated compatibility alias for `hi operator migrate`.

## Retired commands

`hi scaffold` is retired into `hi init`. `hi ensure` is retired; run `hi init` again to reconfigure settings. `hi update --check` and `--write` are retired; use `hi check` or `hi diff` to inspect and `hi update` to apply.
