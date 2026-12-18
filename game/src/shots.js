// Deterministic screenshot scenes: ?shot=title|table|win|loss&seed=N builds
// a curated, readable table so the entry's screenshots show the game at its
// most complete. These are real states of the same match engine.

import { buildDeck } from './deck.js';
import { newMatch } from './state.js';
import { scoreCommit } from './rules.js';

function take(deck, suit, value) {
  const i = deck.findIndex((c) => c.suit === suit && c.value === value);
  return deck.splice(i, 1)[0];
}

/** A mid-duel table: round 4, Tide omen, Warden committed, answer selected. */
export function tableScene(rng) {
  const state = newMatch(rng);
  const deck = buildDeck();
  state.phase = 'choose';
  state.round = 4;
  state.omen = 'tide';
  state.energy = 4;
  state.playerLife = 17;
  state.wardenLife = 14;
  state.wardenCommit = [take(deck, 'tide', 6), take(deck, 'thorn', 5)];
  state.wardenHand = [take(deck, 'gilt', 9), take(deck, 'ember', 6), take(deck, 'thorn', 2), take(deck, 'gilt', 4)];
  state.playerHand = [take(deck, 'tide', 8), take(deck, 'tide', 3), take(deck, 'ember', 9), take(deck, 'gilt', 2), take(deck, 'thorn', 7)];
  state.selected = [state.playerHand[0], state.playerHand[1]];
  state.wardenPower = scoreCommit(state.wardenCommit, state.omen).total;
  state.stats = { roundsWon: 2, roundsLost: 1, damageDealt: 10, bestCombo: 5 };
  return state;
}

/** The table scene carried to a finished match, for win/loss shots. */
export function endScene(rng, won) {
  const state = tableScene(rng);
  state.phase = 'matchEnd';
  state.round = 7;
  state.playerCommit = [...state.selected];
  state.selected = [];
  state.playerHand = state.playerHand.slice(2);
  state.wardenLife = won ? 0 : 9;
  state.playerLife = won ? 11 : 0;
  state.stats = { roundsWon: won ? 5 : 2, roundsLost: won ? 2 : 5, damageDealt: won ? 24 : 15, bestCombo: 6 };
  const playerScore = scoreCommit(state.playerCommit, state.omen);
  const wardenScore = scoreCommit(state.wardenCommit, state.omen);
  state.lastClash = {
    playerScore,
    wardenScore,
    outcome: won
      ? { winner: 'player', playerDamage: 0, wardenDamage: 5 }
      : { winner: 'warden', playerDamage: 5, wardenDamage: 0 },
  };
  return state;
}
