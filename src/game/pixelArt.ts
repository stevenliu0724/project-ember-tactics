export type SpriteTeam = 'ally' | 'enemy';
export type SpriteRole = 'vanguard' | 'ranger' | 'adept' | 'raider' | 'mage';

type RGB = string;
const PALETTES: Record<SpriteRole, { cloth: RGB; light: RGB; dark: RGB; hair: RGB; metal: RGB; accent: RGB }> = {
  vanguard: { cloth: '#2457a6', light: '#5794e8', dark: '#172c55', hair: '#24416f', metal: '#c9d6df', accent: '#e9bd63' },
  ranger: { cloth: '#356b4b', light: '#78ad68', dark: '#1b3b31', hair: '#513a2d', metal: '#b9c8a9', accent: '#d9b66a' },
  adept: { cloth: '#65418d', light: '#a67bd0', dark: '#38264f', hair: '#e2d7ed', metal: '#c8d3e5', accent: '#e8c76e' },
  raider: { cloth: '#963f36', light: '#d76b4e', dark: '#4c292e', hair: '#382b2a', metal: '#b8a99a', accent: '#d5a24e' },
  mage: { cloth: '#4b3c83', light: '#8272c4', dark: '#282447', hair: '#d5d9e8', metal: '#b9c7df', accent: '#75d5d0' }
};

function pixel(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, scale: number) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x * scale), Math.round(y * scale), scale, scale);
}

