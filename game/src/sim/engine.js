// CINDERWAKE engine: seeded RNG, branching map of 15 floors, turn combat
// with hand / energy / intents, Ember (burn-to-multiply), rewards, shops,
// rests, events, relics, potions, score ledger and why-you-died.

import { CARDS, HEROES, MODES, cardById } from '../content/cards.js';
import { FOES, BOSS_LIST } from '../content/foes.js';
import { RELICS, POTIONS, EVENTS, MEDALS } from '../content/relics.js';

export const SCOPE = {
  cards: CARDS.length, foes: FOES.length, bosses: BOSS_LIST.length,
  relics: RELICS.length, events: EVENTS.length, medals: MEDALS.length,
  modes: MODES.length, heroes: HEROES.length, floors: 15, acts: 3,
};
export const RULE = 'EVERY CARD YOU BURN MAKES THE NEXT ONE HIT HARDER.';
export const FORMULA = '×96 = EMBER 8 × BURNED 4 × FLOOR 3';

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const shuffle = (r, arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

export function newRun(heroId = 'wren', modeId = 'standard', seed = Date.now() % 100000) {
  const hero = HEROES.find(h => h.id === heroId) || HEROES[0];
  const mode = MODES.find(m => m.id === modeId) || MODES[0];
  if (modeId === 'daily') seed = Number(new Date().toISOString().slice(0, 10).replaceAll('-', ''));
  const r = rng(seed);
  const run = {
    hero, mode, seed, r,
    hp: hero.hp, maxHp: hero.hp, gold: 99,
    deck: [...hero.deck], relics: [], potions: [pick(r, POTIONS)],
    floor: 0, nodeId: null, screen: 'map', combat: null,
    burnedTotal: 0, kills: 0, elites: 0, deeds: [], score: { combat: 0, burn: 0, gold: 0, boss: 0, floor: 0 },
    death: null, won: false, draftPool: null, message: '',
  };
  if (modeId === 'draft') {
    run.draftPool = shuffle(r, CARDS.filter(c => c.tier < 2)).slice(0, 30).map(c => c.id);
    run.deck = []; run.screen = 'draft';
  }
  run.map = genMap(r);
  return run;
}

// 15 floors; floors 5/10 treasure-ish rest, 15 boss. 2-4 nodes per floor.
export function genMap(r) {
  const floors = [];
  for (let f = 1; f <= 15; f++) {
    const count = f === 15 ? 1 : f === 1 ? 3 : 2 + Math.floor(r() * 3);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let kind = 'battle';
      if (f === 15) kind = 'boss';
      else if (f === 14) kind = 'rest';
      else if (f === 8) kind = 'treasure';
      else { const x = r(); kind = x < 0.52 ? 'battle' : x < 0.66 ? 'elite' : x < 0.76 ? 'event' : x < 0.87 ? 'rest' : 'shop'; }
      nodes.push({ id: `n${f}-${i}`, floor: f, lane: i, kind, done: false, next: [] });
    }
    floors.push(nodes);
  }
  for (let f = 0; f < 14; f++) {
    floors[f].forEach((node, i) => {
      const targets = floors[f + 1];
      const near = targets.filter((_, j) => Math.abs(j - i * (targets.length - 1) / Math.max(1, floors[f].length - 1)) <= 1.01);
      node.next = (near.length ? near : targets).map(n => n.id);
    });
    // guarantee every next node is reachable
    floors[f + 1].forEach(n => { if (!floors[f].some(p => p.next.includes(n.id))) floors[f][0].next.push(n.id); });
  }
  return floors;
}
export const nodeById = (run, id) => run.map.flat().find(n => n.id === id);
export function reachable(run) {
  if (!run.nodeId) return run.map[0];
  const cur = nodeById(run, run.nodeId);
  return cur.next.map(id => nodeById(run, id));
}

const relicSum = (run, hook) => run.relics.filter(x => x.hook === hook).reduce((a, x) => a + x.n, 0);

