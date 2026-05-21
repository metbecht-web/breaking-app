// ── Tracking ───────────────────────────────────────────
let mouseMovements = 0;
let clicks = 0;
let startTime = Date.now();

document.addEventListener('mousemove', () => mouseMovements++);
document.addEventListener('click', () => clicks++);

// ── Scatter random vars for chaos ─────────────────────
document.querySelectorAll('.body-text').forEach(el => {
  el.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
  el.style.setProperty('--dy', (Math.random() * 60 - 30) + 'px');
  el.style.setProperty('--dr', (Math.random() * 20 - 10) + 'deg');
});

// ── Phase controller ───────────────────────────────────
const body = document.body;

// Fase 2: Glitch
setTimeout(() => {
  body.classList.add('phase-glitch');
  scrambleLoop();
}, 3500);

// Fase 3: Breaking
setTimeout(() => {
  body.classList.remove('phase-glitch');
  body.classList.add('phase-breaking');
}, 7000);

// Fase 4: Chaos
setTimeout(() => {
  body.classList.remove('phase-breaking');
  body.classList.add('phase-chaos');
  document.getElementById('post-title').textContent = '███ ██████ ██ ████████ ██ ████';
}, 11500);

// Fase 5: Reveal
setTimeout(showReveal, 16000);

// ── Scramble text effect ───────────────────────────────
const originalTitle = document.getElementById('post-title').textContent;
const glitchChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&!?<>/\\|{}[]';
let scrambleTimer = null;

function scrambleLoop() {
  let i = 0;
  scrambleTimer = setInterval(() => {
    const el = document.getElementById('post-title');
    if (!el || body.classList.contains('phase-breaking')) {
      clearInterval(scrambleTimer);
      return;
    }
    el.textContent = originalTitle.split('').map((ch, idx) => {
      if (ch === ' ') return ' ';
      return Math.random() < 0.15
        ? glitchChars[Math.floor(Math.random() * glitchChars.length)]
        : ch;
    }).join('');
    i++;
  }, 80);
}

// ── Matrix rain for reveal screen ─────────────────────
const canvas = document.getElementById('reveal-canvas');
const ctx    = canvas.getContext('2d');
const chars  = '01アイウエオABCDEF<>{}[]#@$%&';

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let matrixDrops = [];
function initMatrix() {
  const cols = Math.floor(canvas.width / 16);
  matrixDrops = Array(cols).fill(1);
}
initMatrix();

function drawMatrix() {
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#00ff41';
  ctx.font = '13px Courier New, monospace';
  matrixDrops.forEach((y, i) => {
    const ch = chars[Math.floor(Math.random() * chars.length)];
    ctx.globalAlpha = Math.random() * 0.6 + 0.2;
    ctx.fillText(ch, i * 16, y * 16);
    if (y * 16 > canvas.height && Math.random() > 0.975) matrixDrops[i] = 0;
    matrixDrops[i]++;
  });
  ctx.globalAlpha = 1;
}

// ── Reveal ─────────────────────────────────────────────
async function showReveal() {
  clearInterval(scrambleTimer);

  const revealScreen = document.getElementById('reveal-screen');
  revealScreen.classList.add('visible');

  // Start matrix
  setInterval(drawMatrix, 45);

  // Gather real data
  const elapsed  = Math.round((Date.now() - startTime) / 1000);
  const battery  = await getBattery();
  const platform = getPlatform();

  const rows = [
    { key: 'TIME ON PAGE',     val: `${elapsed} seconds` },
    { key: 'SCREEN',           val: `${screen.width} × ${screen.height} px` },
    { key: 'PLATFORM',         val: platform },
    { key: 'MOUSE MOVEMENTS',  val: `${mouseMovements} detected` },
    { key: 'CLICKS',           val: `${clicks} registered` },
    { key: 'BATTERY',          val: battery },
    { key: 'LOCAL TIME',       val: new Date().toLocaleTimeString() },
    { key: 'COLOR DEPTH',      val: `${screen.colorDepth}-bit` },
  ];

  // Reveal title typewriter
  const titleEl = document.getElementById('reveal-title');
  const titleText = 'We know everything about you.';
  let ti = 0;
  const titleTimer = setInterval(() => {
    titleEl.textContent = titleText.slice(0, ++ti);
    if (ti >= titleText.length) clearInterval(titleTimer);
  }, 55);

  // Reveal data rows one by one
  const dataEl = document.getElementById('reveal-data');
  rows.forEach((row, idx) => {
    setTimeout(() => {
      const div = document.createElement('div');
      div.className = 'data-row';
      div.style.animationDelay = '0s';
      div.innerHTML = `
        <span class="data-key">${row.key}</span>
        <span class="data-val">${row.val}</span>
      `;
      dataEl.appendChild(div);
    }, 900 + idx * 350);
  });

  // Footer
  setTimeout(() => {
    document.getElementById('reveal-footer').textContent =
      '// click anywhere to restart the simulation';
  }, 900 + rows.length * 350 + 400);

  // Restart on click
  revealScreen.addEventListener('click', () => location.reload());
}

// ── Helpers ────────────────────────────────────────────
async function getBattery() {
  try {
    const b = await navigator.getBattery();
    const pct = Math.round(b.level * 100);
    const charging = b.charging ? ' ⚡ charging' : '';
    return `${pct}%${charging}`;
  } catch {
    return 'unavailable';
  }
}

function getPlatform() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad/.test(ua))  return 'iOS';
  if (/Android/.test(ua))      return 'Android';
  if (/Mac/.test(ua))          return 'macOS';
  if (/Win/.test(ua))          return 'Windows';
  if (/Linux/.test(ua))        return 'Linux';
  return 'Unknown';
}
