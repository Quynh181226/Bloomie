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
- UI workflow: The approved Bloomie Figma file is the source of truth for the Expo UI.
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

## Figma guidance

Use the [Bloomie Figma file](https://www.figma.com/design/Gxcx9NkS91sXnssAhqgtny/Bloomie?node-id=2-5)
for screens, flows, components, variants, and design tokens. Locate the
matching frame and state before implementing maintainable Expo components.
Compare the running UI at the frame's viewport size with the approved design.
Report differences and flag conflicts with newer PO decisions.

If the file is inaccessible, identify any local references used and state
which frames remain unverified. Never store Figma passwords or access tokens
in project files, logs, prompts, or commits.

## Working rules

- Never commit, push, or create a branch or git worktree on your own. The user
  does this themselves; only suggest a commit message. This overrides any skill
  or plugin (for example Superpowers) whose steps say to commit or branch: skip
  those steps and leave the changes uncommitted.
- Preserve the user's uncommitted changes and avoid unrelated edits.
- Keep business assumptions explicitly marked as assumptions or simulated data.
- Update `docs/PROGRESS.md`, `docs/DECISION_LOG.md`, or `docs/HANDOFF.md` only
  when the task materially changes project status, decisions, or handoff state.
- Verify code changes with the smallest relevant checks and report what was run.
