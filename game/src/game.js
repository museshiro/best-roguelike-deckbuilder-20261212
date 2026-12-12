'use strict';
/* Emberfall Archive — engine: seeded run, branching map, turn-based
   card battles with telegraphed intents, drafting, shop/rest/events. */
const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);

/* ---------- seeded RNG ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;
  let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
  return((t^t>>>14)>>>0)/4294967296;}}
let rng = mulberry32(1);
const ri = (lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
const pick = (arr)=>arr[Math.floor(rng()*arr.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];}return a;}

/* ---------- sound (WebAudio synth, no files) ---------- */
let audioCtx=null, muted=false;
function beep(freq,dur=0.09,type='triangle',vol=0.12){
  if(muted) return;
  try{
    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    const o=audioCtx.createOscillator(), g=audioCtx.createGain();
    o.type=type; o.frequency.value=freq;
    g.gain.setValueAtTime(vol,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime+dur);
  }catch(e){/* audio unavailable */}
}
const sfx = {
  card:()=>beep(520,.07,'triangle',.08),
  hit:()=>{beep(160,.14,'sawtooth',.14);beep(90,.18,'square',.08);},
  block:()=>beep(300,.1,'sine',.12),
  hurt:()=>beep(120,.2,'sawtooth',.15),
  coin:()=>{beep(880,.07,'sine',.1);setTimeout(()=>beep(1320,.1,'sine',.1),70);},
  win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.22,'triangle',.13),i*130)),
  lose:()=>[392,330,262,196].forEach((f,i)=>setTimeout(()=>beep(f,.3,'triangle',.13),i*180)),
};

/* ---------- run state ---------- */
let G = null;   // run
let B = null;   // battle
let screen = 'title';
let selected = -1;      // hand index awaiting target
let busy = false;       // enemy phase / animations
let removalsBought = 0;

function newRun(seed){
  rng = mulberry32(seed);
  G = { seed, hp:80, maxhp:80, gold:60,
        deck: STARTER_DECK.map(id=>({id,up:false})),
        relics:[], potions:[], map:null, pos:null, floor:0,
        kills:0, cardsPlayed:0, startedAt:Date.now() };
  G.map = genMap();
  removalsBought = 0;
  return G;
}
const hasRelic = (id)=>G && G.relics.includes(id);

/* ---------- map generation ---------- */
function genMap(){
  const rows = 15, nodes = [];
  for(let r=0;r<rows;r++){
    let count, types;
    if(r===rows-1){ count=1; types=['boss']; }
    else if(r===0){ count=3; types=['battle','battle','battle']; }
    else if(r===rows-2){ count=2; types=['rest','rest']; }
    else if(r===7){ count=3; types=['event','shop','battle']; }
    else{
      count = ri(2,4);
      types = Array.from({length:count},()=>{
        const x=rng();
        if(r>=3 && x<0.13) return 'elite';
        if(x<0.62) return 'battle';
        if(x<0.76) return 'event';
        if(x<0.88) return 'shop';
        return 'rest';
      });
    }
    const rowNodes=[];
    for(let i=0;i<count;i++){
      const x = count===1 ? 460 : 110 + (700*(i+0.5)/count) + ri(-18,18);
      const node = {id:`${r}-${i}`, row:r, x, y:548-(r*(504/(rows-1))), type:types[i],
                    next:[], done:false};
      rowNodes.push(node); nodes.push(node);
    }
    if(r>0){
      const prev = nodes.filter(n=>n.row===r-1);
      for(const p of prev){
        const sorted=[...rowNodes].sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
        p.next.push(sorted[0].id);
        if(rowNodes.length>1 && rng()<0.55 && !p.next.includes(sorted[1].id))
          p.next.push(sorted[1].id);
      }
      for(const n of rowNodes){           // every node reachable
        if(!prev.some(p=>p.next.includes(n.id))){
          const near=[...prev].sort((a,b)=>Math.abs(a.x-n.x)-Math.abs(b.x-n.x))[0];
          near.next.push(n.id);
        }
      }
    }
  }
  return nodes;
}
const nodeById = (id)=>G.map.find(n=>n.id===id);
function availableNodes(){
  if(!G.pos) return G.map.filter(n=>n.row===0);
  return nodeById(G.pos).next.map(nodeById);
}

/* ---------- generic UI ---------- */
function show(name){
  screen=name;
  for(const id of ['title','map','battle','panel'])
    $('#screen-'+id).classList.toggle('hidden', id!==name);
  renderTop();
}
function renderTop(){
  if(!G){ $('#runstats').innerHTML=''; return; }
  $('#runstats').innerHTML =
    `<span class="stat-hp">♥ HP <b>${Math.max(0,G.hp)}/${G.maxhp}</b></span>`+
    `<span class="stat-gold">🪙 <b>${G.gold}</b> gold</span>`+
    `<span class="stat-floor">🗼 Floor <b>${G.floor+1}/15</b></span>`+
    `<span>🃏 Deck <b>${G.deck.length}</b></span>`;
  $('#deck-count').textContent = G.deck.length;
  $('#relicbar').innerHTML = G.relics.map(id=>{
    const r=RELICS.find(x=>x.id===id);
    return `<div class="relic" title="${r.name}: ${r.desc}">${r.icon}</div>`;
  }).join('');
}
let toastTimer=null;
function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.add('hidden'),2400);
}
function banner(msg){
  const b=$('#battle-banner'); b.textContent=msg; b.classList.remove('hidden');
  setTimeout(()=>b.classList.add('hidden'),1100);
}
function floater(el, text, cls=''){
  if(!el) return;
  const stage=$('#stage').getBoundingClientRect();
  const r=el.getBoundingClientRect();
  const scale=stage.width/1280;
  const d=document.createElement('div');
  d.className='floater '+cls; d.textContent=text;
  d.style.left=((r.left+r.width/2-stage.left)/scale)+'px';
  d.style.top=((r.top-stage.top)/scale+10)+'px';
  $('#floaters').appendChild(d);
  setTimeout(()=>d.remove(),1100);
}
function log(msg){
  if(!B) return;
  B.log.unshift(msg); B.log=B.log.slice(0,5);
  $('#battle-log').innerHTML=B.log.map(m=>`<div>${m}</div>`).join('');
}

