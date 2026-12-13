// DOM rendering: every screen prints the scope bar; combat shows deck,
// hand, energy orbs, Ember, foes with intent badges and the nearest threat.
import { SCOPE, RULE, FORMULA, reachable, totalScore, grade, medalsEarned } from '../sim/engine.js';
import { CARDS, HEROES, MODES, cardById } from '../content/cards.js';
import { FOES, BOSS_LIST, INTENT_LABEL } from '../content/foes.js';
import { RELICS, EVENTS, MEDALS } from '../content/relics.js';
import { foeSprite, heroSprite, arenaBackdrop } from '../render/paintedSprites.js';

export const scaleBar = () =>
  `${SCOPE.cards} CARDS · ${SCOPE.foes} FOES · ${SCOPE.bosses} BOSSES · ${SCOPE.floors} FLOORS · ${SCOPE.relics} RELICS · ${SCOPE.events} EVENTS · ${SCOPE.medals} MEDALS · ${SCOPE.modes} MODES · ${SCOPE.heroes} HEROES`;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function cardHtml(id, i, playable = true) {
  const c = cardById(id);
  return `<button class="card ${c.kind} tier${c.tier}" data-act="card" data-i="${i}" ${playable ? '' : 'disabled'}
    style="--suit:${c.suit.color}">
    <span class="cost">${c.cost}</span>
    <span class="cart"><svg viewBox="0 0 120 44" aria-hidden="true">
      <rect width="120" height="44" fill="#241207"/>
      <circle cx="60" cy="24" r="19" fill="${c.suit.color}" opacity=".35"/>
      ${c.kind === 'attack'
        ? `<path d="M28 38 L84 6 L92 4 L88 14 L38 42Z" fill="#d8e2ea"/><path d="M22 30 L36 44" stroke="#ffd23c" stroke-width="6"/><path d="M60 38 Q78 22 66 6 Q88 16 82 38Z" fill="#ff6a1e"/>`
        : c.kind === 'power'
          ? `<circle cx="60" cy="22" r="15" fill="${c.suit.color}"/><path d="M60 2 L68 14 L84 8 L76 22 L90 30 L72 32 L78 44 L62 36 L52 44 L52 30 L34 34 L44 20 L30 12 L48 12Z" fill="#ffd23c" opacity=".8"/>`
          : `<path d="M60 3 L88 12 L84 34 L60 43 L36 34 L32 12Z" fill="${c.suit.color}"/><path d="M60 8 L60 39 L41 31 L38 15Z" fill="#fff2d8" opacity=".55"/>`}
      <text x="104" y="18" font-size="16" fill="${c.suit.color}">${c.suit.glyph}</text></svg></span>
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
      ${heroSprite(h, 'sprite thumb')}<b>${h.name}</b><span>♥ ${h.hp} · deck ${h.deck.length}</span><span>${h.blurb}</span></button>`).join('')}</div>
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
    <section class="mapcol"><h2>THE ASHEN STAIR · 15 FLOORS · 3 ACTS · ♛ BOSS AT 15</h2>
      <div class="maplegend"><span class="lg battle">⚔ battle</span><span class="lg elite">☠ elite</span><span class="lg shop">◉ shop</span><span class="lg rest">⌂ rest</span><span class="lg event">? event</span><span class="lg treasure">✦ treasure</span></div>
      ${floors}</section>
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
    ${foeSprite(foe)}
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
    <section class="arena">${arenaBackdrop()}
      <div class="fighter" style="--suit:${run.hero.color}">${heroSprite(run.hero)}
        <b>${run.hero.name}</b>
        <span class="hpbar hero-hp"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i></span>
        <span>♥ ${run.hp}/${run.maxHp} · 🛡 ${c.block} · <span class="ember">◆ EMBER ${c.ember}</span></span></div>
      <div class="vs">⚔</div>
      <div class="foes">${c.foes.map((f, i) => foeHtml(run, f, i)).join('')}</div>
    </section>
    <section class="heroRow">
      <div class="piles">
        <span>🂠 DRAW <b>${c.drawPile.length}</b> · DISCARD <b>${c.discard.length}</b> · <span class="burned">🔥 BURNED ${c.burned.length} this fight · ${run.burnedTotal} this run · every attack +${c.ember}</span></span>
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
  const suits = [['ember', '◆ EMBER — burn & hit harder'], ['tide', '● TIDE — draw & drown'],
    ['thorn', '▲ THORN — block & poison'], ['void', '■ VOID — exhaust & return']];
  const foeCell = f => `<div class="foecell" style="--suit:${f.color}">${foeSprite(f, 'sprite thumb')}
    <b>${esc(f.name.replace('THE ', ''))}</b><span>♥${f.hp}</span></div>`;
  return `${topBar(run)}<main class="screen codex">
    <h2>CODEX OF THE ASHEN STAIR</h2>
    <div class="codexcols">
      <section><h3>🂠 72 CARDS · 24 VERBS × 3 TIERS</h3>${suits.map(([id, label]) => `
        <div class="suitpanel"><h4 style="color:${CARDS.find(c => c.suit.id === id).suit.color}">${label}</h4>
        <div class="chips">${CARDS.filter(c => c.suit.id === id && c.tier === 0)
          .map(c => `<span class="chip"><i>${c.cost}</i>${esc(c.name)}</span>`).join('')}</div></div>`).join('')}
        <p class="dim">Every verb returns as II and III: stronger, sometimes cheaper.</p></section>
      <section><h3>☠ 36 FOES · 12 × 3 ACTS</h3>
        <div class="foegrid">${FOES.filter(f => f.act === 0).map(foeCell).join('')}</div>
        <h3>♛ 12 BOSSES</h3>
        <div class="foegrid bosses">${BOSS_LIST.filter(b => b.act === 2).map(foeCell).join('')}</div>
        <p class="dim">Acts II–III: Drowned, then Crowned. Intents shown ⚔ 🛡 ▲ ▼ ☠</p></section>
      <section><h3>✦ 48 RELICS · 16 × 3 RARITIES</h3>
        <div class="chips">${RELICS.filter(r => r.rarity === 'common').map(r => `<span class="chip relicchip">✦ ${esc(r.name)}</span>`).join('')}</div>
        <h3>? 24 EVENTS</h3>
        <div class="chips">${EVENTS.slice(0, 8).map(e => `<span class="chip">${esc(e.title)}</span>`).join('')}</div>
        <h3>🏅 48 MEDALS</h3>
        <div class="chips">${MEDALS.slice(0, 10).map(m => `<span class="chip medalchip">${esc(m.name)}</span>`).join('')}</div>
        <p class="dim">6 modes · 3 heroes · 6 potions · 15 floors, every room can end the run.</p></section>
    </div>
    <button class="mini backbtn" data-act="back">◀ BACK [Esc]</button></main>${footer(run)}`;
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
