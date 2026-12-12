'use strict';
/* Emberfall Archive — card / enemy / relic data and inline-SVG art.
   Everything is original: names, creatures and drawings are made for
   this game; no external assets are loaded. */

// fx keys: dmg, hits, aoe, block, draw, energy, vuln, weak, str, poison,
// burn, heal, frail, thorns, regen, exhaust, retain, selfDmg, gold
// txt tokens like {dmg} are filled from fx (upgraded values when "+").
const CARDS = [
 {id:'strike', name:'Paper Cut', cost:1, type:'attack', rarity:'starter', art:'blade',
  fx:{dmg:6}, up:{dmg:9}, txt:'Deal {dmg} damage.'},
 {id:'guard', name:'Book Cover', cost:1, type:'skill', rarity:'starter', art:'shield',
  fx:{block:5}, up:{block:8}, txt:'Gain {block} Block.'},
 {id:'kindle', name:'Kindle Page', cost:1, type:'attack', rarity:'starter', art:'flame',
  fx:{dmg:4,burn:2}, up:{dmg:6,burn:3}, txt:'Deal {dmg} damage. Apply {burn} Burn.'},
 {id:'jab', name:'Quill Jab', cost:0, type:'attack', rarity:'common', art:'quill',
  fx:{dmg:3}, up:{dmg:5}, txt:'Deal {dmg} damage.'},
 {id:'emberdart', name:'Ember Dart', cost:1, type:'attack', rarity:'common', art:'dart',
  fx:{dmg:5,burn:3}, up:{dmg:7,burn:4}, txt:'Deal {dmg} damage. Apply {burn} Burn.'},
 {id:'sweep', name:'Dust Sweep', cost:1, type:'attack', rarity:'common', art:'broom',
  fx:{aoe:4}, up:{aoe:6}, txt:'Deal {aoe} damage to ALL enemies.'},
 {id:'expose', name:'Dog-Ear the Page', cost:1, type:'skill', rarity:'common', art:'eye',
  fx:{vuln:2}, up:{vuln:3}, txt:'Apply {vuln} Vulnerable.'},
 {id:'hobble', name:'Ink Slick', cost:1, type:'attack', rarity:'common', art:'ink',
  fx:{dmg:3,weak:2}, up:{dmg:5,weak:3}, txt:'Deal {dmg} damage. Apply {weak} Weak.'},
 {id:'brace', name:'Hardcover Brace', cost:2, type:'skill', rarity:'common', art:'shield',
  fx:{block:11}, up:{block:15}, txt:'Gain {block} Block.'},
 {id:'shelve', name:'Quick Shelve', cost:1, type:'skill', rarity:'common', art:'book',
  fx:{block:4,draw:1}, up:{block:6,draw:2}, txt:'Gain {block} Block. Draw {draw} card(s).'},
 {id:'marginalia', name:'Marginalia', cost:1, type:'skill', rarity:'common', art:'scroll',
  fx:{draw:2}, up:{draw:3}, txt:'Draw {draw} cards.'},
 {id:'inkblot', name:'Venom Ink', cost:1, type:'skill', rarity:'common', art:'ink',
  fx:{poison:4}, up:{poison:6}, txt:'Apply {poison} Poison.'},
 {id:'tome', name:'Dropped Tome', cost:2, type:'attack', rarity:'common', art:'book',
  fx:{dmg:12}, up:{dmg:16}, txt:'Deal {dmg} damage. Thud.'},
 {id:'riposte', name:'Bookmark Riposte', cost:1, type:'attack', rarity:'uncommon', art:'blade',
  fx:{dmg:5,block:5}, up:{dmg:7,block:7}, txt:'Deal {dmg} damage. Gain {block} Block.'},
 {id:'flurry', name:'Page Flurry', cost:2, type:'attack', rarity:'uncommon', art:'pages',
  fx:{dmg:3,hits:3}, up:{dmg:4,hits:3}, txt:'Deal {dmg} damage {hits} times.'},
 {id:'secondwind', name:'Second Wind', cost:0, type:'skill', rarity:'uncommon', art:'wind',
  fx:{energy:1,draw:1,exhaust:1}, up:{energy:2,draw:1,exhaust:1},
  txt:'Gain {energy} Energy. Draw {draw}. Exhaust.'},
 {id:'stoke', name:'Stoke the Fire', cost:1, type:'power', rarity:'uncommon', art:'flame',
  fx:{str:2}, up:{str:3}, txt:'Gain {str} Strength.'},
 {id:'wardwall', name:'Wall of Ledgers', cost:2, type:'skill', rarity:'uncommon', art:'wall',
  fx:{block:9,retain:1}, up:{block:13,retain:1},
  txt:'Gain {block} Block. Retain.'},
 {id:'mend', name:'Mend the Binding', cost:1, type:'skill', rarity:'uncommon', art:'heart',
  fx:{heal:7,exhaust:1}, up:{heal:11,exhaust:1}, txt:'Heal {heal} HP. Exhaust.'},
 {id:'thorncover', name:'Thorned Cover', cost:1, type:'power', rarity:'uncommon', art:'thorn',
  fx:{thorns:3}, up:{thorns:5}, txt:'Gain {thorns} Thorns.'},
 {id:'pyre', name:'Pyre Offering', cost:1, type:'attack', rarity:'uncommon', art:'flame',
  fx:{dmg:10,selfDmg:3}, up:{dmg:14,selfDmg:2},
  txt:'Deal {dmg} damage. Lose {selfDmg} HP.'},
 {id:'catalyst', name:'Catalyst Ink', cost:1, type:'skill', rarity:'uncommon', art:'flask',
  fx:{poison:3,burn:3}, up:{poison:5,burn:5},
  txt:'Apply {poison} Poison and {burn} Burn.'},
 {id:'overdue', name:'Overdue Notice', cost:1, type:'skill', rarity:'uncommon', art:'scroll',
  fx:{weak:2,vuln:2,exhaust:1}, up:{weak:3,vuln:3,exhaust:1},
  txt:'Apply {weak} Weak and {vuln} Vulnerable. Exhaust.'},
 {id:'cinderstorm', name:'Cinderstorm', cost:2, type:'attack', rarity:'rare', art:'storm',
  fx:{aoe:8,burnAll:2}, up:{aoe:11,burnAll:3},
  txt:'Deal {aoe} damage to ALL enemies. Apply {burnAll} Burn to ALL.'},
 {id:'execution', name:'Final Chapter', cost:2, type:'attack', rarity:'rare', art:'blade',
  fx:{dmg:18}, up:{dmg:24}, txt:'Deal {dmg} damage.'},
 {id:'timewarp', name:'Reread the Moment', cost:1, type:'skill', rarity:'rare', art:'hourglass',
  fx:{draw:3,energy:1,exhaust:1}, up:{draw:4,energy:2,exhaust:1},
  txt:'Draw {draw} cards. Gain {energy} Energy. Exhaust.'},
 {id:'phoenix', name:'Phoenix Folio', cost:2, type:'power', rarity:'rare', art:'phoenix',
  fx:{heal:10,str:1,regen:2}, up:{heal:14,str:2,regen:3},
  txt:'Heal {heal} HP. Gain {str} Strength and {regen} Regen.'},
 {id:'grandfinale', name:'Grand Finale', cost:3, type:'attack', rarity:'rare', art:'storm',
  fx:{dmg:9,hits:2,aoe:5}, up:{dmg:12,hits:2,aoe:7},
  txt:'Deal {dmg} damage {hits} times, and {aoe} to ALL enemies.'},
 {id:'aegis', name:'Aegis of Ash', cost:2, type:'skill', rarity:'rare', art:'shield',
  fx:{block:16,draw:1}, up:{block:22,draw:2},
  txt:'Gain {block} Block. Draw {draw} card(s).'},
 {id:'soulindex', name:'Soul Index', cost:1, type:'power', rarity:'rare', art:'eye',
  fx:{str:1,draw:1,energy:1,exhaust:1}, up:{str:2,draw:2,energy:1,exhaust:1},
  txt:'Gain {str} Strength, {energy} Energy. Draw {draw}. Exhaust.'},
];
const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
const STARTER_DECK = ['strike','strike','strike','strike','strike',
                      'guard','guard','guard','guard','kindle'];

