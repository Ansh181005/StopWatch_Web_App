/* ============================================
   STOPWATCH PRO — script.js
   Core logic: start/pause/reset + lap tracking
   ============================================ */

'use strict';

// ── DOM References ─────────────────────────────────────────────────────────
const timeHM       = document.getElementById('timeHM');
const timeMS       = document.getElementById('timeMS');
const statusBadge  = document.getElementById('statusBadge');
const ringProgress = document.getElementById('ringProgress');

const btnStartPause  = document.getElementById('btnStartPause');
const btnLapReset    = document.getElementById('btnLapReset');
const startPauseLabel = document.getElementById('startPauseLabel');
const lapResetLabel  = document.getElementById('lapResetLabel');
const playIcon       = document.getElementById('playIcon');
const btnRipple      = document.getElementById('btnRipple');

const lapCount   = document.getElementById('lapCount');
const bestLap    = document.getElementById('bestLap');
const worstLap   = document.getElementById('worstLap');

const lapsEmpty  = document.getElementById('lapsEmpty');
const lapsList   = document.getElementById('lapsList');
const clearLapsBtn = document.getElementById('clearLapsBtn');

// ── State ──────────────────────────────────────────────────────────────────
let startTime    = 0;      // performance.now() at last start
let elapsed      = 0;      // total elapsed ms
let rafId        = null;   // requestAnimationFrame ID
let isRunning    = false;
let laps         = [];     // array of { total, split } ms values
let lapStartTime = 0;      // elapsed ms when last lap was recorded

// Ring circumference (2π × 130)
const RING_CIRC = 2 * Math.PI * 130;   // ≈ 816.814
// One revolution = 60 seconds
const RING_PERIOD = 60_000;

// ── Helpers ────────────────────────────────────────────────────────────────
function pad2(n) { return String(Math.floor(n)).padStart(2, '0'); }

/**
 * Format milliseconds → "MM:SS" or "HH:MM:SS"
 */
function formatTime(ms, includeHours = false) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (includeHours || h > 0) return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  return `${pad2(m)}:${pad2(s)}`;
}

/**
 * Format milliseconds → centiseconds remainder (2 digits)
 */
function formatCentis(ms) {
  return pad2(Math.floor((ms % 1000) / 10));
}

// ── Ring Update ───────────────────────────────────────────────────────────
function updateRing(ms) {
  const fraction = (ms % RING_PERIOD) / RING_PERIOD;
  const offset   = RING_CIRC * (1 - fraction);
  ringProgress.style.strokeDashoffset = offset;
}

// ── Render Loop ───────────────────────────────────────────────────────────
function render() {
  const now     = performance.now();
  const current = elapsed + (now - startTime);

  timeHM.textContent = formatTime(current);
  timeMS.textContent = formatCentis(current);
  updateRing(current);

  rafId = requestAnimationFrame(render);
}

// ── Start / Pause ─────────────────────────────────────────────────────────
function startTimer() {
  startTime = performance.now();
  isRunning = true;
  rafId = requestAnimationFrame(render);

  // UI
  statusBadge.textContent = 'RUNNING';
  statusBadge.className = 'status-badge running';
  playIcon.textContent = '⏸';
  startPauseLabel.textContent = 'Pause';
  btnStartPause.classList.add('running');
  lapResetLabel.textContent = 'Lap';

  triggerRipple();
}

function pauseTimer() {
  elapsed += performance.now() - startTime;
  cancelAnimationFrame(rafId);
  isRunning = false;

  // Final display update after pause
  timeHM.textContent = formatTime(elapsed);
  timeMS.textContent = formatCentis(elapsed);
  updateRing(elapsed);

  // UI
  statusBadge.textContent = 'PAUSED';
  statusBadge.className = 'status-badge paused';
  playIcon.textContent = '▶';
  startPauseLabel.textContent = 'Resume';
  btnStartPause.classList.remove('running');
  lapResetLabel.textContent = 'Reset';
  btnLap.disabled = true;
}

// ── Reset ─────────────────────────────────────────────────────────────────
function resetTimer() {
  cancelAnimationFrame(rafId);
  isRunning  = false;
  elapsed    = 0;
  lapStartTime = 0;
  laps       = [];

  // Display
  timeHM.textContent = '00:00';
  timeMS.textContent = '00';
  ringProgress.style.strokeDashoffset = RING_CIRC;

  // Stats
  lapCount.textContent = '0';
  bestLap.textContent  = '--:--';
  worstLap.textContent = '--:--';

  // UI state
  statusBadge.textContent = 'READY';
  statusBadge.className = 'status-badge';
  playIcon.textContent = '▶';
  startPauseLabel.textContent = 'Start';
  btnStartPause.classList.remove('running');
  lapResetLabel.textContent = 'Reset';
  btnLap.disabled = true;

  // Laps list
  lapsList.innerHTML = '';
  lapsEmpty.style.display = 'flex';
  lapsList.style.display = 'none';
  clearLapsBtn.style.display = 'none';
}

// ── Lap ───────────────────────────────────────────────────────────────────
function recordLap() {
  if (!isRunning) return;

  const now      = performance.now();
  const total    = elapsed + (now - startTime);  // total elapsed
  const split    = total - lapStartTime;          // this lap's duration
  lapStartTime   = total;

  laps.push({ total, split });

  updateLapsUI();
}