/* ---------- card rendering ---------- */
function cardFx(card){ const d=CARD_BY_ID[card.id]; return {...d.fx, ...(card.up?d.up:{})}; }
function cardText(card){
  const def=CARD_BY_ID[card.id], fx=cardFx(card);
  return def.txt.replace(/\{(\w+)\}/g,(m,k)=>`<b>${fx[k]??''}</b>`);
}
function cardHtml(card, opts={}){
  const def=CARD_BY_ID[card.id];
  const rarity = def.rarity==='rare'?'◆':def.rarity==='uncommon'?'◇':'';
  return `<div class="card ${def.type} rarity-${def.rarity} ${opts.cls||''}"
      ${opts.attrs||''} title="${def.name}">
    <div class="cost">${def.cost}</div>
    ${rarity?`<div class="rarity" style="color:${def.rarity==='rare'?'#d99a00':'#2f6fd0'}">${rarity}</div>`:''}
    <div class="cname">${def.name}${card.up?'+':''}</div>
    <div class="cart" style="background:${ART_BG[def.type]}">${cardArtSvg(def)}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${cardText(card)}</div>
    ${opts.key?`<div class="key">${opts.key}</div>`:''}
  </div>`;
}

/* ---------- map screen ---------- */
const NODE_ICON={battle:'⚔️',elite:'☠️',rest:'🔥',shop:'🪙',event:'❓',boss:'👑'};
function renderMap(){
  show('map');
  const avail=new Set(availableNodes().map(n=>n.id));
  $('#mapedges').innerHTML=G.map.flatMap(n=>n.next.map(id=>{
    const m=nodeById(id);
    const live=(G.pos===n.id)||(!G.pos&&false);
    return `<line x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}" class="${live?'live':''}"/>`;
  })).join('');
  $('#mapnodes').innerHTML=G.map.map(n=>{
    const cls=['mapnode',n.type==='boss'?'boss':'',n.done?'done':'',
               G.pos===n.id?'current':'',avail.has(n.id)?'avail':''].join(' ');
    return `<div class="${cls}" style="left:${n.x}px;top:${n.y}px"
      data-node="${n.id}" title="Floor ${n.row+1}: ${n.type}">${NODE_ICON[n.type]}
      ${n.type==='boss'?'<small>BOSS</small>':''}</div>`;
  }).join('');
  document.querySelectorAll('.mapnode.avail').forEach(el=>{
    el.onclick=()=>enterNode(nodeById(el.dataset.node));
  });
  $('#map-sub').textContent = G.pos
    ? `Floor ${G.floor+1} cleared. Choose the next room — the Archivist waits at the summit.`
    : 'Choose your first room. The Archivist of Ash waits at the summit.';
}
function enterNode(node){
  G.pos=node.id; G.floor=node.row; node.done=true;
  beep(660,.08,'triangle',.09);
  if(node.type==='battle') startBattle('battle');
  else if(node.type==='elite') startBattle('elite');
  else if(node.type==='boss') startBattle('boss');
  else if(node.type==='rest') renderRest();
  else if(node.type==='shop') renderShop();
  else renderEvent();
}