export function startCombat(run, kind) {
  const r = run.r;
  const act = Math.min(2, Math.floor((run.floor - 1) / 5));
  let foes;
  if (kind === 'boss') foes = [{ ...pick(r, BOSS_LIST.filter(b => b.act === 2)) }];
  else if (kind === 'elite') foes = [{ ...pick(r, FOES.filter(f => f.act === act)), hpMul: 1.6, elite: true }];
  else {
    const n = run.floor <= 4 ? 1 : run.floor <= 9 ? 1 + Math.floor(r() * 2) : 2 + (r() < 0.35 ? 1 : 0);
    foes = Array.from({ length: n }, () => ({ ...pick(r, FOES.filter(f => f.act === act)) }));
  }
  const hpMul = (run.mode.id === 'emberstorm' ? 1.15 : run.mode.id === 'ascension' ? 1.3 : 1);
  foes = foes.map(f => ({ ...f,
    pattern: f.pattern.map(([k, n]) => [k, (k === 'attack' || k === 'multi') && !f.boss ? Math.max(3, n - 2) : n]),
    maxHp: Math.round(f.hp * (f.hpMul || 1) * hpMul * (f.boss ? 0.85 : 0.8)),
    hp: Math.round(f.hp * (f.hpMul || 1) * hpMul * (f.boss ? 0.85 : 0.8)),
    block: 0, vuln: 0, weak: 0, poison: 0, str: 0, step: 0 }));
  run.combat = {
    kind, foes, turn: 1, energy: 3, maxEnergy: 3, block: relicSum(run, 'blockStart'),
    ember: relicSum(run, 'emberStart'), drawPile: shuffle(r, run.deck), hand: [], discard: [], burned: [],
    powers: { block: 0, ember: 0 }, playedThisTurn: 0, firstAttackUsed: false, log: [],
    target: 0,
  };
  drawCards(run, 5 + relicSum(run, 'drawStart'));
  run.screen = 'combat';
  run.deeds.push(`Floor ${run.floor}: ${kind} vs ${foes.map(f => f.name).join(', ')}`);
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) { c.drawPile = shuffle(run.r, c.discard); c.discard = []; }
    if (c.drawPile.length && c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function damageFoe(run, foe, amount) {
  let dmg = amount;
  if (foe.vuln > 0) dmg = Math.round(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg); foe.block -= blocked; dmg -= blocked;
  foe.hp -= dmg;
  return dmg;
}

export function playCard(run, handIndex) {
  const c = run.combat; if (!c) return 'no combat';
  const id = c.hand[handIndex]; if (!id) return 'no card';
  const card = cardById(id);
  if (card.cost > c.energy) return 'not enough energy';
  const fx = card.fx;
  if (fx.burn && c.hand.length < 2) return 'nothing to burn';
  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  c.playedThisTurn++;
  const target = c.foes[c.target]?.hp > 0 ? c.foes[c.target] : c.foes.find(f => f.hp > 0);
  if (fx.burn) {
    // burn the cheapest other card in hand: it leaves the combat, feeds Ember
    let bi = 0; c.hand.forEach((h, i) => { if (cardById(h).cost < cardById(c.hand[bi]).cost) bi = i; });
    const burned = c.hand.splice(bi, 1)[0];
    c.burned.push(burned); run.burnedTotal++; c.ember += 1;
    run.score.burn += 15 + relicSum(run, 'burnScore');
    c.log.push(`Burned ${cardById(burned).name} → Ember ${c.ember}`);
    drawCards(run, relicSum(run, 'burnDraw'));
  }
  if (fx.ember) c.ember += fx.ember;
  if (fx.dmg) {
    let per = fx.dmg + c.ember + relicSum(run, 'emberDamage') * c.ember
      + (fx.emberScale || 0) * c.ember + (fx.burnScale || 0) * run.burnedTotal;
    if (!c.firstAttackUsed) { per += relicSum(run, 'firstAttack'); c.firstAttackUsed = true; }
    const targets = fx.all ? c.foes.filter(f => f.hp > 0) : [target].filter(Boolean);
    for (const foe of targets) {
      let p = per; if (fx.execute && foe.vuln > 0) p *= 2;
      for (let h = 0; h < (fx.hits || 1); h++) damageFoe(run, foe, p);
    }
    c.log.push(`${card.name} hits for ${per}${fx.hits > 1 ? '×' + fx.hits : ''}`);
  }
  if (fx.block) c.block += fx.block + (fx.blockEmberScale || 0) * c.ember;
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.self) run.hp -= fx.self;
  if (fx.gold) run.gold += fx.gold;
  if (fx.poison && target) target.poison += fx.poison;
  if (fx.vuln && target) target.vuln += fx.vuln;
  if (fx.weak) (fx.all ? c.foes : [target]).forEach(f => f && (f.weak += fx.weak));
  if (fx.powerBlock) c.powers.block += fx.powerBlock;
  if (fx.powerEmber) c.powers.ember += fx.powerEmber;
  if (fx.unburn) for (let i = 0; i < fx.unburn && c.burned.length; i++) c.hand.push(c.burned.pop());
  if (!fx.exhaustSelf && card.kind !== 'power') c.discard.push(id);
  else if (card.kind !== 'power') c.burned.push(id);
  checkCombatEnd(run);
  return 'ok';
}