// ── Lap UI ────────────────────────────────────────────────────────────────
function updateLapsUI() {
  const count = laps.length;

  // Stats
  lapCount.textContent = count;

  const splits = laps.map(l => l.split);
  const minSplit = Math.min(...splits);
  const maxSplit = Math.max(...splits);

  bestLap.textContent  = count >= 2 ? formatTime(minSplit) + '.' + formatCentis(minSplit) : '--:--';
  worstLap.textContent = count >= 2 ? formatTime(maxSplit) + '.' + formatCentis(maxSplit) : '--:--';

  // Show list
  lapsEmpty.style.display = 'none';
  lapsList.style.display = 'block';
  clearLapsBtn.style.display = 'inline-block';

  // Rebuild list (newest first)
  lapsList.innerHTML = '';
  [...laps].reverse().forEach((lap, idx) => {
    const originalIdx = laps.length - 1 - idx;
    const isBest  = count >= 2 && lap.split === minSplit;
    const isWorst = count >= 2 && lap.split === maxSplit;

    const li = document.createElement('li');
    li.className = 'lap-item' + (isBest ? ' best' : isWorst ? ' worst' : '');
    li.setAttribute('role', 'listitem');

    const badgeClass = isBest ? 'best' : isWorst ? 'worst' : 'none';
    const badgeText  = isBest ? 'Best' : isWorst ? 'Worst' : '&nbsp;';

    li.innerHTML = `
      <span class="lap-num">#${String(originalIdx + 1).padStart(2, '0')}</span>
      <span class="lap-time">${formatTime(lap.split)}<span style="font-size:0.75em;opacity:0.6">.${formatCentis(lap.split)}</span></span>
      <span class="lap-delta">Total: ${formatTime(lap.total)}</span>
      <span class="lap-badge ${badgeClass}">${badgeText}</span>
    `;
    lapsList.appendChild(li);
  });
}

// ── Ripple Effect ─────────────────────────────────────────────────────────
function triggerRipple() {
  btnRipple.classList.remove('animate');
  // force reflow
  void btnRipple.offsetWidth;
  btnRipple.classList.add('animate');
}

// ── Tick Marks (Decorative) ───────────────────────────────────────────────
function drawTickMarks() {
  const g = document.getElementById('tickMarks');
  const cx = 150, cy = 150;
  const r1outer = 142, r1inner = 136;
  const r2outer = 142, r2inner = 138;

  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * 2 * Math.PI - Math.PI / 2;
    const isMajor = i % 5 === 0;
    const outer = isMajor ? r1outer : r2outer;
    const inner = isMajor ? r1inner : r2inner;
    const x1 = cx + outer * Math.cos(angle);
    const y1 = cy + outer * Math.sin(angle);
    const x2 = cx + inner * Math.cos(angle);
    const y2 = cy + inner * Math.sin(angle);

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);
    line.setAttribute('stroke', isMajor ? 'rgba(168,85,247,0.5)' : 'rgba(255,255,255,0.1)');
    line.setAttribute('stroke-width', isMajor ? '2' : '1');
    line.setAttribute('stroke-linecap', 'round');
    g.appendChild(line);
  }
}

// ── Background Particles ──────────────────────────────────────────────────
function createParticles() {
  const container = document.getElementById('bgParticles');
  const colors = [
    'rgba(168,85,247,0.5)',
    'rgba(99,102,241,0.4)',
    'rgba(6,182,212,0.3)',
  ];

  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = 4 + Math.random() * 10;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      background: radial-gradient(circle, ${colors[Math.floor(Math.random() * colors.length)]}, transparent 70%);
      animation-duration: ${8 + Math.random() * 14}s;
      animation-delay: ${-Math.random() * 16}s;
    `;
    container.appendChild(p);
  }
}

// ── Event Listeners ───────────────────────────────────────────────────────
btnStartPause.addEventListener('click', () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

btnLapReset.addEventListener('click', () => {
  if (isRunning) {
    // Lap when running
    recordLap();
    // Flash the button
    btnLapReset.style.color = 'var(--clr-accent)';
    setTimeout(() => { btnLapReset.style.color = ''; }, 300);
  } else {
    // Reset when paused or stopped
    resetTimer();
  }
});

clearLapsBtn.addEventListener('click', () => {
  laps = [];
  lapStartTime = elapsed + (isRunning ? performance.now() - startTime : 0);
  lapStartTime = isRunning ? elapsed + (performance.now() - startTime) : elapsed;

  lapsList.innerHTML = '';
  lapsEmpty.style.display = 'flex';
  lapsList.style.display = 'none';
  clearLapsBtn.style.display = 'none';
  lapCount.textContent = '0';
  bestLap.textContent  = '--:--';
  worstLap.textContent = '--:--';
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'BUTTON') return;
  switch (e.code) {
    case 'Space':
      e.preventDefault();
      btnStartPause.click();
      break;
    case 'KeyL':
      if (isRunning) recordLap();
      break;
    case 'KeyR':
      if (!isRunning) resetTimer();
      break;
  }
});

// ── Init ───────────────────────────────────────────────────────────────────
drawTickMarks();
createParticles();

// Set initial CSS custom property for ring
document.documentElement.style.setProperty('--ring-dash', RING_CIRC);
ringProgress.style.strokeDasharray  = RING_CIRC;
ringProgress.style.strokeDashoffset = RING_CIRC;
