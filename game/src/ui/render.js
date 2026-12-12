// DOM rendering: every screen prints the scope bar; combat shows deck,
// hand, energy orbs, Ember, foes with intent badges and the nearest threat.
import { SCOPE, RULE, FORMULA, reachable, totalScore, grade, medalsEarned } from '../sim/engine.js';
import { CARDS, HEROES, MODES, cardById } from '../content/cards.js';
import { FOES, BOSS_LIST, INTENT_LABEL } from '../content/foes.js';
import { RELICS, EVENTS, MEDALS } from '../content/relics.js';

export const scaleBar = () =>
  `${SCOPE.cards} CARDS · ${SCOPE.foes} FOES · ${SCOPE.bosses} BOSSES · ${SCOPE.floors} FLOORS · ${SCOPE.relics} RELICS · ${SCOPE.events} EVENTS · ${SCOPE.medals} MEDALS · ${SCOPE.modes} MODES · ${SCOPE.heroes} HEROES`;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function cardHtml(id, i, playable = true) {
  const c = cardById(id);
  return `<button class="card ${c.kind} tier${c.tier}" data-act="card" data-i="${i}" ${playable ? '' : 'disabled'}
    style="--suit:${c.suit.color}">
    <span class="cost">${c.cost}</span><span class="suit">${c.suit.glyph}</span>
    <span class="cname">${esc(c.name)}</span>
    <span class="ckind">${c.kind.toUpperCase()} · ${c.rarity}</span>
    <span class="ctext">${esc(c.text)}</span>
    ${i !== null && i !== undefined ? `<span class="key">${i + 1}</span>` : ''}
  </button>`;
}
function topBar(run) {
  return `<header class="topbar">
    <div class="brand">CINDERWAKE</div>
    <div class="stat">♥ ${run.hp}/${run.maxHp}</div>
    <div class="stat gold">◉ ${run.gold}</div>
    <div class="stat">Floor ${Math.max(1, run.floor)}/15 · Act ${Math.min(3, Math.floor(Math.max(0, run.floor - 1) / 5) + 1)}</div>
    <div class="stat">Deck ${run.deck.length}</div>
    <div class="stat">Score ${totalScore(run)}</div>
    <button class="mini" data-act="codex">CODEX [C]</button>
    <button class="mini" data-act="deckview">DECK [D]</button>
  </header>
  <div class="relicbar">${run.relics.length ? run.relics.map(r => `<span class="relic" title="${esc(r.text)}">✦ ${esc(r.name)}</span>`).join('') : '<span class="dim">No relics yet — elites and treasure rooms hold them.</span>'}
  ${run.potions.map((p, i) => `<button class="potion" data-act="potion" data-i="${i}" title="${esc(p.text)}">⚗ ${esc(p.name)}</button>`).join('')}</div>`;
}
const footer = run => `<footer class="scalebar">${scaleBar()}<span class="ledger">THE LEDGER REMEMBERS ${run.burnedTotal} BURNED CARDS · ${run.deeds.length} DEEDS</span></footer>`;

function titleScreen(run, ui) {
  return `<main class="screen title">
    <h1>CINDERWAKE</h1>
    <p class="rule">ONE RULE: ${RULE}</p>
    <p class="formula">SCORE ${FORMULA} — burn cheap cards, Ember stacks, every attack hits +1 per Ember.</p>
    <h2>CHOOSE YOUR PILGRIM</h2>
    <div class="heroes">${HEROES.map(h => `<button class="hero ${ui.hero === h.id ? 'sel' : ''}" data-act="hero" data-i="${h.id}" style="--suit:${h.color}">
      <span class="hglyph">${h.glyph}</span><b>${h.name}</b><span>♥ ${h.hp} · deck ${h.deck.length}</span><span>${h.blurb}</span></button>`).join('')}</div>
    <h2>MODE</h2>
    <div class="modes">${MODES.map(m => `<button class="mode ${ui.mode === m.id ? 'sel' : ''}" data-act="mode" data-i="${m.id}"><b>${m.name}</b><span>${m.blurb}</span></button>`).join('')}</div>
    <button class="big" data-act="start">▶ BEGIN THE RUN [Enter]</button>
    <p class="how">Mouse or keys 1–9 play cards · Enter ends turn · click a foe to target · M map · C codex · R instant restart.
    Climb 15 floors of branching rooms — battles, elites, shops, rests, events — and burn your own deck to kill the boss.</p>
    ${footer(run)}</main>`;
}

