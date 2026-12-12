// CINDERWAKE card catalogue: 24 verbs x 3 tiers = 72 cards, plus 3 heroes.
// Every number on the scale bar is counted from these tables, never typed twice.

export const SUITS = [
  { id: 'ember', name: 'Ember', glyph: '◆', color: '#ff7a3c' },
  { id: 'tide', name: 'Tide', glyph: '●', color: '#3cc8ff' },
  { id: 'thorn', name: 'Thorn', glyph: '▲', color: '#7dff6a' },
  { id: 'void', name: 'Void', glyph: '■', color: '#c86aff' },
];

// verb: [name, kind, baseCost, textFn(tier), effectFn(tier)]
// effect keys: dmg, hits, block, draw, energy, burn (exhaust a hand card -> +ember),
// ember (gain ember stacks), heal, vuln, weak, poison, gold, self, exhaustSelf
const VERBS = [
  ['Slash', 'attack', 1, t => `Deal ${6 + 4 * t} damage.`, t => ({ dmg: 6 + 4 * t })],
  ['Twin Fang', 'attack', 1, t => `Deal ${4 + 2 * t} damage twice.`, t => ({ dmg: 4 + 2 * t, hits: 2 })],
  ['Kindle', 'skill', 0, t => `Burn a card in hand. Gain ${1 + t} Ember.`, t => ({ burn: 1, ember: 1 + t })],
  ['Guard', 'skill', 1, t => `Gain ${7 + 4 * t} Block.`, t => ({ block: 7 + 4 * t })],
  ['Ember Lance', 'attack', 2, t => `Deal ${11 + 6 * t} damage. +2 per Ember.`, t => ({ dmg: 11 + 6 * t, emberScale: 2 })],
  ['Study', 'skill', 1, t => `Draw ${2 + t} cards.`, t => ({ draw: 2 + t })],
  ['Surge', 'skill', 0, t => `Gain ${1 + Math.ceil(t / 2)} Energy. Exhaust.`, t => ({ energy: 1 + Math.ceil(t / 2), exhaustSelf: 1 })],
  ['Venom', 'attack', 1, t => `Apply ${4 + 3 * t} Poison.`, t => ({ poison: 4 + 3 * t })],
  ['Sunder', 'attack', 1, t => `Deal ${5 + 3 * t}. Apply ${2 + t} Vulnerable.`, t => ({ dmg: 5 + 3 * t, vuln: 2 + t })],
  ['Sap', 'skill', 1, t => `Apply ${2 + t} Weak to all foes.`, t => ({ weak: 2 + t, all: 1 })],
  ['Aegis Wall', 'skill', 2, t => `Gain ${14 + 7 * t} Block. Draw 1.`, t => ({ block: 14 + 7 * t, draw: 1 })],
  ['Pyre', 'attack', 2, t => `Burn a card. Deal ${9 + 5 * t} to ALL foes.`, t => ({ burn: 1, dmg: 9 + 5 * t, all: 1 })],
  ['Mend', 'skill', 1, t => `Heal ${5 + 4 * t} HP. Exhaust.`, t => ({ heal: 5 + 4 * t, exhaustSelf: 1 })],
  ['Flurry', 'attack', 1, t => `Deal ${3 + t} damage ${3 + t} times.`, t => ({ dmg: 3 + t, hits: 3 + t })],
  ['Iron Skin', 'power', 1, t => `Gain ${3 + 2 * t} Block each turn.`, t => ({ powerBlock: 3 + 2 * t })],
  ['Ember Heart', 'power', 1, t => `Gain 1 Ember each turn. ${t ? 'Draw 1.' : ''}`, t => ({ powerEmber: 1, draw: t ? 1 : 0 })],
  ['Blood Price', 'skill', 0, t => `Lose ${3 - t > 0 ? 3 - t : 1} HP. Draw ${2 + t}.`, t => ({ self: Math.max(1, 3 - t), draw: 2 + t })],
  ['Coin Toss', 'attack', 0, t => `Deal ${3 + 2 * t}. Gain ${4 + 3 * t} gold.`, t => ({ dmg: 3 + 2 * t, gold: 4 + 3 * t })],
  ['Shockwave', 'attack', 2, t => `Deal ${8 + 4 * t} to ALL. Apply 1 Weak.`, t => ({ dmg: 8 + 4 * t, all: 1, weak: 1 })],
  ['Mirror Guard', 'skill', 1, t => `Gain Block equal to ${5 + 3 * t} + your Ember x2.`, t => ({ block: 5 + 3 * t, blockEmberScale: 2 })],
  ['Execute', 'attack', 2, t => `Deal ${10 + 6 * t}. Double vs Vulnerable.`, t => ({ dmg: 10 + 6 * t, execute: 1 })],
  ['Ashes Rise', 'skill', 1, t => `Return ${1 + t} burned card(s) to hand.`, t => ({ unburn: 1 + t })],
  ['Storm Call', 'attack', 3, t => `Deal ${16 + 8 * t} to ALL foes.`, t => ({ dmg: 16 + 8 * t, all: 1 })],
  ['Final Spark', 'attack', 1, t => `Deal ${4 + 3 * t} + 3 per card burned this run.`, t => ({ dmg: 4 + 3 * t, burnScale: 3 })],
];

