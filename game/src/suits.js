// The four suits of SUITFALL: name, colours, and a bold glyph drawn as an
// inline SVG path so every suit reads by shape as well as colour.

export const SUITS = {
  ember: {
    id: 'ember',
    name: 'EMBER',
    color: '#e4572e',
    deep: '#a8321a',
    glyph: 'M12 1.8c.9 3.4-.6 5.2-2 6.9C8.5 10.4 7.6 11.9 7.6 13.9a4.6 4.6 0 0 0 9.2 0c0-1.7-.8-3-1.7-4.3-.5 1.1-1.3 2-2.4 2.6.4-3.4-.3-7.1-.7-10.4zM12 21.6a2.9 2.9 0 0 1-2.9-2.9c0-1.2.7-2.1 1.4-3 .5-.6 1-1.3 1.5-2.2.5.9 1 1.6 1.5 2.2.7.9 1.4 1.8 1.4 3A2.9 2.9 0 0 1 12 21.6z',
  },
  tide: {
    id: 'tide',
    name: 'TIDE',
    color: '#2e86e4',
    deep: '#175a9e',
    glyph: 'M2 8.5c2.6-2.4 5.2-2.4 7.8 0 2.6 2.4 5.2 2.4 7.8 0 1.4-1.3 2.9-1.9 4.4-1.7v3.4c-1.5-.2-3 .4-4.4 1.7-2.6 2.4-5.2 2.4-7.8 0-2.6-2.4-5.2-2.4-7.8 0L2 12V8.5zm0 7.5c2.6-2.4 5.2-2.4 7.8 0 2.6 2.4 5.2 2.4 7.8 0 1.4-1.3 2.9-1.9 4.4-1.7v3.4c-1.5-.2-3 .4-4.4 1.7-2.6 2.4-5.2 2.4-7.8 0-2.6-2.4-5.2-2.4-7.8 0L2 19.5V16z',
  },
  thorn: {
    id: 'thorn',
    name: 'THORN',
    color: '#37a95c',
    deep: '#1c6e3a',
    glyph: 'M20.5 3.5C13 4 6.6 7.6 4.4 14c-.7 2-.8 4-.6 6.2 2.2.2 4.2.1 6.2-.6C16.4 17.4 20 11 20.5 3.5zM6.2 17.8c.3-3.9 2.5-7.6 6-9.9-2.8 3.3-4.4 6.5-4.9 9.8-.4 0-.7 0-1.1.1z',
  },
  gilt: {
    id: 'gilt',
    name: 'GILT',
    color: '#e0a81e',
    deep: '#9c6f0c',
    glyph: 'M12 1.5l2.5 7.1 7.5.3-5.9 4.6 2 7.3L12 16.6l-6.1 4.2 2-7.3L2 8.9l7.5-.3L12 1.5z',
  },
};

export const SUIT_IDS = ['ember', 'tide', 'thorn', 'gilt'];

/** An inline SVG of a suit glyph, sized by the caller through CSS. */
export function suitGlyphSvg(suitId) {
  const suit = SUITS[suitId];
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${suit.glyph}" fill="${suit.color}"/></svg>`;
}

/** CSS custom properties carrying a suit's colours onto a card element. */
export function suitStyle(suitId) {
  const suit = SUITS[suitId];
  return `--suit:${suit.color};--suit-deep:${suit.deep}`;
}
