# Project Reconstruction

Shared reference for every skill that reconstructs an existing project's current
state from its code, docs and backlog. It holds the Project Map step and the
Discovery Depth rules. The loading skill owns the steps before and after it.

## Project Map step

Build and persist the Project Map before asking any person a question. Gather
its evidence under the [Discovery Depth](#discovery-depth) rules.

Write it to:

- `<wiki-root>/content/docs/project/onboarding/project-map.md`

The Project Map must include:

- feature and UX flows
- operator/developer workflows and commands
- app, package, and code paths for each flow
- docs and backlog sources for each flow
- integrations and data boundaries
- contradictions and missing evidence
- candidate spec groupings

**Complete when:** the Project Map file holds every item above and is persisted
before the first question to a person.

## Discovery Depth

Inspect entrypoints, routes/pages, commands, API handlers, schemas/models, tests, config/env examples, and existing docs.

Do not deep-read every implementation file by default. Deep-read implementation files only when needed to explain a flow, resolve a contradiction, or map a data boundary.
