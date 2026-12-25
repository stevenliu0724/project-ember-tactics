## 2026-12-25 — Battlefield lighting pass verified

- Confirmed GitHub Actions run `51683202129` passed for commit `c3d670fa`: the full test suite, production build, Pages artifact upload, and GitHub Pages deployment all completed successfully.
- The directional warm lighting and edge vignette are now included in the verified live build.
- The preceding atmosphere pass also passed in run `51681632873`.
- The art milestone remains open: the current renderer is still procedural pixel art. Next work is focused on richer terrain transitions and more expressive authored character frames; do not call the art overhaul complete based on lighting alone.

## 2026-12-25 — Battlefield lighting and depth pass

- Added a soft upper-left warm light wash and restrained edge vignette after terrain rendering to unify the raised isometric tiles and improve scene depth.
- Lighting remains behind tactical overlays, characters, and combat effects so unit readability and interaction feedback stay clear.
- Confirmed the preceding atmosphere pass completed GitHub Actions build, tests, artifact upload, and Pages deployment successfully (run #176).
- Validation for this lighting pass: pending GitHub Actions.

## 2026-12-25 — Battlefield atmosphere pass

- Added a restrained layer of drifting ash and dust motes to give the isometric battlefield a sense of scale and ambient motion.
- The motes are deterministic, low-opacity, and rendered behind units; they do not affect targeting, movement, hit detection, or game state.
- Validation: pending GitHub Actions.

## 2026-12-25 — Isometric terrain prop and character grounding pass

- Added deterministic limestone clusters, scrub, fallen branches, and flower patches to grass diamonds to break up repeated tile patterns.
- Improved character grounding with a directional contact shadow and a soft selected-unit glow, retaining the original class sprites and battle animation states.
- All additions are renderer-only; logical grid, pathfinding, combat, and save data are unchanged.
- Validation: pending GitHub Actions.

## 2026-12-24 — Isometric battlefield presentation

- Replaced the flat square-board renderer with an isometric diamond-grid battlefield and raised front/side terrain faces.
- Added back-to-front terrain and unit ordering, projected movement paths and range markers, and inverse pointer mapping for tile selection.
- Centered the projected board in the canvas and kept logical coordinates, pathfinding, movement costs, occupancy, combat range, save format, and mission rules unchanged.
- Validation: GitHub Actions run `51612094341` passed `npm install`, the full test suite, production build, Pages artifact upload, and deployment. Build job `159526685315` and deploy job `159526953867` both succeeded.

## 2026-12-24 — Tactical ranged combat

- Generalized target discovery and attack-boundary validation to use Manhattan weapon reach, retaining explicit melee helpers for one-tile attacks.
- Gave the Ranger a 3-tile weapon reach, the Adept 2 tiles, and the enemy Cinder Mage 3 tiles; Vanguard and Raiders remain melee units.
- Added ranged target highlighting and direct battlefield attacks, and updated enemy turns to approach and attack from their own weapon range.
- Counterattacks remain adjacent-only, so ranged strikes cannot trigger unrealistic distant counters.
- Added regression coverage for range boundaries, dead/invalid targets, and melee compatibility.
- Validation: source and tests committed; CI/build/Pages deployment pending.

## 2026-12-24 — Live mission objective HUD

- Connected the tested Ashen Ford objective evaluator to the battle HUD.
- Added live defeated-hostile and surviving-squad progress, with clear pending/completed states and compact mobile styling.
- Objective state is derived from the current battle roster; no combat rules, turn sequencing, or save schema were changed.
- Validation: source integration committed. GitHub Actions build/test and Pages deployment are pending.

## 2026-12-24 — Class silhouette distinction and enhanced-art pass

- Added a compact kite shield to the Vanguard and a heavier, chipped cleaver profile to the Raider so the frontline roles read differently at phone scale.
- Reworked the Mage head silhouette into a pointed hood with a bright clasp, separating it visually from the Adept's open hair and brow band.
- The enhanced battlefield-art pass now combines raised terrain bevels, shoreline dressing, a broken ford monument, ambient forest motion, firefly glints, movement dust, and more distinct class equipment.
- GitHub Actions run `51604000819` passed the full test suite, production build, and GitHub Pages deployment.
- This milestone is an improved procedural pixel-art presentation; final hand-pixelled sprite sheets and a broader campaign art set remain future work.

## 2026-12-24 — Ford landmark and movement feedback

- Added a non-blocking, layered stone monument at the ford with bevelled foundation stones, fractured uprights, a broken lintel, moss, and a subtle animated sigil.
- Added short-lived dust puffs at movement start and destination to make unit movement feel grounded on the raised board.
- Confirmed the landmark is drawn beneath units and does not affect occupancy, movement, terrain, or combat.
- GitHub Actions run `51603510949` passed tests, production build, and GitHub Pages deployment.
- Art work remains in progress; next focus is refining mobile-scale readability and final scene composition.

## 2026-12-24 — Ford shoreline detail pass

- Added broken sand/stone edges and sparse reeds to walkable tiles adjacent to water, giving the river crossing a clearer natural boundary.
- Shore decoration is spatially deterministic and presentation-only; water passability, movement range, terrain defense, and combat rules are unchanged.
- GitHub Actions run `51602952922` passed the full tests, production build, and GitHub Pages deployment.
- The deployed art now includes raised terrain bevels, class-specific sprite silhouettes, short action accents, ambient forest movement, firefly glints, and ford-bank details.
- Next: improve landmark composition and add a clearer environmental focal point without sacrificing mobile readability.

## 2026-12-24 — Animated forest ambience

- Added a subtle one-pixel canopy sway to forest tiles, phase-shifted by the animation frame.
- Added sparse, deterministic firefly glints and a soft tree-ground contact shadow to give forest terrain more life and depth.
- The animation is driven by the existing render frame; tile layout, movement costs, passability, and combat state are unchanged.
- GitHub Actions run `51602721126` passed the full test suite, production build, and GitHub Pages deployment.
- Next art pass: improve battlefield composition and terrain transitions while keeping unit silhouettes clear on mobile.

## 2026-12-24 — Deeper raised-terrain bevel

- Increased the visible front/right side depth of terrain plates so the battlefield reads more clearly as a raised tactical board rather than a flat grid.
- Kept tile coordinates, passability, terrain defense, and unit placement unchanged.
- GitHub Actions run `51601543868` passed tests, production build, and GitHub Pages deployment.
- The current visual pass is still in progress; next focus is environmental animation and stronger landmark composition.

## 2026-12-24 — Expressive character motion and environmental landmarks

- Added a short forward lunge to attack poses and class-specific slash/magic accents so attacks read more clearly at native battlefield scale.
- Added brief footstep accents to walk poses and small deterministic grassland landmarks (stones, flowers, and vegetation clusters) to reduce empty/repetitive plain tiles.
- Confirmed GitHub Actions run `51601152023` passed tests, production build, and Pages deployment for the preceding sprite-depth/animation pass.
- Confirmed GitHub Actions run `51601337308` passed tests, production build, and Pages deployment for the environmental landmark pass.
- Changes remain presentation-only; the tactical grid and combat rules are unchanged.
- Remaining art work: larger map landmarks, richer terrain transitions, and further sprite polish before declaring the visual milestone complete.

## 2026-12-24 — Verified raised-board deployment and sprite depth pass

- Confirmed GitHub Actions run `51600550456` completed successfully: TypeScript/Vite build and GitHub Pages deployment both passed.
- Added role-specific rear silhouettes (vanguard mantle, ranger gear, adept/mage robe tails, raider leather layers) to improve character readability against the battlefield.
- Reworked sprite grounding with a soft radial contact shadow, faction rim light, and a subtle animated selection ring; added restrained role-specific idle glints.
- Rendering-only changes: no unit coordinates, combat values, movement, turn order, or random combat outcomes were modified.
- Next art focus: larger environmental landmarks and more expressive attack/movement animation frames; the art milestone is not yet complete.

## 2026-12-24 — Native physical-AI destination search

- Ported the verified raw-record destination stage: opposite-selector units mark blocked centres (0x40) and terminal adjacent cells (0x80); terrain movement codes index the caller's 20-byte cost row.
- Preserved right/left/down/up recursive search, signed-byte remaining-budget comparison, post-search same-selector occupancy removal, and final row-major output order.
- Requires a complete 0x50-byte raw roster and caller-owned live flags/terrain/cost provenance; does not infer these from normalized units or connect to live enemy turns.
- Added regression tests for terrain costs, terminal adjacency, occupancy filtering, raw flags and malformed inputs.
- Reference: wicanr2/fd2_re, remake/internal/battle/native_ai_destination.go and native_command_target.go.

## 2026-12-24 — Ordered physical-AI candidate bridge

- Added a typed bridge that materializes destination/target pairs in caller-supplied order and resolves each pair's raw scoring inputs.
- Enforced byte-sized coordinates and target record indices; added tests for stable nested order, empty target sets and invalid raw indices.
- Kept geometry and raw provenance caller-owned. This module does not pretend to reproduce the original movement-cost search or 0x14818 geometry from normalized prototype units.
- Reference: `wicanr2/fd2_re`, `docs/knowledge-base/11-enemy-ai.md`, sections “物理移動落點” and “物理攻擊候選”.
- Commits: `3f304e4` (bridge), `5a1386a` (tests).
- Validation: prior commit `4aba279` passed CI and deployment (run `51589589970`). A new run is required for this bridge.
- Remaining: implement raw roster decoding, native movement destination generation, and exact target geometry; then connect selection to the mode/phase dispatcher.

## 2026-12-24 — Evidence-bounded physical AI scorer

- Added a standalone TypeScript port of the verified native physical-candidate ranking: base score, strict target threshold, priority tiers, helper contribution, signed 3/2 multiplier, and priority/score comparison.
- Preserved raw word/byte field names. The scorer intentionally does not map prototype AP/DP/HP into those fields because that provenance is not established.
- Candidate selection starts from native priority/score 0/0, uses strict comparisons, and keeps the first candidate on exact ties.
- Added regression tests for the ranking gates, helper contribution, multiplier, stable tie handling, and malformed raw inputs.
- Reference evidence: `wicanr2/fd2_re`, `docs/knowledge-base/11-enemy-ai.md`, section “物理攻擊候選：0x14237”; source implementation `remake/internal/battle/native_ai_physical_score.go`.
- Commits: `955e272` (scorer), `66e1b85` (tests), `9716341` (test expectation correction).
- Validation: the previous deployment run `51365198026` passed build and deploy. A new Actions run is required to validate this scorer change.
- Scope: this is a verified rules building block, not yet wired into the live enemy turn. Raw candidate generation, map/terrain provenance, and command/item stage execution remain separate work.

## 2026-12-24 — Directional character presentation

- Mirrored hostile sprites so enemy characters face the allied formation instead of sharing the allies' facing direction.
- The same renderer change applies to battlefield sprites and selected-unit portraits; combat state and coordinates are untouched.
- Source commit: `8a322dd`.
- Validation: no GitHub Actions run has been returned for recent pushes; build/test and Pages deployment remain unverified.

## 2026-12-24 — Repair terrain renderer source formatting

- Corrected two escaped newline sequences in the terrain renderer that had been written as literal characters rather than line breaks, restoring valid TypeScript source structure.
- Re-read the committed renderer and confirmed no literal `\\n` sequences remain in the file.
- Source commit: `a6ab18d`.
- Validation: GitHub Actions still returned no run for the push; production build and Pages deployment remain unverified.

## 2026-12-24 — Character portraits and terrain variation

- Added a miniature pixel-art portrait to the selected-unit panel, reusing the class renderer so battlefield and status presentation share the same visual identity.
- Added deterministic tile-coordinate variation to grass, forest and water details to reduce obvious repeated patterns across the map.
- Added portrait framing and role/faction labels to the unit identity card.
- Source commits: `df909e0` (terrain variation), `1cd70bd` (unit portrait integration), `8797ed1` (portrait styling).
- Validation: no matching GitHub Actions run or status checks have been returned for recent pushes. The live Pages build remains unconfirmed.

## 2026-12-24 — Character and battlefield art pass

- Reworked the five class sprites into a larger 32×40 pixel design with distinct material palettes, class-specific silhouettes, facial details, armour/robe accents, and clearer weapon profiles.
- Refined idle, walk, attack, hit, and defeat presentation while keeping all rendering isolated from battle rules.
- Refined grass, forest and water tiles with denser material detail, animated ripples, canopy depth, roots and ground accents.
- Added a framed battlefield and improved tactical HUD surfaces for better contrast and visual hierarchy.
- Updated `docs/art-direction.md` to describe the current renderer and remaining production-art work.
- Source commits: `8b696d6` (character and terrain renderer), `d330f1f` (battlefield frame and HUD styling).
- Validation: GitHub Actions has not returned a run for these commits; build, tests and Pages deployment are not yet confirmed. The live demo may therefore still show the previous art.

## 2026-12-24 — Mission objective data model

- Added a typed mission definition for the first scenario, including independently tracked enemy-elimination and squad-survival objectives.
- Added a pure evaluator that reports current progress, target values, and completion state without mutating battle units.
- Added tests for partial progress, full completion, empty objective sets, and configurable survivor thresholds.
- This is the campaign/objective foundation; the current battle HUD still uses its existing mission text and is not yet wired to this evaluator.
- Validation: source and tests committed; CI/build/deployment status pending.

## 2026-12-24 — Hover movement path preview

- Added a pointer-driven preview line from the selected allied unit to a hovered reachable destination.
- The preview uses the same blocked-tile and occupied-unit rules as movement-range calculation; invalid tiles show no route.
- The path is visual-only and does not reserve tiles, move units, or alter movement points. Touch selection and tap-to-move remain unchanged.
- Source commit: `9dab919`.
- Validation: GitHub Actions run `51558269698` passed `npm install`, `npm test`, `npm run build`, and Pages artifact upload. The deploy job was still queued when this entry was written.

## 2026-12-24 — Centralized tactical movement validation

- Added a shared movement guard that rechecks unit team, HP, movement availability, occupancy, and the reachable-tile set at the input boundary.
- Replaced the canvas click handler's scattered movement checks with the shared rule, preventing defeated units from being moved and keeping occupied/out-of-range destinations rejected.
- Added regression tests for valid moves, defeated/enemy/already-moved units, occupied tiles, and out-of-range destinations.
- Source commits: `2b62d03` (movement rules), `805a3d7` (tests), `12af6d5` (battlefield integration).
- Validation: GitHub Actions run `51557246250` passed `npm install`, `npm test`, `npm run build`, Pages artifact upload, and deployment. Build job `159343390334` and deploy job `159343649533` both succeeded.

## 2026-12-24 — Tested melee targeting and direct attack interaction

- Added a reusable target-selection module that finds living adjacent enemies and revalidates manually selected targets before attacks.
- Added regression tests for adjacency, defeated units, non-adjacent enemies, and invalid attacker/target teams.
- Connected direct battlefield enemy taps and the unit panel to the same tested targeting rules.
- Adjacent enemies are highlighted when an allied unit is selected; the panel identifies the target and disables attacks when no valid target exists.
- Validation: GitHub Actions run `51477980384` passed the complete Vitest suite (`npm test`), TypeScript/Vite production build (`npm run build`), Pages artifact upload, and deployment. Build job `159083305335` and deploy job `159083587068` both succeeded.

## 2026-12-24 — Direct enemy targeting and attack feedback

- Players can now tap an adjacent enemy on the battlefield to attack it directly, instead of being forced to use the side-panel button.
- Selected allied units visually mark adjacent enemies that are currently in melee range.
- The unit panel shows the adjacent target and weapon reach, and disables the attack control when no valid adjacent enemy exists.
- Target selection is range-checked again at the attack boundary; enemy turns and combat resolution are unchanged.
- Validation: source integration inspected. GitHub Actions result pending.

## 2026-12-24 — Deterministic gameplay regression tests

- Added Vitest coverage for normal and critical physical damage, status procs on misses, and counterattack eligibility.
- Added pathfinding tests for movement budgets, blocked-tile routing, and unreachable goals.
- Added native transient tests for poison-before-decrement ordering, raw-selector isolation, global inactive cleanup, and malformed transient records.
- Test files: `src/game/combat.test.ts`, `src/game/pathfinding.test.ts`, `src/game/nativeTransient.test.ts`.
- Validation: GitHub Actions run `51476612093` passed `npm test`, `npm run build`, artifact upload, and GitHub Pages deployment. Build job `159078804978` and deploy job `159079077276` both completed successfully.

## 2026-12-24 — Real Classic / Modern presentation toggle

- Replaced the label-only mode switch with an actual canvas presentation change.
- Classic mode applies a restrained warm, lower-saturation, higher-contrast treatment and a period-inspired frame; Modern mode restores the original full-colour rendering.
- Updated the button to describe the mode it will switch to, rather than ambiguously naming the active mode.
- This is presentation-only: map state, combat, RNG, unit data, and turn order are unchanged.
- Validation: source integration inspected. Awaiting GitHub Actions for build/test and deployment confirmation.

## 2026-12-24 — More expressive character action poses

- Added a two-step boot/leg accent to the walk pose, a small swing lean, and a staged slash trail for attack animations.
- Added a brief alternating recoil and pulse to the hit flash so damage feedback reads more clearly.
- Changes are renderer-only; no combat calculations, movement rules, unit stats, or RNG sequencing were changed.
- Source commit: `6b8edd85628db74732abf853ed82b7d49e27abd9`.
- Validation: source change committed. A fresh GitHub Actions run is required before claiming build/test/deployment success.

## 2026-12-24 — Previous deployment confirmation

- GitHub Actions run `51474872917` completed successfully: build/test and GitHub Pages deploy jobs both succeeded.
- Deployed source included the previously recorded hit-reaction wiring.

## 2026-12-24 — Damage-linked hit reaction wiring

- Connected positive-damage strike results to the existing short hit-flash sprite pose.
- Misses and zero-damage hits do not trigger the reaction; lethal strikes transition to the defeat pose.
- This is presentation-only and does not alter combat resolution, RNG order, HP, or turn sequencing.
- Commit: `cc810539261a0972eeb6f28cdf702db661290841`.
- Validation: source change committed. GitHub Actions status is being checked; no local build/test result is claimed.

## 2026-12-24 — Defeat visual state

- Added a short, translucent defeat pose and ground marker so defeated units remain visible briefly instead of disappearing on the exact damage frame.
- Defeat rendering is driven by a temporary visual state; HP, active-unit cleanup, and victory checks remain unchanged.
- Validation: source-level integration inspected. Automated tests/build and Pages deployment remain unverified until a matching GitHub Actions run is available.

## 2026-12-24 — Damage feedback pose

- Added a brief hit-flash pose when a strike deals positive damage.
- The flash is presentation-only and expires automatically; combat damage and defeat resolution remain in the rules module.
- Commits: `c389f1d` (sprite flash), `4a5af9e` (combat event integration).
- Validation: confirmed source wiring through GitHub reads. No GitHub Actions run has yet been returned for recent pushes, so automated tests/build and Pages deployment remain unverified.

## 2026-12-24 — Animated player movement

- Added visual interpolation between a unit's previous and destination tile over 18 animation frames.
- Logical coordinates still update immediately, so pathfinding, occupancy, combat range, and turn rules remain deterministic; only the rendered position is interpolated.
- Removed the animation frame counter wrap so short-lived action states cannot become invalid at the wrap boundary.
- Commit: `fa9be7c`.
- Validation: source-level integration inspected; automated build and deployment still await a confirmed GitHub Actions run.

## 2026-12-24 — Action-linked sprite poses

- Added a walk pose with alternating vertical movement and an attack pose with a short slash effect.
- Connected movement and strike events to temporary visual action states in the battlefield renderer.
- Visual states expire from the animation frame counter and do not change gameplay state or combat calculations.
- Commits: `746a3ff` (sprite poses), `e93e4b3` (battle integration).
- Validation: inspected the committed source for action-state wiring. GitHub Actions has not returned a run for this commit; TypeScript build and deployment remain unverified.

## 2026-12-24 — First ambient animation pass

- Added a lightweight requestAnimationFrame canvas loop.
- Added a two-state idle bob to unit sprites and a subtle periodic magical glint for Adept/Mage roles.
- Added a two-state water-ripple shift to water tiles.
- Animation is presentation-only: it does not modify turn order, movement, combat rolls, or unit state.
- Relevant commits:
  - `d0a9c91640f4884093fae551a8adf4c3f15fc4e3` — sprite and terrain frame support
  - `bdd78ff` — canvas animation loop integration
- Validation: source integration checked through GitHub file reads. GitHub Actions has not returned a workflow run for the latest commit; build and deployment remain unverified.
- Next: implement explicit walk/attack/hit animation states, then author a more distinctive set of class-specific frames. Avoid treating the current bob/glint as completed character animation.

# Development Log

## 2026-12-24 — Clear battle result feedback

- Added a pure battle-outcome rule that distinguishes ongoing combat, victory, and defeat from the living roster.
- Added tests for both sides alive, enemy elimination, allied elimination, and simultaneous elimination (defeat takes priority).
- The battlefield now displays a clear result overlay after the existing victory/defeat checks trigger.
- Commits: `1da3247` (outcome rule), `14ea091` (tests), `275b530` (battlefield result overlay).
- Validation: automated tests/build and deployment are not yet confirmed for this source update.


## 2026-12-24 — Mobile control and accessibility polish

- Made the header action group wrap on narrow screens so the added Save/Load controls remain usable on phones.
- Added a visible keyboard focus outline to buttons and a touch-friendly canvas interaction hint via CSS.
- Presentation-only change; no battle rules or save data changed.
- Commit: `0b33ecd`.
- Validation: no matching Actions run was returned by the GitHub workflow lookup for the latest commit; build/test and deployment remain unverified.


## 2026-12-24 — Local battle save/load

- Added explicit Save and Load controls backed by browser local storage, so a battle can be resumed on the same device/browser.
- Saves unit positions and HP, movement/action availability, native transient counters, presentation mode, game-over state, and recent battle log entries.
- Added a versioned save schema with validation for roster size, unit identity, coordinates, HP, and transient byte ranges. Incompatible or malformed saves are rejected rather than partially applied.
- Loading clears transient visual animation state and restores the logical battle state; no cloud sync or cross-device transfer is implied.
- Source commits: `3671765` (save schema), `b2290f4` (tests), `85af3cd` (battle UI integration).
- Validation: automated build/test and Pages deployment status not yet confirmed for this source update.


This file records implementation progress so routine milestones do not need individual chat reports. Newest entries go at the top. This log records commits and validation status; it does not replace tests or CI.

## 2026-12-24 — Pixel-art foundation

- Added a procedural class-based unit sprite renderer with five initial roles and ally/enemy accents.
- Integrated sprites into the tactical battlefield.
- Added a documented art direction and initial sprite/palette conventions.
- Added a deterministic pixel-art terrain renderer for grass, forest, and water, and integrated it into the battlefield.
- Relevant commits:
  - `a9ac059` — first unit sprite renderer
  - `21b3008` — battlefield sprite integration
  - `5c0eeb7` — art direction document
  - `416cc30` — terrain tile renderer
  - `4c0c04b` — battlefield terrain integration
  - `e4bc067` — sprite sizing adjustment
  - `0c9b417` — corrected initial sprite specification
- Validation: GitHub Actions did not return a workflow run for the latest commits at the time of recording. Deployment is therefore unverified.
- Current art status: these are procedural first-pass placeholders, not final hand-pixelled sprites or animation sheets.

## Next planned work

1. Replace the first-pass character drawings with more distinctive authored pixel-art frames.
2. Add idle, walk, attack, hit, and defeat animation states.
3. Refine terrain tiles with variation and transitions, then add props and environmental details.
4. Add character portraits and battle UI iconography.
5. Integrate assets without coupling rendering to combat rules.

## Ongoing engineering priorities

- Continue researching and implementing original battle mechanics from the clean-room reference, with tests for each rule.
- Improve enemy AI only where reference behavior is supported by source research and reproducible tests.
- Keep Classic and Modern presentation modes genuinely distinct; the current canvas palette treatment is an initial presentation pass, not a finished separate art set.
- Maintain browser-first playability and mobile usability.
- Never claim a build or deployment passed unless GitHub Actions confirms it.

## 2026-12-24 — Classic / Modern mode deployment verified

- The distinct presentation toggle and regression tests are included in successful Pages deployment run `51476612093`.
- The deployed build passed the complete Vitest suite and TypeScript/Vite production build.


## 2026-12-24 — Raised battlefield art pass
- Reworked terrain tiles into layered plates with darker front/right faces, directional highlights, per-material gradients, and deterministic surface detail for grass, forest, and water.
- Improved forest canopy layering and water reflections while preserving the existing 12×8 tactical coordinates and movement/collision rules.
- Refined the battlefield frame and mobile presentation with a deeper warm border, inset highlights, and clearer action-button depth.
- Validation: source changes committed; GitHub Actions run for the latest commit was not yet visible at the time of this log entry. Do not treat the visual milestone as complete until CI and the live Pages build are verified.
