// Match state: one duel from first deal to final fall, and the round
// transitions that move it forward. Rendering lives in render.js; this
// module only tracks facts.

import { drawInto, shuffledDeck } from './deck.js';
import { START_LIFE, energyForRound, resolveClash, scoreCommit } from './rules.js';
import { chooseWardenCommit } from './opponent.js';
import { SUIT_IDS } from './suits.js';

export function newMatch(rng) {
  const deck = shuffledDeck(rng);
  const state = {
    phase: 'title',
    round: 0,
    omen: SUIT_IDS[0],
    deck,
    playerHand: [],
    wardenHand: [],
    playerCommit: [],
    wardenCommit: [],
    selected: [],
    energy: 3,
    playerLife: START_LIFE,
    wardenLife: START_LIFE,
    stats: { roundsWon: 0, roundsLost: 0, damageDealt: 0, bestCombo: 0 },
    lastClash: null,
  };
  drawInto(state.deck, state.playerHand, 5);
  drawInto(state.deck, state.wardenHand, 5);
  return state;
}

/** Begin a round: rotate the omen, refill energy, Warden commits first. */
export function startRound(state, rng) {
  state.round += 1;
  state.omen = SUIT_IDS[(state.round - 1) % SUIT_IDS.length];
  state.energy = energyForRound(state.round);
  state.selected = [];
  state.playerCommit = [];
  state.lastClash = null;
  if (state.round > 1) {
    drawInto(state.deck, state.playerHand, 2);
    drawInto(state.deck, state.wardenHand, 3); // the Warden draws deeper — it is the boss
  }
  state.wardenCommit = chooseWardenCommit(state, rng);
  for (const card of state.wardenCommit) removeFromHand(state.wardenHand, card);
  state.phase = 'choose';
}

function removeFromHand(hand, card) {
  const i = hand.findIndex((c) => c.id === card.id);
  if (i >= 0) hand.splice(i, 1);
}

/** Toggle a player card in the pending commit (max 2, within energy). */
export function toggleSelect(state, card) {
  const i = state.selected.findIndex((c) => c.id === card.id);
  if (i >= 0) {
    state.selected.splice(i, 1);
    return true;
  }
  if (state.selected.length >= 2) return false;
  const spent = state.selected.reduce((s, c) => s + c.cost, 0);
  if (spent + card.cost > state.energy) return false;
  state.selected.push(card);
  return true;
}

/** Lock in the player's commit and resolve the clash. */
export function commitClash(state) {
  state.playerCommit = [...state.selected];
  for (const card of state.playerCommit) removeFromHand(state.playerHand, card);
  state.selected = [];
  const playerScore = scoreCommit(state.playerCommit, state.omen);
  const wardenScore = scoreCommit(state.wardenCommit, state.omen);
  const outcome = resolveClash(playerScore.total, wardenScore.total);
  state.playerLife = Math.max(0, state.playerLife - outcome.playerDamage);
  state.wardenLife = Math.max(0, state.wardenLife - outcome.wardenDamage);
  if (outcome.winner === 'player') {
    state.stats.roundsWon += 1;
    state.stats.damageDealt += outcome.wardenDamage;
    drawInto(state.deck, state.playerHand, 1);
  } else if (outcome.winner === 'warden') {
    state.stats.roundsLost += 1;
    drawInto(state.deck, state.wardenHand, 1);
  }
  state.stats.bestCombo = Math.max(state.stats.bestCombo, playerScore.comboBonus);
  state.lastClash = { playerScore, wardenScore, outcome };
  state.phase = state.playerLife <= 0 || state.wardenLife <= 0 ? 'matchEnd' : 'roundEnd';
  return state.lastClash;
}

/** Power preview of the pending selection, for the live readout. */
export function previewPower(state) {
  if (state.selected.length === 0) return null;
  return scoreCommit(state.selected, state.omen);
}
