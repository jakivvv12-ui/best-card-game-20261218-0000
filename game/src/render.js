// Rendering: builds the card elements and paints every match fact onto
// the table — hands, commits, life bars, energy pips, power readout.

import { SUITS, suitGlyphSvg, suitStyle } from './suits.js';
import { START_LIFE } from './rules.js';

const $ = (id) => document.getElementById(id);

/** One card element: corner value+suit, big centre glyph, cost pips, band. */
export function cardElement(card, opts = {}) {
  const el = document.createElement('div');
  el.className = 'card' + (card.value === 10 ? ' crown' : '');
  el.dataset.cardId = card.id;
  el.setAttribute('style', suitStyle(card.suit));
  el.title = `${SUITS[card.suit].name} ${card.value} · cost ${card.cost}`;
  const pips = '<i></i>'.repeat(card.cost);
  el.innerHTML = `
    <div class="corner"><div class="val">${card.value}</div>${suitGlyphSvg(card.suit)}</div>
    <div class="corner br"><div class="val">${card.value}</div>${suitGlyphSvg(card.suit)}</div>
    <div class="costPips">${pips}</div>
    <div class="centerGlyph">${suitGlyphSvg(card.suit)}</div>
    <div class="suitBand">${SUITS[card.suit].name}</div>`;
  if (opts.dealt) {
    el.classList.add('dealt');
    el.style.animationDelay = `${opts.dealt * 70}ms`;
  }
  if (opts.committed) el.classList.add('committed');
  return el;
}

function renderHand(el, hand, state, interactive) {
  el.innerHTML = '';
  const spent = state.selected.reduce((s, c) => s + c.cost, 0);
  hand.forEach((card, i) => {
    const cardEl = cardElement(card, { dealt: i });
    if (interactive) {
      if (state.selected.some((c) => c.id === card.id)) cardEl.classList.add('selected');
      else if (spent + card.cost > state.energy || state.selected.length >= 2) {
        cardEl.classList.add('unaffordable');
      }
    }
    el.appendChild(cardEl);
  });
}

function renderEnergy(el, energy, spent) {
  el.innerHTML = '<span class="energyLabel">ENERGY</span>';
  for (let i = 0; i < energy; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip' + (i < spent ? ' spent' : '');
    el.appendChild(pip);
  }
}

function renderLife(fillEl, textEl, life) {
  fillEl.style.width = `${(life / START_LIFE) * 100}%`;
  textEl.textContent = String(life);
}

/** Paint the whole table from state. `preview` is the pending selection score. */
export function renderTable(state, preview) {
  $('roundNo').textContent = String(Math.max(1, state.round));
  $('deckNo').textContent = String(state.deck.length);
  const omen = SUITS[state.omen];
  $('omenChip').innerHTML = `${suitGlyphSvg(state.omen)}<span>OMEN: ${omen.name} +2</span>`;

  renderHand($('wardenHand'), state.wardenHand, state, false);
  renderHand($('playerHand'), state.playerHand, state, state.phase === 'choose');

  const wardenClash = $('wardenClash');
  const playerClash = $('playerClash');
  wardenClash.innerHTML = '';
  playerClash.innerHTML = '';
  state.wardenCommit.forEach((card) => wardenClash.appendChild(cardElement(card, { committed: true })));
  const shownPlayer = state.phase === 'choose' ? state.selected : state.playerCommit;
  shownPlayer.forEach((card) => playerClash.appendChild(cardElement(card, { committed: true })));

  renderLife($('wardenLifeFill'), $('wardenLifeText'), state.wardenLife);
  renderLife($('playerLifeFill'), $('playerLifeText'), state.playerLife);

  const wardenSpent = state.wardenCommit.reduce((s, c) => s + c.cost, 0);
  const playerSpent = shownPlayer.reduce((s, c) => s + c.cost, 0);
  renderEnergy($('wardenEnergy'), state.energy, wardenSpent);
  renderEnergy($('playerEnergy'), state.energy, playerSpent);

  const wardenPowerEl = $('wardenPower');
  const playerPowerEl = $('playerPower');
  const clashButton = $('clashButton');
  const verdict = $('verdictLine');
  const comboHint = $('comboHint');

  if (state.phase === 'choose') {
    const wardenPower = state.wardenPower;
    wardenPowerEl.textContent = String(wardenPower);
    if (preview) {
      playerPowerEl.textContent = String(preview.total);
      playerPowerEl.className = 'powerNum ' + (preview.total > wardenPower ? 'winning' : preview.total < wardenPower ? 'losing' : '');
      wardenPowerEl.className = 'powerNum ' + (wardenPower > preview.total ? 'winning' : wardenPower < preview.total ? 'losing' : '');
      verdict.textContent = preview.total > wardenPower
        ? `You win by ${preview.total - wardenPower} — Warden takes the damage.`
        : preview.total < wardenPower
          ? `You lose by ${wardenPower - preview.total} — or find a stronger answer.`
          : 'Dead even — a tie stings both for 1.';
      comboHint.textContent = preview.comboName || (preview.omenBonus ? `OMEN +${preview.omenBonus}` : '');
    } else {
      playerPowerEl.textContent = '–';
      playerPowerEl.className = 'powerNum';
      wardenPowerEl.className = 'powerNum';
      verdict.textContent = 'The Warden commits first. Answer the clash.';
      comboHint.textContent = '';
    }
    clashButton.disabled = state.selected.length === 0;
    clashButton.textContent = 'CLASH';
  } else if (state.phase === 'roundEnd' || state.phase === 'matchEnd') {
    const { playerScore, wardenScore, outcome } = state.lastClash;
    wardenPowerEl.textContent = String(wardenScore.total);
    playerPowerEl.textContent = String(playerScore.total);
    verdict.textContent = outcome.winner === 'player'
      ? `Clash won! The Warden takes ${outcome.wardenDamage}.`
      : outcome.winner === 'warden'
        ? `Clash lost. You take ${outcome.playerDamage}.`
        : 'A dead-even clash — both take 1.';
    comboHint.textContent = playerScore.comboName || '';
    clashButton.disabled = state.phase === 'matchEnd';
    clashButton.textContent = 'NEXT ROUND';
  }
}

/** Fill and show the end-of-match panel. */
export function renderEndScreen(state) {
  const won = state.wardenLife <= 0;
  $('endTitle').textContent = won ? 'VICTORY' : 'DEFEAT';
  $('endTitle').style.color = won ? '#7be495' : '#ff8a7a';
  $('endTagline').textContent = won
    ? 'The Warden falls. The four suits bow to you.'
    : 'The Warden stands. Shuffle up and duel again.';
  $('endStats').innerHTML = `
    <div class="statBox"><div class="statVal">${state.stats.roundsWon}</div><div class="statLab">CLASHES WON</div></div>
    <div class="statBox"><div class="statVal">${state.stats.damageDealt}</div><div class="statLab">DAMAGE DEALT</div></div>
    <div class="statBox"><div class="statVal">+${state.stats.bestCombo}</div><div class="statLab">BEST COMBO</div></div>
    <div class="statBox"><div class="statVal">${state.round}</div><div class="statLab">ROUNDS</div></div>`;
  $('endScreen').classList.remove('hidden');
}