const RELICS = [
 {id:'brasskey', icon:'🗝️', name:'Brass Stack Key', desc:'Start each battle with 6 Block.'},
 {id:'inkwell', icon:'🖋️', name:'Bottomless Inkwell', desc:'Draw 1 extra card on turn 1.'},
 {id:'emberheart', icon:'❤️‍🔥', name:'Ember Heart', desc:'Heal 3 HP after each battle.'},
 {id:'goldbookmark', icon:'🔖', name:'Gilded Bookmark', desc:'Gain 25% more gold.'},
 {id:'ashcloak', icon:'🧥', name:'Ash Cloak', desc:'Enemies start with 1 Weak.'},
 {id:'lantern', icon:'🏮', name:'Reading Lantern', desc:'Gain 1 Energy on turn 1.'},
 {id:'waxseal', icon:'🕯️', name:'Wax Seal', desc:'+8 Max HP (heal 8 now).'},
 {id:'quillpen', icon:'🪶', name:'Sharpened Quill', desc:'Start each battle with 1 Strength.'},
 {id:'spectacles', icon:'👓', name:'Archivist Spectacles', desc:'Card rewards offer 4 choices.'},
 {id:'teacup', icon:'🍵', name:'Ever-Warm Tea', desc:'Resting heals 50% more.'},
];
const POTIONS = [
 {id:'heal', icon:'🧪', name:'Mending Draught', desc:'Heal 12 HP.'},
 {id:'energy', icon:'⚡', name:'Spark Tonic', desc:'Gain 2 Energy.'},
 {id:'fire', icon:'🔥', name:'Bottled Cinder', desc:'Deal 12 damage to ALL enemies.'},
 {id:'block', icon:'🛡️', name:'Stonewater', desc:'Gain 14 Block.'},
];

