// Mira, the lantern-keeper opponent: readable intent, counter-aware play.
import { SUITS, cardPower } from './deck.js';
export function declareIntent(state) {
  const counts = {};
  for (const c of state.foe.hand) counts[c.suit] = (counts[c.suit] || 0) + 1;
  state.intent = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'star';
  return state.intent;
}
export function intentText(state) {
  const suit = SUITS[state.intent];
  const counter = Object.values(SUITS).find((s) => s.beats === state.intent);
  return `Mira telegraphs ${suit.glyph} ${suit.name}` + (counter ? ` — ${counter.name} counters it (+3)` : ' — wild, no counter');
}
export function chooseOpponentCard(state, playerCard) {
  const affordable = state.foe.hand.filter((c) => c.cost <= state.foe.energy);
  const pool = affordable.length ? affordable : state.foe.hand;
  let best = pool[0], bestScore = -Infinity;
  for (const c of pool) {
    const power = cardPower(c, playerCard, state.foe.last).total;
    const playerPower = cardPower(playerCard, c, state.you.last).total;
    let score = power * 2 - c.cost;
    if (power > playerPower) score += 6;               // take the clash when she can
    if (c.suit === state.intent) score += 2;           // honour her telegraph
    if (state.round <= 3 && c.value >= 8) score -= 5;  // hold the giants early
    if (state.foe.life <= 6 && c.suit === 'tide') score += 3; // mend when hurt
    if (score > bestScore) { bestScore = score; best = c; }
  }
  return best;
}
