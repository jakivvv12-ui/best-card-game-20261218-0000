// The Warden's brain: it commits first, face-up, so its choice must be
// readable pressure — strong enough to demand an answer, honest enough
// that a good answer beats it.

import { legalCommits, scoreCommit } from './rules.js';

/** The strongest power the player could answer a given Warden power with. */
function bestPlayerResponse(state, wardenPower) {
  let best = -Infinity;
  for (const cards of legalCommits(state.playerHand, state.energy)) {
    const power = scoreCommit(cards, state.omen).total;
    if (power > best) best = power;
  }
  return best === -Infinity ? 0 : best;
}

/**
 * Pick the Warden's commit for this round. It can see the player's hand,
 * so it favours the commit that is hardest to answer: the one leaving the
 * player the smallest winning margin, breaking ties toward raw power.
 * A seeded bluff now and then plays weak to bait an overspend.
 */
export function chooseWardenCommit(state, rng) {
  const commits = legalCommits(state.wardenHand, state.energy);
  if (commits.length === 0) return [];
  const scored = commits.map((cards) => {
    const power = scoreCommit(cards, state.omen).total;
    const margin = bestPlayerResponse(state, power) - power;
    return { cards, power, margin };
  });

  const bluffing = rng() < 0.12 && state.round >= 2;
  if (bluffing) {
    return [...scored].sort((a, b) => a.power - b.power)[0].cards;
  }

  const desperate = state.wardenLife < state.playerLife - 5;
  const hunting = state.playerLife <= 9;
  const ranked = [...scored].sort((a, b) => a.margin - b.margin || b.power - a.power);
  if (desperate || hunting) return ranked[0].cards;
  if (state.round <= 3) {
    // Opening rounds: honest mid-strength pressure while hands develop.
    const byPower = [...scored].sort((a, b) => a.power - b.power);
    const mid = byPower.slice(Math.floor(byPower.length * 0.4), Math.floor(byPower.length * 0.4) + 3);
    return (mid.length ? mid : byPower)[Math.floor(rng() * (mid.length || byPower.length))].cards;
  }
  const band = ranked.slice(0, Math.min(4, ranked.length));
  return band[Math.floor(rng() * band.length)].cards;
}