const NODE_ICON = { battle: '⚔', elite: '☠', boss: '♛', rest: '⌂', shop: '◉', event: '?', treasure: '✦' };
function mapScreen(run) {
  const reach = new Set(reachable(run).map(n => n.id));
  const floors = [...run.map].reverse().map(nodes => `<div class="mapfloor">
    <span class="floornum">${nodes[0].floor}</span>
    ${nodes.map(n => `<button class="node ${n.kind} ${n.done ? 'done' : ''} ${reach.has(n.id) ? 'reach' : ''} ${run.nodeId === n.id ? 'here' : ''}"
      data-act="node" data-i="${n.id}" ${reach.has(n.id) ? '' : 'disabled'} title="${n.kind}">${NODE_ICON[n.kind]}<small>${n.kind}</small></button>`).join('')}
  </div>`).join('');
  return `${topBar(run)}<main class="screen mapwrap">
    <section class="mapcol"><h2>THE ASHEN STAIR — 15 FLOORS, EVERY ROOM ENDS THE RUN IF YOU FALL</h2>${floors}</section>
    <aside class="sidepanel">
      <h3>YOUR DECK (${run.deck.length})</h3>
      <div class="decklist">${[...run.deck].sort().map(id => { const c = cardById(id); return `<span style="color:${c.suit.color}">${c.suit.glyph} ${esc(c.name)} <small>(${c.cost})</small></span>`; }).join('')}</div>
      <h3>LEDGER OF DEEDS</h3>
      <div class="deeds">${run.deeds.slice(-6).map(d => `<p>· ${esc(d)}</p>`).join('') || '<p>· The stair awaits.</p>'}</div>
      <p class="rule small">ONE RULE: ${RULE}</p>
    </aside></main>${footer(run)}`;
}

function foeHtml(run, foe, i) {
  const c = run.combat;
  const [kind, n] = foe.pattern[foe.step % foe.pattern.length];
  const dead = foe.hp <= 0;
  return `<button class="foe ${dead ? 'dead' : ''} ${c.target === i ? 'targeted' : ''}" data-act="target" data-i="${i}" style="--suit:${foe.color}">
    <span class="intent ${kind}">${dead ? '✝ SLAIN' : INTENT_LABEL[kind](n)}</span>
    <span class="fglyph">${foe.glyph}</span>
    <span class="fname">${esc(foe.name)}${foe.elite ? ' ★ELITE' : ''}${foe.boss ? ' ♛BOSS' : ''}</span>
    <span class="hpbar"><i style="width:${Math.max(0, foe.hp / foe.maxHp * 100)}%"></i></span>
    <span class="fhp">♥ ${Math.max(0, foe.hp)}/${foe.maxHp}${foe.block ? ` · 🛡 ${foe.block}` : ''}${foe.str ? ` · ▲STR ${foe.str}` : ''}</span>
    <span class="fstatus">${foe.vuln ? `Vulnerable ${foe.vuln} ` : ''}${foe.weak ? `Weak ${foe.weak} ` : ''}${foe.poison ? `☠ Poison ${foe.poison}` : ''}</span>
  </button>`;
}

function combatScreen(run) {
  const c = run.combat;
  const threat = c.foes.filter(f => f.hp > 0).map(f => {
    const [k, n] = f.pattern[f.step % f.pattern.length];
    return k === 'attack' ? n + f.str : k === 'multi' ? (n + f.str) * 2 : 0;
  }).reduce((a, b) => a + b, 0);
  return `${topBar(run)}<main class="screen combat">
    <div class="combathead">
      <span class="turn">TURN ${c.turn} · ${c.kind.toUpperCase()} · FLOOR ${run.floor}</span>
      <span class="rule inline">ONE RULE: ${RULE}</span>
      <span class="threat">⚠ INCOMING ${threat} DMG ${threat > run.hp + c.block ? '— LETHAL, BLOCK OR BURN!' : ''}</span>
    </div>
    <section class="foes">${c.foes.map((f, i) => foeHtml(run, f, i)).join('')}</section>
    <section class="heroRow">
      <div class="herobox" style="--suit:${run.hero.color}"><span class="hglyph">${run.hero.glyph}</span>
        <b>${run.hero.name}</b><span>♥ ${run.hp}/${run.maxHp} · 🛡 Block ${c.block}</span>
        <span class="ember">◆ EMBER ${c.ember} <small>(every attack +${c.ember})</small></span></div>
      <div class="piles">
        <span>🂠 DRAW ${c.drawPile.length}</span><span>DISCARD ${c.discard.length}</span>
        <span class="burned">🔥 BURNED ${c.burned.length} this fight · ${run.burnedTotal} this run</span>
        <span class="log">${esc(c.log[c.log.length - 1] || 'Play cards, then end turn.')}</span>
      </div>
      <div class="energybox"><span class="orbs">${'●'.repeat(c.energy)}${'○'.repeat(Math.max(0, c.maxEnergy - c.energy))}</span>
        <b>ENERGY ${c.energy}/${c.maxEnergy}</b>
        <button class="big endturn" data-act="endturn">END TURN [Enter] ▶</button></div>
    </section>
    <section class="hand">${c.hand.map((id, i) => cardHtml(id, i, cardById(id).cost <= c.energy)).join('') || '<p class="dim">Hand empty — end the turn.</p>'}</section>
  </main>${footer(run)}`;
}