// Enemy moves: {k:'atk'|'def'|'buff'|'debuff'|'dot', amt, hits, what, label}
const ENEMIES = {
 inkimp:{name:'Ink Imp', hp:[24,30], art:'imp', pal:['#5b3a8c','#2c1a4d','#c9a7ff'],
   moves:[{k:'atk',amt:6},{k:'atk',amt:4,hits:2},{k:'debuff',what:'weak',amt:1}]},
 sootrat:{name:'Soot Rat', hp:[20,26], art:'rat', pal:['#6e5540','#3a2a1c','#ffb347'],
   moves:[{k:'atk',amt:5},{k:'atk',amt:8},{k:'buff',what:'str',amt:2}]},
 pagewraith:{name:'Page Wraith', hp:[30,38], art:'wraith', pal:['#d8e6f5','#7d93b8','#9fd8ff'],
   moves:[{k:'atk',amt:9},{k:'debuff',what:'frail',amt:1},{k:'atk',amt:6,hits:2}]},
 candle:{name:'Candle Golem', hp:[38,46], art:'candle', pal:['#f0dcae','#b98d4e','#ff9d3b'],
   moves:[{k:'def',amt:9},{k:'atk',amt:11},{k:'dot',what:'burn',amt:2}]},
 bookbat:{name:'Bookmark Bat', hp:[22,28], art:'bat', pal:['#8c3a5b','#4d1a30','#ffb3cd'],
   moves:[{k:'atk',amt:4,hits:2},{k:'atk',amt:7},{k:'debuff',what:'vuln',amt:1}]},
 quillfiend:{name:'Quill Fiend', hp:[34,42], art:'quill', pal:['#3a7d6e','#173f36','#a7ffd8'],
   moves:[{k:'atk',amt:10},{k:'buff',what:'str',amt:2},{k:'atk',amt:5,hits:2}]},
 dustserpent:{name:'Dust Serpent', hp:[36,44], art:'serpent', pal:['#a87e3a','#5c4317','#ffe2a0'],
   moves:[{k:'dot',what:'poison',amt:3},{k:'atk',amt:9},{k:'def',amt:8}]},
 mimic:{name:'Marginalia Mimic', hp:[40,48], art:'mimic', pal:['#7d3a2e','#421c14','#ffd76b'],
   moves:[{k:'atk',amt:12},{k:'def',amt:10},{k:'atk',amt:7,hits:2}]},
 titan:{name:'Tome Titan', hp:[78,90], art:'titan', pal:['#4d5b8c','#232c4d','#b7c8ff'], elite:true,
   moves:[{k:'atk',amt:15},{k:'def',amt:14},{k:'buff',what:'str',amt:3},{k:'atk',amt:8,hits:2}]},
 censor:{name:'Censor Knight', hp:[72,84], art:'knight', pal:['#8c8c9e','#3c3c4d','#ff7d6b'], elite:true,
   moves:[{k:'atk',amt:13},{k:'debuff',what:'weak',amt:2},{k:'def',amt:12},{k:'atk',amt:6,hits:3}]},
 widow:{name:'Pyre Widow', hp:[66,78], art:'widow', pal:['#5b1a2e','#2e0a16','#ff8c5e'], elite:true,
   moves:[{k:'dot',what:'burn',amt:3},{k:'atk',amt:14},{k:'debuff',what:'vuln',amt:2},{k:'atk',amt:9,hits:2}]},
 archivist:{name:'The Archivist of Ash', hp:[168,168], art:'archivist',
   pal:['#3a2b4d','#160d26','#ffb347'], boss:true,
   moves:[{k:'atk',amt:16},{k:'debuff',what:'weak',amt:2},{k:'atk',amt:9,hits:2},
          {k:'buff',what:'str',amt:3},{k:'dot',what:'burn',amt:3},{k:'atk',amt:22},
          {k:'def',amt:18}]},
};
const NORMAL_POOL = ['inkimp','sootrat','pagewraith','candle','bookbat','quillfiend','dustserpent','mimic'];
const ELITE_POOL = ['titan','censor','widow'];

