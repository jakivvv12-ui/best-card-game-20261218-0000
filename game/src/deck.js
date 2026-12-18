// Deck building and the seeded random source every shuffle draws from.

import { SUIT_IDS } from './suits.js';

/** Small deterministic PRNG so a seed always deals the same duel. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Energy cost of a card: cheap low cards, pricey crowns. */
export function costOf(value) {
  if (value <= 3) return 1;
  if (value <= 6) return 2;
  if (value <= 9) return 3;
  return 4;
}

/**
 * The 40-card SUITFALL deck: each suit holds values 1–9 plus a crown (10).
 * Cards are plain objects: { id, suit, value, cost }.
 */
export function buildDeck() {
  const cards = [];
  for (const suit of SUIT_IDS) {
    for (let value = 1; value <= 10; value++) {
      cards.push({ id: `${suit}-${value}`, suit, value, cost: costOf(value) });
    }
  }
  return cards;
}

/** Fisher–Yates shuffle driven by the seeded source. */
export function shuffledDeck(rng) {
  const cards = buildDeck();
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

/** Draw up to `count` cards from the top of the deck into a hand (cap 6). */
export function drawInto(deck, hand, count) {
  const drawn = [];
  while (drawn.length < count && deck.length > 0 && hand.length < 6) {
    const card = deck.pop();
    hand.push(card);
    drawn.push(card);
  }
  return drawn;
}
