# Project engineering rules

- Keep Tech Sprint self-contained in its page and pure `src/lib/techSprint.ts` helpers; it must not change curriculum or account progress.
- Tech Sprint is default-off; query-based previews work only on local development and numbered draft preview hosts, never the public host.
- Store Tech Sprint practice and streak locally only, as explicitly requested; never connect its score to server-managed rewards.
- Use Node-based Vitest tests for pure learning rules without adding test dependencies; check interface behaviour with the existing Python browser tooling.
- Catalog practice only uses validated quizzes from the resolved lesson and already-taught steps; exclude generic scaffolds and wrong-module lookups instead of fabricating content.
- Keep optional catalog review storage separate from existing mastery and server progress; learners explicitly choose scheduling and may postpone or remove reviews.
- Gate catalog previews to draft/local hosts and existing lesson enhancements behind a default-off flag or draft-tab switch; do not modify authentication to preview.
- Keep console-game upgrades behind the private-host query/tab gate; preserve registered IDs and do not write account rewards in previews.
- Keep Relay mission rules pure in src/lib/relayGame.ts and Canvas rendering decorative with equivalent DOM controls; pause hidden rendering and clean up frame requests and observers.- Keep /practice rules pure in src/lib/practiceMissions.ts and practiceSql.ts (parsed subset, no eval, no network, local-only progress); gate it to draft/local hosts or VITE_PRACTICE_HUB_ENABLED so a plain Vite build needs no hosted service.

- Keep /practice review state additive under its own versioned key (src/lib/practiceMemory.ts); never rewrite or re-version the existing progress save, so earlier saves keep loading.