const EVENTS = [
 {icon:'🪞', title:'The Reading Mirror',
  text:'A tall mirror shows you finishing the climb — or not. Your reflection holds out a card you do not own.',
  choices:[
   {label:'Take the reflected card', fx:'gainCard'},
   {label:'Shatter it (+40 gold, lose 6 HP)', fx:'shatter'},
   {label:'Walk away', fx:'leave'}]},
 {icon:'📚', title:'A Whispering Shelf',
  text:'The books whisper your name in alphabetical order. One volume glows warmly; another smells of rain.',
  choices:[
   {label:'Read the warm volume (upgrade a card)', fx:'upgrade'},
   {label:'Read the rainy one (heal 14)', fx:'heal14'},
   {label:'Leave them whispering', fx:'leave'}]},
 {icon:'🕯️', title:'The Candle Shrine',
  text:'A shrine of melted candles. The flames lean toward you, expectant.',
  choices:[
   {label:'Offer 30 gold (gain a relic)', fx:'buyRelic'},
   {label:'Offer blood (lose 8 HP, gain a relic)', fx:'bloodRelic'},
   {label:'Bow and leave', fx:'leave'}]},
 {icon:'🎲', title:'The Index Gambler',
  text:'A faceless clerk shuffles index cards. "Double your gold, or the archive keeps it. House rules."',
  choices:[
   {label:'Gamble half your gold', fx:'gamble'},
   {label:'Decline politely', fx:'leave'}]},
];

/* ---------- inline SVG art (all hand-drawn for this game) ---------- */
const svgWrap = (inner) =>
  `<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const eyes = (x1, x2, y, c, r = 5) =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${c}"/>`;