/* ---------- battle ---------- */
function makeEnemy(key){
  const def=ENEMIES[key];
  const scale=def.boss?1:def.elite?1+G.floor*0.02:1+G.floor*0.035;
  const hp=Math.round(ri(def.hp[0],def.hp[1])*scale);
  return {key, def, name:def.name, hp, maxhp:hp, block:0,
          st:{str:0,weak:0,vuln:0,poison:0,burn:0},
          moveIdx:ri(0,def.moves.length-1), intent:null};
}
function chooseIntent(e){
  e.intent=e.def.moves[e.moveIdx%e.def.moves.length];
  e.moveIdx++;
}
function intentText(e){
  const m=e.intent; if(!m) return '';
  if(m.k==='atk'){
    let amt=m.amt+e.st.str+Math.floor(G.floor/6);
    if(e.st.weak>0) amt=Math.floor(amt*0.75);
    return {cls:'', icon:'⚔️', text:`${amt}${m.hits>1?'×'+m.hits:''}`, label:'ATTACK'};
  }
  if(m.k==='def') return {cls:'def',icon:'🛡️',text:`${m.amt}`,label:'DEFEND'};
  if(m.k==='buff') return {cls:'buff',icon:'⬆️',text:`+${m.amt} STR`,label:'BUFF'};
  if(m.k==='debuff') return {cls:'buff',icon:'⬇️',text:`${m.amt} ${m.what.toUpperCase()}`,label:'DEBUFF'};
  return {cls:'',icon:m.what==='burn'?'🔥':'☠️',text:`${m.amt} ${m.what.toUpperCase()}`,label:'CURSE'};
}
function startBattle(kind, forced){
  let keys;
  if(forced) keys=forced;
  else if(kind==='boss') keys=['archivist'];
  else if(kind==='elite'){ keys=[pick(ELITE_POOL)];
    if(rng()<0.35) keys.push(pick(NORMAL_POOL)); }
  else{
    const n = G.floor<4?1 : G.floor<9?(rng()<0.55?2:1) : (rng()<0.3?3:2);
    keys=Array.from({length:n},()=>pick(NORMAL_POOL));
  }
  B={ kind, enemies:keys.map(makeEnemy), turn:1, energy:3, maxEnergy:3,
      hand:[], drawPile:shuffle(G.deck.map(c=>({...c}))), discard:[], exhaust:[],
      block:0, st:{str:0,weak:0,vuln:0,frail:0,poison:0,burn:0,thorns:0,regen:0},
      log:[], over:false };
  if(hasRelic('brasskey')) B.block+=6;
  if(hasRelic('quillpen')) B.st.str+=1;
  if(hasRelic('ashcloak')) B.enemies.forEach(e=>e.st.weak+=1);
  if(hasRelic('lantern')) B.energy+=1;
  selected=-1; busy=false;
  B.enemies.forEach(chooseIntent);
  drawCards(5+(hasRelic('inkwell')?1:0));
  show('battle');
  log(kind==='boss'?'The Archivist of Ash rises from the stacks!'
      :kind==='elite'?'An elite guardian blocks the way!'
      :'The pages stir… battle!');
  renderBattle();
  banner(kind==='boss'?'👑 THE ARCHIVIST':kind==='elite'?'☠️ ELITE':'⚔️ BATTLE');
}
function drawCards(n){
  for(let i=0;i<n;i++){
    if(B.hand.length>=10) return;
    if(!B.drawPile.length){
      if(!B.discard.length) return;
      B.drawPile=shuffle(B.discard); B.discard=[];
      log('Discard shuffled into draw pile.');
    }
    B.hand.push(B.drawPile.pop());
  }
}
function statusChips(st){
  const defs=[['str','💪 STR','buff'],['weak','📉 Weak','debuff'],['vuln','🎯 Vuln','debuff'],
    ['frail','🫧 Frail','debuff'],['poison','☠️ Poison','dot'],['burn','🔥 Burn','dot'],
    ['thorns','🌵 Thorns','buff'],['regen','💚 Regen','buff']];
  return defs.filter(([k])=>st[k]>0)
    .map(([k,label,cls])=>`<span class="chip ${cls}">${label} ${st[k]}</span>`).join('');
}
function fighterHtml(kind, e, idx){
  const isHero=kind==='hero';
  const hp=isHero?G.hp:e.hp, maxhp=isHero?G.maxhp:e.maxhp;
  const block=isHero?B.block:e.block, st=isHero?B.st:e.st;
  const art=isHero?ART.hero():ART[e.def.art](e.def.pal);
  const intent=isHero?null:intentText(e);
  const targetable=!isHero&&selected>=0&&e.hp>0;
  return `<div class="fighter ${!isHero&&e.def.boss?'boss':''} ${e&&e.hp<=0?'dead':''}
      ${targetable?'targetable':''}" id="${isHero?'hero':'enemy-'+idx}"
      ${!isHero?`data-enemy="${idx}"`:''}>
    ${intent?`<div class="intent ${intent.cls}">${intent.icon} ${intent.text}<small>${intent.label}</small></div>`:''}
    <div class="art">${art}</div><div class="shadow"></div>
    <div class="fname">${isHero?'📚 The Librarian':e.name}</div>
    <div style="position:relative">
      ${block>0?`<div class="blockbadge">🛡️ ${block}</div>`:''}
      <div class="hpbar"><div class="fill" style="width:${Math.max(0,hp/maxhp*100)}%"></div>
      <div class="hptext">♥ ${Math.max(0,hp)} / ${maxhp}</div></div>
    </div>
    <div class="statusrow">${statusChips(st)}</div>
  </div>`;
}
function needsTarget(card){
  const fx=cardFx(card);
  return !!(fx.dmg||fx.poison||fx.burn||fx.vuln||fx.weak);
}
function renderBattle(){
  if(!B) return;
  renderTop();
  $('#hero-zone').innerHTML=fighterHtml('hero');
  $('#enemy-zone').innerHTML=B.enemies.map((e,i)=>fighterHtml('enemy',e,i)).join('');
  document.querySelectorAll('[data-enemy]').forEach(el=>{
    el.onclick=()=>{ if(selected>=0) playCard(selected,+el.dataset.enemy); };
  });
  const n=B.hand.length;
  $('#hand').innerHTML=B.hand.map((card,i)=>{
    const def=CARD_BY_ID[card.id];
    const rot=n>1?(i-(n-1)/2)*4.2:0, lift=Math.abs(i-(n-1)/2)*7;
    const cls=[i===selected?'selected':'',def.cost>B.energy?'unplayable':''].join(' ');
    return cardHtml(card,{cls,key:i+1,
      attrs:`data-hand="${i}" style="transform:rotate(${rot}deg) translateY(${lift}px)"`});
  }).join('');
  document.querySelectorAll('[data-hand]').forEach(el=>{
    el.onclick=()=>clickCard(+el.dataset.hand);
  });
  $('#energy-orb').innerHTML=
    `<div class="enum">${B.energy}/${B.maxEnergy}</div><div class="elab">ENERGY</div>`;
  $('#pile-draw').innerHTML=`<div class="pnum">${B.drawPile.length}</div><div class="plab">DRAW 🂠</div>`;
  $('#pile-discard').innerHTML=`<div class="pnum">${B.discard.length}</div><div class="plab">DISCARD</div>`;
  $('#btn-endturn').disabled=busy||B.over;
  $('#potions').innerHTML=G.potions.map((id,i)=>{
    const p=POTIONS.find(x=>x.id===id);
    return `<div class="potion" data-potion="${i}" title="${p.name}: ${p.desc}">${p.icon}</div>`;
  }).join('');
  document.querySelectorAll('[data-potion]').forEach(el=>{
    el.onclick=()=>usePotion(+el.dataset.potion);
  });
  $('#battle-log').innerHTML=B.log.map(m=>`<div>${m}</div>`).join('');
}
function clickCard(i){
  if(busy||B.over) return;
  const card=B.hand[i], def=CARD_BY_ID[card.id];
  if(def.cost>B.energy){ toast('Not enough energy!'); beep(200,.12,'square',.08); return; }
  if(selected===i){ selected=-1; renderBattle(); return; }
  if(needsTarget(card) && B.enemies.filter(e=>e.hp>0).length>1){
    selected=i; sfx.card(); renderBattle();
    toast('Choose a target ▼');
  }else{
    const t=B.enemies.findIndex(e=>e.hp>0);
    playCard(i,t);
  }
}
function damageEnemy(e, raw, idx){
  if(e.hp<=0) return;
  let amt=raw;
  if(e.st.vuln>0) amt=Math.floor(amt*1.5);
  const blocked=Math.min(e.block,amt);
  e.block-=blocked; amt-=blocked;
  e.hp-=amt;
  const el=document.querySelector('#enemy-'+idx);
  if(el){ el.classList.add('hit');
    floater(el, amt>0?`-${amt}`:'BLOCKED', amt>0?'hurt':'block small'); }
  sfx.hit();
  log(`${e.name} takes ${amt} damage${blocked?` (${blocked} blocked)`:''}.`);
  if(e.hp<=0){ G.kills++; log(`💀 ${e.name} crumbles to ash!`); }
}
function damagePlayer(raw, source){
  let amt=raw;
  if(B.st.vuln>0) amt=Math.floor(amt*1.5);
  const blocked=Math.min(B.block,amt);
  B.block-=blocked; amt-=blocked;
  G.hp-=amt;
  const el=document.querySelector('#hero');
  if(el){ el.classList.add('hit');
    floater(el, amt>0?`-${amt}`:'BLOCKED', amt>0?'hurt':'block small'); }
  if(amt>0) sfx.hurt(); else sfx.block();
  log(`${source} hits you for ${amt}${blocked?` (${blocked} blocked)`:''}.`);
  return amt;
}
function playCard(i, targetIdx){
  if(busy||B.over) return;
  const card=B.hand[i]; if(!card) return;
  const def=CARD_BY_ID[card.id], fx=cardFx(card);
  if(def.cost>B.energy){ toast('Not enough energy!'); return; }
  B.energy-=def.cost; G.cardsPlayed++;
  B.hand.splice(i,1); selected=-1;
  const target=B.enemies[targetIdx];
  sfx.card();
  log(`You play ${def.name}${card.up?'+':''}.`);
  if(fx.dmg&&target){
    const hits=fx.hits||1;
    for(let h=0;h<hits;h++){
      let dmg=fx.dmg+B.st.str;
      if(B.st.weak>0) dmg=Math.floor(dmg*0.75);
      damageEnemy(target,dmg,targetIdx);
    }
  }
  if(fx.aoe) B.enemies.forEach((e,idx)=>{
    let dmg=fx.aoe+B.st.str;
    if(B.st.weak>0) dmg=Math.floor(dmg*0.75);
    damageEnemy(e,dmg,idx);
  });
  if(target&&target.hp>0){
    if(fx.vuln) target.st.vuln+=fx.vuln;
    if(fx.weak) target.st.weak+=fx.weak;
    if(fx.poison) target.st.poison+=fx.poison;
    if(fx.burn) target.st.burn+=fx.burn;
  }
  if(fx.burnAll) B.enemies.forEach(e=>{if(e.hp>0)e.st.burn+=fx.burnAll;});
  if(fx.block){
    let b=fx.block; if(B.st.frail>0) b=Math.floor(b*0.75);
    B.block+=b; floater(document.querySelector('#hero'),`🛡️ +${b}`,'block'); sfx.block();
  }
  if(fx.str) B.st.str+=fx.str;
  if(fx.thorns) B.st.thorns+=fx.thorns;
  if(fx.regen) B.st.regen+=fx.regen;
  if(fx.energy) B.energy+=fx.energy;
  if(fx.heal){ G.hp=Math.min(G.maxhp,G.hp+fx.heal);
    floater(document.querySelector('#hero'),`+${fx.heal} ♥`,'heal'); }
  if(fx.selfDmg){ G.hp-=fx.selfDmg;
    floater(document.querySelector('#hero'),`-${fx.selfDmg}`,'hurt'); }
  if(fx.draw) drawCards(fx.draw);
  if(fx.exhaust||def.type==='power') B.exhaust.push(card);
  else B.discard.push(card);
  renderBattle();
  checkBattleEnd();
}
function usePotion(i){
  if(busy||B.over) return;
  const id=G.potions[i]; if(!id) return;
  G.potions.splice(i,1);
  const p=POTIONS.find(x=>x.id===id);
  log(`You quaff ${p.name}.`); sfx.coin();
  if(id==='heal') G.hp=Math.min(G.maxhp,G.hp+12);
  if(id==='energy') B.energy+=2;
  if(id==='block') B.block+=14;
  if(id==='fire') B.enemies.forEach((e,idx)=>damageEnemy(e,12,idx));
  renderBattle(); checkBattleEnd();
}
function checkBattleEnd(){
  if(B.over) return true;
  if(G.hp<=0){ B.over=true; setTimeout(()=>endRun(false),700); return true; }
  if(B.enemies.every(e=>e.hp<=0)){
    B.over=true;
    setTimeout(()=>battleWon(),750);
    return true;
  }
  return false;
}
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function endTurn(){
  if(busy||B.over) return;
  busy=true; selected=-1;
  // discard hand, except Retain cards which stay for next turn
  B.discard.push(...B.hand.filter(c=>!cardFx(c).retain));
  B.hand=B.hand.filter(c=>cardFx(c).retain);
  renderBattle();
  log('— Enemy turn —');
  for(let idx=0;idx<B.enemies.length;idx++){
    const e=B.enemies[idx];
    if(e.hp<=0) continue;
    e.block=0;                       // block expires at owner's turn start
    const m=e.intent;
    await sleep(520);
    if(m.k==='atk'){
      const hits=m.hits||1;
      for(let h=0;h<hits;h++){
        let amt=m.amt+e.st.str+Math.floor(G.floor/6);
        if(e.st.weak>0) amt=Math.floor(amt*0.75);
        const dealt=damagePlayer(amt,e.name);
        if(B.st.thorns>0&&dealt>=0){ e.hp-=B.st.thorns;
          floater(document.querySelector('#enemy-'+idx),`🌵 -${B.st.thorns}`,'hurt small');
          if(e.hp<=0) G.kills++; }
        renderBattle();
        if(checkBattleEnd()){ busy=false; return; }
        await sleep(300);
      }
    }else if(m.k==='def'){ e.block+=m.amt; log(`${e.name} defends (+${m.amt} Block).`); sfx.block(); }
    else if(m.k==='buff'){ e.st.str+=m.amt; log(`${e.name} grows stronger (+${m.amt} STR)!`); }
    else if(m.k==='debuff'){ B.st[m.what]+=m.amt;
      log(`${e.name} afflicts you: ${m.amt} ${m.what}.`);
      floater(document.querySelector('#hero'),`${m.what.toUpperCase()} +${m.amt}`,'small'); }
    else if(m.k==='dot'){ B.st[m.what]+=m.amt;
      log(`${e.name} curses you: ${m.amt} ${m.what}.`); }
    chooseIntent(e);
    renderBattle();
    if(checkBattleEnd()){ busy=false; return; }
  }
  // end of round: tick down timed statuses
  for(const k of ['weak','vuln','frail']) B.st[k]=Math.max(0,B.st[k]-1);
  B.enemies.forEach(e=>{ for(const k of ['weak','vuln']) e.st[k]=Math.max(0,e.st[k]-1); });
  // start player turn
  B.turn++; B.block=0; B.energy=B.maxEnergy; busy=false;
  if(B.st.regen>0){ G.hp=Math.min(G.maxhp,G.hp+B.st.regen); B.st.regen--; }
  if(B.st.poison>0){ G.hp-=B.st.poison; log(`☠️ Poison deals ${B.st.poison} to you.`); B.st.poison--; }
  if(B.st.burn>0){ G.hp-=B.st.burn; log(`🔥 Burn deals ${B.st.burn} to you.`); B.st.burn--; }
  B.enemies.forEach((e,idx)=>{
    if(e.hp<=0) return;
    if(e.st.poison>0){ e.hp-=e.st.poison; log(`☠️ ${e.name} takes ${e.st.poison} poison.`); e.st.poison--; }
    if(e.st.burn>0){ e.hp-=e.st.burn; log(`🔥 ${e.name} takes ${e.st.burn} burn.`); e.st.burn--; }
    if(e.hp<=0) G.kills++;
  });
  drawCards(5);
  log(`— Your turn ${B.turn} —`);
  renderBattle();
  banner('YOUR TURN');
  checkBattleEnd();
}

