// Boot, keyboard play and deterministic screenshot states.
import { newMatch, playCard, demoState } from './state.js';
import { render } from './render.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot ? demoState(shot) : newMatch(Number(params.get('seed') || 7));
const handlers = {
  play(id) { playCard(state, id); render(state, root, handlers); },
  start() { state = newMatch(Math.floor(Math.random() * 1e9)); state.phase = 'play'; render(state, root, handlers); },
};
addEventListener('keydown', (e) => {
  if (state.phase !== 'play' && (e.key === 'Enter' || e.key === ' ')) handlers.start();
  const n = Number(e.key);
  if (state.phase === 'play' && n >= 1 && n <= state.you.hand.length) handlers.play(state.you.hand[n - 1].id);
});
render(state, root, handlers);
