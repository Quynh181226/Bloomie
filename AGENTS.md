# Bloomie agent guide

## Start here

Before changing the project, read these files in order:

1. `docs/PROJECT_CONTEXT.md`
2. `docs/PROGRESS.md`
3. `docs/DECISION_LOG.md`
4. `docs/HANDOFF.md`

Treat `docs/_legacy-do-not-touch/` as read-only source material. Do not edit,
move, rename, or delete anything in that directory.

## Project shape

- Product: retail management for small fashion and cosmetics stores.
- Client: Expo + React Native + TypeScript for web, iOS, and Android.
- Backend: Java 21 + Spring Boot 3 microservices.
- Data: PostgreSQL.
- UI workflow: Google Stitch designs inform the implemented Expo UI.
- The repository is currently documentation-first. Do not invent application
  code or infrastructure before the relevant architecture decision is approved.

## Expo guidance

When an Expo project exists, treat the documentation matching the installed
Expo SDK as the source of truth. Run `npx @expo/agent-cli docs:sync` from the
Expo app directory and search the directories it prints before relying on
memory for Expo APIs.

For an existing Expo app that has not been prepared for agents, run
`npx @expo/agent-cli agents:setup` from the app directory and review every
changed file before keeping it.

Use the Expo MCP server for current Expo documentation and authenticated Expo
Services data. Never place Expo access tokens, OpenAI keys, or other secrets in
the repository.

## Stitch guidance

Use the Stitch MCP server when a request concerns screens, flows, components,
visual variants, or design systems. Translate approved Stitch output into
maintainable Expo components that follow the project's requirements and
decisions. Do not treat generated UI code as automatically production-ready.

The Stitch API key must come from the local `STITCH_API_KEY` environment
variable. Never write the key into project files, logs, prompts, or commits.

## Working rules

- Preserve the user's uncommitted changes and avoid unrelated edits.
- Keep business assumptions explicitly marked as assumptions or simulated data.
- Update `docs/PROGRESS.md`, `docs/DECISION_LOG.md`, or `docs/HANDOFF.md` only
  when the task materially changes project status, decisions, or handoff state.
- Verify code changes with the smallest relevant checks and report what was run.