export type SpriteTeam = 'ally' | 'enemy';
export type SpriteRole = 'vanguard' | 'ranger' | 'adept' | 'raider' | 'mage';

type Palette = { cloth:string; light:string; dark:string; hair:string; metal:string; accent:string; skin:string; leather:string; trim:string };
const PALETTES: Record<SpriteRole, Palette> = {
  vanguard:{cloth:'#2457a6',light:'#5794e8',dark:'#172c55',hair:'#24344f',metal:'#d6e1e8',accent:'#f0c66f',skin:'#e9b99a',leather:'#694b38',trim:'#91b9e9'},
  ranger:{cloth:'#356b4b',light:'#83b66b',dark:'#1b3b31',hair:'#513a2d',metal:'#c7d5b7',accent:'#e4c276',skin:'#edc29d',leather:'#72533a',trim:'#b5d18a'},
  adept:{cloth:'#65418d',light:'#b18cdb',dark:'#38264f',hair:'#eee4f5',metal:'#d3d8e8',accent:'#f0cf79',skin:'#f0c5a6',leather:'#57405f',trim:'#d6b7f0'},
  raider:{cloth:'#963f36',light:'#df7958',dark:'#4c292e',hair:'#382b2a',metal:'#c7b6a4',accent:'#e4ad5c',skin:'#d9a783',leather:'#49342f',trim:'#e7a18a'},
  mage:{cloth:'#4b3c83',light:'#8f83d3',dark:'#282447',hair:'#d5d9e8',metal:'#c7d5e7',accent:'#81e1dc',skin:'#edc5a8',leather:'#403852',trim:'#b3a9f0'}
};

