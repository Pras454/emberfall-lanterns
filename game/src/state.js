// Match state and clash resolution for Emberfall Lanterns.
import { buildDeck, cardPower, mulberry32 } from './deck.js';
import { chooseOpponentCard, declareIntent } from './ai.js';

function duelist(deck, name) {
  return { name, life: 24, energy: 3, hand: deck.splice(0, 5), deck, last: null, wins: 0, bonusEnergy: 0 };
}
export function newMatch(seed = 7) {
  const rng = mulberry32(seed);
  const you = duelist(buildDeck(rng), 'You');
  const foe = duelist(buildDeck(rng), 'Mira');
  const state = { you, foe, round: 1, phase: 'title', clash: null, log: ['Light your lantern. First to dim the other wins.'], intent: 'ember', banner: '' };
  declareIntent(state);
  return state;
}
function draw(who, n = 1) { for (let i = 0; i < n && who.deck.length && who.hand.length < 7; i++) who.hand.push(who.deck.pop()); }
export function playCard(state, cardId) {
  if (state.phase !== 'play') return state;
  const idx = state.you.hand.findIndex((c) => c.id === cardId);
  if (idx < 0) return state;
  const card = state.you.hand[idx];
  if (card.cost > state.you.energy) { state.banner = `Not enough energy — ${card.title} costs ${card.cost}.`; return state; }
  state.you.hand.splice(idx, 1);
  state.you.energy -= card.cost;
  const foeCard = chooseOpponentCard(state, card);
  state.foe.hand.splice(state.foe.hand.indexOf(foeCard), 1);
  state.foe.energy = Math.max(0, state.foe.energy - foeCard.cost);
  const mine = cardPower(card, foeCard, state.you.last);
  const hers = cardPower(foeCard, card, state.foe.last);
  let damage = 0, winner = 'tie';
  if (mine.total > hers.total) { winner = 'you'; damage = mine.total - hers.total + 1 + (card.suit === 'ember' ? 1 : 0); state.foe.life -= damage; }
  else if (hers.total > mine.total) { winner = 'foe'; damage = hers.total - mine.total + 1 + (foeCard.suit === 'ember' ? 1 : 0); state.you.life -= damage; }
  if (winner === 'you') { state.you.wins++; if (card.suit === 'tide') state.you.life = Math.min(24, state.you.life + 1); if (card.suit === 'leaf') draw(state.you); if (card.suit === 'star') state.you.bonusEnergy++; }
  if (winner === 'foe') { state.foe.wins++; if (foeCard.suit === 'tide') state.foe.life = Math.min(24, state.foe.life + 1); if (foeCard.suit === 'leaf') draw(state.foe); if (foeCard.suit === 'star') state.foe.bonusEnergy++; }
  state.clash = { card, foeCard, mine, hers, winner, damage };
  state.log.unshift(winner === 'tie' ? `Round ${state.round}: ${mine.total} vs ${hers.total} — lanterns hold.` :
    `Round ${state.round}: ${mine.total} vs ${hers.total} — ${winner === 'you' ? 'Mira' : 'You'} take ${damage} damage.`);
  state.you.last = card; state.foe.last = foeCard;
  if (state.foe.life <= 0 || state.you.life <= 0 || state.round >= 12) {
    state.phase = state.you.life === state.foe.life ? 'draw' : state.you.life > state.foe.life ? 'win' : 'loss';
  } else {
    state.round++;
    state.you.energy = Math.min(6, 2 + Math.ceil(state.round / 3)) + state.you.bonusEnergy; state.you.bonusEnergy = 0;
    state.foe.energy = Math.min(6, 2 + Math.ceil(state.round / 3)) + state.foe.bonusEnergy; state.foe.bonusEnergy = 0;
    draw(state.you); draw(state.foe);
    declareIntent(state);
  }
  state.banner = '';
  return state;
}
export function demoState(kind) {
  const s = newMatch(18);
  const pick = (who, id) => { const c = who.deck.find((x) => x.id === id) || who.hand.find((x) => x.id === id); who.hand = who.hand.filter((x) => x.id !== id); return c; };
  if (kind === 'title') { s.phase = 'title'; return s; }
  s.phase = 'play'; s.round = 5; s.you.life = 17; s.foe.life = 13; s.you.wins = 3; s.foe.wins = 1;
  s.you.energy = 4; s.foe.energy = 3; s.intent = 'leaf';
  s.you.hand = ['ember-7', 'tide-5', 'star-9', 'leaf-3', 'ember-2'].map((id) => pick(s.you, id));
  s.foe.hand = ['leaf-6', 'tide-8', 'ember-4', 'star-2', 'leaf-1'].map((id) => pick(s.foe, id));
  s.you.last = { id: 'ember-7-played', suit: 'ember', value: 7, cost: 3, title: 'Pyre Queen' };
  s.foe.last = { id: 'leaf-4-played', suit: 'leaf', value: 4, cost: 2, title: 'Thorn Dancer' };
  const card = pick(s.you, 'ember-8'), foeCard = pick(s.foe, 'leaf-7');
  s.clash = { card, foeCard, mine: cardPower(card, foeCard, s.you.last), hers: cardPower(foeCard, card, s.foe.last), winner: 'you', damage: 7 };
  s.log = ['Round 4: 15 vs 9 — Mira takes 7 damage.', 'Suit chain +2 · Rising sequence +2 · Ember counters Leaf +3', 'Round 3: 9 vs 10 — You take 2 damage.'];
  if (kind === 'win') { s.phase = 'win'; s.foe.life = 0; s.you.life = 11; s.you.wins = 7; }
  if (kind === 'loss') { s.phase = 'loss'; s.you.life = 0; s.foe.life = 9; s.foe.wins = 7; }
  return s;
}
