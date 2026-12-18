// SUITFALL bootstrap: wires input to the match engine, drives the round
// flow (omen banner → Warden commit → your answer → clash), and builds the
// deterministic screenshot scenes when ?shot= is present.

import { mulberry32 } from './deck.js';
import { SUITS, suitGlyphSvg } from './suits.js';
import { commitClash, newMatch, previewPower, startRound, toggleSelect } from './state.js';
import { scoreCommit } from './rules.js';
import { renderEndScreen, renderTable } from './render.js';
import { countUp, floatDamage, shakeCard, showOmenBanner, victorySparks } from './effects.js';
import { endScene, tableScene } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? (Date.now() % 100000));
const rng = mulberry32(seed);
const shot = params.get('shot');

let state = newMatch(rng);

function paint() {
  renderTable(state, previewPower(state));
}

function beginRound() {
  startRound(state, rng);
  state.wardenPower = scoreCommit(state.wardenCommit, state.omen).total;
  showOmenBanner(`ROUND ${state.round} — OMEN: ${SUITS[state.omen].name}`);
  paint();
}

function onClashButton() {
  if (state.phase === 'choose') {
    if (state.selected.length === 0) return;
    const clash = commitClash(state);
    paint();
    countUp(document.getElementById('playerPower'), clash.playerScore.total);
    countUp(document.getElementById('wardenPower'), clash.wardenScore.total);
    if (clash.outcome.wardenDamage > 0) {
      floatDamage(document.getElementById('wardenCard'), clash.outcome.wardenDamage);
      shakeCard(document.getElementById('wardenCard'));
    }
    if (clash.outcome.playerDamage > 0) {
      floatDamage(document.getElementById('playerCard'), clash.outcome.playerDamage);
      shakeCard(document.getElementById('playerCard'));
    }
    if (state.phase === 'matchEnd') {
      setTimeout(() => {
        renderEndScreen(state);
        if (state.wardenLife <= 0) victorySparks();
      }, 900);
    }
  } else if (state.phase === 'roundEnd') {
    beginRound();
  }
}

function onHandClick(event) {
  if (state.phase !== 'choose') return;
  const cardEl = event.target.closest('.card');
  if (!cardEl) return;
  const card = state.playerHand.find((c) => c.id === cardEl.dataset.cardId);
  if (card && toggleSelect(state, card)) paint();
}

function onKey(event) {
  if (state.phase === 'title') {
    if (event.key === 'Enter' || event.key === ' ') startDuel();
    return;
  }
  if (event.key >= '1' && event.key <= '6' && state.phase === 'choose') {
    const card = state.playerHand[Number(event.key) - 1];
    if (card && toggleSelect(state, card)) paint();
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    onClashButton();
  }
}

function startDuel() {
  document.getElementById('titleScreen').classList.add('hidden');
  document.getElementById('endScreen').classList.add('hidden');
  state = newMatch(rng);
  beginRound();
}

function buildTitleSuits() {
  document.getElementById('titleSuits').innerHTML =
    ['ember', 'tide', 'thorn', 'gilt'].map((id) => suitGlyphSvg(id)).join('');
}

function applyShotScene() {
  if (shot === 'title') {
    state = tableScene(rng);
    paint();
    return; // title overlay stays up, table behind it
  }
  document.getElementById('titleScreen').classList.add('hidden');
  if (shot === 'table') {
    state = tableScene(rng);
    paint();
  } else if (shot === 'win' || shot === 'loss') {
    state = endScene(rng, shot === 'win');
    paint();
    renderEndScreen(state);
    if (shot === 'win') victorySparks();
  }
}

buildTitleSuits();
document.getElementById('startButton').addEventListener('click', startDuel);
document.getElementById('againButton').addEventListener('click', startDuel);
document.getElementById('clashButton').addEventListener('click', onClashButton);
document.getElementById('playerHand').addEventListener('click', onHandClick);
document.addEventListener('keydown', onKey);

if (shot) applyShotScene();
else paint();
