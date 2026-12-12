// Deterministic screenshot staging (?shot=1..4). Each shot is a real game
// state reached through the engine, dressed to the depth a mid-run player
// would actually have: relics, a grown deck, Ember already burning.
import { newRun, enterNode, nodeById, playCard } from '../sim/engine.js';
import { RELICS } from '../content/relics.js';

function dressedRun() {
  const run = newRun('wren', 'standard', 20261212);
  run.deck.push('c4-1', 'c11-1', 'c13-1', 'c15-0', 'c8-1', 'c23-1', 'c19-1', 'c6-1');
  run.relics = [RELICS[0], RELICS[3], RELICS[15], RELICS[33]];
  run.gold = 214; run.burnedTotal = 9; run.kills = 14; run.elites = 2;
  run.score = { combat: 640, burn: 135, gold: 214, boss: 0, floor: 320 };
  run.deeds = ['Floor 3: elite vs Rust Knight — won at 41 HP',
    'Burned Guard to feed Ember Lance for 31',
    'Floor 6: shop — bought Ember Lance II',
    'The ledger remembers 9 burned cards'];
  return run;
}

export function stageShot(n) {
  const run = dressedRun();
  if (n === 1) { // combat: hand, energy, intents, Ember mid-burn
    run.floor = 9; run.hp = 54;
    const node = run.map[8][0]; node.kind = 'elite'; enterNode(run, node);
    run.combat.ember = 4; run.combat.block = 11; run.combat.turn = 3;
    const second = { ...run.combat.foes[0], name: 'Drowned Ash Hound', glyph: '♣', color: '#ffb03c',
      hp: 31, maxHp: 44, elite: false, pattern: [['attack', 10], ['multi', 6]], step: 0, vuln: 2 };
    run.combat.foes.push(second);
    run.combat.foes[0].step = 1; // elite intent: attack
    run.combat.hand = ['c4-1', 'c2-0', 'c0-0', 'c11-1', 'c3-0'];
    run.combat.log = ['Burned Guard → Ember 4', 'Ember Lance hits for 31'];
    run.screen = 'combat';
  } else if (n === 2) { // map of rooms + deck ledger
    run.floor = 8; run.hp = 61;
    run.map.slice(0, 8).forEach(f => f.forEach(x => { x.done = true; }));
    run.nodeId = run.map[7][1].id;
    run.screen = 'map';
  } else if (n === 3) { // codex: every card, foe, boss, relic counted
    run.floor = 9; run.hp = 54; run.screen = 'codex';
  } else { // results after the boss: breakdown, grade, medals, why-died ledger
    run.floor = 15; run.hp = 23; run.won = true; run.kills = 31; run.elites = 4;
    run.burnedTotal = 27; run.gold = 386;
    run.score = { combat: 1480, burn: 405, gold: 386, boss: 1000, floor: 600 };
    run.relics = RELICS.filter((_, i) => i % 6 === 0).slice(0, 8);
    run.deck.push('c12-1', 'c18-2', 'c20-1', 'c10-2');
    run.death = null; run.screen = 'results';
  }
  return run;
}
export { playCard, nodeById };