const ART = {
 hero: () => svgWrap(`
  <path d="M100 30 L58 200 Q100 182 142 200 Z" fill="#2e4d7d"/>
  <path d="M100 30 L74 196 Q100 186 126 196 Z" fill="#3d6bb0"/>
  <path d="M58 200 Q100 182 142 200 L138 210 Q100 196 62 210 Z" fill="#ffb347"/>
  <circle cx="100" cy="52" r="27" fill="#f2c99b"/>
  <path d="M70 52 Q72 16 100 14 Q130 16 131 54 Q118 34 100 36 Q82 34 70 52Z" fill="#5c3a1e"/>
  <path d="M72 30 Q100 4 128 30 L120 40 Q100 22 80 40Z" fill="#ffb347"/>
  ${eyes(90, 110, 54, '#2c1a08', 3.4)}
  <path d="M92 68 Q100 73 108 68" stroke="#a86a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <rect x="118" y="96" width="52" height="40" rx="5" transform="rotate(-14 144 116)" fill="#8c2b1d"/>
  <rect x="124" y="102" width="40" height="28" rx="3" transform="rotate(-14 144 116)" fill="#fdf3d8"/>
  <path d="M128 110 h30 M128 119 h30" stroke="#b98d4e" stroke-width="3" transform="rotate(-14 144 116)"/>
  <circle cx="52" cy="118" r="17" fill="#ffd76b" opacity=".9"/>
  <circle cx="52" cy="118" r="27" fill="#ffb347" opacity=".28"/>
  <path d="M52 96 v-14 M40 84 h24" stroke="#8a6a35" stroke-width="5" stroke-linecap="round"/>`),
 imp: ([a, b, c]) => svgWrap(`
  <path d="M100 78 Q52 60 40 108 Q58 118 66 140 Q60 196 100 204 Q140 196 134 140 Q142 118 160 108 Q148 60 100 78Z" fill="${a}"/>
  <path d="M64 84 Q40 40 22 44 Q38 78 58 96Z" fill="${b}"/><path d="M136 84 Q160 40 178 44 Q162 78 142 96Z" fill="${b}"/>
  <path d="M76 66 L64 34 L92 54Z" fill="${c}"/><path d="M124 66 L136 34 L108 54Z" fill="${c}"/>
  ${eyes(82, 118, 112, '#ffd76b', 7)}
  <path d="M74 142 Q100 162 126 142 L118 158 L108 146 L98 160 L88 146 L80 156Z" fill="#fff"/>
  <path d="M58 168 Q34 186 30 208 M142 168 Q166 186 170 208" stroke="${a}" stroke-width="13" fill="none" stroke-linecap="round"/>`),
 rat: ([a, b, c]) => svgWrap(`
  <ellipse cx="100" cy="150" rx="66" ry="48" fill="${a}"/>
  <circle cx="58" cy="104" r="24" fill="${a}"/><circle cx="142" cy="104" r="24" fill="${a}"/>
  <circle cx="58" cy="104" r="12" fill="#e8a0a0"/><circle cx="142" cy="104" r="12" fill="#e8a0a0"/>
  <path d="M100 96 Q58 116 62 156 Q70 192 100 194 Q130 192 138 156 Q142 116 100 96Z" fill="${b}" opacity=".45"/>
  ${eyes(80, 120, 138, '#ff5e3b', 6)}
  <ellipse cx="100" cy="166" rx="9" ry="7" fill="#e86a8c"/>
  <path d="M84 180 h32 M92 180 v12 M108 180 v12" stroke="#fff" stroke-width="5"/>
  <path d="M164 182 Q196 170 192 132" stroke="#e8a0a0" stroke-width="8" fill="none" stroke-linecap="round"/>
  <circle cx="100" cy="86" r="10" fill="${c}"/><path d="M100 66 q8-16 2-28 q16 12 12 28 q-2 12-14 12 q-12 0-12-12 q0-10 12 0Z" fill="#ff8c3b"/>`),
 wraith: ([a, b, c]) => svgWrap(`
  <path d="M100 22 Q152 30 150 96 L142 196 L122 168 L104 200 L88 166 L68 198 L56 160 Q46 40 100 22Z" fill="${a}" opacity=".92"/>
  <path d="M100 22 Q152 30 150 96 L146 150 Q120 120 100 122 Q76 120 54 148 Q46 40 100 22Z" fill="${b}" opacity=".5"/>
  ${eyes(80, 120, 84, '#123', 8)}
  <ellipse cx="100" cy="122" rx="13" ry="19" fill="#123"/>
  <path d="M52 118 Q22 132 16 160 M148 118 Q178 132 184 160" stroke="${a}" stroke-width="14" fill="none" stroke-linecap="round"/>
  <path d="M70 52 h60 M66 66 h40" stroke="${c}" stroke-width="4" opacity=".8"/>`),
 candle: ([a, b, c]) => svgWrap(`
  <rect x="58" y="86" width="84" height="118" rx="16" fill="${a}"/>
  <path d="M58 110 q14 26 26 6 q10 30 24 8 q12 24 34-4 v-34 H58Z" fill="#fff6dd"/>
  <path d="M100 84 q16-30 4-56 q30 24 22 56 q-4 22-26 22 q-20 0-22-22 q-1-18 22 0Z" fill="${c}"/>
  <path d="M100 78 q8-16 2-30 q16 13 12 30 q-2 12-14 12 q-11 0-12-12 q0-9 12 0Z" fill="#ffd76b"/>
  ${eyes(82, 118, 140, '#5c3a1e', 5.5)}
  <path d="M84 168 Q100 158 116 168" stroke="#5c3a1e" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M58 140 Q30 150 26 178 M142 140 Q170 150 174 178" stroke="${b}" stroke-width="15" fill="none" stroke-linecap="round"/>`),
 bat: ([a, b, c]) => svgWrap(`
  <path d="M92 96 Q40 40 8 66 Q30 92 22 118 Q48 112 56 140 Q76 122 92 132Z" fill="${b}"/>
  <path d="M108 96 Q160 40 192 66 Q170 92 178 118 Q152 112 144 140 Q124 122 108 132Z" fill="${b}"/>
  <ellipse cx="100" cy="138" rx="40" ry="52" fill="${a}"/>
  <path d="M74 96 L66 58 L92 82Z" fill="${a}"/><path d="M126 96 L134 58 L108 82Z" fill="${a}"/>
  ${eyes(86, 114, 124, '#ffd76b', 6)}
  <path d="M84 150 Q100 162 116 150 L108 166 L100 154 L92 166Z" fill="#fff"/>
  <rect x="88" y="172" width="24" height="38" rx="3" fill="${c}"/>
  <path d="M88 210 l12-10 12 10Z" fill="${c}"/>`),
 quill: ([a, b, c]) => svgWrap(`
  <path d="M100 200 Q60 150 66 96 Q70 44 140 16 Q150 92 118 150 Q104 178 100 200Z" fill="${a}"/>
  <path d="M100 200 Q92 120 138 24" stroke="${c}" stroke-width="6" fill="none"/>
  <path d="M84 140 h34 M88 108 h36 M96 76 h34" stroke="${b}" stroke-width="6" stroke-linecap="round"/>
  ${eyes(94, 122, 158, '#ffd76b', 6)}
  <path d="M88 184 Q108 196 128 182" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M100 200 l-8 16 h16Z" fill="#2c1a08"/>`),
 serpent: ([a, b, c]) => svgWrap(`
  <path d="M34 196 Q100 168 166 196 Q176 214 100 214 Q24 214 34 196Z" fill="${b}"/>
  <path d="M52 190 Q60 120 108 108 Q150 98 146 62" stroke="${a}" stroke-width="34" fill="none" stroke-linecap="round"/>
  <ellipse cx="148" cy="56" rx="30" ry="24" fill="${a}"/>
  ${eyes(140, 162, 50, '#c62f3b', 5)}
  <path d="M172 62 q20 4 24 14 M196 76 l-12-2 M196 76 l-10 8" stroke="#e86a8c" stroke-width="5" fill="none"/>
  <path d="M66 158 q14 10 28 2 M84 126 q14 10 28 2" stroke="${c}" stroke-width="6" fill="none"/>`),
 mimic: ([a, b, c]) => svgWrap(`
  <rect x="36" y="92" width="128" height="104" rx="12" fill="${a}"/>
  <path d="M36 104 Q100 44 164 104 L164 122 Q100 78 36 122Z" fill="${b}"/>
  <path d="M44 128 l14 20 14-18 14 20 14-18 14 20 14-18 14 20 12-16 v14 H44Z" fill="#fff"/>
  ${eyes(74, 126, 92, '#ffd76b', 7)}
  <rect x="88" y="140" width="24" height="34" rx="5" fill="${c}"/>
  <circle cx="100" cy="154" r="6" fill="#5c3a1e"/>
  <path d="M36 150 Q10 162 12 190 M164 150 Q190 162 188 190" stroke="${a}" stroke-width="14" fill="none" stroke-linecap="round"/>`),
 titan: ([a, b, c]) => svgWrap(`
  <rect x="46" y="52" width="108" height="148" rx="14" fill="${a}"/>
  <rect x="58" y="64" width="84" height="124" rx="8" fill="#fdf3d8"/>
  <path d="M68 92 h64 M68 112 h64 M68 132 h44" stroke="#b98d4e" stroke-width="6"/>
  ${eyes(82, 118, 80, '#c62f3b', 6)}
  <path d="M46 110 Q14 124 12 160 M154 110 Q186 124 188 160" stroke="${b}" stroke-width="20" fill="none" stroke-linecap="round"/>
  <path d="M70 200 v14 M130 200 v14" stroke="${b}" stroke-width="18" stroke-linecap="round"/>
  <path d="M64 52 l14-26 20 18 16-24 16 24 20-18 12 26Z" fill="${c}"/>`),
 knight: ([a, b, c]) => svgWrap(`
  <path d="M100 34 Q146 40 144 92 L138 150 Q100 168 62 150 L56 92 Q54 40 100 34Z" fill="${a}"/>
  <rect x="66" y="86" width="68" height="14" rx="7" fill="#1a1a26"/>
  ${eyes(84, 116, 93, c, 4.5)}
  <path d="M100 34 Q104 6 132 2 Q122 26 112 38Z" fill="${c}"/>
  <path d="M62 150 h76 l8 54 H54Z" fill="${b}"/>
  <path d="M100 158 v40 M76 178 h48" stroke="${c}" stroke-width="7"/>
  <path d="M150 120 L186 60 M186 60 l-4 22 M186 60 l-20 8" stroke="#d8d8e8" stroke-width="9" stroke-linecap="round"/>`),
 widow: ([a, b, c]) => svgWrap(`
  <path d="M62 150 Q20 130 14 92 M62 168 Q16 168 6 140 M138 150 Q180 130 186 92 M138 168 Q184 168 194 140" stroke="${b}" stroke-width="11" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="156" rx="48" ry="46" fill="${a}"/>
  <circle cx="100" cy="98" r="34" fill="${a}"/>
  <path d="M100 122 q12-22 3-40 q20 16 15 40 q-3 15-18 15 q-14 0-15-15 q0-12 15 0Z" fill="${c}"/>
  ${eyes(86, 114, 96, '#ffd76b', 6)}${eyes(76, 124, 112, '#ffd76b', 3.6)}
  <path d="M84 124 l8 14 M116 124 l-8 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`),
 archivist: ([a, b, c]) => svgWrap(`
  <path d="M100 44 L46 212 Q100 194 154 212 Z" fill="${b}"/>
  <path d="M100 44 L70 204 Q100 194 130 204 Z" fill="${a}"/>
  <path d="M46 212 Q100 194 154 212 L150 220 Q100 206 50 220Z" fill="#ff8c3b"/>
  <circle cx="100" cy="66" r="30" fill="#e8dcc4"/>
  <path d="M64 62 Q70 22 100 20 Q132 22 137 64 Q120 40 100 42 Q80 40 64 62Z" fill="#d8d0c0"/>
  <path d="M66 40 Q100 8 134 40 L124 52 Q100 30 76 52Z" fill="${c}"/>
  ${eyes(89, 111, 68, '#ff5e3b', 4.5)}
  <path d="M88 88 Q100 82 112 88" stroke="#7a5a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="126" y="108" width="58" height="46" rx="5" transform="rotate(12 155 131)" fill="#5c1a14"/>
  <rect x="133" y="115" width="44" height="32" rx="3" transform="rotate(12 155 131)" fill="#fdf3d8"/>
  <path d="M52 116 q-24 10-28 40 M148 116 q24 10 28 40" stroke="${a}" stroke-width="15" fill="none" stroke-linecap="round"/>
  <circle cx="24" cy="162" r="12" fill="#ff8c3b"/><circle cx="176" cy="162" r="12" fill="#ff8c3b"/>
  <circle cx="24" cy="162" r="21" fill="#ffb347" opacity=".3"/><circle cx="176" cy="162" r="21" fill="#ffb347" opacity=".3"/>`),
};

