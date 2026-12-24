# Project Ember Tactics — Pixel Art Direction v0.1

## Visual identity
A clean-room fantasy tactical RPG with the warmth and readability of 16-bit console-era pixel art. The battlefield uses a high-angle tactical view; characters use compact, front-facing three-quarter sprites with strong silhouettes and clear class equipment.

## Sprite standard
- Logical sprite canvas: 26 × 37 pixels (first-pass procedural silhouettes).
- Render at native canvas resolution; the game canvas is displayed with pixelated scaling on responsive screens.
- Transparent background; no baked-in tile or selection background.
- Keep the feet on a consistent baseline so units align to the 60 × 60 battlefield grid.
- Outline palette: deep blue-black, not pure black.
- Use a restrained 5–7 colour ramp per material: shadow, base, highlight, specular accent.
- Team identity is a small faction accent, not a complete recolour that hides class identity.

## Initial class language
| Role | Primary read | Equipment |
| --- | --- | --- |
| Vanguard | Blue armour, broad shoulders | Sword and shield silhouette |
| Ranger | Forest green, light build | Bow |
| Adept | Violet robes, pale hair | Focus staff and magic glint |
| Raider | Rust-red armour, dark leather | Heavy blade |
| Mage | Indigo robes, cool highlights | Staff and spell focus |

## Palette
- Night UI: #111827 / #1c2736
- Warm metal and UI accent: #e8b45c
- Ally blue: #5da9ff
- Enemy ember red: #ed725c
- HP green: #7ed18a
- Skin highlight: #efc6a2

## Animation plan
The first implementation is a static idle pose. Next animation strips should use consistent 16 × 20 logical frames:
1. Idle: 2 frames, subtle cloak/hair movement.
2. Walk: 4 frames, readable alternating footfalls.
3. Attack: 4–6 frames, weapon wind-up, contact and recovery.
4. Hit: 2 frames, brief recoil and flash.
5. Defeat: 3–4 frames, collapse/fade.

## Integration rules
- Keep art rendering in `src/game/pixelArt.ts`; battle rules must not depend on rendering.
- Use nearest-neighbour scaling and avoid smoothing.
- Keep sprites transparent and separate from terrain tiles, UI, portraits and effects.
- The current sprite renderer is a first-pass procedural placeholder, not final hand-pixelled production art. Replace individual frame data as the art set matures.
- Do not use or redistribute original game artwork or extracted assets without appropriate rights.

## Next asset milestones
1. Refine the five prototype class sprites into consistent hand-authored pixel frames.
2. Build a matching 16 × 16 terrain tileset.
3. Add portraits and compact unit-status icons.
4. Add animation strips and integrate frame timing with the battle state machine.
