// CINDERWAKE boot + input: mouse clicks and keyboard (1-9 cards, Enter
// end turn / begin, C codex, D deck, M map/sound context, R instant restart).
import { newRun, enterNode, nodeById, playCard, endTurn, usePotion } from './sim/engine.js';
import { render } from './ui/render.js';
import { stageShot } from './shots/stageShot.js';
import { sfx, startMusic, toggleMute } from './audio/synth.js';
import { cardById } from './content/cards.js';
import { RELICS } from './content/relics.js';

const app = document.getElementById('app');
const ui = { hero: 'wren', mode: 'standard', overlay: null };
let run = newRun(ui.hero, ui.mode, 7);
run.screen = 'title';

const shot = new URLSearchParams(location.search).get('shot');
if (shot) run = stageShot(Number(shot));

function draw() { app.innerHTML = render(run, ui); }
function toMap() { run.screen = 'map'; ui.overlay = null; draw(); }

const actions = {
  hero: i => { ui.hero = i; draw(); },
  mode: i => { ui.mode = i; draw(); },
  start: () => { run = newRun(ui.hero, ui.mode); startMusic(); sfx.win(); draw(); },
  title: () => { run.screen = 'title'; draw(); },
  restart: () => { run = newRun(ui.hero, ui.mode); sfx.turn(); draw(); },
  mute: () => { toggleMute(); draw(); },
  codex: () => { ui.overlay = 'codex'; draw(); },
  deckview: () => { ui.overlay = 'deck'; draw(); },
  back: () => { ui.overlay = null; draw(); },
  node: i => { const n = nodeById(run, i); if (n) { enterNode(run, n); sfx.turn(); } draw(); },
  target: i => { if (run.combat) run.combat.target = Number(i); draw(); },
  card: i => {
    const before = run.hp;
    const res = playCard(run, Number(i));
    if (res === 'ok') { sfx.play(); setTimeout(() => sfx.hit(), 60); }
    if (run.hp < before) sfx.hurt();
    draw();
  },
  potion: i => { usePotion(run, Number(i)); sfx.coin(); draw(); },
  endturn: () => {
    const before = run.hp; endTurn(run);
    if (run.hp < before) sfx.hurt(); else sfx.turn();
    if (run.screen === 'results') (run.won ? sfx.win : sfx.lose)();
    draw();
  },
  reward: i => {
    run.deck.push(run.reward.cards[Number(i)]);
    if (run.reward.relic) run.relics.push(run.reward.relic);
    run.deeds.push(`Took ${cardById(run.reward.cards[Number(i)]).name} into the deck`);
    sfx.coin(); toMap();
  },
  skipreward: () => { if (run.reward.relic) run.relics.push(run.reward.relic); toMap(); },
  restheal: () => { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); run.deeds.push('Rested and healed'); toMap(); },
  restupgrade: () => {
    const upgradable = run.deck.map((id, ix) => [id, ix]).filter(([id]) => cardById(id).tier < 2);
    if (upgradable.length) {
      const [id, ix] = upgradable[Math.floor(run.r() * upgradable.length)];
      run.deck[ix] = id.replace(/-\d$/, '-' + (cardById(id).tier + 1));
      run.deeds.push(`Upgraded ${cardById(id).name}`);
    }
    toMap();
  },
  restleave: toMap,
  buycard: i => { const x = run.shop.cards[Number(i)]; if (run.gold >= x.price) { run.gold -= x.price; run.deck.push(x.id); run.shop.cards.splice(Number(i), 1); sfx.coin(); } draw(); },
  buyrelic: i => { const x = run.shop.relics[Number(i)]; if (run.gold >= x.price) { run.gold -= x.price; run.relics.push(x); run.shop.relics.splice(Number(i), 1); sfx.coin(); } draw(); },
  buypotion: i => { const x = run.shop.potions[Number(i)]; if (run.gold >= x.price && run.potions.length < 3) { run.gold -= x.price; run.potions.push(x); run.shop.potions.splice(Number(i), 1); sfx.coin(); } draw(); },
  removecard: () => {
    if (run.gold >= run.shop.removePrice && run.deck.length > 5) {
      run.gold -= run.shop.removePrice;
      const basics = run.deck.findIndex(id => cardById(id).tier === 0);
      run.deck.splice(basics >= 0 ? basics : 0, 1);
    }
    draw();
  },
  shopleave: toMap,
  taketreasure: () => { run.relics.push(run.treasure); run.deeds.push(`Treasure: ${run.treasure.name}`); sfx.coin(); toMap(); },
  eventa: () => { applyEvent(run, true); toMap(); },
  eventb: () => { applyEvent(run, false); toMap(); },
  draftpick: i => {
    run.deck.push(run.draftPool.splice(Number(i), 1)[0]);
    if (run.deck.length >= 10) { run.screen = 'map'; }
    draw();
  },
};

function applyEvent(run, choseA) {
  const k = run.event.kind;
  if (choseA) {
    if (k === 0) { run.deck.splice(0, 1); run.deck.push('c23-2'); }
    else if (k === 1 && run.gold >= 40) { run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 20); }
    else if (k === 2) run.deck.push(run.deck[Math.floor(run.r() * run.deck.length)]);
    else if (k === 3) { run.relics.push(RELICS[Math.floor(run.r() * RELICS.length)]); run.maxHp -= 8; run.hp = Math.min(run.hp, run.maxHp); }
    else if (k === 4) { run.gold += 90; run.hp -= 12; }
    else if (k === 5 && run.gold >= 60) { run.gold -= 60; run.deck.push('c20-2'); }
    else if (k === 6 && run.deck.length > 5) run.deck.splice(0, 1);
    else if (k === 7) { run.gold += 20; }
  } else {
    if (k === 2) run.gold += 30;
    else if (k === 3) run.hp = Math.min(run.maxHp, run.hp + 10);
    else if (k === 5) run.gold += 25;
    else if (k === 7) run.hp = Math.min(run.maxHp, run.hp + 8);
  }
  if (run.hp <= 0) { run.hp = 1; }
  run.deeds.push(`Event: ${run.event.title} — chose ${choseA ? 'the bold road' : 'the safe road'}`);
}

app.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el.dataset.i);
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { ui.overlay = null; draw(); return; }
  if (e.key === 'c' || e.key === 'C') { ui.overlay = ui.overlay === 'codex' ? null : 'codex'; draw(); return; }
  if (e.key === 'd' || e.key === 'D') { ui.overlay = ui.overlay === 'deck' ? null : 'deck'; draw(); return; }
  if (e.key === 'm' || e.key === 'M') { toggleMute(); return; }
  if ((e.key === 'r' || e.key === 'R') && run.screen === 'results') { actions.restart(); return; }
  if (e.key === 'Enter') {
    if (run.screen === 'title') actions.start();
    else if (run.screen === 'combat' && !ui.overlay) actions.endturn();
    return;
  }
  const n = Number(e.key);
  if (run.screen === 'combat' && n >= 1 && n <= 9 && run.combat.hand[n - 1]) actions.card(n - 1);
});

// Exposed for local play-tests (headless checks drive the real UI state).
window.__cinderwake = { get run() { return run; }, actions, ui };
draw();