export function usePotion(run, i) {
  const c = run.combat; const p = run.potions[i]; if (!p || !c) return;
  const mul = 1 + relicSum(run, 'potionPower') / 100;
  if (p.fx.dmg) { const t = c.foes.find(f => f.hp > 0); if (t) damageFoe(run, t, Math.round(p.fx.dmg * mul)); }
  if (p.fx.block) c.block += Math.round(p.fx.block * mul);
  if (p.fx.energy) c.energy += p.fx.energy;
  if (p.fx.heal) run.hp = Math.min(run.maxHp, run.hp + Math.round(p.fx.heal * mul));
  if (p.fx.ember) c.ember += p.fx.ember;
  if (p.fx.draw) drawCards(run, p.fx.draw);
  run.potions.splice(i, 1);
  checkCombatEnd(run);
}

export function endTurn(run) {
  const c = run.combat; if (!c) return;
  c.discard.push(...c.hand); c.hand = [];
  for (const foe of c.foes) {
    if (foe.hp <= 0) continue;
    if (foe.poison > 0) { foe.hp -= foe.poison; foe.poison = Math.max(0, foe.poison - 1); if (foe.hp <= 0) continue; }
    const [kind, n] = foe.pattern[foe.step % foe.pattern.length]; foe.step++;
    if (kind === 'attack' || kind === 'multi') {
      const hits = kind === 'multi' ? 2 : 1;
      for (let h = 0; h < hits; h++) {
        let dmg = n + foe.str; if (foe.weak > 0) dmg = Math.round(dmg * 0.75);
        const blocked = Math.min(c.block, dmg); c.block -= blocked; dmg -= blocked;
        run.hp -= dmg;
        if (dmg > 0 && relicSum(run, 'thorns')) foe.hp -= relicSum(run, 'thorns');
        if (run.hp <= 0) {
          const save = run.relics.find(x => x.hook === 'deathSave' && !x.used);
          if (save) { save.used = true; run.hp = save.n; c.log.push('Grave Coin saves you!'); }
          else { run.death = { foe: foe.name, floor: run.floor, turn: c.turn, intent: `${kind} ${n}` }; run.screen = 'results'; return; }
        }
      }
    } else if (kind === 'block') foe.block += n;
    else if (kind === 'buff') foe.str += n;
    else if (kind === 'debuff') c.ember = Math.max(0, c.ember - n);
    else if (kind === 'poison') run.hp -= n;
    foe.vuln = Math.max(0, foe.vuln - 1); foe.weak = Math.max(0, foe.weak - 1);
  }
  if (checkCombatEnd(run)) return;
  c.turn++; c.energy = c.maxEnergy + (c.turn % 3 === 0 ? relicSum(run, 'energyTurn') : 0);
  c.block = c.powers.block; c.ember += c.powers.ember + (run.mode.id === 'emberstorm' ? 1 : 0);
  c.playedThisTurn = 0; c.firstAttackUsed = false;
  drawCards(run, 5);
}

