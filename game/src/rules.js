// Clash scoring: how a committed set of cards becomes power, and how the
// margin between two powers becomes damage.

export const START_LIFE = 24;
export const MAX_DAMAGE = 8;

/** Energy both duelists refill to at the start of a round. */
export function energyForRound(round) {
  return Math.min(3 + Math.floor((round - 1) / 2), 6);
}

/**
 * Score a committed set of 1–2 cards under this round's omen suit.
 * Returns the total power plus a breakdown the UI can explain:
 * base values, omen bonus (+2 per omen card), and one combo bonus —
 * pair +3, run +2, crown pair (9+10 of a suit) +6, omen pair +2 more.
 */
export function scoreCommit(cards, omenSuit) {
  const base = cards.reduce((sum, c) => sum + c.value, 0);
  const omenCount = cards.filter((c) => c.suit === omenSuit).length;
  const omenBonus = omenCount * 2;
  let comboBonus = 0;
  let comboName = '';
  if (cards.length === 2) {
    const [a, b] = cards;
    const sameSuit = a.suit === b.suit;
    const values = [a.value, b.value].sort((x, y) => x - y);
    if (sameSuit && values[0] === 9 && values[1] === 10) {
      comboBonus = 6;
      comboName = 'CROWN PAIR +6';
    } else if (sameSuit) {
      comboBonus = 3;
      comboName = 'PAIR +3';
    } else if (values[1] - values[0] === 1) {
      comboBonus = 2;
      comboName = 'RUN +2';
    }
    if (omenCount === 2) {
      comboBonus += 2;
      comboName = comboName ? `${comboName} · OMEN PAIR +2` : 'OMEN PAIR +2';
    }
  }
  return { total: base + omenBonus + comboBonus, base, omenBonus, comboBonus, comboName };
}

/**
 * Resolve a clash between the player's power and the Warden's.
 * The loser takes the margin as damage (capped); a tie stings both for 1.
 */
export function resolveClash(playerPower, wardenPower) {
  if (playerPower === wardenPower) {
    return { winner: 'tie', playerDamage: 1, wardenDamage: 1 };
  }
  const margin = Math.min(Math.abs(playerPower - wardenPower), MAX_DAMAGE);
  return playerPower > wardenPower
    ? { winner: 'player', playerDamage: 0, wardenDamage: margin }
    : { winner: 'warden', playerDamage: margin, wardenDamage: 0 };
}

/** Every legal commit (1–2 cards) a hand can make within an energy budget. */
export function legalCommits(hand, energy) {
  const commits = [];
  for (let i = 0; i < hand.length; i++) {
    if (hand[i].cost <= energy) commits.push([hand[i]]);
    for (let j = i + 1; j < hand.length; j++) {
      if (hand[i].cost + hand[j].cost <= energy) commits.push([hand[i], hand[j]]);
    }
  }
  return commits;
}
