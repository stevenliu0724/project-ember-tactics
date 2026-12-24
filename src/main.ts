import './style.css';
import { canCounterattack, formatStrike, resolvePhysicalExchange, type Combatant, type TerrainKind } from './game/combat';
import { advanceNativeTransientPhase, NATIVE_TRANSIENT_START, type NativeTransientUnitState } from './game/nativeTransient';
import { findReachableTiles, findShortestPath, isReachableTile } from './game/pathfinding';
import { findEnemyTarget, isValidAttackTarget } from './game/targeting';
import { isValidMovementDestination } from './game/movement';
import { createBattleSave, parseBattleSave } from './game/save';
import { getBattleOutcome } from './game/outcome';
import { ASHEN_FORD_MISSION, evaluateMissionObjectives } from './game/mission';
import { drawFordRuin, drawTerrainTile, drawUnitSprite, type SpriteRole } from './game/pixelArt';

type Unit = Combatant & { team: 'ally'|'enemy'; x: number; y: number; moved?: boolean; acted?: boolean; weaponReach: number; transientStatus?: boolean; recordByte5: number; recordByte6: number; transients: number[]; visualAction?: 'walk' | 'attack' | 'hit' | 'defeat'; visualActionUntil?: number; visualMoveFromX?: number; visualMoveFromY?: number; visualMoveStart?: number; visualMoveEnd?: number };
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <header><div><small>TACTICAL RPG PROTOTYPE</small><h1>EMBER TACTICS</h1></div><div class="top-actions"><button id="mode">Modern mode</button><button id="save">Save</button><button id="load">Load</button><button id="end">End turn</button></div></header>
  <main><section class="battle"><div class="mission"><div><small>MISSION 01</small><h2>The Ashen Ford</h2><p>Secure the crossing. Defeat all hostile units.</p><div id="objectives" class="objectives" aria-live="polite"></div></div><span id="turn">PLAYER PHASE</span></div><canvas id="map" width="720" height="480"></canvas><div class="legend"><span>◆ Ally</span><span>◆ Enemy</span><span>■ Forest: defensive terrain</span><span>■ Water: impassable</span></div><p class="controls-hint">Tap an ally to select · Tap a highlighted enemy to attack · Tap an open highlighted tile to move</p></section>
  <aside><h3>Unit status</h3><div id="unit"><p>Select a unit on the battlefield.</p></div><h3>Battle log</h3><ol id="log"><li>Your squad approaches the ford.</li></ol><button class="reset" id="reset">Restart mission</button></aside></main>
  <footer>Combat milestone · Terrain, hit/evasion, criticals, weapon effects and counters</footer>`;
const canvas = document.querySelector<HTMLCanvasElement>('#map')!;
const ctx = canvas.getContext('2d')!;
const logEl = document.querySelector<HTMLOListElement>('#log')!;
const unitEl = document.querySelector<HTMLDivElement>('#unit')!;
const cols=12, rows=8, size=60;
const terrain: TerrainKind[][] = Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x):TerrainKind => (x===5 && y>1 && y<7) ? 'water' : ((x*7+y*3)%13===0 ? 'forest':'plain')));
const units: Unit[] = [
 {name:'Sol · Vanguard',team:'ally',x:1,y:2,hp:28,maxHp:28,ap:9,dp:5,hit:82,evasion:8,critClass:0,weaponEffect:0,weaponReach:1,recordByte5:0,recordByte6:2,transients:[0,0,0,0,0,0]},
 {name:'Ares · Ranger',team:'ally',x:1,y:4,hp:22,maxHp:22,ap:7,dp:3,hit:88,evasion:12,critClass:1,weaponEffect:3,weaponReach:3,recordByte5:0,recordByte6:2,transients:[0,0,0,0,0,0]},
 {name:'Yuni · Adept',team:'ally',x:2,y:3,hp:18,maxHp:18,ap:8,dp:2,hit:84,evasion:6,critClass:2,weaponEffect:4,weaponParameter:8,weaponReach:2,recordByte5:0,recordByte6:2,transients:[0,0,0,0,0,0]},
 {name:'Ash Raider',team:'enemy',x:9,y:2,hp:17,maxHp:17,ap:6,dp:3,hit:75,evasion:5,critClass:0,weaponEffect:0,weaponReach:1,recordByte5:0,recordByte6:0,transients:[0,0,0,0,0,0]},
 {name:'Ash Raider',team:'enemy',x:10,y:4,hp:17,maxHp:17,ap:6,dp:3,hit:75,evasion:5,critClass:0,weaponEffect:2,weaponParameter:20,weaponReach:1,recordByte5:0,recordByte6:0,transients:[0,0,0,0,0,0]},
 {name:'Cinder Mage',team:'enemy',x:8,y:6,hp:14,maxHp:14,ap:8,dp:1,hit:80,evasion:4,critClass:7,weaponEffect:0,weaponReach:3,recordByte5:0,recordByte6:0,transients:[0,0,0,0,0,0]}
];
let selected: Unit|null=null, enemyPhase=false, modern=true, gameOver=false;
let visualFrame = 0;
type BattleParticle = {x:number;y:number;vx:number;vy:number;born:number;life:number;color:string;size:number;kind:'spark'|'ring'|'number'|'dust';label?:string};
const battleParticles:BattleParticle[]=[];
function dustAt(x:number,y:number){
 const cx=x*size+30,cy=y*size+49;
 for(let i=0;i<7;i++){
  const angle=(Math.PI*2*i/7)+(visualFrame%5)*.12,speed=.45+(i%3)*.22;
  battleParticles.push({x:cx+(i%3-1)*3,y:cy,vx:Math.cos(angle)*speed,vy:-.35-(i%2)*.2,born:visualFrame,life:15+(i%4)*3,color:i%2?'#c7b18a':'#e0ca9b',size:2+(i%2),kind:'dust'});
 }
}
function burstAt(x:number,y:number,color:string,critical=false,damage?:number){
 const cx=x*size+30,cy=y*size+25;
 battleParticles.push({x:cx,y:cy,vx:0,vy:0,born:visualFrame,life:critical?30:20,color,size:critical?15:10,kind:'ring'});
 const count=critical?14:8;
 for(let i=0;i<count;i++){
  const angle=(Math.PI*2*i/count)+(visualFrame%7)*.08,speed=(critical?1.8:1.2)+(i%3)*.45;
  battleParticles.push({x:cx,y:cy,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-0.4,born:visualFrame,life:critical?26:18,color,size:critical?3:2,kind:'spark'});
 }
 if(damage!==undefined)battleParticles.push({x:cx,y:cy-12,vx:0,vy:-.65,born:visualFrame,life:38,color:critical?'#fff0a8':'#ffffff',size:critical?18:14,kind:'number',label:String(damage)});
}
let hoveredTile: {x:number;y:number}|null=null;
const distance=(a:Unit,b:Unit)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function say(s:string){const li=document.createElement('li');li.textContent=s;logEl.prepend(li);}
function terrainAt(u:Unit){return terrain[u.y]?.[u.x] ?? 'plain';}
function terrainDefense(kind:TerrainKind){return kind==='forest'?{attackPercent:100,defensePercent:120}:{attackPercent:100,defensePercent:100};}
function movementRange(u:Unit){return findReachableTiles(cols,rows,{x:u.x,y:u.y},3,(x,y)=>terrain[y]?.[x]!=='water'&&!units.some(other=>other.hp>0&&other!==u&&other.x===x&&other.y===y));}
function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const reachable=selected&&!selected.moved?movementRange(selected):[];
 for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
  const t=terrain[y][x],px=x*size,py=y*size;drawTerrainTile(ctx,px,py,size,t,visualFrame);
  // Draw a narrow, broken shoreline on walkable tiles that border the ford.
  if(t==='plain'){
   const banks=[{dx:-1,dy:0,side:'left'},{dx:1,dy:0,side:'right'},{dx:0,dy:-1,side:'top'},{dx:0,dy:1,side:'bottom'}]
    .filter(b=>terrain[y+b.dy]?.[x+b.dx]==='water');
   for(const bank of banks){
    const seed=(x*13+y*19)%11;
    ctx.save();ctx.globalAlpha=.72;ctx.fillStyle='#d6c58a';
    if(bank.side==='left'||bank.side==='right'){
     const edge=bank.side==='left'?px+4:px+size-6;
     ctx.fillRect(edge,py+8+seed,2,13);ctx.fillRect(edge,py+31-seed%5,2,10);
     ctx.fillStyle='#8b9a5b';ctx.fillRect(edge+(bank.side==='left'?2:-2),py+15+seed,2,3);
     ctx.fillStyle='#b8a879';ctx.fillRect(edge+(bank.side==='left'?2:-2),py+39-seed%7,3,2);
    }else{
     const edge=bank.side==='top'?py+4:py+size-6;
     ctx.fillRect(px+9+seed,edge,13,2);ctx.fillRect(px+34-seed%5,edge,10,2);
     ctx.fillStyle='#8b9a5b';ctx.fillRect(px+15+seed,edge+(bank.side==='top'?2:-2),2,3);
    }
    ctx.restore();
   }
  }
  if(selected&&selected.team==='ally'&&!selected.moved&&isReachableTile(reachable,{x,y})){ctx.fillStyle='rgba(246,190,76,.22)';ctx.fillRect(px+2,py+2,size-4,size-4);}
 }
 // The old ford marker is a decorative overlay, never a blocking tile.
 drawFordRuin(ctx,6*size,1*size,size,visualFrame);
 if(selected&&!selected.moved&&hoveredTile&&isReachableTile(reachable,hoveredTile)){
  const passable=(x:number,y:number)=>terrain[y]?.[x]!=='water'&&!units.some(u=>u.hp>0&&u!==selected&&u.x===x&&u.y===y);
  const path=findShortestPath(cols,rows,{x:selected.x,y:selected.y},p=>p.x===hoveredTile!.x&&p.y===hoveredTile!.y,passable);
  if(path&&path.length){
   ctx.save();ctx.strokeStyle='#ffe3a0';ctx.lineWidth=4;ctx.setLineDash([7,5]);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(selected.x*size+30,selected.y*size+30);
   for(const point of path)ctx.lineTo(point.x*size+30,point.y*size+30);
   ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#fff0c4';ctx.beginPath();ctx.arc(hoveredTile.x*size+30,hoveredTile.y*size+30,7,0,Math.PI*2);ctx.fill();ctx.restore();
  }
 }
 for(const u of units.filter(u=>u.hp>0 || (u.visualAction==='defeat' && u.visualActionUntil!==undefined && visualFrame<u.visualActionUntil))){
  const role: SpriteRole = u.name.startsWith('Sol') ? 'vanguard' : u.name.startsWith('Ares') ? 'ranger' : u.name.startsWith('Yuni') ? 'adept' : u.name.startsWith('Cinder') ? 'mage' : 'raider';
  const action = u.visualActionUntil !== undefined && visualFrame < u.visualActionUntil ? (u.visualAction ?? 'idle') : 'idle';
  let renderX = u.x, renderY = u.y;
  if (u.visualMoveStart !== undefined && u.visualMoveEnd !== undefined && visualFrame < u.visualMoveEnd) {
    const progress = Math.max(0, Math.min(1, (visualFrame - u.visualMoveStart) / (u.visualMoveEnd - u.visualMoveStart)));
    renderX = (u.visualMoveFromX ?? u.x) + (u.x - (u.visualMoveFromX ?? u.x)) * progress;
    renderY = (u.visualMoveFromY ?? u.y) + (u.y - (u.visualMoveFromY ?? u.y)) * progress;
  }
  drawUnitSprite(ctx,renderX*size+30,renderY*size+29,u.team,role,selected===u,visualFrame,action);
  if(u.hp>0 && selected && selected.team==='ally' && u.team==='enemy' && !selected.acted && distance(selected,u)<=selected.weaponReach){
   ctx.save();ctx.strokeStyle='#ffd978';ctx.lineWidth=3;ctx.setLineDash([5,3]);ctx.strokeRect(u.x*size+5,u.y*size+5,size-10,size-10);ctx.restore();
  }
  if(u.hp>0){ctx.fillStyle='#101820';ctx.fillRect(renderX*size+8,renderY*size+52,44,6);ctx.fillStyle='#7ed18a';ctx.fillRect(renderX*size+9,renderY*size+53,42*u.hp/u.maxHp,4);}
 }
 // Short-lived combat particles are rendered above units and below the result overlay.
 for(let i=battleParticles.length-1;i>=0;i--){
  const p=battleParticles[i],age=visualFrame-p.born,progress=age/p.life;
  if(progress>=1){battleParticles.splice(i,1);continue;}
  const px=p.x+p.vx*age,py=p.y+p.vy*age+(p.kind==='spark'?age*age*.025:0);
  ctx.save();ctx.globalAlpha=1-progress;ctx.fillStyle=p.color;ctx.strokeStyle=p.color;
  if(p.kind==='ring'){ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(px,py,p.size*(.35+progress),0,Math.PI*2);ctx.stroke();}
  else if(p.kind==='spark'){ctx.fillRect(px-p.size/2,py-p.size/2,p.size,p.size);}
  else if(p.kind==='dust'){ctx.beginPath();ctx.ellipse(px,py,p.size*1.2,p.size*.65,0,0,Math.PI*2);ctx.fill();}
  else{ctx.font=`900 ${p.size}px ui-sans-serif,system-ui`;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#18202b';ctx.strokeText(p.label??'',px,py);ctx.fillStyle=p.color;ctx.fillText(p.label??'',px,py);}
  ctx.restore();
 }
 if(gameOver){
  const outcome=getBattleOutcome(units);
  ctx.save();ctx.fillStyle='rgba(10,15,22,.78)';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.textAlign='center';ctx.fillStyle=outcome==='victory'?'#ffe0a0':'#ffb0a0';
  ctx.font='bold 34px ui-sans-serif,system-ui';ctx.fillText(outcome==='victory'?'VICTORY':'DEFEAT',canvas.width/2,canvas.height/2-8);
  ctx.fillStyle='#f3eee2';ctx.font='16px ui-sans-serif,system-ui';
  ctx.fillText(outcome==='victory'?'The Ashen Ford is secured.':'Your squad has fallen.',canvas.width/2,canvas.height/2+24);
  ctx.font='12px ui-sans-serif,system-ui';ctx.fillText('Restart mission to play again',canvas.width/2,canvas.height/2+52);ctx.restore();
 }
}
function updateMissionObjectives(){
 const host=document.querySelector<HTMLDivElement>('#objectives');
 if(!host)return;
 const progress=evaluateMissionObjectives(ASHEN_FORD_MISSION,units);
 host.innerHTML=ASHEN_FORD_MISSION.objectives.map((objective,index)=>{
  const item=progress[index];
  const detail=objective.kind==='eliminate-enemies'?`${item.current}/${item.target} defeated`:`${item.current}/${item.target} allies alive`;
  return `<div class="objective ${item.complete?'complete':'pending'}"><span class="objective-mark">${item.complete?'✓':'○'}</span><span class="objective-copy"><strong>${objective.description}</strong><small>${detail}</small></span></div>`;
 }).join('');
}
function updatePanel(){
 updateMissionObjectives();
 if(!selected){unitEl.innerHTML='<p>Select a unit on the battlefield.</p>';return;}
 const terrainName=terrainAt(selected);
 const adjacentTarget=findEnemyTarget(selected,units,selected.weaponReach);
 const role: SpriteRole = selected.name.startsWith('Sol') ? 'vanguard' : selected.name.startsWith('Ares') ? 'ranger' : selected.name.startsWith('Yuni') ? 'adept' : selected.name.startsWith('Cinder') ? 'mage' : 'raider';
 unitEl.innerHTML=`<div class="unit-identity"><canvas id="portrait" width="64" height="64" aria-label="Portrait of ${selected.name}"></canvas><div><h2>${selected.name}</h2><p class="unit-role">${role.toUpperCase()} · ${selected.team.toUpperCase()}</p><p>HP: ${selected.hp}/${selected.maxHp}</p></div></div><p>AP: ${selected.ap} · DP: ${selected.dp}</p><p>Hit: ${selected.hit}% · Evasion: ${selected.evasion}%</p><p>Terrain: ${terrainName}</p><p>Status: ${selected.transients.some(v=>v>0)?selected.transients.map((v,i)=>v?`+0x${(NATIVE_TRANSIENT_START+i).toString(16)}: ${v}`:null).filter(Boolean).join(' · '):'None'}</p><p>Move: ${selected.moved?'Used':'Ready'} · Action: ${selected.acted?'Used':'Ready'}</p><p>Weapon reach: ${selected.weaponReach} · Target in range: ${adjacentTarget?.name ?? 'None'}</p><button id="attack" ${selected.acted||!adjacentTarget?'disabled':''}>${adjacentTarget?`Attack ${adjacentTarget.name}`:'No enemy in range'}</button>`;
 const portrait=document.querySelector<HTMLCanvasElement>('#portrait');
 const portraitCtx=portrait?.getContext('2d');
 if(portraitCtx){portraitCtx.clearRect(0,0,64,64);portraitCtx.save();portraitCtx.scale(1.35,1.35);drawUnitSprite(portraitCtx,24,25,selected.team,role,true,visualFrame,'idle');portraitCtx.restore();}
 unitEl.querySelector('#attack')?.addEventListener('click',()=>attack(adjacentTarget));
}
function performStrike(attacker:Unit,defender:Unit){
 attacker.visualAction='attack';attacker.visualActionUntil=visualFrame+12;
 const result=resolvePhysicalExchange(attacker,defender,terrainDefense(terrainAt(attacker)),terrainDefense(terrainAt(defender)));
 for(const strike of result.strikes){
  say(formatStrike(attacker.name,defender.name,strike));
  if(strike.hit && strike.damage > 0){
   defender.visualAction='hit';defender.visualActionUntil=visualFrame+8;
   burstAt(defender.x,defender.y,strike.critical?'#ffe08a':'#e8f2ff',strike.critical,strike.damage);
  }else if(!strike.hit){burstAt(defender.x,defender.y,'#9fb0c2',false);}

  if(strike.statusProc){defender.transients[0x25-NATIVE_TRANSIENT_START]=Math.max(defender.transients[0x25-NATIVE_TRANSIENT_START],strike.statusDuration);say(`${defender.name} receives transient +0x25 for ${strike.statusDuration} phases.`);}
 }
 if(result.defeated){defender.visualAction='defeat';defender.visualActionUntil=visualFrame+24;say(`${defender.name} is defeated.`);}
}
function advanceNativePhase(selector:number){
 const roster:NativeTransientUnitState[]=units.map(u=>({hp:u.hp,maxHp:u.maxHp,recordByte5:u.recordByte5,recordByte6:u.recordByte6,transients:[...u.transients]}));
 const result=advanceNativeTransientPhase(roster,selector);
 result.units.forEach((state,i)=>{const u=units[i];u.hp=state.hp;u.recordByte5=state.recordByte5;u.transients=state.transients;});
 for(const hit of result.damage){const u=units[hit.unitIndex];say(`Selector ${selector}: ${u.name} takes ${hit.amount} poison damage.`);if(hit.after===0)say(`${u.name} falls to poison.`);}
 for(const item of result.expired)say(`${units[item.unitIndex].name}: transient +0x${item.offset.toString(16)} expires.`);
}
function attack(targetOverride?:Unit){
 if(!selected||selected.acted||enemyPhase)return;
 const attacker=selected;
 const target=targetOverride&&isValidAttackTarget(attacker,targetOverride,attacker.weaponReach)?targetOverride:findEnemyTarget(attacker,units,attacker.weaponReach);
 if(!target){say('No enemy in melee range.');return;}
 attacker.acted=true;performStrike(attacker,target);
 if(target.hp>0&&canCounterattack(target,attacker,distance(target,attacker),target.transients[0x26-NATIVE_TRANSIENT_START]>0,target.weaponReach)&&target.weaponReach===1){
  say(`${target.name} counterattacks!`);performStrike(target,attacker);
 }
 if(getBattleOutcome(units)==='victory'){gameOver=true;say('Victory! The Ashen Ford is secured.');}
 if(attacker.hp<=0)say(`${attacker.name} falls.`);
 updatePanel();draw();
}
function canvasTileFromEvent(e:PointerEvent){
 const r=canvas.getBoundingClientRect();
 return {x:Math.floor((e.clientX-r.left)*canvas.width/r.width/size),y:Math.floor((e.clientY-r.top)*canvas.height/r.height/size)};
}
canvas.addEventListener('pointermove',e=>{
 if(!selected||selected.moved||enemyPhase||gameOver){if(hoveredTile){hoveredTile=null;draw();}return;}
 const point=canvasTileFromEvent(e);
 const reachable=movementRange(selected);
 const next=isReachableTile(reachable,point)?point:null;
 if(next?.x!==hoveredTile?.x||next?.y!==hoveredTile?.y){hoveredTile=next;draw();}
});
canvas.addEventListener('pointerleave',()=>{if(hoveredTile){hoveredTile=null;draw();}});
canvas.addEventListener('click',e=>{
 if(enemyPhase||gameOver)return;
 const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*canvas.width/r.width/size),y=Math.floor((e.clientY-r.top)*canvas.height/r.height/size);
 const clicked=units.find(u=>u.hp>0&&u.x===x&&u.y===y);
 if(clicked?.team==='ally'){selected=clicked;hoveredTile=null;updatePanel();draw();return;}
 if(clicked?.team==='enemy'){
  if(!selected){say('Select an allied unit before choosing a target.');return;}
  if(distance(selected,clicked)>selected.weaponReach){say(`${clicked.name} is outside weapon range.`);return;}
  attack(clicked);return;
 }
 if(!selected)return;
 const reachable=movementRange(selected);
 const occupied=units.filter(u=>u.hp>0&&u!==selected).map(u=>({x:u.x,y:u.y}));
 if(!isValidMovementDestination(selected,{x,y},reachable,occupied))return;
 hoveredTile=null;dustAt(selected.x,selected.y);dustAt(x,y);selected.visualMoveFromX=selected.x;selected.visualMoveFromY=selected.y;selected.visualMoveStart=visualFrame;selected.visualMoveEnd=visualFrame+18;selected.x=x;selected.y=y;selected.moved=true;selected.visualAction='walk';selected.visualActionUntil=visualFrame+18;say(`${selected.name} moves to (${x+1}, ${y+1}).`);updatePanel();draw();
});
const SAVE_KEY = 'ember-tactics-battle-v1';
function saveBattle(){
 try {
  const snapshot=createBattleSave({
   units:units.map(u=>({name:u.name,team:u.team,x:u.x,y:u.y,hp:u.hp,moved:!!u.moved,acted:!!u.acted,recordByte5:u.recordByte5,recordByte6:u.recordByte6,transients:[...u.transients]})),
   modern,gameOver,log:Array.from(logEl.querySelectorAll('li')).map(item=>item.textContent??'')
  });
  localStorage.setItem(SAVE_KEY,JSON.stringify(snapshot));
  say('Battle saved on this device.');
 } catch { say('Save failed: browser storage is unavailable or full.'); }
}
function loadBattle(){
 try {
  const raw=localStorage.getItem(SAVE_KEY);
  if(!raw){say('No saved battle found on this device.');return;}
  const snapshot=parseBattleSave(JSON.parse(raw),units.length);
  if(!snapshot||snapshot.units.some((u,i)=>u.name!==units[i].name||u.team!==units[i].team||u.x>=cols||u.y>=rows)){
   say('Saved battle is invalid or incompatible with this version.');return;
  }
  snapshot.units.forEach((saved,i)=>{
   const unit=units[i];unit.x=saved.x;unit.y=saved.y;unit.hp=Math.min(saved.hp,unit.maxHp);
   unit.moved=saved.moved;unit.acted=saved.acted;unit.recordByte5=saved.recordByte5;
   unit.recordByte6=saved.recordByte6;unit.transients=[...saved.transients];
   unit.visualAction=undefined;unit.visualActionUntil=undefined;unit.visualMoveFromX=undefined;
   unit.visualMoveFromY=undefined;unit.visualMoveStart=undefined;unit.visualMoveEnd=undefined;
  });
  modern=snapshot.modern;gameOver=snapshot.gameOver;enemyPhase=false;selected=null;hoveredTile=null;
  logEl.replaceChildren();
  snapshot.log.forEach(message=>{const item=document.createElement('li');item.textContent=message;logEl.append(item);});
  applyPresentationMode();say('Saved battle loaded.');updatePanel();draw();
 } catch { say('Load failed: saved data could not be read.'); }
}
function endTurn(){
 if(gameOver)return;advanceNativePhase(1);enemyPhase=true;document.querySelector('#turn')!.textContent='ENEMY PHASE';advanceNativePhase(0);
 for(const e of units.filter(u=>u.hp>0&&u.team==='enemy')){
  const target=units.filter(u=>u.hp>0&&u.team==='ally').sort((a,b)=>distance(a,e)-distance(b,e))[0];
  if(!target)break;const d=distance(target,e);
  if(d<=e.weaponReach){performStrike(e,target);if(target.hp>0&&canCounterattack(target,e,d,target.transients[0x26-NATIVE_TRANSIENT_START]>0,target.weaponReach)&&target.weaponReach===1){say(`${target.name} counterattacks!`);performStrike(target,e);}}
  else{
   const passable=(x:number,y:number)=>terrain[y]?.[x]!=='water'&&!units.some(u=>u.hp>0&&u!==e&&u.x===x&&u.y===y);
   const routes=units.filter(u=>u.hp>0&&u.team==='ally').map(ally=>({ally,path:findShortestPath(cols,rows,{x:e.x,y:e.y},p=>Math.abs(p.x-ally.x)+Math.abs(p.y-ally.y)<=e.weaponReach&&Math.abs(p.x-ally.x)+Math.abs(p.y-ally.y)>=1,passable)})).filter(item=>item.path!==null) as Array<{ally:Unit;path:{x:number;y:number}[]}>;
   routes.sort((a,b)=>a.path.length-b.path.length);
   const route=routes[0]?.path;
   if(route&&route.length>0){e.x=route[0].x;e.y=route[0].y;say(`${e.name} advances toward ${routes[0].ally.name}.`);
    const victim=routes[0].ally;
    if(victim.hp>0&&distance(e,victim)<=e.weaponReach){performStrike(e,victim);if(victim.hp>0&&canCounterattack(victim,e,distance(e,victim),victim.transients[0x26-NATIVE_TRANSIENT_START]>0,victim.weaponReach)&&victim.weaponReach===1){say(`${victim.name} counterattacks!`);performStrike(victim,e);}}
   }
  }
 }
 if(getBattleOutcome(units)==='defeat'){gameOver=true;say('Defeat. Your squad has fallen.');}
 for(const u of units)if(u.team==='ally'){u.moved=false;u.acted=false;}advanceNativePhase(2);
 if(getBattleOutcome(units)==='defeat'){gameOver=true;say('Defeat. Your squad has fallen.');}
 if(getBattleOutcome(units)==='victory'){gameOver=true;say('Victory! The Ashen Ford is secured.');}
 enemyPhase=false;document.querySelector('#turn')!.textContent='PLAYER PHASE';selected=null;updatePanel();draw();
}
document.querySelector('#end')!.addEventListener('click',endTurn);
document.querySelector('#save')!.addEventListener('click',saveBattle);
document.querySelector('#load')!.addEventListener('click',loadBattle);
document.querySelector('#reset')!.addEventListener('click',()=>location.reload());
function applyPresentationMode(){
 canvas.classList.toggle('classic-presentation',!modern);
 document.querySelector<HTMLButtonElement>('#mode')!.textContent=modern?'Switch to Classic':'Switch to Modern';
}
applyPresentationMode();
document.querySelector('#mode')!.addEventListener('click',()=>{modern=!modern;applyPresentationMode();say(`Switched to ${modern?'Modern':'Classic'} presentation.`);});
updatePanel();draw();
function visualAnimationLoop() {
  visualFrame += 1;
  draw();
  window.requestAnimationFrame(visualAnimationLoop);
}
window.requestAnimationFrame(visualAnimationLoop);