function checkCombatEnd(run) {
  const c = run.combat; if (!c) return false;
  if (c.foes.every(f => f.hp <= 0)) {
    run.kills += c.foes.length;
    if (c.kind === 'elite') run.elites++;
    const goldGain = Math.round((c.kind === 'boss' ? 120 : c.kind === 'elite' ? 55 : 22 + run.floor * 2) * (1 + relicSum(run, 'goldBonus') / 100));
    run.gold += goldGain; run.score.gold += goldGain;
    run.score.combat += c.kind === 'boss' ? 500 : c.kind === 'elite' ? 200 : 80;
    if (c.kind === 'boss') { run.score.boss += 1000; run.won = true; run.screen = 'results'; return true; }
    run.hp = Math.min(run.maxHp, run.hp + 7 + relicSum(run, 'healAfter'));
    if (run.potions.length < 3 && run.r() < 0.4) run.potions.push(pick(run.r, POTIONS));
    run.reward = {
      cards: shuffle(run.r, CARDS.filter(x => x.tier === (c.kind === 'elite' ? 2 : run.r() < 0.5 ? 1 : 0))).slice(0, 3).map(x => x.id),
      relic: c.kind === 'elite' ? pick(run.r, RELICS) : null, gold: goldGain,
    };
    run.screen = 'reward';
    return true;
  }
  return false;
}

export function enterNode(run, node) {
  run.floor = node.floor; run.nodeId = node.id; node.done = true;
  run.score.floor += 40;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startCombat(run, node.kind);
  else if (node.kind === 'rest') run.screen = 'rest';
  else if (node.kind === 'shop') { run.shop = genShop(run); run.screen = 'shop'; }
  else if (node.kind === 'treasure') { run.treasure = pick(run.r, RELICS); run.screen = 'treasure'; }
  else { run.event = pick(run.r, EVENTS); run.screen = 'event'; }
}
export function genShop(run) {
  const disc = 1 - relicSum(run, 'shopDiscount') / 100;
  return {
    cards: shuffle(run.r, CARDS).slice(0, 5).map(c => ({ id: c.id, price: Math.round((45 + c.tier * 40) * disc) })),
    relics: shuffle(run.r, RELICS).slice(0, 2).map(x => ({ ...x, price: Math.round((120 + x.n * 20) * disc) })),
    potions: shuffle(run.r, POTIONS).slice(0, 2).map(p => ({ ...p, price: Math.round(35 * disc) })),
    removePrice: Math.round(75 * disc),
  };
}
export function totalScore(run) {
  const base = Object.values(run.score).reduce((a, b) => a + b, 0) + run.gold + run.deck.length * 5;
  const mul = (run.mode.id === 'iron' ? 2 : run.mode.id === 'ascension' ? 3 : 1) * (1 + relicSum(run, 'scoreBonus') / 100);
  return Math.round(base * mul);
}
export function grade(run) {
  const s = totalScore(run);
  return s >= 4000 ? 'S' : s >= 3000 ? 'A' : s >= 2000 ? 'B' : s >= 1200 ? 'C' : 'D';
}
export function medalsEarned(run) {
  const checks = [run.kills > 0, run.burnedTotal >= 5, run.burnedTotal >= 15, run.elites > 0,
    run.deck.length >= 20, run.deck.length >= 30, run.burnedTotal >= 10, run.burnedTotal >= 25,
    run.won, run.gold >= 300, run.hp === run.maxHp, run.hp === 1, run.relics.length >= 3,
    run.relics.length >= 6, run.floor >= 10, run.floor >= 15];
  return MEDALS.filter((_, i) => checks[i % checks.length] && i < 24).length;
}