/* ---------- rewards & rooms ---------- */
function draftChoices(n){
  const pool=CARDS.filter(c=>c.rarity!=='starter');
  const out=[];
  while(out.length<n){
    const x=rng();
    const rarity=x<0.58?'common':x<0.88?'uncommon':'rare';
    const c=pick(pool.filter(p=>p.rarity===rarity));
    if(!out.some(o=>o.id===c.id)) out.push({id:c.id,up:false});
  }
  return out;
}
function gainRelic(){
  const left=RELICS.filter(r=>!G.relics.includes(r.id));
  if(!left.length) return null;
  const r=pick(left); G.relics.push(r.id);
  if(r.id==='waxseal'){ G.maxhp+=8; G.hp+=8; }
  toast(`Relic gained: ${r.icon} ${r.name}`);
  return r;
}
function battleWon(){
  const kind=B.kind;
  if(kind==='boss'){ endRun(true); return; }
  let gold=kind==='elite'?ri(35,55):ri(12,26);
  if(hasRelic('goldbookmark')) gold=Math.round(gold*1.25);
  G.gold+=gold;
  if(hasRelic('emberheart')) G.hp=Math.min(G.maxhp,G.hp+3);
  const potion=(rng()<0.3&&G.potions.length<3)?pick(POTIONS):null;
  if(potion) G.potions.push(potion.id);
  const relic=kind==='elite'?gainRelic():null;
  sfx.win();
  const choices=draftChoices(hasRelic('spectacles')?4:3);
  show('panel');
  $('#panel-box').innerHTML=`
    <h2>${kind==='elite'?'☠️ Elite Defeated!':'⚔️ Victory!'}</h2>
    <p class="psub">The room settles into ash and quiet. You salvage
      <b style="color:#ffd76b">🪙 ${gold} gold</b>${potion?`, a ${potion.icon} <b>${potion.name}</b>`:''}
      ${relic?`, and the relic ${relic.icon} <b>${relic.name}</b>`:''}.<br>
      Draft one page for your deck — or skip to keep it lean.</p>
    <div class="choice-row">${choices.map((c,i)=>`
      <div class="choice">${cardHtml(c,{cls:'big',attrs:`data-draft="${i}"`})}</div>`).join('')}
    </div>
    <button class="panelbtn" id="btn-skip">Skip — take no card</button>`;
  document.querySelectorAll('[data-draft]').forEach(el=>{
    el.onclick=()=>{ const c=choices[+el.dataset.draft];
      G.deck.push(c); sfx.coin();
      toast(`Added ${CARD_BY_ID[c.id].name} to your deck`);
      renderMap(); };
  });
  $('#btn-skip').onclick=()=>renderMap();
  renderTop();
}
function renderRest(){
  show('panel');
  const healAmt=Math.round(G.maxhp*0.3*(hasRelic('teacup')?1.5:1));
  $('#panel-box').innerHTML=`
    <h2>🔥 A Quiet Alcove</h2>
    <p class="psub">A reading nook the fire hasn't found yet. Rest, or mend a page by lantern-light.</p>
    <div class="optgrid">
      <div class="opt" id="opt-heal"><div class="oicon">😴</div><h3>Rest</h3>
        <p>Heal <b>${healAmt} HP</b> (30% of max${hasRelic('teacup')?', boosted by tea':''}).</p></div>
      <div class="opt" id="opt-upgrade"><div class="oicon">✒️</div><h3>Upgrade a card</h3>
        <p>Rewrite one page in a stronger hand. It gains <b>+</b> forever.</p></div>
    </div>`;
  $('#opt-heal').onclick=()=>{ G.hp=Math.min(G.maxhp,G.hp+healAmt); sfx.coin();
    toast(`Healed ${healAmt} HP`); renderMap(); };
  $('#opt-upgrade').onclick=()=>pickFromDeck('Upgrade which card?',
    c=>!c.up, c=>{ c.up=true; toast(`${CARD_BY_ID[c.id].name}+ !`); renderMap(); });
}
function renderShop(){
  show('panel');
  const price={common:45,uncommon:70,rare:110};
  const stock=draftChoices(4).map(c=>({card:c,
    cost:Math.round(price[CARD_BY_ID[c.id].rarity]*ri(90,115)/100),sold:false}));
  const relicLeft=RELICS.filter(r=>!G.relics.includes(r.id));
  let relic=relicLeft.length?pick(relicLeft):null, relicCost=140;
  let potion=pick(POTIONS), potionCost=45;
  const removalCost=()=>50+removalsBought*25;
  function draw(){
    $('#panel-box').innerHTML=`
      <h2>🪙 The Ash Merchant</h2>
      <p class="psub">"Pages for coin, librarian. Everything must go — preferably before it burns."
      You have <b style="color:#ffd76b">🪙 ${G.gold}</b>.</p>
      <div class="choice-row">${stock.map((s,i)=>`
        <div class="choice">${cardHtml(s.card,{cls:'big',attrs:`data-buy="${i}"`})}
        <div class="price ${G.gold<s.cost?'cant':''}">${s.sold?'SOLD':'🪙 '+s.cost}</div></div>`).join('')}
      </div>
      <div class="optgrid">
        ${relic?`<div class="opt" id="buy-relic"><div class="oicon">${relic.icon}</div>
          <h3>${relic.name}</h3><p>${relic.desc}</p>
          <div class="price ${G.gold<relicCost?'cant':''}">🪙 ${relicCost}</div></div>`:''}
        ${potion?`<div class="opt" id="buy-potion"><div class="oicon">${potion.icon}</div>
          <h3>${potion.name}</h3><p>${potion.desc}</p>
          <div class="price ${G.gold<potionCost?'cant':''}">🪙 ${potionCost}</div></div>`:''}
        <div class="opt" id="buy-removal"><div class="oicon">🔥</div>
          <h3>Burn a card</h3><p>Remove one card from your deck forever.</p>
          <div class="price ${G.gold<removalCost()?'cant':''}">🪙 ${removalCost()}</div></div>
      </div>
      <button class="panelbtn gold" id="btn-leave">Leave the shop →</button>`;
    document.querySelectorAll('[data-buy]').forEach(el=>{
      el.onclick=()=>{ const s=stock[+el.dataset.buy];
        if(s.sold) return;
        if(G.gold<s.cost){ toast('Not enough gold!'); return; }
        G.gold-=s.cost; s.sold=true; G.deck.push(s.card); sfx.coin(); draw(); };
    });
    const br=$('#buy-relic'); if(br) br.onclick=()=>{
      if(G.gold<relicCost){ toast('Not enough gold!'); return; }
      G.gold-=relicCost; G.relics.push(relic.id);
      if(relic.id==='waxseal'){ G.maxhp+=8; G.hp+=8; }
      toast(`Relic: ${relic.name}`); relic=null; sfx.coin(); draw(); };
    const bp=$('#buy-potion'); if(bp) bp.onclick=()=>{
      if(G.gold<potionCost){ toast('Not enough gold!'); return; }
      if(G.potions.length>=3){ toast('Potion belt full (3)!'); return; }
      G.gold-=potionCost; G.potions.push(potion.id); potion=null; sfx.coin(); draw(); };
    $('#buy-removal').onclick=()=>{
      if(G.gold<removalCost()){ toast('Not enough gold!'); return; }
      pickFromDeck('Burn which card?', ()=>true, c=>{
        G.deck.splice(G.deck.indexOf(c),1);
        G.gold-=removalCost(); removalsBought++;
        toast(`Burned ${CARD_BY_ID[c.id].name}`); show('panel'); draw(); });
    };
    $('#btn-leave').onclick=()=>renderMap();
    renderTop();
  }
  draw();
}
function renderEvent(){
  show('panel');
  const ev=pick(EVENTS);
  $('#panel-box').innerHTML=`
    <h2>${ev.icon} ${ev.title}</h2>
    <p class="psub">${ev.text}</p>
    <div class="optgrid">${ev.choices.map((c,i)=>`
      <div class="opt" data-ev="${i}"><h3>${c.label}</h3></div>`).join('')}
    </div>`;
  document.querySelectorAll('[data-ev]').forEach(el=>{
    el.onclick=()=>resolveEvent(ev.choices[+el.dataset.ev].fx);
  });
}
function resolveEvent(fx){
  const done=(msg)=>{ if(msg) toast(msg); renderMap(); };
  if(fx==='leave') return done('You move on.');
  if(fx==='gainCard'){ const c=draftChoices(1)[0]; G.deck.push(c);
    return done(`Gained ${CARD_BY_ID[c.id].name}`); }
  if(fx==='shatter'){ G.gold+=40; G.hp-=6; sfx.coin();
    if(G.hp<=0) return endRun(false); return done('+40 gold, -6 HP'); }
  if(fx==='heal14'){ G.hp=Math.min(G.maxhp,G.hp+14); return done('Healed 14 HP'); }
  if(fx==='upgrade') return pickFromDeck('Upgrade which card?',c=>!c.up,
    c=>{ c.up=true; done(`${CARD_BY_ID[c.id].name}+ !`); });
  if(fx==='buyRelic'){
    if(G.gold<30) return done('Not enough gold — the flames dim.');
    G.gold-=30; const r=gainRelic(); return done(r?`Relic: ${r.name}`:'No relics remain.'); }
  if(fx==='bloodRelic'){ G.hp-=8; if(G.hp<=0) return endRun(false);
    const r=gainRelic(); return done(r?`Relic: ${r.name} (-8 HP)`:'No relics remain.'); }
  if(fx==='gamble'){
    const stake=Math.floor(G.gold/2);
    if(stake<=0) return done('You have nothing to gamble.');
    if(rng()<0.5){ G.gold+=stake; sfx.coin(); return done(`You win ${stake} gold!`); }
    G.gold-=stake; return done(`The archive keeps ${stake} gold.`); }
  done();
}
function endRun(won){
  show('panel');
  if(won) sfx.win(); else sfx.lose();
  const mins=Math.max(1,Math.round((Date.now()-G.startedAt)/60000));
  $('#panel-box').innerHTML=`
    <h2>${won?'🏆 The Archive Endures!':'💀 Ashes to Ashes'}</h2>
    <p class="psub">${won
      ?'The Archivist of Ash bows, shelving himself at last. Dawn finds the tower scarred — but standing, and so are you.'
      :'The fire finishes its reading. Somewhere, a new librarian picks up a satchel of loose pages…'}</p>
    <div class="endstats">
      <div><b>${G.floor+1}/15</b>floors climbed</div>
      <div><b>${G.kills}</b>enemies felled</div>
      <div><b>${G.deck.length}</b>cards in deck</div>
      <div><b>${G.relics.length}</b>relics held</div>
      <div><b>${G.cardsPlayed}</b>cards played</div>
      <div><b>${mins} min</b>run time</div>
    </div>
    <button class="bigbtn" id="btn-again">▶ &nbsp;New run</button>
    <p class="title-seed">Seed ${G.seed} — replay it any time with ?seed=${G.seed}</p>`;
  $('#btn-again').onclick=()=>{ newRun(Math.floor(Math.random()*1e9)); renderMap(); };
}

