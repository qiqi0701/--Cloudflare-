const slides = [
  { image: './assets/penguin-sit.png', alt: '歪着头坐下的企鹅', title: '海盐奶盖', note: '咸一点，甜得刚刚好' },
  { image: './assets/penguin-wave.png', alt: '开心挥手的企鹅', title: '贝壳冷萃', note: '清爽一点，慢慢醒来' },
  { image: './assets/penguin-ring.png', alt: '抱着救生圈的企鹅', title: '榛果漂浮', note: '让浓郁变得软绵绵' },
  { image: './assets/penguin-sit.png', alt: '舒服坐下的企鹅', title: '慢慢喝', note: '这一口，不用赶时间' }
];

const heroImage = document.querySelector('#hero-penguin');
const flavorCopy = document.querySelector('.flavor-copy');
const dots = [...document.querySelectorAll('.flavor-dot')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let currentSlide = 0;
let carouselTimer;

function showSlide(index, manual = false) {
  currentSlide = (index + slides.length) % slides.length;
  const slide = slides[currentSlide];
  heroImage.classList.add('is-changing');
  window.setTimeout(() => {
    heroImage.src = slide.image;
    heroImage.alt = slide.alt;
    flavorCopy.innerHTML = `<span class="flavor-index">风味 ${String(currentSlide + 1).padStart(2, '0')}</span><strong>${slide.title}</strong><small>${slide.note}</small>`;
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === currentSlide);
      dot.setAttribute('aria-selected', String(i === currentSlide));
    });
    heroImage.classList.remove('is-changing');
  }, reduceMotion ? 0 : 260);
  if (manual) startCarousel();
}

function startCarousel() {
  window.clearInterval(carouselTimer);
  if (!reduceMotion) carouselTimer = window.setInterval(() => showSlide(currentSlide + 1), 4800);
}

dots.forEach(dot => dot.addEventListener('click', () => showSlide(Number(dot.dataset.slide), true)));
startCarousel();

const orderForm = document.querySelector('.order-input');
const message = document.querySelector('.form-message');
orderForm.addEventListener('submit', event => {
  event.preventDefault();
  const input = orderForm.elements['coffee-wish'];
  if (!input.value.trim()) {
    message.textContent = '先写下一点点想法，比如热的、冰的，或者不太甜。';
    input.focus();
    return;
  }
  message.textContent = `收到：“${input.value.trim()}”。我们会替你慢慢准备。`;
});

const toast = document.querySelector('.toast');
let toastTimer;
document.querySelectorAll('[data-product]').forEach(button => {
  button.addEventListener('click', () => {
    toast.textContent = `${button.dataset.product} 已经放进你的托盘`;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  });
});

const canTiltCards = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion;
if (canTiltCards) {
  document.querySelectorAll('.product').forEach(card => {
    let tiltFrame;

    card.addEventListener('pointermove', event => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      cancelAnimationFrame(tiltFrame);
      tiltFrame = requestAnimationFrame(() => {
        card.style.setProperty('--card-rotate-x', `${(-y * 12).toFixed(2)}deg`);
        card.style.setProperty('--card-rotate-y', `${(x * 12).toFixed(2)}deg`);
        card.classList.add('is-tilting');
      });
    });

    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(tiltFrame);
      card.style.setProperty('--card-rotate-x', '0deg');
      card.style.setProperty('--card-rotate-y', '0deg');
      card.classList.remove('is-tilting');
    });
  });
}

const canvas = document.querySelector('#liquid-canvas');
let animationFrame;
const blobs = [
  { x: .18, y: .24, r: .25, speed: .00018, phase: 0 },
  { x: .76, y: .32, r: .32, speed: .00013, phase: 2.1 },
  { x: .45, y: .78, r: .28, speed: .00016, phase: 4.2 }
];

function createLiquidTexture(width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const texture = document.createElement('canvas');
  texture.width = width * dpr;
  texture.height = height * dpr;
  const textureContext = texture.getContext('2d');
  textureContext.scale(dpr, dpr);

  const wash = textureContext.createLinearGradient(0, 0, width, height);
  wash.addColorStop(0, '#d9edff');
  wash.addColorStop(.48, '#d5ebfb');
  wash.addColorStop(1, '#cfe7f8');
  textureContext.fillStyle = wash;
  textureContext.fillRect(0, 0, width, height);

  const light = textureContext.createRadialGradient(width * .48, height * .12, 0, width * .48, height * .12, width * .58);
  light.addColorStop(0, 'rgba(255,255,255,.78)');
  light.addColorStop(.45, 'rgba(232,246,255,.34)');
  light.addColorStop(1, 'rgba(185,221,242,0)');
  textureContext.fillStyle = light;
  textureContext.fillRect(0, 0, width, height);

  const warmth = textureContext.createRadialGradient(width * .5, height * .82, 0, width * .5, height * .82, width * .4);
  warmth.addColorStop(0, 'rgba(255,239,206,.36)');
  warmth.addColorStop(1, 'rgba(255,239,206,0)');
  textureContext.fillStyle = warmth;
  textureContext.fillRect(0, 0, width, height);

  return texture.toDataURL('image/png');
}

function startCanvasFallback() {
  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0;
  let height = 0;

  function resizeCanvas() {
    const hero = document.querySelector('.hero');
    const bounds = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawLiquid(time) {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'screen';
    blobs.forEach((blob, index) => {
      const x = (blob.x + Math.sin(time * blob.speed + blob.phase) * .09) * width;
      const y = (blob.y + Math.cos(time * blob.speed * 1.25 + blob.phase) * .08) * height;
      const radius = blob.r * Math.max(width, height) * (1 + Math.sin(time * blob.speed + index) * .08);
      const gradient = ctx.createRadialGradient(x, y, radius * .05, x, y, radius);
      gradient.addColorStop(0, index === 1 ? 'rgba(255,255,255,.38)' : 'rgba(114,190,225,.24)');
      gradient.addColorStop(.58, index === 2 ? 'rgba(242,139,66,.11)' : 'rgba(255,255,255,.12)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
    animationFrame = requestAnimationFrame(drawLiquid);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  animationFrame = requestAnimationFrame(drawLiquid);
}

async function startInteractiveLiquid() {
  if (reduceMotion) return;
  try {
    const { default: LiquidBackground } = await import('https://cdn.jsdelivr.net/npm/threejs-components@0.0.30/build/backgrounds/liquid1.min.js');
    const hero = document.querySelector('.hero');
    const bounds = hero.getBoundingClientRect();
    const app = LiquidBackground(canvas);
    app.loadImage(createLiquidTexture(Math.round(bounds.width), Math.round(bounds.height)));
    app.liquidPlane.material.metalness = .28;
    app.liquidPlane.material.roughness = .52;
    app.liquidPlane.uniforms.displacementScale.value = 1.45;
    app.setRain(false);
    window.__penguinLiquidApp = app;
  } catch (error) {
    console.warn('WebGL liquid effect unavailable, using Canvas fallback.', error);
    startCanvasFallback();
  }
}

startInteractiveLiquid();

document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelAnimationFrame(animationFrame);
});