const TIER_NAMES = ['', ' II', ' III'];
const RARITY = ['common', 'uncommon', 'rare'];

export const CARDS = [];
VERBS.forEach(([name, kind, cost, text, fx], vi) => {
  for (let tier = 0; tier < 3; tier++) {
    CARDS.push({
      id: `c${vi}-${tier}`,
      name: name + TIER_NAMES[tier],
      kind, tier,
      cost: Math.max(0, cost - (tier === 2 && cost > 1 ? 1 : 0)),
      rarity: RARITY[tier],
      suit: SUITS[vi % 4],
      text: text(tier),
      fx: fx(tier),
    });
  }
});

export const cardById = id => CARDS.find(c => c.id === id);

export const HEROES = [
  { id: 'wren', name: 'WREN, ASH PILGRIM', hp: 72, glyph: '♟', color: '#ffb03c',
    blurb: 'Burns her own deck for Ember. Starts with Kindle + Pyre.',
    deck: ['c0-0', 'c0-0', 'c0-0', 'c3-0', 'c3-0', 'c3-0', 'c2-0', 'c11-0', 'c5-0', 'c17-0'] },
  { id: 'marl', name: 'MARL, TIDE WARDEN', hp: 84, glyph: '♜', color: '#3cc8ff',
    blurb: 'Block engine. Starts with Aegis Wall + Mirror Guard.',
    deck: ['c0-0', 'c0-0', 'c3-0', 'c3-0', 'c3-0', 'c10-0', 'c19-0', 'c14-0', 'c5-0', 'c1-0'] },
  { id: 'sable', name: 'SABLE, VOID THIEF', hp: 64, glyph: '♞', color: '#c86aff',
    blurb: 'Poison and theft. Starts with Venom + Coin Toss x2.',
    deck: ['c0-0', 'c0-0', 'c3-0', 'c3-0', 'c7-0', 'c17-0', 'c17-0', 'c8-0', 'c16-0', 'c5-0'] },
];

export const MODES = [
  { id: 'standard', name: 'STANDARD RUN', blurb: '15 floors, 3 acts, one boss.' },
  { id: 'emberstorm', name: 'EMBERSTORM', blurb: '+1 Ember every turn, foes +15% HP.' },
  { id: 'iron', name: 'IRON LEDGER', blurb: 'No rest healing. Score x2.' },
  { id: 'draft', name: 'DRAFT', blurb: 'Pick 10 cards from 30 before floor 1.' },
  { id: 'daily', name: 'DAILY SEED', blurb: 'Same map for everyone today.' },
  { id: 'ascension', name: 'ASCENSION', blurb: 'Foes +30% HP and hit harder. Score x3.' },
];
