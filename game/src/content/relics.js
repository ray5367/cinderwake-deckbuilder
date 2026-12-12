// 16 relic families x 3 rarities = 48 relics; 24 events; 48 medals.
// Relic hooks are read by the engine by `hook` name.

const FAMILIES = [
  ['Ember Sigil', 'emberStart', 'Start each combat with +N Ember.'],
  ['Ashen Bell', 'burnDraw', 'When you burn a card, draw N.'],
  ['Iron Bookmark', 'blockStart', 'Start each combat with N Block.'],
  ['Gold Tooth', 'goldBonus', 'Gain +N% gold from battles.'],
  ['Pilgrim Sandal', 'healAfter', 'Heal N HP after each battle.'],
  ['Void Lens', 'drawStart', 'Draw +N cards on turn 1.'],
  ['Thorn Crown', 'thorns', 'Attackers take N damage.'],
  ['Tide Pearl', 'energyTurn', 'Every 3rd turn gain +N Energy.'],
  ['Ledger Ribbon', 'scoreBonus', '+N% run score.'],
  ['Cinder Vial', 'potionPower', 'Potions are N% stronger.'],
  ['Stone Heart', 'maxHp', '+N Max HP.'],
  ['Spark Coil', 'emberDamage', 'Your attacks deal +N per Ember (extra).'],
  ['Moth Lantern', 'shopDiscount', 'Shop prices -N%.'],
  ['Grave Coin', 'deathSave', 'Survive a killing blow at N HP (once).'],
  ['Storm Quill', 'firstAttack', 'First attack each turn deals +N.'],
  ['Ashen Crown', 'burnScore', 'Each burned card scores +N.'],
];
const RARITY = [['common', 1], ['uncommon', 2], ['rare', 3]];
export const RELICS = [];
FAMILIES.forEach(([name, hook, text], fi) => {
  RARITY.forEach(([rarity, mult], ri) => {
    const n = hook === 'maxHp' ? 6 * mult : hook === 'goldBonus' || hook === 'scoreBonus' || hook === 'shopDiscount' || hook === 'potionPower' ? 10 * mult : mult;
    RELICS.push({ id: `r${fi}-${ri}`, name: ri ? `${name} ${['', 'II', 'III'][ri]}` : name, hook, n, rarity, text: text.replace('N', n) });
  });
});

export const POTIONS = [
  { id: 'fire', name: 'Fire Potion', text: 'Deal 20 damage to a foe.', fx: { dmg: 20 } },
  { id: 'block', name: 'Stone Potion', text: 'Gain 15 Block.', fx: { block: 15 } },
  { id: 'energy', name: 'Spark Potion', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  { id: 'heal', name: 'Mend Potion', text: 'Heal 12 HP.', fx: { heal: 12 } },
  { id: 'ember', name: 'Ember Potion', text: 'Gain 3 Ember.', fx: { ember: 3 } },
  { id: 'draw', name: 'Swift Potion', text: 'Draw 3 cards.', fx: { draw: 3 } },
];

const EVENT_SEEDS = [
  ['The Burned Library', 'Burn a card from your deck, gain a rare card.', 'Leave with ash on your hands.'],
  ['A Toll of Teeth', 'Pay 40 gold, heal 20 HP.', 'Walk on, poorer in nothing.'],
  ['The Mirror Shrine', 'Duplicate a random card in your deck.', 'Shatter the mirror (+30 gold).'],
  ['Pilgrim of Ash', 'Gain a relic, lose 8 Max HP.', 'Share your bread, heal 10.'],
  ['The Drowned Vault', 'Open it: 90 gold, take 12 damage.', 'Leave it sealed.'],
  ['Ember Market Ghost', 'Buy a rare card for 60 gold.', 'Haggle: gain 25 gold.'],
  ['The Thorn Confessional', 'Remove a card from your deck.', 'Confess: gain 2 Ember relic charge.'],
  ['Stone Choir Audition', 'Sing: gain a potion and 20 gold.', 'Listen: heal 8.'],
];
export const EVENTS = [];
for (let i = 0; i < 24; i++) {
  const [title, a, b] = EVENT_SEEDS[i % EVENT_SEEDS.length];
  EVENTS.push({ id: `e${i}`, title: i >= 8 ? `${title} ${Math.floor(i / 8) + 1}` : title, a, b, kind: i % 8 });
}

export const MEDALS = [];
const MEDAL_SEEDS = ['First Blood', 'Ember x5', 'Ember x10', 'No-Damage Elite', 'Deck of 20', 'Deck of 30',
  'Burn 10 Cards', 'Burn 25 Cards', 'Boss Slayer', 'Rich (300g)', 'Full HP Finish', 'One-HP Win',
  'Poison 30', 'Block 40 in a Turn', 'Play 8 Cards in a Turn', 'Win on Iron', 'Win Ascension',
  'Daily Clear', 'Draft Clear', 'Emberstorm Clear', 'Three Relics', 'Six Relics', 'Nine Relics',
  'All Suits in Deck'];
for (let i = 0; i < 48; i++) MEDALS.push({ id: `m${i}`, name: MEDAL_SEEDS[i % 24] + (i >= 24 ? ' II' : '') });