/** Draws a compact 16-bit-inspired unit sprite on a transparent canvas. */
export function drawUnitSprite(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  team: SpriteTeam,
  role: SpriteRole,
  selected = false,
  frame = 0,
  action: 'idle' | 'walk' | 'attack' | 'hit' | 'defeat' = 'idle'
) {
  const p = PALETTES[role];
  const s = 1;
  const left = Math.round(centerX - 13);
  const walkPhase = frame % 12;
  const idleBob = action === 'walk' ? (walkPhase < 6 ? -1 : 1) : (frame % 48 < 24 ? 0 : -1);
  const hitJolt = action === 'hit' ? (frame % 4 < 2 ? -1 : 1) : 0;
  const top = Math.round(centerY - 18 + idleBob);
  ctx.save();
  ctx.translate(left + hitJolt, top);
  if (action === 'attack') {
    // Lean into the swing around the character's centre of mass.
    ctx.translate(16, 21);
    ctx.rotate(frame % 2 === 0 ? 0.055 : -0.055);
    ctx.translate(-16, -21);
  }
  if (action === 'defeat') ctx.globalAlpha = 0.58;

  // Soft ground shadow and selection marker.
  ctx.fillStyle = '#10182088';
  ctx.fillRect(5 * s, 36 * s, 22 * s, 3 * s);
  if (selected) {
    ctx.strokeStyle = '#fff0ad';
    ctx.lineWidth = 2;
    ctx.strokeRect(2 * s, 3 * s, 28 * s, 36 * s);
    ctx.fillStyle = '#fff0ad';
    ctx.fillRect(14 * s, 0, 4 * s, 3 * s);
  }

  // Team tint is deliberately limited to the shoulder/hood accent.
  const teamColor = team === 'ally' ? '#5da9ff' : '#ed725c';
  const pixels: Array<[number, number, string]> = [
    // Boots and legs
    [9,29,p.dark],[10,29,p.dark],[11,29,p.cloth],[12,29,p.cloth],[18,29,p.cloth],[19,29,p.cloth],[20,29,p.dark],
    [8,31,'#292d39'],[9,31,'#292d39'],[10,31,p.dark],[11,31,p.dark],[19,31,p.dark],[20,31,'#292d39'],[21,31,'#292d39'],
    [8,32,'#171d2b'],[9,32,'#171d2b'],[10,32,'#171d2b'],[20,32,'#171d2b'],[21,32,'#171d2b'],[22,32,'#171d2b'],
    // Body silhouette
    [10,17,p.dark],[11,16,p.dark],[12,16,p.cloth],[13,16,p.cloth],[14,17,p.light],[15,17,p.cloth],[16,17,p.cloth],[17,16,p.cloth],[18,16,p.dark],
    [9,19,p.dark],[10,19,p.cloth],[11,19,p.light],[12,19,p.cloth],[13,19,p.cloth],[14,19,p.cloth],[15,19,p.cloth],[16,19,p.light],[17,19,p.cloth],[18,19,p.dark],[19,19,p.dark],
    [9,21,p.dark],[10,21,p.cloth],[11,21,p.cloth],[12,21,p.light],[13,21,p.cloth],[14,21,p.cloth],[15,21,p.cloth],[16,21,p.cloth],[17,21,p.light],[18,21,p.cloth],[19,21,p.dark],
    [10,23,p.dark],[11,23,p.cloth],[12,23,p.cloth],[13,23,p.cloth],[14,23,p.accent],[15,23,p.accent],[16,23,p.cloth],[17,23,p.cloth],[18,23,p.dark],
    [11,25,p.dark],[12,25,p.cloth],[13,25,p.dark],[14,25,p.dark],[15,25,p.dark],[16,25,p.dark],[17,25,p.cloth],
    // Head and hair
    [11,7,p.hair],[12,6,p.hair],[13,6,p.hair],[14,6,p.hair],[15,6,p.hair],[16,7,p.hair],
    [10,9,p.hair],[11,8,p.light],[12,8,'#efc6a2'],[13,8,'#efc6a2'],[14,8,'#efc6a2'],[15,8,'#efc6a2'],[16,8,p.light],[17,9,p.hair],
    [10,10,p.hair],[11,10,'#efc6a2'],[12,10,'#efc6a2'],[13,10,'#efc6a2'],[14,10,'#efc6a2'],[15,10,'#efc6a2'],[16,10,'#efc6a2'],[17,10,p.hair],
    [11,12,p.hair],[12,12,'#efc6a2'],[13,12,'#efc6a2'],[14,12,'#efc6a2'],[15,12,'#efc6a2'],[16,12,p.hair],
    [12,11,'#273047'],[15,11,'#273047'],
    [12,14,p.dark],[13,14,p.dark],[14,14,p.dark],[15,14,p.dark],
    // Arms
    [8,18,p.dark],[8,19,p.cloth],[8,20,p.cloth],[9,21,p.dark],
    [19,18,p.dark],[20,19,p.cloth],[20,20,p.cloth],[19,21,p.dark]
  ];
  for (const [x, y, color] of pixels) pixel(ctx, x, y, color, s);
  if (action === 'walk') {
    // Two-step boot accents give the lower silhouette a readable marching rhythm.
    const step = walkPhase < 6 ? 1 : -1;
    pixel(ctx, 8 + step, 32, '#171d2b', s);
    pixel(ctx, 21 - step, 32, '#171d2b', s);
    pixel(ctx, 10 - step, 29, p.light, s);
    pixel(ctx, 19 + step, 29, p.light, s);
  }

  // Class-specific readable equipment.
  if (role === 'vanguard' || role === 'raider') {
    for (let y = 12; y <= 27; y++) pixel(ctx, 23, y, p.metal, s);
    pixel(ctx,22,12,p.metal,s); pixel(ctx,24,12,p.metal,s);
    pixel(ctx,22,28,p.dark,s); pixel(ctx,24,28,p.dark,s);
  } else if (role === 'ranger') {
    for (let y = 14; y <= 27; y++) pixel(ctx, 23, y, p.accent, s);
    pixel(ctx,22,14,p.accent,s); pixel(ctx,24,14,p.accent,s);
    pixel(ctx,22,27,p.accent,s); pixel(ctx,24,27,p.accent,s);
    pixel(ctx,25,18,'#e9d8a4',s); pixel(ctx,25,22,'#e9d8a4',s);
  } else {
    for (let y = 13; y <= 27; y += 2) pixel(ctx, 23, y, p.accent, s);
    pixel(ctx,22,12,p.metal,s); pixel(ctx,23,11,p.metal,s); pixel(ctx,24,12,p.metal,s);
    pixel(ctx,23,10,teamColor,s);
  }
  // Defeat pose is a presentation-only fade and ground marker.
  if (action === 'defeat') {
    ctx.fillStyle = '#d9c6a0';
    ctx.fillRect(5, 34, 23, 2);
    ctx.fillRect(8, 32, 17, 2);
  }
  // Brief hit flash overlays the silhouette without affecting unit data.
  if (action === 'hit') {
    ctx.globalAlpha = frame % 4 < 2 ? 0.92 : 0.68;
    ctx.fillStyle = '#fff0c2';
    ctx.fillRect(9, 7, 12, 23);
    ctx.fillStyle = p.dark;
    ctx.fillRect(12, 15, 6, 2);
    ctx.globalAlpha = 1;
  }
  // Small faction marker on the chest.
  pixel(ctx,14,20,teamColor,s);
  if (action === 'attack') {
    // Three-stage slash: wind-up, bright impact arc, then a short fading trail.
    const slashPhase = frame % 12;
    const reach = slashPhase < 4 ? 5 : slashPhase < 8 ? 13 : 9;
    ctx.strokeStyle = slashPhase < 8 ? '#fff0b0' : '#d9c58a';
    ctx.lineWidth = slashPhase < 8 ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(21, 14);
    ctx.lineTo(25 + reach, 7);
    ctx.lineTo(27 + reach, 12);
    ctx.stroke();
    if (slashPhase >= 4 && slashPhase < 9) {
      ctx.fillStyle = '#f6d477';
      ctx.fillRect(29 + reach / 3, 5, 3, 3);
    }
  }
  // Subtle two-frame glint keeps magical classes readable without changing combat timing.
  if ((role === 'adept' || role === 'mage') && frame % 36 < 18) {
    ctx.fillStyle = p.accent;
    ctx.fillRect(26, 8, 2, 2);
    ctx.fillRect(28, 13, 1, 1);
  }
  ctx.restore();
}

