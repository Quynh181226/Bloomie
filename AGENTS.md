# Bloomie agent guide

## Start here

Before changing the project, read these files in order:

1. `docs/PROJECT_CONTEXT.md`
2. `docs/PROGRESS.md`
3. `docs/DECISION_SUMMARY.md`
4. `docs/HANDOFF.md`

These are short versions. Before working on an area, search `docs/DECISION_LOG.md`
for the decision IDs listed for that area and read those full rows, then read the
related business rules, SRS, user stories, and API sections. If a short version
disagrees with an official document, the official document wins. Do not read the
`docs/*_ARCHIVE_*.md` files at session start; open them only to look up history.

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

## Testing rules

- Take expected results from approved business rules, acceptance criteria, and
  decisions, never from current code behavior. If they are missing or conflict,
  ask the PO; do not invent a rule.
- Write the test first for money, stock, attendance, payroll, and permissions,
  and for every bug fix (reproduce, find the cause, add a regression test, fix).
- Never weaken, skip, or change the expected result of a test just to make it
  pass. Do not compute an expected value with the function under test.
- Use real PostgreSQL (existing Testcontainers setup) for transactions,
  constraints, and concurrency. Reuse existing tests and tools; ask before
  adding a test framework.
- Run only related tests while working; run the full suites once at the end.
- After each feature, give the PO a short manual checklist: account, URL, data,
  steps, expected result. Reuse scenarios in `docs/10-testing/test-cases.md`.
  After a whole business flow, give a cross-module acceptance scenario.
- Only the PO marks manual or acceptance tests as passed. Until then, report the
  feature as ready for manual testing, not as accepted.

## Working rules

- Never commit, push, or create a branch or git worktree on your own. The user
  does this themselves; only suggest a commit message. This overrides any skill
  or plugin (for example Superpowers) whose steps say to commit or branch: skip
  those steps and leave the changes uncommitted.
- Preserve the user's uncommitted changes and avoid unrelated edits.
- Keep business assumptions explicitly marked as assumptions or simulated data.
- Update `docs/PROGRESS.md`, `docs/DECISION_LOG.md`, or `docs/HANDOFF.md` only
  when the task materially changes project status, decisions, or handoff state.
  Record a new decision in full in `docs/DECISION_LOG.md` and add one line to
  `docs/DECISION_SUMMARY.md`. In `PROGRESS.md` and `HANDOFF.md`, update existing
  rows and remove finished items instead of appending a diary; keep them within
  the size limits stated at the top of each file.
- Verify code changes with the smallest relevant checks and report what was run.
