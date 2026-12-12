// 12 foe archetypes x 3 acts = 36 foes; 12 bosses (4 per act, one is drawn).
// Intent patterns are data: the intent icon above a foe is its next pattern step.

const ARCH = [
  ['Cinder Imp', '♠', '#ff7a3c', 22, [['attack', 6], ['attack', 8], ['buff', 2]]],
  ['Ash Hound', '♣', '#ffb03c', 28, [['attack', 7], ['multi', 4], ['attack', 9]]],
  ['Ledger Golem', '♜', '#c8b88a', 44, [['block', 10], ['attack', 11], ['attack', 13]]],
  ['Tide Lurker', '●', '#3cc8ff', 30, [['attack', 8], ['debuff', 1], ['attack', 10]]],
  ['Thorn Sprite', '▲', '#7dff6a', 20, [['poison', 3], ['attack', 5], ['poison', 4]]],
  ['Void Acolyte', '■', '#c86aff', 26, [['buff', 3], ['attack', 9], ['attack', 12]]],
  ['Rust Knight', '♞', '#d88a5a', 40, [['attack', 10], ['block', 12], ['multi', 5]]],
  ['Grave Moth', '✦', '#e8e0ff', 24, [['debuff', 2], ['attack', 7], ['attack', 7]]],
  ['Ember Witch', '♥', '#ff4a6a', 32, [['attack', 12], ['buff', 2], ['multi', 6]]],
  ['Stone Choir', '♦', '#9ad8ff', 48, [['block', 14], ['attack', 12], ['debuff', 1]]],
  ['Pyre Brute', '♟', '#ff5a2a', 52, [['attack', 14], ['attack', 14], ['buff', 3]]],
  ['Mirror Shade', '☾', '#b8c8ff', 34, [['multi', 5], ['attack', 11], ['block', 10]]],
];
const ACT_PREFIX = ['', 'Drowned ', 'Crowned '];
const ACT_HP = [1, 1.45, 1.95];
const ACT_DMG = [0, 3, 6];

export const FOES = [];
ARCH.forEach(([name, glyph, color, hp, pattern], ai) => {
  for (let act = 0; act < 3; act++) {
    FOES.push({
      id: `f${ai}-${act}`, name: ACT_PREFIX[act] + name, glyph, color, act,
      hp: Math.round(hp * ACT_HP[act]),
      pattern: pattern.map(([kind, n]) => [kind, kind === 'attack' || kind === 'multi' ? n + ACT_DMG[act] : n]),
      tactic: ['Burn a cheap card early; Ember out-scales its buffs.',
        'Block the multi-hit turn; it is telegraphed.',
        'Race it: its block turns are free setup turns.'][ai % 3],
    });
  }
});

const BOSSES = [
  ['THE ASHEN AUDITOR', '♛', '#ffd23c', 150, [['attack', 14], ['debuff', 2], ['multi', 7], ['buff', 3]]],
  ['MOTHER OF CINDERS', '♕', '#ff4a2a', 165, [['multi', 6], ['attack', 16], ['buff', 3], ['attack', 18]]],
  ['THE DROWNED LEDGER', '♜', '#3cc8ff', 180, [['block', 20], ['attack', 15], ['debuff', 2], ['multi', 8]]],
  ['KING OF BURNED CARDS', '♚', '#c86aff', 195, [['attack', 17], ['buff', 4], ['multi', 9], ['attack', 21]]],
];
export const BOSS_LIST = [];
BOSSES.forEach(([name, glyph, color, hp, pattern], bi) => {
  for (let act = 0; act < 3; act++) {
    BOSS_LIST.push({
      id: `b${bi}-${act}`, name: act ? `${name} ${['', 'II', 'III'][act]}` : name,
      glyph, color, act, boss: true,
      hp: Math.round(hp * (1 + act * 0.35)),
      pattern: pattern.map(([kind, n]) => [kind, kind === 'attack' || kind === 'multi' ? n + act * 3 : n]),
      tactic: 'Spend Ember before its buff turn lands.',
    });
  }
});

export const INTENT_LABEL = {
  attack: n => `⚔ ${n}`,
  multi: n => `⚔ ${n}×2`,
  block: n => `🛡 ${n}`,
  buff: n => `▲ +${n} STR`,
  debuff: n => `▼ weak ${n}`,
  poison: n => `☠ ${n}`,
};
