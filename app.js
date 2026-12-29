// Ganti dengan nomor WhatsApp kamu (diawali 62, tanpa +)
const WHATSAPP_NUMBER = '6282255831710';

const bgMusic = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');
const fireworkTrigger = document.getElementById('fireworkTrigger');
const openGiftBtn = document.getElementById('openGiftBtn');
const wishForm = document.getElementById('wishForm');

function playCustomMusic() {
  if (!musicBtn) return;
  musicBtn.style.display = 'flex';
  if (!bgMusic) return;

  bgMusic.play().then(() => {
    musicBtn.classList.add('playing');
  }).catch(() => {
    musicBtn.classList.remove('playing');
  });
}

if (musicBtn && bgMusic) {
  musicBtn.addEventListener('click', () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => musicBtn.classList.add('playing')).catch(() => {});
    } else {
      bgMusic.pause();
      musicBtn.classList.remove('playing');
    }
  });
}

const canvas = document.getElementById('fxCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let width = window.innerWidth;
let height = window.innerHeight;

let particles = [];
const rockets = [];
const sparkles = [];
let weatherMode = 'snow'; // 'snow' -> 'firecracker'

const COLOR_MAP = {
  red: ['#ff4d6d', '#ff8fa3', '#ffffff'],
  gold: ['#f6d37c', '#ffebb5', '#d99f36'],
  blue: ['#5ce1e6', '#90e0ef', '#ffffff'],
  green: ['#6ee7b7', '#a7f3d0', '#ffffff'],
  purple: ['#c084fc', '#e9d5ff', '#ffffff'],
  multicolor: ['#ff4d6d', '#f6d37c', '#5ce1e6', '#6ee7b7', '#c084fc', '#ffffff'],
};

function resizeCanvas() {
  if (!canvas) return;
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function initSnow() {
  particles = Array.from({ length: 60 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.2 + 1,
    vy: Math.random() * 0.9 + 0.4,
    vx: (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.6 + 0.3,
  }));
}

initSnow();

function triggerExplosion(x, y, count = 55, colorKey = 'multicolor') {
  const palette = COLOR_MAP[colorKey] || COLOR_MAP.multicolor;
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 5.8 + 1.8;
    sparkles.push({
      x,
      y,
      r: Math.random() * 3.4 + 1.2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      life: 1,
      decay: Math.random() * 0.015 + 0.008,
      color: palette[Math.floor(Math.random() * palette.length)],
    });
  }
}

function launchRocketToSky(targetX, targetY, colorKey, count = 55) {
  const startX = targetX + (Math.random() - 0.5) * 40;
  const startY = Math.min(height - 30, targetY + 180);
  rockets.push({
    x: startX,
    y: startY,
    targetX,
    targetY,
    colorKey,
    count,
    speed: 9.5,
  });
}

function transitionToFirecrackerRain() {
  weatherMode = 'firecracker';
  particles = Array.from({ length: 80 }, () => ({
    x: Math.random() * width,
    y: Math.random() * -height,
    r: Math.random() * 2.4 + 1,
    vy: Math.random() * 2.6 + 2.2,
    vx: (Math.random() - 0.5) * 1.2,
    color: Math.random() > 0.45 ? '#ff6b7a' : '#f6d37c',
  }));
}

function animateFX() {
  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

      if (weatherMode === 'snow') {
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.fill();
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.01) * 0.2;
      } else {
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;
        p.y += p.vy;
        p.x += p.vx;

        if (Math.random() < 0.04) {
          sparkles.push({
            x: p.x,
            y: p.y,
            r: Math.random() * 1.6 + 0.6,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            life: 0.75,
            decay: 0.045,
            color: '#fff9e6',
          });
        }
      }

      if (p.y > height + 10) {
        p.y = -10;
        p.x = Math.random() * width;
      }
    }

    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const rk = rockets[i];
      const dx = rk.targetX - rk.x;
      const dy = rk.targetY - rk.y;
      const dist = Math.hypot(dx, dy);

      ctx.beginPath();
      ctx.arc(rk.x, rk.y, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = (COLOR_MAP[rk.colorKey] || COLOR_MAP.gold)[0];
      ctx.fill();

      if (dist <= rk.speed) {
        triggerExplosion(rk.targetX, rk.targetY, rk.count, rk.colorKey);
        rockets.splice(i, 1);
      } else {
        rk.x += (dx / dist) * rk.speed;
        rk.y += (dy / dist) * rk.speed;
      }
    }

    for (let i = sparkles.length - 1; i >= 0; i -= 1) {
      const sp = sparkles[i];
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = Math.max(sp.life, 0);
      ctx.shadowBlur = 10;
      ctx.shadowColor = sp.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.06;
      sp.life -= sp.decay;

      if (sp.life <= 0) sparkles.splice(i, 1);
    }
  }

  requestAnimationFrame(animateFX);
}