/** Draw a deterministic, tile-sized pixel-art terrain patch. */
export function drawTerrainTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  kind: 'plain' | 'forest' | 'water',
  frame = 0
) {
  const unit = 5;
  const cols = Math.ceil(size / unit);
  const rows = Math.ceil(size / unit);
  const hash = (a: number, b: number) => (a * 17 + b * 31 + a * b * 7) % 19;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, size - 1, size - 1);
  ctx.clip();

  if (kind === 'water') {
    ctx.fillStyle = '#24566b'; ctx.fillRect(x,y,size,size);
    for (let gy=0; gy<rows; gy++) for (let gx=0; gx<cols; gx++) {
      const h=hash(gx,gy);
      if (h%4===0) {
        ctx.fillStyle=h%8===0?'#4c9bb0':'#34758a';
        ctx.fillRect(x+gx*unit+1,y+gy*unit+1,unit*(h%3+1),2);
      }
    }
    ctx.fillStyle='#83c4c7';
    const rippleShift = frame % 40 < 20 ? 0 : 3;
    ctx.fillRect(x+8+rippleShift,y+13,12,2); ctx.fillRect(x+37-rippleShift,y+38,10,2);
  } else {
    ctx.fillStyle=kind==='forest'?'#456b42':'#71834a';
    ctx.fillRect(x,y,size,size);
    for (let gy=0; gy<rows; gy++) for (let gx=0; gx<cols; gx++) {
      const h=hash(gx,gy);
      if (h%3===0) {
        ctx.fillStyle=kind==='forest'?'#527d49':'#8da65a';
        ctx.fillRect(x+gx*unit+1,y+gy*unit+1,2,2);
      } else if (h%7===0) {
        ctx.fillStyle=kind==='forest'?'#304f39':'#596d3e';
        ctx.fillRect(x+gx*unit+2,y+gy*unit+2,2,2);
      }
    }
    if (kind==='forest') {
      // Layered canopy and trunk; keep the tree centred inside its tile.
      ctx.fillStyle='#263f32'; ctx.fillRect(x+18,y+15,25,27);
      ctx.fillStyle='#31583a'; ctx.fillRect(x+15,y+12,27,24);
      ctx.fillStyle='#477b45'; ctx.fillRect(x+20,y+8,20,24);
      ctx.fillStyle='#6b9a4d'; ctx.fillRect(x+24,y+11,8,7);
      ctx.fillStyle='#6b4a32'; ctx.fillRect(x+27,y+34,7,13);
      ctx.fillStyle='#8dbb5d'; ctx.fillRect(x+17,y+22,5,4);
    } else {
      // Scattered grass blades and tiny flowers.
      ctx.fillStyle='#c2b56a';
      ctx.fillRect(x+10,y+9,2,3); ctx.fillRect(x+47,y+31,2,3);
      ctx.fillStyle='#d7d58a';
      ctx.fillRect(x+11,y+8,2,2); ctx.fillRect(x+48,y+30,2,2);
    }
  }
  ctx.strokeStyle=kind==='water'?'#183e55':'#344b35';
  ctx.lineWidth=1;
  ctx.strokeRect(x+0.5,y+0.5,size-2,size-2);
  ctx.restore();
}