function rewardScreen(run) {
  const r = run.reward;
  return `${topBar(run)}<main class="screen center">
    <h2>VICTORY — +${r.gold} GOLD</h2>
    <p class="rule">Choose 1 card for your deck (${run.deck.length} cards). Burned so far: ${run.burnedTotal}.</p>
    ${r.relic ? `<p class="relicgain">✦ RELIC GAINED: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</p>` : ''}
    <div class="hand rewardhand">${r.cards.map((id, i) => `<span class="rewardcard" data-act="reward" data-i="${i}">${cardHtml(id, null)}</span>`).join('')}</div>
    <button class="big" data-act="skipreward">SKIP — KEEP DECK LEAN</button>
  </main>${footer(run)}`;
}

function restScreen(run) {
  return `${topBar(run)}<main class="screen center"><h2>⌂ REST SITE — FLOOR ${run.floor}</h2>
    <p>The ledger cools. ♥ ${run.hp}/${run.maxHp} · deck ${run.deck.length} · burned ${run.burnedTotal}</p>
    <button class="big" data-act="restheal" ${run.mode.id === 'iron' ? 'disabled' : ''}>HEAL 30% (${Math.round(run.maxHp * 0.3)} HP)${run.mode.id === 'iron' ? ' — IRON LEDGER FORBIDS IT' : ''}</button>
    <button class="big" data-act="restupgrade">UPGRADE A RANDOM CARD</button>
    <button class="big" data-act="restleave">LEAVE</button></main>${footer(run)}`;
}

function shopScreen(run) {
  const s = run.shop;
  return `${topBar(run)}<main class="screen center"><h2>◉ EMBER MARKET — ◉ ${run.gold} GOLD</h2>
    <div class="hand rewardhand">${s.cards.map((x, i) => `<span class="shopitem">${cardHtml(x.id, null)}<button class="mini" data-act="buycard" data-i="${i}" ${run.gold < x.price ? 'disabled' : ''}>BUY ◉${x.price}</button></span>`).join('')}</div>
    <div class="shoprow">${s.relics.map((x, i) => `<button class="mode" data-act="buyrelic" data-i="${i}" ${run.gold < x.price ? 'disabled' : ''}><b>✦ ${esc(x.name)} ◉${x.price}</b><span>${esc(x.text)}</span></button>`).join('')}
    ${s.potions.map((x, i) => `<button class="mode" data-act="buypotion" data-i="${i}" ${run.gold < x.price ? 'disabled' : ''}><b>⚗ ${esc(x.name)} ◉${x.price}</b><span>${esc(x.text)}</span></button>`).join('')}
    <button class="mode" data-act="removecard" ${run.gold < s.removePrice ? 'disabled' : ''}><b>REMOVE A CARD ◉${s.removePrice}</b><span>Thin the deck, draw your best cards.</span></button></div>
    <button class="big" data-act="shopleave">LEAVE THE MARKET</button></main>${footer(run)}`;
}

function eventScreen(run) {
  const e = run.event;
  return `${topBar(run)}<main class="screen center"><h2>? ${esc(e.title.toUpperCase())}</h2>
    <p class="rule">Floor ${run.floor} · ♥ ${run.hp}/${run.maxHp} · ◉ ${run.gold} · deck ${run.deck.length}</p>
    <button class="big" data-act="eventa">${esc(e.a)}</button>
    <button class="big" data-act="eventb">${esc(e.b)}</button></main>${footer(run)}`;
}

function treasureScreen(run) {
  return `${topBar(run)}<main class="screen center"><h2>✦ TREASURE — FLOOR ${run.floor}</h2>
    <p class="relicgain">✦ <b>${esc(run.treasure.name)}</b> — ${esc(run.treasure.text)}</p>
    <button class="big" data-act="taketreasure">TAKE IT AND CLIMB</button></main>${footer(run)}`;
}

function draftScreen(run) {
  return `${topBar(run)}<main class="screen center"><h2>DRAFT — PICK ${10 - run.deck.length} MORE CARDS</h2>
    <div class="draftgrid">${run.draftPool.map((id, i) => `<span data-act="draftpick" data-i="${i}">${cardHtml(id, null)}</span>`).join('')}</div></main>${footer(run)}`;
}