animateFX();

function switchStage(fromId, toId) {
  const fromEl = document.getElementById(fromId);
  const toEl = document.getElementById(toId);
  if (!fromEl || !toEl) return;

  fromEl.classList.remove('visible');

  setTimeout(() => {
    fromEl.classList.remove('active');
    toEl.classList.add('active');
    requestAnimationFrame(() => {
      toEl.classList.add('visible');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 650);
}

function launchInitialFirework() {
  if (!fireworkTrigger || fireworkTrigger.classList.contains('launching')) return;

  fireworkTrigger.classList.add('launching');
  playCustomMusic();

  setTimeout(() => {
    triggerExplosion(width / 2, height * 0.34, 80, 'multicolor');
    triggerExplosion(width * 0.3, height * 0.28, 45, 'gold');
    triggerExplosion(width * 0.7, height * 0.28, 45, 'blue');
  }, 420);

  setTimeout(() => {
    switchStage('stage1', 'stage2');
  }, 950);
}

if (fireworkTrigger) fireworkTrigger.addEventListener('click', launchInitialFirework);
if (openGiftBtn) openGiftBtn.addEventListener('click', launchInitialFirework);

// Mini-game 5 warna kembang api
let usedColors = 0;
const colorButtons = document.querySelectorAll('.orn-btn');
const totalColors = colorButtons.length || 5;
const progressText = document.getElementById('progressText');
const skyScene = document.getElementById('skyScene');

if (progressText) {
  progressText.textContent = `0 / ${totalColors} Warna Dinyalakan`;
}

colorButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.classList.contains('used')) return;

    const colorKey = btn.getAttribute('data-color') || 'multicolor';
    btn.classList.add('used');
    usedColors += 1;

    if (progressText) {
      progressText.textContent = `${usedColors} / ${totalColors} Warna Dinyalakan`;
    }

    const rect = skyScene
      ? skyScene.getBoundingClientRect()
      : { left: width * 0.2, top: height * 0.25, width: width * 0.6, height: 200 };

    const targetX = rect.left + Math.random() * (rect.width - 50) + 25;
    const targetY = rect.top + Math.random() * (rect.height - 60) + 25;
    launchRocketToSky(targetX, targetY, colorKey, 65);

    if (usedColors === totalColors) {
      if (skyScene) skyScene.classList.add('glow');
      if (progressText) {
        progressText.textContent = 'Menuju 2027! Siap-siap';
      }

      setTimeout(() => {
        triggerExplosion(width * 0.5, height * 0.3, 95, 'gold');
        triggerExplosion(width * 0.28, height * 0.36, 60, 'red');
        triggerExplosion(width * 0.72, height * 0.36, 60, 'blue');
        transitionToFirecrackerRain();
      }, 450);

      setTimeout(() => {
        switchStage('stage2', 'stage3');
      }, 1500);
    }
  });
});

// Kirim harapan ke WhatsApp
if (wishForm) {
  wishForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const wishInput = document.getElementById('wishInput');
    const wish = wishInput ? wishInput.value.trim() : '';
    if (!wish) return;

    const text = `Hai! Aku sudah buka kartu Tahun Baru dari kamu \n\nHarapan & resolusiku:\n"${wish}"`;
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank');
  });
}