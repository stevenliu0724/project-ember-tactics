import './style.css';

type Unit = { name: string; team: 'ally'|'enemy'; x: number; y: number; hp: number; maxHp: number; ap: number; moved?: boolean; acted?: boolean };
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <header><div><small>TACTICAL RPG PROTOTYPE</small><h1>EMBER TACTICS</h1></div><div class="top-actions"><button id="mode">Modern mode</button><button id="end">End turn</button></div></header>
  <main><section class="battle"><div class="mission"><div><small>MISSION 01</small><h2>The Ashen Ford</h2><p>Secure the crossing. Defeat all hostile units.</p></div><span id="turn">PLAYER PHASE</span></div><canvas id="map" width="720" height="480"></canvas><div class="legend"><span>◆ Ally</span><span>◆ Enemy</span><span>■ Forest: defensive terrain</span><span>■ Water: impassable</span></div></section>
  <aside><h3>Unit status</h3><div id="unit"><p>Select a unit on the battlefield.</p></div><h3>Battle log</h3><ol id="log"><li>Your squad approaches the ford.</li></ol><button class="reset" id="reset">Restart mission</button></aside></main>
  <footer>Prototype build · Original scenario · Simplified combat rules</footer>`;
const canvas = document.querySelector<HTMLCanvasElement>('#map')!;
const ctx = canvas.getContext('2d')!;
const logEl = document.querySelector<HTMLOListElement>('#log')!;
const unitEl = document.querySelector<HTMLDivElement>('#unit')!;
const cols=12, rows=8, size=60;
const terrain = Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=> (x===5 && y>1 && y<7) ? 'water' : ((x*7+y*3)%13===0 ? 'forest':'plain')));
const units: Unit[] = [
 {name:'Sol · Vanguard',team:'ally',x:1,y:2,hp:28,maxHp:28,ap:9},
 {name:'Ares · Ranger',team:'ally',x:1,y:4,hp:22,maxHp:22,ap:7},
 {name:'Yuni · Adept',team:'ally',x:2,y:3,hp:18,maxHp:18,ap:8},
 {name:'Ash Raider',team:'enemy',x:9,y:2,hp:17,maxHp:17,ap:6},
 {name:'Ash Raider',team:'enemy',x:10,y:4,hp:17,maxHp:17,ap:6},
 {name:'Cinder Mage',team:'enemy',x:8,y:6,hp:14,maxHp:14,ap:8}
];
let selected: Unit|null=null, enemyPhase=false, modern=true, gameOver=false;
function say(s:string){const li=document.createElement('li');li.textContent=s;logEl.prepend(li);}
function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
  const t=terrain[y][x]; ctx.fillStyle=t==='water'?'#24556a':t==='forest'?'#365b43':'#746d59';ctx.fillRect(x*size,y*size,size-1,size-1);
  if(t==='forest'){ctx.fillStyle='#203e31';ctx.beginPath();ctx.arc(x*size+30,y*size+27,15,0,Math.PI*2);ctx.fill();}
  if(selected && selected.team==='ally' && !selected.moved && Math.abs(selected.x-x)+Math.abs(selected.y-y)<=3 && t!=='water' && !units.some(u=>u.hp>0&&u.x===x&&u.y===y)){ctx.fillStyle='rgba(246,190,76,.22)';ctx.fillRect(x*size+2,y*size+2,size-4,size-4);}
 }
 for(const u of units.filter(u=>u.hp>0)){
  ctx.fillStyle=u.team==='ally'?'#f2b84b':'#d86b57';ctx.beginPath();ctx.arc(u.x*size+30,u.y*size+30,19,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=selected===u?'#fff':'#332b25';ctx.lineWidth=selected===u?4:2;ctx.stroke();
  ctx.fillStyle='#1b1b1b';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText(u.name[0],u.x*size+30,u.y*size+35);
  ctx.fillStyle='#1b1b1b';ctx.fillRect(u.x*size+9,u.y*size+51,42,5);ctx.fillStyle='#7ed18a';ctx.fillRect(u.x*size+9,u.y*size+51,42*u.hp/u.maxHp,5);
 }
}
function updatePanel(){
 if(!selected){unitEl.innerHTML='<p>Select a unit on the battlefield.</p>';return;}
 unitEl.innerHTML=`<h2>${selected.name}</h2><p>HP: ${selected.hp}/${selected.maxHp}</p><p>Attack: ${selected.ap}</p><p>Movement: ${selected.moved?'Used':'Available'} · Action: ${selected.acted?'Used':'Available'}</p><button id="attack" ${selected.acted?'disabled':''}>Attack adjacent enemy</button>`;
 unitEl.querySelector('#attack')?.addEventListener('click',attack);
}
function attack(){
 if(!selected||selected.acted||enemyPhase)return;
 const target=units.find(u=>u.hp>0&&u.team==='enemy'&&Math.abs(u.x-selected!.x)+Math.abs(u.y-selected!.y)===1);
 if(!target){say('No enemy in melee range.');return;}
 const hit=Math.random()<.82; selected.acted=true;
 if(hit){const damage=Math.max(1,Math.floor(selected.ap-target.ap*.35));target.hp=Math.max(0,target.hp-damage);say(`${selected.name} hits ${target.name} for ${damage} damage.`);if(!target.hp)say(`${target.name} is defeated.`);}
 else say(`${selected.name} misses ${target.name}.`);
 if(units.filter(u=>u.team==='enemy'&&u.hp>0).length===0){gameOver=true;say('Victory! The Ashen Ford is secured.');}
 updatePanel();draw();
}
canvas.addEventListener('click',e=>{
 if(enemyPhase||gameOver)return;
 const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*canvas.width/r.width/size),y=Math.floor((e.clientY-r.top)*canvas.height/r.height/size);
 const clicked=units.find(u=>u.hp>0&&u.x===x&&u.y===y);
 if(clicked?.team==='ally'){selected=clicked;updatePanel();draw();return;}
 if(!selected||selected.moved||terrain[y]?.[x]==='water'||units.some(u=>u.hp>0&&u.x===x&&u.y===y))return;
 const d=Math.abs(selected.x-x)+Math.abs(selected.y-y);if(d>3)return;
 selected.x=x;selected.y=y;selected.moved=true;say(`${selected.name} moves to (${x+1}, ${y+1}).`);updatePanel();draw();
});
function endTurn(){
 if(gameOver)return;enemyPhase=true;document.querySelector('#turn')!.textContent='ENEMY PHASE';
 for(const e of units.filter(u=>u.hp>0&&u.team==='enemy')){
  const target=units.filter(u=>u.hp>0&&u.team==='ally').sort((a,b)=>(Math.abs(a.x-e.x)+Math.abs(a.y-e.y))-(Math.abs(b.x-e.x)+Math.abs(b.y-e.y)))[0];
  if(!target)break;const d=Math.abs(target.x-e.x)+Math.abs(target.y-e.y);
  if(d===1){const dmg=Math.max(1,Math.floor(e.ap*.55));target.hp=Math.max(0,target.hp-dmg);say(`${e.name} strikes ${target.name} for ${dmg} damage.`);if(!target.hp)say(`${target.name} falls.`);}
  else {const dx=Math.sign(target.x-e.x),dy=Math.sign(target.y-e.y);const nx=e.x+(Math.abs(target.x-e.x)>Math.abs(target.y-e.y)?dx:0),ny=e.y+(nx===e.x?dy:0);if(terrain[ny]?.[nx]!=='water'&&!units.some(u=>u.hp>0&&u.x===nx&&u.y===ny)){e.x=nx;e.y=ny;}}
 }
 if(!units.some(u=>u.team==='ally'&&u.hp>0)){gameOver=true;say('Defeat. Your squad has fallen.');}
 for(const u of units)if(u.team==='ally'){u.moved=false;u.acted=false;}
 enemyPhase=false;document.querySelector('#turn')!.textContent='PLAYER PHASE';selected=null;updatePanel();draw();
}
function reset(){location.reload();}
document.querySelector('#end')!.addEventListener('click',endTurn);
document.querySelector('#reset')!.addEventListener('click',reset);
document.querySelector('#mode')!.addEventListener('click',()=>{modern=!modern;document.querySelector('#mode')!.textContent=modern?'Modern mode':'Classic mode';say(`Switched to ${modern?'Modern':'Classic'} presentation.`);});
updatePanel();draw();