/* ---------- overlays: deck viewer / picker / help ---------- */
function openOverlay(html){ $('#overlay-box').innerHTML=html;
  $('#overlay').classList.remove('hidden'); }
function closeOverlay(){ $('#overlay').classList.add('hidden'); }
function showDeck(){
  if(!G) return;
  const sorted=[...G.deck].sort((a,b)=>CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  openOverlay(`<h2>🂡 Your Deck (${G.deck.length} cards)</h2>
    <p class="osub">Every page you have saved from the fire.</p>
    <div class="deckgrid">${sorted.map(c=>cardHtml(c)).join('')}</div>
    <br><button class="panelbtn" onclick="closeOverlay()">Close (Esc)</button>`);
}
function pickFromDeck(title, filter, onPick){
  const options=G.deck.filter(filter);
  if(!options.length){ toast('No eligible cards.'); renderMap(); return; }
  openOverlay(`<h2>${title}</h2><p class="osub">Click a card.</p>
    <div class="deckgrid">${options.map((c,i)=>
      cardHtml(c,{cls:'pickable',attrs:`data-pick="${i}"`})).join('')}</div>
    <br><button class="panelbtn" id="pick-cancel">Cancel</button>`);
  document.querySelectorAll('[data-pick]').forEach(el=>{
    el.onclick=()=>{ closeOverlay(); onPick(options[+el.dataset.pick]); };
  });
  $('#pick-cancel').onclick=()=>{ closeOverlay(); renderMap(); };
}
function showHelp(){
  openOverlay(`<h2>📖 How to Play</h2><p class="osub">Climb 15 floors. Draft pages. Kill the Archivist.</p>
  <div class="helpcols">
    <div><h3>🗺 The Tower</h3>
      Pick a connected room each floor: ⚔️ battle, ☠️ elite (relic!), 🔥 rest
      (heal or upgrade), 🪙 shop, ❓ event, 👑 boss on floor 15.</div>
    <div><h3>⚔️ Battle</h3>
      Draw 5 cards, 3 Energy per turn. Click a card, then a target if asked.
      Enemy <b>intent</b> floats overhead — block the big hits. Block fades
      at the start of your next turn. Keys 1–9, E ends turn.</div>
    <div><h3>🔥 Status</h3>
      <b>Vulnerable</b> +50% damage taken · <b>Weak</b> −25% dealt ·
      <b>Frail</b> −25% Block · <b>Poison/Burn</b> damage each turn ·
      <b>Strength</b> +damage · <b>Thorns</b> reflect · <b>Regen</b> heal.</div>
  </div><br><button class="panelbtn" onclick="closeOverlay()">Close (Esc)</button>`);
}
window.closeOverlay=closeOverlay;

/* ---------- screenshot states (?shot=battle|map|reward|boss) ---------- */
function shotSetup(kind, seed){
  newRun(seed);
  G.gold=132; G.hp=58;
  G.relics=['brasskey','emberheart','lantern'];
  G.potions=['fire','heal'];
  G.deck.push({id:'emberdart',up:true},{id:'flurry',up:false},
    {id:'wardwall',up:false},{id:'catalyst',up:false},{id:'stoke',up:false},
    {id:'marginalia',up:true});
  // mark progress on the map
  let node=G.map.find(n=>n.row===0);
  const targetRow=kind==='boss'?14:kind==='map'?5:6;
  while(node.row<targetRow){
    node.done=true; G.pos=node.id; G.floor=node.row;
    node=nodeById(node.next[0]);
  }
  G.floor=node.row;
  if(kind==='map'){ G.pos=G.map.find(n=>n.row===5&&n.done)?.id||G.pos; renderMap(); return; }
  if(kind==='reward'){
    B={kind:'battle',enemies:[],log:[],over:true};
    G.floor=6; battleWon(); return;
  }
  if(kind==='boss'){
    G.hp=64; G.deck.push({id:'cinderstorm',up:false},{id:'execution',up:true},
      {id:'phoenix',up:false},{id:'aegis',up:false});
    startBattle('boss');
    B.enemies[0].hp=121; B.enemies[0].st.vuln=2; B.enemies[0].st.burn=3;
    B.enemies[0].intent={k:'atk',amt:22};
    B.block=9; B.st.str=2; B.turn=4; B.energy=3;
    B.hand=[{id:'execution',up:true},{id:'aegis',up:false},{id:'flurry',up:false},
            {id:'cinderstorm',up:false},{id:'kindle',up:false}];
    B.log=['The Archivist raises a burning ledger!','You play Stoke the Fire.','— Your turn 4 —'];
    renderBattle(); return;
  }
  // battle cover shot
  startBattle('battle',['pagewraith','candle']);
  B.enemies[0].hp=23; B.enemies[0].st.vuln=2; B.enemies[0].st.burn=2;
  B.enemies[0].intent={k:'atk',amt:9};
  B.enemies[1].hp=31; B.enemies[1].block=9;
  B.enemies[1].intent={k:'atk',amt:11};
  B.block=8; B.st.str=1; B.turn=3; B.energy=3;
  B.hand=[{id:'emberdart',up:true},{id:'wardwall',up:false},{id:'flurry',up:false},
          {id:'marginalia',up:true},{id:'strike',up:false}];
  B.discard=[{id:'guard',up:false},{id:'kindle',up:false},{id:'strike',up:false}];
  B.log=['Page Wraith takes 8 damage.','You play Ember Dart+.','— Your turn 3 —'];
  renderBattle();
}

/* ---------- boot / input / scaling ---------- */
function fitStage(){
  const s=Math.min(innerWidth/1280, innerHeight/800);
  $('#stage').style.transform=`scale(${s})`;
}
addEventListener('resize',fitStage);
(function embers(){
  const box=$('#embers');
  for(let i=0;i<42;i++){
    const e=document.createElement('div'); e.className='ember';
    const size=2+Math.random()*4;
    e.style.width=e.style.height=size+'px';
    e.style.left=(Math.random()*100)+'%';
    e.style.animationDuration=(6+Math.random()*9)+'s';
    e.style.animationDelay=(-Math.random()*12)+'s';
    box.appendChild(e);
  }
})();
$('#btn-start').onclick=()=>{
  const seed=params.has('seed')?+params.get('seed'):Math.floor(Math.random()*1e9);
  newRun(seed); sfx.win(); renderMap();
};
$('#btn-endturn').onclick=endTurn;
$('#btn-deck').onclick=showDeck;
$('#btn-help').onclick=showHelp;
$('#btn-mute').onclick=()=>{ muted=!muted;
  $('#btn-mute').textContent=muted?'✕ Muted':'♪ Sound'; };
$('#pile-draw').onclick=()=>{ if(B) toast(`Draw pile: ${B.drawPile.length} cards`); };
$('#pile-discard').onclick=()=>{ if(B) toast(`Discard: ${B.discard.length} · Exhaust: ${B.exhaust.length}`); };
$('#overlay').addEventListener('click',(e)=>{ if(e.target.id==='overlay') closeOverlay(); });
addEventListener('keydown',(e)=>{
  if(e.key==='Escape'){
    if(!$('#overlay').classList.contains('hidden')) closeOverlay();
    else if(selected>=0){ selected=-1; renderBattle(); }
    return;
  }
  if(e.key==='d'||e.key==='D'){ showDeck(); return; }
  if(e.key==='m'||e.key==='M'){ $('#btn-mute').click(); return; }
  if(screen==='title'&&(e.key==='Enter'||e.key===' ')){ $('#btn-start').click(); return; }
  if(screen!=='battle'||!B) return;
  if(e.key>='1'&&e.key<='9'){ const i=+e.key-1;
    if(i<B.hand.length) clickCard(i); }
  if(e.key==='e'||e.key==='E'||e.key===' '){ e.preventDefault(); endTurn(); }
});
fitStage();
const shot=params.get('shot');
const seedParam=params.has('seed')?+params.get('seed'):7;
if(shot) shotSetup(shot,seedParam);
else{
  newRun(seedParam);           // so the top bar / deck preview have data
  G=null; renderTop();
  $('#runstats').innerHTML='<span>🗼 15 floors</span><span>🃏 30 spells</span><span>👑 1 Archivist</span>';
  $('#title-seed').textContent=params.has('seed')
    ?`Seed ${seedParam} — this tower is reproducible.`
    :'A fresh tower is generated every run (add ?seed=123 to replay one).';
  show('title');
}
