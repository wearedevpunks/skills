# Devpunks Skills

The public Devpunks skill library. The Harness Intelligence CLI (`hi`) installs these skills as part of its Registry Baseline.

## Read-only mirror

This repository is a read-only mirror. Devpunks maintains the skills in the Harness Intelligence source repository. Each Baseline release syncs the skills here as one commit, `sync from harness-intelligence <sha>`, where `<sha>` is the source commit.

Do not open pull requests here. A workflow closes them automatically, and the next sync replaces any change. To report a problem or ask for a change, open an issue in this repository.

## CLI entrypoints

Install the two CLI entrypoint skills by hand with the Skills CLI:

```bash
npx skills add https://github.com/wearedevpunks/skills/tree/main/skills/agnostic/cli/hi-cli --skill hi-cli --global --yes
npx skills add https://github.com/wearedevpunks/skills/tree/main/skills/misc/secrets-cli --skill secrets-cli --global --yes
```

- `hi-cli` is the entrypoint for `hi`/`hint`: setup, `hi update`, `hi report`, `hi upgrade`, and the `.devpunks/` artifacts after a command.
- `secrets-cli` is the operator skill for the `secrets` executable.

The CLI installs the other skills. Do not install them one by one.

## Structure

- `skills/agnostic/*`: packs for all stacks, such as planning, research, frontend, docs, quality, and subagents.
- `skills/phases/*`: lifecycle phases, such as requirements, delivery, debugging, review, and docs ingest.
- `skills/frameworks/*`: packs for one stack, such as Better Auth, Effect, Elysia, Next.js, tRPC, and Turborepo.
- `skills/languages/*`: language packs, such as Python and TypeScript.
- `skills/misc/*`: focused operational workflows that have no stack or lifecycle phase.

Each skill has its own `SKILL.md` and its local references, templates, scripts, and assets. The folder follows the main domain of a skill, so some packs share skills from other folders.
