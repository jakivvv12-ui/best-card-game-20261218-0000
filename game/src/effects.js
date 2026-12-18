// Table effects: omen banners, floating damage, hit shake, victory sparks.
// Pure presentation — nothing here changes match facts.

const fxLayer = () => document.getElementById('fxLayer');

/** Sweep the round's omen across the table. */
export function showOmenBanner(text) {
  const banner = document.getElementById('omenBanner');
  document.getElementById('omenBannerText').textContent = text;
  banner.classList.remove('show');
  void banner.offsetWidth; // restart the animation
  banner.classList.add('show');
}

/** A damage number that rises off a fighter card and fades. */
export function floatDamage(anchorEl, amount) {
  if (amount <= 0 || !anchorEl) return;
  const rect = anchorEl.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'dmgFloat';
  el.textContent = `-${amount}`;
  el.style.left = `${rect.left + rect.width / 2 - 20}px`;
  el.style.top = `${rect.top - 6}px`;
  fxLayer().appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

/** Shake a fighter card when it takes a hit. */
export function shakeCard(el) {
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

/** Count a power number up (or down) to its final value. */
export function countUp(el, target, durationMs = 450) {
  const start = performance.now();
  const from = 0;
  function tick(now) {
    const t = Math.min(1, (now - start) / durationMs);
    el.textContent = String(Math.round(from + (target - from) * t));
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/** A burst of rising sparks in the four suit colours, for the win screen. */
export function victorySparks() {
  const colours = ['#e4572e', '#2e86e4', '#37a95c', '#e0a81e', '#ffe9a8'];
  const layer = fxLayer();
  for (let i = 0; i < 42; i++) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    spark.style.left = `${8 + Math.random() * 84}%`;
    spark.style.top = `${62 + Math.random() * 26}%`;
    spark.style.background = colours[i % colours.length];
    spark.style.animationDelay = `${Math.random() * 0.5}s`;
    layer.appendChild(spark);
    setTimeout(() => spark.remove(), 2300);
  }
}
