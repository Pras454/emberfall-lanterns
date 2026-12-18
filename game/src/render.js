// DOM rendering: lantern table, hands, clash arena and overlays.
import { SUITS } from './deck.js';
import { intentText } from './ai.js';

export function cardEl(card, opts = {}) {
  const suit = SUITS[card.suit];
  const el = document.createElement(opts.button ? 'button' : 'div');
  el.className = `card suit-${card.suit}` + (opts.small ? ' small' : '') + (opts.locked ? ' locked' : '') + (opts.won ? ' won' : '');
  el.style.setProperty('--suit', suit.color);
  el.innerHTML = `<span class="cost" title="Energy cost">${card.cost}</span>
    <span class="value">${card.value}</span><span class="glyph">${suit.glyph}</span>
    <span class="art art-${card.suit}">${suit.glyph}</span>
    <span class="title">${card.title}</span>
    <span class="suit-name">${suit.name}${suit.beats ? ' ▸ ' + SUITS[suit.beats].name : ' · wild'}</span>
    <span class="gift">${suit.gift}</span>`;
  if (opts.onClick) el.addEventListener('click', opts.onClick);
  return el;
}
function cardBack() { const d = document.createElement('div'); d.className = 'card back'; d.innerHTML = '<span class="back-glyph">✦</span>'; return d; }
function lifeBar(who) {
  const pct = Math.max(0, Math.min(100, (who.life / 24) * 100));
  return `<div class="life"><span class="who">${who.name}</span><div class="bar"><i style="width:${pct}%"></i></div>
    <b class="hp">${Math.max(0, who.life)} HP</b><span class="wins">clashes ${who.wins}</span>
    <span class="energy">${'●'.repeat(Math.min(6, who.energy))}${'○'.repeat(Math.max(0, 6 - who.energy))} energy</span></div>`;
}
export function render(state, root, handlers) {
  root.innerHTML = '';
  const table = document.createElement('section'); table.className = 'table';
  table.innerHTML = `<header class="topbar"><div class="brand">✦ EMBERFALL LANTERNS</div>
    <div class="round">Round ${state.round} / 12</div><div class="intent">${intentText(state)}</div></header>`;
  const foeZone = document.createElement('div'); foeZone.className = 'zone foe';
  foeZone.innerHTML = lifeBar(state.foe);
  const foeHand = document.createElement('div'); foeHand.className = 'hand backs';
  state.foe.hand.forEach(() => foeHand.append(cardBack()));
  foeZone.append(foeHand); table.append(foeZone);

  const arena = document.createElement('div'); arena.className = 'arena';
  if (state.clash) {
    const { card, foeCard, mine, hers, winner, damage } = state.clash;
    arena.append(cardEl(foeCard, { won: winner === 'foe' }));
    const mid = document.createElement('div'); mid.className = 'versus';
    mid.innerHTML = `<div class="power foe-power">${hers.total}</div><div class="vs">VS</div><div class="power you-power">${mine.total}</div>
      <div class="verdict">${winner === 'tie' ? 'Lanterns hold' : winner === 'you' ? `You win the clash · ${damage} damage` : `Mira wins · ${damage} damage`}</div>
      <div class="combo">${[...mine.combo.labels, mine.counter ? `Counter +${mine.counter}` : ''].filter(Boolean).join(' · ') || 'No combo — chain a suit or climb a sequence'}</div>`;
    arena.append(mid, cardEl(card, { won: winner === 'you' }));
  } else {
    arena.innerHTML = `<div class="versus empty"><div class="vs">✦</div><div class="verdict">Pick a card from your hand</div>
      <div class="combo">Ember ▸ Leaf ▸ Tide ▸ Ember · Star is wild · chain suits, climb sequences</div></div>`;
  }
  table.append(arena);

  const youZone = document.createElement('div'); youZone.className = 'zone you';
  youZone.innerHTML = lifeBar(state.you);
  const hand = document.createElement('div'); hand.className = 'hand';
  state.you.hand.forEach((card, i) => hand.append(cardEl(card, {
    button: true, locked: card.cost > state.you.energy,
    onClick: () => handlers.play(card.id),
  })));
  youZone.append(hand);
  const foot = document.createElement('footer'); foot.className = 'foot';
  foot.innerHTML = `<div class="hint">${state.banner || 'Click a card (or press 1–5). Cost is the blue orb; big value is power.'}</div>
    <div class="log">${state.log.slice(0, 2).map((l) => `<div>${l}</div>`).join('')}</div>`;
  youZone.append(foot); table.append(youZone);
  root.append(table);

  if (state.phase !== 'play') {
    const over = document.createElement('div'); over.className = `overlay ${state.phase}`;
    const copy = {
      title: ['EMBERFALL LANTERNS', 'A duel of ember, tide, leaf and star.', 'Counter her telegraphed suit (+3), chain your own suit (+2), climb a sequence (+2). Dim Mira\'s lantern from 24 HP before round 12 ends.', '▶ Light the lantern'],
      win: ['✦ VICTORY ✦', 'Mira\'s lantern gutters out.', `You win ${state.you.wins} clashes with ${Math.max(0, state.you.life)} HP to spare. The festival lights are yours.`, '↻ Duel again'],
      loss: ['THE LIGHT FADES', 'Mira keeps the festival flame.', `She wins ${state.foe.wins} clashes. Read her telegraph, counter the suit, and chain harder next time.`, '↻ Try again'],
      draw: ['TWO LANTERNS, ONE FLAME', 'An honourable draw.', 'Neither lantern dims. Shuffle and duel again.', '↻ Duel again'],
    }[state.phase];
    over.innerHTML = `<div class="panel"><h1>${copy[0]}</h1><h2>${copy[1]}</h2><p>${copy[2]}</p>
      <div class="suits-row">${Object.values(SUITS).map((s) => `<span style="color:${s.color}">${s.glyph} ${s.name}</span>`).join('')}</div>
      <button class="start">${copy[3]}</button></div>`;
    over.querySelector('.start').addEventListener('click', handlers.start);
    root.append(over);
  }
}
