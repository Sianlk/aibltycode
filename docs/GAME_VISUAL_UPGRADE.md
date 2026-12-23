# Private game upgrade: inventory and QA

## Scope

Inventoried GamePage before implementation: 32 registered IDs, one component per ID. Existing registered routes, game implementations, account progress and curriculum are retained. Only three titles opt into the new private preview; the remaining 29 are untouched.

## Title-by-title status

| Registered ID | Existing title | What changed |
|---|---|---|
| `typing` | Code Typing Practice | Untouched; no new shell or visuals. |
| `ordering` | Code Ordering Puzzle | Untouched; no new shell or visuals. |
| `speed` | Speed Challenge | Untouched; no new shell or visuals. |
| `pacman` | Pacman Coder | Untouched; no new shell or visuals. |
| `system-design` | System Design | Flagship: new fictional Beacon Relay game in private preview only. Three escalating playable network missions; original SystemBuilderGame remains unchanged when preview is off. |
| `complexity-arcade` | Complexity Arcade | Untouched; no new shell or visuals. |
| `pattern` | Pattern Master | Untouched; no new shell or visuals. |
| `structure-builder` | Structure Builder | Untouched; no new shell or visuals. |
| `flashcards` | Visual Mnemonic Cards | Untouched; no new shell or visuals. |
| `spaced-rep` | Spaced Repetition | Untouched; no new shell or visuals. |
| `debugging` | Bug Hunter | Shared shell only, not a new visual game scene. Original 20 code repairs retained; preview-only keyboard line input and wrong-line feedback. |
| `erd-builder` | ERD Builder | Untouched; no new shell or visuals. |
| `project-planner` | Project Planner | Untouched; no new shell or visuals. |
| `graph-visualizer` | Graph Explorer | Untouched; no new shell or visuals. |
| `use-case` | Use Case Diagrams | Untouched; no new shell or visuals. |
| `excel-master` | Excel Master | Untouched; no new shell or visuals. |
| `sql-query` | SQL Query Master | Untouched; no new shell or visuals. |
| `cybersecurity` | Security Challenge | Untouched; no new shell or visuals. |
| `ai-data` | AI & Data Science | Untouched; no new shell or visuals. |
| `game-dev` | Game Development | Untouched; no new shell or visuals. |
| `adaptive` | Adaptive Learning | Untouched; no new shell or visuals. |
| `voice-coach` | Voice Code Coach | Untouched; no new shell or visuals. |
| `puzzle-builder` | Code Puzzle Builder | Untouched; no new shell or visuals. |
| `lmc-simulator` | LMC Simulator | Untouched; no new shell or visuals. |
| `subnetting` | IP Subnetting | Untouched; no new shell or visuals. |
| `network-protocols` | Network Protocols | Untouched; no new shell or visuals. |
| `html-css` | HTML & CSS | Untouched; no new shell or visuals. |
| `number-systems` | Number Systems | Shared shell only, not a new visual game scene. Original 15 conversions retained; preview-only retry and no XP writes; accessible answer label. |
| `pc-builder` | PC Builder Lab | Untouched; no new shell or visuals. |
| `draw-io` | Diagram Master (Draw.io) | Untouched; no new shell or visuals. |
| `plantuml` | PlantUML Master | Untouched; no new shell or visuals. |
| `chatbot-builder` | Chatbot Builder Lab | Untouched; no new shell or visuals. |

## Flagship implementation

- Procedural Canvas 2D scene (not WebGL, not PS5 parity): perspective floor, distant racks, extruded devices, lighting, illuminated cables, moving signals, restored-state lighting and an offline relay visualization. Canvas contains no essential text or input. DOM device controls operate the actual graph over the scene.
- Mission 1: Uplink → Relay → Beacon, two cables. Mission 2: route through permission gate and relay, isolate the archive, three cables. Mission 3: gated primary and backup branches, five cables; validation removes Relay and proves the beacon remains reachable. Shortcut paths cannot win.
- Select two devices to add/remove a cable; cable-list removal also available. Tests provide specific repair feedback, unlimited penalty-free retries, optional hints, rebuild, level wins and a final three-skill recap with replay.
- Resolution capped at 1.25 pixel scale on narrow screens / 1.5 on wider screens; Economy uses 1.0 and a roughly 30 Hz draw target. No claim of adaptive GPU benchmarking or automatic frame-based quality selection.
- Pause and visibility events stop drawing and disable input. Unmount cancels animation frames, disconnects ResizeObserver, removes listeners and releases the backing bitmap. No textures, packages, services, downloaded assets or paid dependencies.
- Reduced-motion preference defaults to the accessible effects-off scene. User-selectable low effects and automatic Canvas-unavailable fallback keep the same real rules and controls.

