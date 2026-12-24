# Project Ember Tactics — Pixel Art Direction v0.2

Hostile sprites are horizontally mirrored so their weapons and faces orient toward the allied formation; this directional treatment is presentation-only and shared by battlefield sprites and unit portraits.

## Visual identity
A clean-room fantasy tactical RPG with the warmth and readability of 16-bit console-era pixel art. The battlefield uses an isometric high-angle tactical view with raised diamond terrain plates; characters use compact, front-facing three-quarter sprites with strong silhouettes and readable class equipment.

## Character sprite specification
- Current renderer uses a 32 × 40 logical pixel character, rendered over 60 × 30 isometric diamond tiles with back-to-front depth ordering.
- Transparent background, consistent feet baseline, dark outline and controlled highlights.
- Five distinct material palettes: blue steel (Vanguard), forest leather (Ranger), violet cloth (Adept), rust iron (Raider), and indigo arcana (Mage).
- Silhouette and equipment remain role-specific; faction colour is restricted to a small chest insignia and selection feedback.
- Pose states: idle breathing/bob, alternating walk footfalls, attack lean and weapon trail, hit recoil/flash, and defeat fade/ground marker.
- Equipment reads at battlefield scale: sword/shield, bow/quiver, focus staff/crystal, heavy blade, and arcane staff.

## Terrain language
- Plain ground: olive grass, tufts, flowers and scattered pebbles.
- Forest: layered canopy, trunk, roots and shadow planes.
- Water: deep blue-green base, varied wave marks and a short animated ripple.
- Keep the terrain palette lower contrast than unit silhouettes so tactical pieces remain readable.

## UI framing
- Warm parchment/bronze accents against a dark blue-grey tactical interface.
- Battlefield uses a layered frame and inset highlight; unit status panel has a separate information surface.
- Maintain responsive layout and touch targets for phone screens.

## Integration rules
- Keep art rendering in `src/game/pixelArt.ts`; battle rules must not depend on rendering.
- Use nearest-neighbour scaling and avoid smoothing.
- Keep sprites transparent and separate from terrain tiles, UI, portraits and effects.
- This remains an authored procedural pixel renderer, not a final hand-pixelled sprite-sheet pack. It is a stronger in-code art pass; production-quality frame sheets and portraits remain future work.
- Do not use or redistribute original game artwork or extracted assets without appropriate rights.

## Remaining art work
1. Add per-character identity variations and more complete multi-frame animation strips.
2. Add terrain edge transitions, props and battle map landmarks.
3. Add portraits, status icons and a dedicated tactical HUD icon set.
4. Verify the art on actual mobile and desktop browsers after a confirmed Pages deployment.
