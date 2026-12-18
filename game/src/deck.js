// Emberfall Lanterns — suits, deck building and combo rules.
export const SUITS = {
  ember: { name: 'Ember', glyph: '◆', color: '#ff7a3c', beats: 'leaf', gift: 'Burn: +1 damage on a win' },
  tide:  { name: 'Tide',  glyph: '≈', color: '#39c2d7', beats: 'ember', gift: 'Mend: heal 1 on a win' },
  leaf:  { name: 'Leaf',  glyph: '❧', color: '#7ed957', beats: 'tide', gift: 'Bloom: draw a card on a win' },
  star:  { name: 'Star',  glyph: '★', color: '#ffd94d', beats: null, gift: 'Spark: +1 energy next round' },
};
export const SUIT_KEYS = Object.keys(SUITS);
const TITLES = {
  ember: ['Cinder Fox', 'Coal Sprite', 'Ash Dancer', 'Forge Whelp', 'Ember Knight', 'Magma Roc', 'Pyre Queen', 'Sunforge Titan', 'First Flame'],
  tide: ['Puddle Imp', 'Mist Heron', 'Reef Singer', 'Current Rider', 'Tide Oracle', 'Storm Eel', 'Moonwhale', 'Abyss Herald', 'First Wave'],
  leaf: ['Sprout Cub', 'Fern Archer', 'Moss Golem', 'Thorn Dancer', 'Grove Keeper', 'Canopy Stag', 'Elder Treant', 'Verdant Wyrm', 'First Seed'],
  star: ['Dust Moth', 'Comet Kit', 'Nova Page', 'Orbit Bard', 'Star Cartographer', 'Eclipse Duelist', 'Nebula Sage', 'Void Phoenix', 'First Light'],
};
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function buildDeck(rng) {
  const deck = [];
  for (const suit of SUIT_KEYS)
    for (let value = 1; value <= 9; value++)
      deck.push({ id: `${suit}-${value}`, suit, value, cost: Math.ceil(value / 3), title: TITLES[suit][value - 1] });
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}
export function counterBonus(card, foeCard) {
  if (!card || !foeCard) return 0;
  if (SUITS[card.suit].beats === foeCard.suit) return 3;
  if (card.suit === 'star' && foeCard.suit !== 'star') return 1;
  return 0;
}
export function comboBonus(card, previous) {
  if (!previous) return { total: 0, labels: [] };
  const labels = []; let total = 0;
  if (card.suit === previous.suit) { total += 2; labels.push('Suit chain +2'); }
  if (card.value === previous.value + 1) { total += 2; labels.push('Rising sequence +2'); }
  if (card.value === previous.value) { total += 1; labels.push('Twin echo +1'); }
  return { total, labels };
}
export function cardPower(card, foeCard, previous) {
  const counter = counterBonus(card, foeCard);
  const combo = comboBonus(card, previous);
  return { total: card.value + counter + combo.total, counter, combo };
}