## Skill references

- System Design / Beacon Relay: Computer Systems `networking-intro` (network paths), network access control and redundancy. Additional original mission instruction is contained in the game; no curriculum edits.
- Number Systems: Computer Systems `binary-basics`, existing conversion questions, binary place values and hexadecimal grouping.
- Bug Hunter: Java Foundations `for-loops` / `while-loops`; existing code traces and repairs. Shell teaching explains start, condition and update.
- These are practice skills, not course completion, certification or professional mastery claims. Real per-course mastery projects remain a separate next batch.

## Private preview

Open `/game-preview` on this draft and turn on **Enable game preview in this draft tab**. Direct nested links work without the switch:

- `/game-preview/system-design?console=1`
- `/game-preview/number-systems?console=1`
- `/game-preview/debugging?console=1`

The tab switch also previews those three titles on existing protected `/game/:gameId` routes; original authentication is unchanged. Query/tab gating requires localhost, 127.0.0.1 or a numbered draft host. Public and main-preview hosts are always denied, even if the query or switch is supplied. Unknown IDs remain 404. No publication performed.

## QA status

- TypeScript: platform checks reported `build OK` after the final source changes; no configuration changes.
- Unit tests: 29 passed (seven new Relay tests plus all 22 existing tests). Curriculum gate: 177 passed, still 18 modules / 1,234 lessons / 32 registered games/tools. SEO gate: 52 passed. Production Vite build and PWA generation passed. Existing bundle-size and outdated Browserslist warnings remain; no dependency changes were made to silence them.
- Targeted ESLint on new game/page/helper files passed with zero errors or warnings.
- Functional browser: headless Chromium 158.0.8127.107 on the sandbox. At 360×800, touch-capable context, device pixel ratio 3: completed all three Relay missions, intentional disconnected/Archive/outage failures and repairs, hints, recap and replay; completed all 15 Number Systems conversions including wrong-answer retry; completed all 20 Bug Hunter repairs including wrong-line retry and keyboard input. No horizontal document overflow. These are browser checks, not native device tests.
- Desktop 1280×1800: keyboard briefing/start, device selection with Space, network test with Enter, win and focused live-status feedback passed. Full flagship also passed in a 360px reduced-motion context, with no Canvas. Simulated unavailable 2D context automatically switched to accessible DOM input and won the first level.
- Pause/resume disabled input and stopped rendering. Dispatching browser visibility events with hidden state stopped drawing and restored it on return. Economy capped the bitmap scale at 1. Navigating away released the old Canvas bitmap to 1×1. This tests the handler, not an Android background-app lifecycle.
- Signed-in draft routes: `/game/system-design` retained the original by default; `?console=1` reached the new playable scene. Both companion IDs reached real input. Draft-tab enable/disable restored the original game. Unknown nested preview IDs showed 404. Public/main host denial is unit-tested, not published to test it.

### Observed frame timing — not Android measurements

Headless Chromium 158.0.8127.107, sandbox, no CPU throttling, 120 drawn-frame samples, development preview, one idle first-level scene (desktop sample in won state). Values are animation-frame draw intervals and Canvas command submission time, not GPU completion times or touch latency:

| Browser setup | Median draw interval | p95 draw interval | Median Canvas draw CPU time | Bitmap scale |
|---|---:|---:|---:|---:|
| 360×800 touch-capable context, DPR 3 | 16.70 ms | 16.70 ms | 0.20 ms | 1.25 |
| 1280×1800 desktop context, DPR 1 | 16.70 ms | 16.70 ms | 0.20 ms | 1.0 |

No sustained on-device frame rate, thermal, battery, memory or Android GPU measurements were made. Do not extrapolate these results to real phones.

### Remaining QA / separate work

- Physical low/mid-range Android phone and Capacitor WebView: touch, orientation changes, background/resume, thermal/battery and sustained performance.
- Real TalkBack/screen-reader reading and high-contrast/device font-size testing. Live status and keyboard focus were checked through the browser, not actual assistive software.
- Production offline/service-worker lifecycle and native build were not exercised in this iteration. PWA generation passed; signing and app ID were not changed.
- Remaining 29 titles have no visual upgrade. Both companions use the shared shell and their actual original challenges, not flagship-level scenes. Existing companion scoring/hint behavior is retained except preview XP suppression and added conversion retry.
- Real per-course mastery projects remain an explicit separate next batch, not completed here. Existing lesson coverage exclusions remain in `docs/CATALOG_PRACTICE_COVERAGE.md`.