function codexScreen(run) {
  const bySuit = s => CARDS.filter(c => c.suit.id === s);
  return `${topBar(run)}<main class="screen codex">
    <h2>CODEX — ${scaleBar()}</h2>
    <div class="codexcols">
      <section><h3>72 CARDS (24 verbs × 3 tiers)</h3>${['ember', 'tide', 'thorn', 'void'].map(s =>
        `<p class="codexline">${bySuit(s).filter(c => c.tier === 0).map(c => `<span style="color:${c.suit.color}">${c.suit.glyph} ${esc(c.name)}</span>`).join(' · ')}</p>`).join('')}
        <p class="dim">Every verb has II and III tiers: stronger, sometimes cheaper.</p></section>
      <section><h3>36 FOES + 12 BOSSES</h3>
        <p class="codexline">${FOES.filter(f => f.act === 0).map(f => `<span style="color:${f.color}">${f.glyph} ${esc(f.name)} ♥${f.hp}</span>`).join(' · ')}</p>
        <p class="codexline">${BOSS_LIST.filter(b => b.act === 2).map(b => `<span style="color:${b.color}">${b.glyph} ${esc(b.name)} ♥${b.hp}</span>`).join(' · ')}</p>
        <p class="dim">Acts II–III return every foe Drowned and Crowned, harder. Intents are always shown: ⚔ attack, 🛡 block, ▲ buff, ▼ debuff, ☠ poison.</p></section>
      <section><h3>48 RELICS · 24 EVENTS · 48 MEDALS</h3>
        <p class="codexline">${RELICS.filter(r => r.rarity === 'common').map(r => `✦ ${esc(r.name)}`).join(' · ')}</p>
        <p class="dim">${EVENTS.slice(0, 8).map(e => esc(e.title)).join(' · ')} …</p>
        <p class="dim">Medals: ${MEDALS.slice(0, 12).map(m => esc(m.name)).join(' · ')} …</p></section>
    </div>
    <button class="big" data-act="back">◀ BACK [Esc]</button></main>${footer(run)}`;
}

function deckScreen(run) {
  return `${topBar(run)}<main class="screen center"><h2>YOUR DECK — ${run.deck.length} CARDS · BURNED THIS RUN ${run.burnedTotal}</h2>
    <div class="draftgrid">${[...run.deck].sort().map(id => cardHtml(id, null, false)).join('')}</div>
    <button class="big" data-act="back">◀ BACK [Esc]</button></main>${footer(run)}`;
}

function resultsScreen(run) {
  const s = run.score;
  const rows = [['Combat victories', s.combat], ['Cards burned (the ledger pays)', s.burn],
    ['Gold gathered', s.gold], ['Floors climbed', s.floor], ['Boss bonus', s.boss],
    ['Deck size ×5', run.deck.length * 5], ['Gold in purse', run.gold]];
  return `<main class="screen center results">
    <h1 class="${run.won ? 'win' : 'lose'}">${run.won ? '♛ THE LEDGER CLOSES — YOU WIN' : '✝ THE RUN ENDS'}</h1>
    ${run.death ? `<p class="why">WHY YOU DIED: ${esc(run.death.foe)} · FLOOR ${run.death.floor} · TURN ${run.death.turn} · intent ${esc(run.death.intent)} — block or burn faster next run.</p>`
      : `<p class="why">Boss slain on floor 15 with ♥ ${run.hp} left · ${run.burnedTotal} cards burned · Ember did the arithmetic.</p>`}
    <div class="ledgerbox">
      ${rows.map(([k, v]) => `<div class="lrow"><span>${k}</span><b>${v}</b></div>`).join('')}
      <div class="lrow total"><span>TOTAL (${esc(run.mode.name)})</span><b>${totalScore(run)}</b></div>
    </div>
    <p class="grade">GRADE ${grade(run)} · MEDALS ${medalsEarned(run)}/${SCOPE.medals} · KILLS ${run.kills} · ELITES ${run.elites} · RELICS ${run.relics.length} · DECK ${run.deck.length}</p>
    <p class="formula">SCORE ${FORMULA} · ONE RULE: ${RULE}</p>
    <button class="big" data-act="restart">R = INSTANT RESTART</button>
    <button class="big" data-act="title">TITLE SCREEN</button>
    ${footer(run)}</main>`;
}

export function render(run, ui) {
  if (ui.overlay === 'codex') return codexScreen(run);
  if (ui.overlay === 'deck') return deckScreen(run);
  switch (run.screen) {
    case 'title': return titleScreen(run, ui);
    case 'map': return mapScreen(run);
    case 'combat': return combatScreen(run);
    case 'reward': return rewardScreen(run);
    case 'rest': return restScreen(run);
    case 'shop': return shopScreen(run);
    case 'event': return eventScreen(run);
    case 'treasure': return treasureScreen(run);
    case 'draft': return draftScreen(run);
    case 'codex': return codexScreen(run);
    case 'results': return resultsScreen(run);
    default: return mapScreen(run);
  }
}