function rect(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function line(ctx:CanvasRenderingContext2D,x1:number,y1:number,x2:number,y2:number,color:string,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='square';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function outline(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string){rect(ctx,x-1,y-1,w+2,1,color);rect(ctx,x-1,y+h,w+2,1,color);rect(ctx,x-1,y,1,h,color);rect(ctx,x+w,y,1,h,color);}

function drawHead(ctx:CanvasRenderingContext2D,p:Palette,role:SpriteRole,frame:number){
  // Neck, ears and a deliberately asymmetric fringe give the faces a readable profile.
  rect(ctx,14,13,6,5,p.skin);rect(ctx,12,8,2,4,p.skin);rect(ctx,20,8,2,4,p.skin);
  rect(ctx,12,4,9,9,p.skin);outline(ctx,12,4,9,9,p.dark);
  rect(ctx,12,3,9,3,p.hair);rect(ctx,11,5,2,5,p.hair);rect(ctx,20,5,2,4,p.hair);
  if(role==='ranger'){rect(ctx,12,2,10,2,p.hair);rect(ctx,10,4,3,2,p.hair);rect(ctx,19,6,3,3,p.hair);}
  if(role==='adept'){
    // Loose pale side locks and a simple brow band keep the scholar silhouette open.
    rect(ctx,11,4,2,7,p.hair);rect(ctx,20,4,2,7,p.hair);rect(ctx,13,2,7,2,p.hair);
    rect(ctx,12,3,10,1,p.trim);
  }
  if(role==='mage'){
    // A pointed indigo hood and bright clasp distinguish the battle mage from the adept.
    rect(ctx,11,4,2,7,p.dark);rect(ctx,20,4,2,7,p.dark);
    rect(ctx,12,2,9,3,p.cloth);rect(ctx,14,0,5,3,p.dark);rect(ctx,15,1,3,2,p.trim);
    rect(ctx,13,4,8,1,p.accent);rect(ctx,15,5,3,2,p.light);
  }
  if(role==='raider'){rect(ctx,12,2,8,2,p.hair);rect(ctx,20,5,2,5,p.hair);}
  if(role==='vanguard'){rect(ctx,11,4,11,3,p.metal);rect(ctx,12,3,9,1,p.light);rect(ctx,12,7,2,3,p.hair);}
  rect(ctx,14,8,1,1,'#332b35');rect(ctx,18,8,1,1,'#332b35');rect(ctx,15,11,3,1,'#b77970');
  rect(ctx,13,5,7,1,p.skin);
  if(frame%40<20){rect(ctx,14,14,1,2,p.light);}
}

function drawBody(ctx:CanvasRenderingContext2D,p:Palette,role:SpriteRole,team:SpriteTeam,frame:number,action:string){
  const bob=action==='walk'?(frame%8<4?0:1):frame%48<24?0:-1;
  ctx.translate(0,bob);
  // Rear silhouette layers make each role read differently at battlefield scale.
  if(role==='vanguard'){
    rect(ctx,10,17,3,15,p.dark);rect(ctx,9,20,3,11,p.cloth);rect(ctx,10,29,4,4,p.light);
  }else if(role==='ranger'){
    rect(ctx,8,17,4,11,p.dark);rect(ctx,8,18,3,8,p.leather);rect(ctx,7,20,2,6,p.accent);
    rect(ctx,21,17,5,10,p.dark);rect(ctx,22,18,3,7,p.leather);
  }else if(role==='adept'){
    rect(ctx,10,18,3,16,p.dark);rect(ctx,10,20,2,12,p.cloth);rect(ctx,21,18,4,16,p.dark);rect(ctx,21,21,3,11,p.light);
    rect(ctx,12,32,3,3,p.accent);rect(ctx,20,32,3,3,p.accent);
  }else if(role==='raider'){
    rect(ctx,9,18,4,11,p.dark);rect(ctx,9,20,3,8,p.leather);rect(ctx,21,18,5,9,p.dark);
  }else{
    rect(ctx,9,17,4,17,p.dark);rect(ctx,10,19,3,13,p.cloth);rect(ctx,21,17,5,17,p.dark);rect(ctx,21,19,4,13,p.light);
    rect(ctx,12,32,3,3,p.trim);rect(ctx,20,32,3,3,p.trim);
  }
  // Arms behind the torso.
  rect(ctx,8,18,4,9,p.dark);rect(ctx,9,19,3,6,p.cloth);rect(ctx,21,18,4,8,p.dark);rect(ctx,21,19,3,6,p.cloth);
  rect(ctx,8,25,4,3,p.skin);rect(ctx,21,25,4,3,p.skin);
  // Tunic silhouette and shaded side planes.
  rect(ctx,11,16,11,13,p.dark);rect(ctx,12,16,9,11,p.cloth);rect(ctx,13,17,6,9,p.light);rect(ctx,19,18,2,9,p.dark);
  rect(ctx,11,17,2,9,p.dark);rect(ctx,14,18,1,7,p.trim);
  // Shoulder plates, waist sash and belt.
  rect(ctx,9,16,4,4,p.dark);rect(ctx,10,16,3,3,p.metal);rect(ctx,20,16,4,4,p.dark);rect(ctx,20,16,3,3,p.light);
  rect(ctx,12,27,10,3,p.leather);rect(ctx,15,27,3,3,p.accent);rect(ctx,13,30,8,1,p.dark);
  // Split skirt / coat tails.
  rect(ctx,12,29,4,5,p.dark);rect(ctx,13,29,3,4,p.cloth);rect(ctx,18,29,4,5,p.dark);rect(ctx,18,29,3,4,p.light);
  // Legs and boots, offset in alternating walk frames.
  const step=action==='walk'?(frame%8<4?1:-1):0;
  rect(ctx,13-step,33,4,5,p.dark);rect(ctx,19+step,33,4,5,p.dark);
  rect(ctx,12-step,36,6,3,p.leather);rect(ctx,18+step,36,6,3,p.leather);
  rect(ctx,12-step,36,4,1,p.metal);rect(ctx,18+step,36,4,1,p.metal);
  // Chest emblem is faction-specific but does not replace the class palette.
  rect(ctx,16,21,2,2,team==='ally'?'#82c9ff':'#ff9679');rect(ctx,16,23,2,1,p.accent);
  if(role==='vanguard'){
    rect(ctx,10,18,3,8,p.metal);rect(ctx,11,19,2,6,p.light);rect(ctx,20,20,3,4,p.accent);
    rect(ctx,15,17,4,2,p.trim);rect(ctx,14,25,5,1,p.metal);
  }else if(role==='ranger'){
    rect(ctx,10,18,3,6,p.leather);rect(ctx,20,17,3,8,p.dark);rect(ctx,20,18,2,6,p.trim);
    rect(ctx,14,17,5,2,p.accent);rect(ctx,13,24,2,3,p.leather);
  }else if(role==='adept'){
    rect(ctx,10,18,3,9,p.light);rect(ctx,20,18,3,9,p.dark);rect(ctx,14,17,5,2,p.trim);
    rect(ctx,13,28,8,2,p.accent);rect(ctx,15,19,4,4,p.dark);
  }else if(role==='raider'){
    rect(ctx,9,17,5,5,p.metal);rect(ctx,10,18,3,3,p.light);rect(ctx,20,18,4,5,p.leather);
    rect(ctx,14,17,5,2,p.accent);rect(ctx,15,24,4,2,p.dark);
  }else{
    rect(ctx,10,18,3,8,p.dark);rect(ctx,20,18,3,8,p.light);rect(ctx,14,17,5,2,p.accent);
    rect(ctx,15,19,4,4,p.trim);rect(ctx,14,28,7,2,p.dark);
  }
}

function drawEquipment(ctx:CanvasRenderingContext2D,p:Palette,role:SpriteRole,frame:number,action:string){
  const swing=action==='attack'?(frame%12<4?0:frame%12<8?3:1):0;
  if(role==='vanguard'||role==='raider'){
    // Vanguard steel is clean and broad; the raider's cleaver is heavier and chipped.
    if(role==='vanguard'){
      line(ctx,25,28,29+swing,9,p.dark,4);line(ctx,25,27,29+swing,9,p.metal,2);
      line(ctx,26,25,30+swing,8,p.light,1);
      // A compact kite shield gives the front-line class a clear left-side silhouette.
      rect(ctx,3,18,8,13,p.dark);rect(ctx,4,19,6,10,p.metal);rect(ctx,5,20,4,8,p.cloth);
      rect(ctx,6,22,2,4,p.accent);line(ctx,5,20,9,28,p.trim,1);
    }else{
      line(ctx,25,28,29+swing,9,p.dark,6);line(ctx,25,27,29+swing,9,p.metal,3);
      line(ctx,27,25,30+swing,8,p.light,1);rect(ctx,26,13,4,5,p.accent);
      rect(ctx,23,28,4,3,p.leather);
    }
    line(ctx,22,27,28,29,p.accent,2);rect(ctx,23,29,2,3,p.leather);
    if(action==='attack'&&frame%12<8){
      ctx.save();ctx.globalAlpha=frame%12<4?.78:.42;
      line(ctx,27,7,32,13,p.trim,2);line(ctx,30,10,34,17,p.light,1);ctx.restore();
    }
    if(role==='raider'){rect(ctx,26,15,3,3,p.dark);rect(ctx,27,13,2,2,p.accent);}
  }else if(role==='ranger'){
    // Curved bow and taut string, plus a small quiver.
    line(ctx,26,9,29,18,p.accent,2);line(ctx,29,18,26,29,p.accent,2);line(ctx,26,9,26,29,p.metal,1);
    line(ctx,26,10,27,19,p.light,1);rect(ctx,20,13,3,8,p.leather);rect(ctx,21,12,2,2,p.accent);
    if(action==='attack'){line(ctx,23,19,32,14,p.light,1);line(ctx,32,14,29,14,p.light,1);}
  }else{
    // Tall staff with a faceted crystal and animated magic motes.
    line(ctx,26,31,28,8,p.dark,4);line(ctx,27,29,29,8,p.accent,1);
    rect(ctx,25,5,6,6,p.dark);rect(ctx,26,5,4,5,p.metal);rect(ctx,27,4,2,5,p.accent);
    rect(ctx,27,6,2,2,role==='mage'?'#a4ffff':'#fff0b0');
    if(frame%24<12){rect(ctx,31,12,2,2,p.accent);rect(ctx,24,3,2,2,p.light);}
  }
}

/** Draws an authored, class-specific 32x40 pixel character with readable equipment. */
export function drawUnitSprite(
  ctx:CanvasRenderingContext2D,centerX:number,centerY:number,team:SpriteTeam,role:SpriteRole,
  selected=false,frame=0,action:'idle'|'walk'|'attack'|'hit'|'defeat'='idle'
){
  const p=PALETTES[role];
  const left=Math.round(centerX-16),top=Math.round(centerY-20);
  ctx.save();ctx.translate(left,top);
  // Allies face right toward the field; hostile units face left toward the squad.
  if(team==='enemy'){ctx.translate(32,0);ctx.scale(-1,1);}
  if(action==='attack'){
    const lunge=frame%12<4?2:frame%12<8?5:0;
    ctx.translate(lunge,0);ctx.translate(16,22);ctx.rotate(frame%12<4?-.09:frame%12<8?.12:0);ctx.translate(-16,-22);
  }
  if(action==='hit'){ctx.translate(frame%4<2?-2:2,0);}
  if(action==='defeat'){ctx.globalAlpha=.48;ctx.translate(0,5);ctx.rotate(-.08);}
  // Layered contact shadow and rim light give the sprite a lifted tabletop presence.
  const shadow=ctx.createRadialGradient(16,38,2,16,38,17);
  shadow.addColorStop(0,'#080f19aa');shadow.addColorStop(1,'#080f1900');
  ctx.fillStyle=shadow;ctx.beginPath();ctx.ellipse(16,39,17,5,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=team==='ally'?'#9bc8e655':'#e89b7955';
  ctx.fillRect(7,40,18,1);
  // A soft cast shadow offset toward the lower-right reinforces the isometric light direction.
  ctx.fillStyle='#080f1944';ctx.beginPath();ctx.ellipse(19,40,13,3,0,0,Math.PI*2);ctx.fill();
  if(selected){
    const glow=ctx.createRadialGradient(16,38,3,16,38,22);
    glow.addColorStop(0,team==='ally'?'#9bc8e622':'#e89b7922');glow.addColorStop(1,'#00000000');
    ctx.fillStyle=glow;ctx.beginPath();ctx.ellipse(16,38,22,7,0,0,Math.PI*2);ctx.fill();
  }
  if(selected){const pulse=.7+(frame%24)/80;ctx.strokeStyle='#fff0ad';ctx.globalAlpha=pulse;ctx.lineWidth=1.25;ctx.setLineDash([3,2]);ctx.beginPath();ctx.ellipse(16,38,16,4,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;}
  drawBody(ctx,p,role,team,frame,action);drawHead(ctx,p,role,frame);drawEquipment(ctx,p,role,frame,action);
  if(action==='hit'){ctx.globalAlpha=.62;rect(ctx,9,5,15,30,'#fff1cf');}
  if(action==='defeat'){rect(ctx,5,38,23,2,'#d9c6a0');}
  if((role==='adept'||role==='mage')&&frame%32<16){
    rect(ctx,3,13,2,2,p.accent);rect(ctx,30,20,2,2,p.light);
    rect(ctx,5,27+(frame%4<2?0:1),1,2,p.trim);
  }
  if(role==='vanguard'&&frame%36<18){rect(ctx,8,15,2,2,p.accent);}
  if(role==='ranger'&&frame%28<14){rect(ctx,24,15,2,2,p.trim);}
  if(action==='walk'&&frame%8<4){
    ctx.globalAlpha=.55;rect(ctx,7,39,3,1,p.accent);rect(ctx,24,40,3,1,p.trim);ctx.globalAlpha=1;
  }
  if(action==='attack'&&(role==='adept'||role==='mage')){
    ctx.globalAlpha=frame%12<6?.9:.45;
    rect(ctx,29,5,4,2,p.accent);rect(ctx,31,7,2,3,p.light);ctx.globalAlpha=1;
  }
  ctx.restore();
}

/** Draw a deterministic, layered terrain plate with a visible front/right bevel. */
export function drawTerrainTile(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,kind:'plain'|'forest'|'water',frame=0){
  const unit=4,cols=Math.ceil(size/unit),rows=Math.ceil(size/unit);
  const tileX=Math.floor(x/size),tileY=Math.floor(y/size);
  const hash=(a:number,b:number)=>((a*17+b*31+a*b*7+tileX*13+tileY*19)%23+23)%23;
  const variant=(tileX*7+tileY*11+tileX*tileY)%4;
  const polygon=(points:number[][],fill:string|CanvasGradient|CanvasPattern)=>{
    ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.closePath();ctx.fill();
  };
  ctx.save();
  // The dark lower and right faces make each square read as a raised terrain slab.
  const base=kind==='water'?'#163b53':kind==='forest'?'#243d2d':'#394a32';
  polygon([[x+2,y+3],[x+size-3,y+3],[x+size-1,y+size-12],[x+size-5,y+size-2],[x+4,y+size-2],[x+1,y+size-11]],'#101a22');
  polygon([[x+size-4,y+4],[x+size-1,y+7],[x+size-1,y+size-12],[x+size-5,y+size-2]],kind==='water'?'#102e43':'#1b2c25');
  polygon([[x+2,y+size-12],[x+size-5,y+size-2],[x+4,y+size-2],[x+1,y+size-11]],kind==='water'?'#24536a':'#34472f');
  const top=ctx.createLinearGradient(x,y,x+size,y+size);
  if(kind==='water'){top.addColorStop(0,'#397b91');top.addColorStop(.55,'#245c75');top.addColorStop(1,'#173e59');}
  else if(kind==='forest'){top.addColorStop(0,'#64844a');top.addColorStop(.55,'#42643b');top.addColorStop(1,'#2d4c34');}
  else{top.addColorStop(0,'#91a65c');top.addColorStop(.5,'#718b4b');top.addColorStop(1,'#526d3e');}
  polygon([[x+2,y+2],[x+size-3,y+2],[x+size-2,y+size-14],[x+size-6,y+size-10],[x+4,y+size-10],[x+1,y+size-14]],top);
  // The taller front bevel makes the battlefield read as stacked terrain plates.
  polygon([[x+2,y+2],[x+size-3,y+2],[x+size-7,y+5],[x+5,y+5]],kind==='water'?'#78b7c0':'#bdc887');
  polygon([[x+size-3,y+2],[x+size-2,y+size-14],[x+size-6,y+size-10],[x+size-7,y+5]],kind==='water'?'#173e56':'#354a32');
  ctx.beginPath();ctx.moveTo(x+2,y+2);ctx.lineTo(x+size-3,y+2);ctx.lineTo(x+size-2,y+size-14);ctx.lineTo(x+size-6,y+size-10);ctx.lineTo(x+4,y+size-10);ctx.lineTo(x+1,y+size-14);ctx.closePath();ctx.clip();
  for(let gy=0;gy<rows;gy++)for(let gx=0;gx<cols;gx++){
    const h=hash(gx,gy);
    if(kind==='water'){
      if(h%3===0)rect(ctx,x+gx*unit+1,y+gy*unit+1,3+(h%3)*3,2,h%8===0?'#86c9c8':'#438ba0');
      if(h%11===0)rect(ctx,x+gx*unit+1,y+gy*unit+3,5,1,'#b0dfd2');
    }else if(h%3===0)rect(ctx,x+gx*unit+1,y+gy*unit+1,2,2,kind==='forest'?'#759354':'#a8b96a');
    else if(h%7===0)rect(ctx,x+gx*unit+1,y+gy*unit+1,2,2,'#344e36');
  }
  if(kind==='water'){
    const shift=(frame%48<24?0:4)+(variant%2)*2;
    rect(ctx,x+7+shift,y+14+(variant%3)*4,15,2,'#b0e1d8');
    rect(ctx,x+36-shift,y+39-(variant%2)*5,12,2,'#83c8cf');
    rect(ctx,x+16,y+25,4,2,'#163e58');
    rect(ctx,x+29,y+9,9,1,'#4c91a4');
  }else if(kind==='forest'){
    // Layered canopy: trunk, rear foliage, broad crown and lit leaf clusters.
    const breeze=frame%64<32?0:1;
    // A soft, deterministic ground shadow anchors the tree to its raised tile.
    ctx.fillStyle='#17251d66';ctx.beginPath();ctx.ellipse(x+30,y+43,21,5,0,0,Math.PI*2);ctx.fill();
    rect(ctx,x+25,y+31,10,18,'#4c392c');
    rect(ctx,x+20,y+16,23,27,'#20392d');
    rect(ctx,x+16,y+13,27,26,'#315b3c');
    rect(ctx,x+20+breeze,y+8,22,24,'#477a45');
    rect(ctx,x+24+breeze+(variant%2)*3,y+10+(variant%3),10,8,'#82a957');
    rect(ctx,x+18-breeze-(variant%2)*2,y+24,7,5,'#79a455');
    rect(ctx,x+36+breeze,y+19,5,7,'#294a36');
    rect(ctx,x+26,y+37,3,10,'#8a6440');
    rect(ctx,x+12,y+43,10,2,'#405d39');rect(ctx,x+34,y+45,11,2,'#405d39');
    rect(ctx,x+22+breeze,y+15,3,2,'#a0bd69');rect(ctx,x+37-breeze,y+27,3,2,'#6f9a4d');
    // Brief firefly glints are sparse and phase-shifted by tile coordinates.
    if((frame+tileX*11+tileY*7)%72<10){
      ctx.globalAlpha=.7;rect(ctx,x+13+(variant%3)*7,y+17+(variant%2)*8,2,2,'#e4dc91');ctx.globalAlpha=1;
    }
  }else{
    rect(ctx,x+8,y+12,2,5,'#c4bd70');rect(ctx,x+10,y+10,2,3,'#e1d78f');
    rect(ctx,x+45,y+33,2,5,'#c4bd70');rect(ctx,x+47,y+31,2,3,'#e1d78f');
    rect(ctx,x+29,y+48,3,2,'#4c693d');rect(ctx,x+4,y+39,2,2,'#e2ca83');
    // Small authored landmarks break up the grass without obscuring unit silhouettes.
    if(variant===0){
      rect(ctx,x+35,y+22,8,3,'#405a37');rect(ctx,x+37,y+20,5,3,'#77964b');
      rect(ctx,x+38,y+19,2,2,'#d8c77d');rect(ctx,x+41,y+21,2,2,'#b6c77a');
    }else if(variant===1){
      rect(ctx,x+33,y+17,7,5,'#34463a');rect(ctx,x+34,y+16,6,4,'#8d9275');
      rect(ctx,x+35,y+16,3,2,'#c4c5a2');rect(ctx,x+38,y+19,2,2,'#6d7861');
    }else if(variant===2){
      rect(ctx,x+12,y+30,3,5,'#46613a');rect(ctx,x+15,y+27,2,7,'#5e7a42');
      rect(ctx,x+13,y+27,2,2,'#e4d18a');rect(ctx,x+16,y+26,2,2,'#d4a7a0');
      rect(ctx,x+10,y+34,2,2,'#b8c77a');
    }else{
      rect(ctx,x+37,y+39,7,3,'#3b5135');rect(ctx,x+39,y+36,5,4,'#8c9279');
      rect(ctx,x+40,y+35,3,2,'#c6c7a5');rect(ctx,x+42,y+38,2,2,'#68765d');
      rect(ctx,x+35,y+42,3,2,'#d2c77d');
    }
  }
  ctx.restore();
  // Fine seams and corner glints keep the tactical grid legible on small screens.
  ctx.save();ctx.strokeStyle=kind==='water'?'#193f55':'#405b3b';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(x+2.5,y+2.5);ctx.lineTo(x+size-3.5,y+2.5);ctx.lineTo(x+size-2.5,y+size-8.5);ctx.stroke();
  ctx.strokeStyle=kind==='water'?'#80c4c6':'#bdca88';ctx.globalAlpha=.7;
  ctx.beginPath();ctx.moveTo(x+4,y+3);ctx.lineTo(x+size-5,y+3);ctx.stroke();ctx.restore();
}

/** Draw a small broken ford monument as a non-blocking battlefield landmark. */
export function drawFordRuin(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,frame=0){
  const poly=(points:number[][],fill:string)=>{
    ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.closePath();ctx.fill();
  };
  ctx.save();
  ctx.fillStyle='#111b1b88';ctx.beginPath();ctx.ellipse(x+30,y+46,23,6,0,0,Math.PI*2);ctx.fill();
  // Uneven foundation stones, with the front and right faces visibly bevelled.
  poly([[x+9,y+40],[x+39,y+40],[x+49,y+46],[x+17,y+49]],'#343b39');
  poly([[x+9,y+40],[x+39,y+40],[x+39,y+44],[x+17,y+47]],'#9b987e');
  poly([[x+39,y+40],[x+49,y+46],[x+49,y+49],[x+39,y+44]],'#4a514b');
  // Two fractured uprights frame the old crossing marker.
  poly([[x+13,y+18],[x+21,y+17],[x+22,y+41],[x+14,y+42]],'#555d55');
  poly([[x+13,y+18],[x+17,y+15],[x+25,y+16],[x+21,y+20]],'#c1b99b');
  poly([[x+21,y+20],[x+25,y+16],[x+25,y+39],[x+22,y+41]],'#353e3d');
  poly([[x+36,y+15],[x+44,y+17],[x+43,y+41],[x+35,y+41]],'#555d55');
  poly([[x+36,y+15],[x+40,y+12],[x+47,y+16],[x+44,y+20]],'#c1b99b');
  poly([[x+44,y+20],[x+47,y+16],[x+46,y+39],[x+43,y+41]],'#343d3c');
  // A broken lintel gives the structure a distinctive silhouette.
  poly([[x+15,y+18],[x+26,y+11],[x+43,y+14],[x+47,y+19],[x+31,y+23]],'#777d70');
  poly([[x+15,y+18],[x+26,y+11],[x+28,y+15],[x+19,y+22]],'#c5bea1');
  poly([[x+28,y+15],[x+43,y+14],[x+47,y+19],[x+31,y+23]],'#414a47');
  // Chips, a faded crossing sigil, and moss soften the masonry.
  ctx.fillStyle='#303b38';ctx.fillRect(x+25,y+16,3,2);ctx.fillRect(x+31,y+20,2,2);
  ctx.fillStyle='#a8a184';ctx.fillRect(x+17,y+26,2,7);ctx.fillRect(x+39,y+24,2,8);
  ctx.fillStyle='#657b4a';ctx.fillRect(x+11,y+39,5,2);ctx.fillRect(x+42,y+39,5,2);
  ctx.fillStyle='#d8c38b';ctx.fillRect(x+28,y+27,5,1);ctx.fillRect(x+30,y+25,1,5);
  if(frame%48<12){
    ctx.globalAlpha=.55;ctx.fillStyle='#f0d58c';ctx.fillRect(x+29,y+25,3,3);ctx.globalAlpha=1;
  }
  ctx.restore();
}


/** Draw a raised isometric terrain diamond with shaded front and side faces. */
export function drawIsometricTerrainTile(ctx:CanvasRenderingContext2D,cx:number,cy:number,halfW:number,halfH:number,kind:'plain'|'forest'|'water',frame=0){
 const dx=Math.round((cx-300)/30),dy=Math.round((cy-100)/15),tileX=(dx+dy)/2,tileY=(dy-dx)/2;
 const variant=(tileX*7+tileY*11+tileX*tileY)%4;
 const poly=(points:number[][],fill:string)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();ctx.fill();};
 const top=kind==='water'?'#397b91':kind==='forest'?'#64844a':'#91a65c';
 const mid=kind==='water'?'#245c75':kind==='forest'?'#42643b':'#718b4b';
 const dark=kind==='water'?'#173e59':kind==='forest'?'#2d4c34':'#526d3e';
 ctx.save();
 // Deep side walls are deliberately visible; each tile reads as a miniature terrain diorama.
 poly([[cx-halfW,cy],[cx,cy+halfH],[cx,cy+halfH+11],[cx-halfW,cy+11]],'#17251f');
 poly([[cx,cy+halfH],[cx+halfW,cy],[cx+halfW,cy+11],[cx,cy+halfH+11]],kind==='water'?'#102e43':'#26382b');
 poly([[cx-halfW,cy],[cx,cy-halfH],[cx+halfW,cy],[cx,cy+halfH]],mid);
 poly([[cx-halfW,cy],[cx,cy-halfH],[cx,cy-halfH+3],[cx-halfW+5,cy+2]],kind==='water'?'#78b7c0':'#bdc887');
 poly([[cx,cy-halfH],[cx+halfW,cy],[cx+halfW-5,cy+2],[cx,cy-halfH+3]],kind==='water'?'#173e56':'#354a32');
 ctx.save();ctx.beginPath();ctx.moveTo(cx-halfW+2,cy);ctx.lineTo(cx,cy-halfH+2);ctx.lineTo(cx+halfW-2,cy);ctx.lineTo(cx,cy+halfH-2);ctx.closePath();ctx.clip();
 for(let gy=-5;gy<=5;gy++)for(let gx=-10;gx<=10;gx++){
  const hash=(gx*17+gy*31+tileX*13+tileY*19+gx*gy*7+2300)%23;
  const px=cx+gx*3,py=cy+gy*2;
  if(kind==='water'){
   if(hash%4===0){ctx.fillStyle=hash%8===0?'#a8d8d0':'#438ba0';ctx.fillRect(px,py,5,1);}
  }else if(hash%3===0){ctx.fillStyle=kind==='forest'?'#759354':'#a8b96a';ctx.fillRect(px,py,2,2);}
  else if(hash%9===0){ctx.fillStyle='#344e36';ctx.fillRect(px,py,2,2);}
 }
 if(kind==='water'){
  const shift=frame%48<24?0:4;ctx.fillStyle='#b0e1d8';ctx.fillRect(cx-15+shift,cy-3,13,2);ctx.fillStyle='#83c8cf';ctx.fillRect(cx+5-shift,cy+5,10,1);
 }else if(kind==='forest'){
  // A raised canopy with a dark trunk and offset highlight clusters.
  ctx.fillStyle='#17251d88';ctx.beginPath();ctx.ellipse(cx,cy+4,18,6,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#4c392c';ctx.fillRect(cx-4,cy-4,8,17);
  ctx.fillStyle='#20392d';ctx.fillRect(cx-17,cy-23,34,25);
  ctx.fillStyle='#315b3c';ctx.fillRect(cx-14,cy-25,28,23);
  ctx.fillStyle='#477a45';ctx.fillRect(cx-10+(frame%64<32?0:1),cy-28,21,20);
  ctx.fillStyle='#82a957';ctx.fillRect(cx-5,cy-25,9,7);ctx.fillStyle='#a0bd69';ctx.fillRect(cx-9,cy-20,3,2);
 }else{
  // Scatter small authored props on grass tiles. Their deterministic tile hash prevents
  // the battlefield from looking like a repeated checkerboard while keeping silhouettes clear.
  const prop=(((tileX*19+tileY*23+tileX*tileY*5)%7)+7)%7;
  if(prop===0||prop===3){
   ctx.fillStyle='#24352c88';ctx.beginPath();ctx.ellipse(cx+9,cy+5,12,4,0,0,Math.PI*2);ctx.fill();
   poly([[cx-1,cy+3],[cx+3,cy-3],[cx+9,cy-4],[cx+13,cy+1],[cx+10,cy+6],[cx+1,cy+6]],'#68756a');
   poly([[cx-1,cy+3],[cx+3,cy-3],[cx+8,cy-2],[cx+5,cy+4]],'#aeb29a');
   poly([[cx+8,cy-2],[cx+13,cy+1],[cx+10,cy+6],[cx+5,cy+4]],'#414f49');
   ctx.fillStyle='#d0c7a2';ctx.fillRect(cx+2,cy-3,4,2);
   ctx.fillStyle='#8c9b82';ctx.fillRect(cx-7,cy+5,3,2);
  }else if(prop===1||prop===5){
   ctx.fillStyle='#344b32';ctx.fillRect(cx-14,cy+5,13,2);ctx.fillStyle='#76904c';ctx.fillRect(cx-12,cy+3,7,2);
   ctx.fillStyle='#5a4935';ctx.fillRect(cx+8,cy+5,11,2);ctx.fillStyle='#a08a5b';ctx.fillRect(cx+11,cy+4,5,1);
  }else if(prop===2){
   ctx.fillStyle='#e6d49a';ctx.fillRect(cx-11,cy+1,2,2);ctx.fillRect(cx-5,cy+5,2,2);ctx.fillRect(cx+14,cy+2,2,2);
   ctx.fillStyle='#577541';ctx.fillRect(cx-10,cy+3,1,2);ctx.fillRect(cx-4,cy+7,1,2);ctx.fillRect(cx+15,cy+4,1,2);
  }
  ctx.fillStyle='#c4bd70';ctx.fillRect(cx-20,cy+4,2,5);ctx.fillRect(cx+16,cy-1,2,5);
  if(variant===0){ctx.fillStyle='#405a37';ctx.fillRect(cx+8,cy-6,7,3);ctx.fillStyle='#d8c77d';ctx.fillRect(cx+10,cy-8,3,2);}
  else if(variant===1){ctx.fillStyle='#8d9275';ctx.fillRect(cx-15,cy+2,7,3);ctx.fillStyle='#c4c5a2';ctx.fillRect(cx-13,cy+1,3,2);}
  else if(variant===2){ctx.fillStyle='#5e7a42';ctx.fillRect(cx+13,cy+4,3,5);ctx.fillStyle='#e4d18a';ctx.fillRect(cx+14,cy+2,2,2);}
  else{ctx.fillStyle='#8c9279';ctx.fillRect(cx-20,cy-5,7,3);ctx.fillStyle='#c6c7a5';ctx.fillRect(cx-18,cy-6,3,2);}
 }
 ctx.restore();
 ctx.strokeStyle=kind==='water'?'#193f55':'#405b3b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx-halfW+2,cy);ctx.lineTo(cx,cy-halfH+2);ctx.lineTo(cx+halfW-2,cy);ctx.lineTo(cx,cy+halfH-2);ctx.closePath();ctx.stroke();
 ctx.strokeStyle=kind==='water'?'#80c4c6':'#bdca88';ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(cx-halfW+5,cy-1);ctx.lineTo(cx,cy-halfH+4);ctx.lineTo(cx+halfW-5,cy-1);ctx.stroke();ctx.restore();
}