/* card art motifs, drawn on a tinted panel */
const MOTIF = {
 blade:'<path d="M50 8 L58 52 L50 84 L42 52Z" fill="#d8e6f5"/><rect x="34" y="80" width="32" height="7" rx="3" fill="#8a6a35"/><rect x="46" y="87" width="8" height="14" fill="#5c3a1e"/>',
 shield:'<path d="M50 8 L84 20 V48 Q84 82 50 96 Q16 82 16 48 V20Z" fill="#7fc4ff"/><path d="M50 18 L74 27 V48 Q74 74 50 86 Q26 74 26 48 V27Z" fill="#2f6fd0"/><path d="M50 30 v44 M32 48 h36" stroke="#cfe8ff" stroke-width="6"/>',
 flame:'<path d="M50 92 q22-26 8-56 q30 20 24 50 q-4 22-32 22 q-26 0-28-24 q-1-20 28 8Z" fill="#ff8c3b"/><path d="M50 92 q12-14 4-30 q16 12 12 28 q-2 12-16 12 q-13 0-14-13 q0-10 14 3Z" fill="#ffd76b"/>',
 quill:'<path d="M34 92 Q30 40 78 10 Q84 58 52 86 Q42 94 34 92Z" fill="#f5f0e0"/><path d="M34 92 Q46 52 76 14" stroke="#b98d4e" stroke-width="4" fill="none"/>',
 dart:'<path d="M14 86 L74 26" stroke="#d8e6f5" stroke-width="6" stroke-linecap="round"/><path d="M74 26 l14-14 -4 20Z" fill="#ffd76b"/><path d="M14 86 l-4 14 14-4Z" fill="#ff8c3b"/>',
 broom:'<path d="M66 8 L46 56" stroke="#8a6a35" stroke-width="8" stroke-linecap="round"/><path d="M46 56 L22 96 M46 56 L40 98 M46 56 L58 96 M46 56 L74 90" stroke="#e8c87a" stroke-width="7" stroke-linecap="round"/>',
 eye:'<path d="M8 52 Q50 14 92 52 Q50 90 8 52Z" fill="#fff"/><circle cx="50" cy="52" r="17" fill="#6a3ba0"/><circle cx="50" cy="52" r="7" fill="#1a0e33"/>',
 ink:'<circle cx="50" cy="54" r="30" fill="#2c1a4d"/><circle cx="24" cy="34" r="9" fill="#2c1a4d"/><circle cx="78" cy="30" r="7" fill="#2c1a4d"/><circle cx="84" cy="72" r="8" fill="#2c1a4d"/><circle cx="40" cy="44" r="8" fill="#7a5aa8"/>',
 book:'<path d="M50 22 Q34 12 16 16 V84 Q34 80 50 90 Q66 80 84 84 V16 Q66 12 50 22Z" fill="#fdf3d8"/><path d="M50 22 V90" stroke="#b98d4e" stroke-width="4"/><path d="M24 32 q12-3 20 2 M24 46 q12-3 20 2 M56 34 q12-5 20-2 M56 48 q12-5 20-2" stroke="#a87e4e" stroke-width="4" fill="none"/>',
 scroll:'<rect x="24" y="16" width="52" height="72" rx="8" fill="#fdf3d8"/><path d="M34 34 h32 M34 48 h32 M34 62 h20" stroke="#a87e4e" stroke-width="5"/><circle cx="50" cy="16" r="9" fill="#b98d4e"/><circle cx="50" cy="88" r="9" fill="#b98d4e"/>',
 pages:'<rect x="18" y="24" width="44" height="58" rx="5" transform="rotate(-14 40 53)" fill="#fdf3d8"/><rect x="40" y="18" width="44" height="58" rx="5" transform="rotate(10 62 47)" fill="#fff6dd"/><path d="M50 34 h24 M50 46 h24" stroke="#b98d4e" stroke-width="4" transform="rotate(10 62 47)"/>',
 wind:'<path d="M14 38 h48 q16 0 14-14 q-2-12-16-10 M10 58 h62 q16 0 14 14 q-2 12-16 10 M18 78 h34" stroke="#9fd8ff" stroke-width="7" fill="none" stroke-linecap="round"/>',
 wall:'<rect x="12" y="26" width="76" height="58" fill="#8c6a4e"/><path d="M12 45 h76 M12 65 h76 M38 26 v19 M64 26 v19 M26 45 v20 M52 45 v20 M78 45 v20 M38 65 v19 M64 65 v19" stroke="#5c4317" stroke-width="4"/>',
 heart:'<path d="M50 90 Q12 62 16 34 Q20 14 40 16 Q50 18 50 30 Q50 18 60 16 Q80 14 84 34 Q88 62 50 90Z" fill="#e84a6e"/><path d="M50 30 v34 M36 46 h28" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
 thorn:'<path d="M50 96 Q44 56 50 12" stroke="#2e7d46" stroke-width="7" fill="none"/><path d="M50 70 L28 56 M50 52 L74 38 M50 34 L30 22" stroke="#2e7d46" stroke-width="6"/><path d="M28 56 l-6-12 14 4Z M74 38 l8-12-14 2Z" fill="#6fe08c"/>',
 flask:'<path d="M42 12 h16 M46 12 v22 L28 76 q-4 14 12 14 h20 q16 0 12-14 L54 34 V12" fill="#a7ffd8" opacity=".85"/><path d="M34 62 h32 l6 14 q4 14-12 14 H40 q-16 0-12-14Z" fill="#2e9d6e"/><circle cx="44" cy="72" r="5" fill="#d8ffe8"/><circle cx="58" cy="80" r="4" fill="#d8ffe8"/>',
 storm:'<path d="M58 6 L26 56 h20 L38 98 L78 42 H56Z" fill="#ffd76b"/><circle cx="24" cy="24" r="6" fill="#ff8c3b"/><circle cx="82" cy="78" r="6" fill="#ff8c3b"/>',
 hourglass:'<path d="M30 10 h40 M30 94 h40 M36 10 q0 26 14 36 q-14 10-14 48 M64 10 q0 26-14 36 q14 10 14 48" stroke="#b98d4e" stroke-width="6" fill="none"/><path d="M40 82 q10-12 20 0 l-4 8 H44Z" fill="#ffb347"/><path d="M42 22 h16 l-8 14Z" fill="#ffb347"/>',
 phoenix:'<path d="M50 88 Q30 66 34 44 Q20 52 12 44 Q22 24 44 26 Q40 12 50 4 Q60 12 56 26 Q78 24 88 44 Q80 52 66 44 Q70 66 50 88Z" fill="#ff8c3b"/><circle cx="50" cy="40" r="10" fill="#ffd76b"/>',
};
const ART_BG = {attack:'linear-gradient(160deg,#7d2e14,#c2541e)',skill:'linear-gradient(160deg,#1e3a63,#2f6fd0)',
  power:'linear-gradient(160deg,#3d1d63,#7a3ba0)'};
function cardArtSvg(card){
  return `<svg viewBox="0 0 100 104" xmlns="http://www.w3.org/2000/svg">${MOTIF[card.art]||MOTIF.book}</svg>`;
}
