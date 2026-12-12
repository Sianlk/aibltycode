# Project engineering rules

- Keep Tech Sprint self-contained in its page and pure `src/lib/techSprint.ts` helpers; it must not change curriculum or account progress.
- Tech Sprint is default-off; query-based previews work only on local development and numbered draft preview hosts, never the public host.
- Store Tech Sprint practice and streak locally only, as explicitly requested; never connect its score to server-managed rewards.
- Use Node-based Vitest tests for pure learning rules without adding test dependencies; check interface behaviour with the existing Python browser tooling.