const canvas = document.querySelector('#space');
const ctx = canvas.getContext('2d');
const motion = { x: 0, y: 0, tx: 0, ty: 0 };
let width, height, dpr;

const points = Array.from({ length: 154 }, (_, i) => {
  const theta = Math.acos(2 * Math.random() - 1);
  const phi = Math.random() * Math.PI * 2;
  const r = 240 + Math.random() * 90;
  return {
    x: r * Math.sin(theta) * Math.cos(phi),
    y: r * Math.cos(theta),
    z: r * Math.sin(theta) * Math.sin(phi),
    size: Math.random() * 1.3 + .25,
    hue: i % 5 === 0 ? 73 : i % 3 === 0 ? 199 : 274
  };
});

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function project(p, angle) {
  const a = angle + motion.x * .0007;
  const ca = Math.cos(a), sa = Math.sin(a);
  const cb = Math.cos(angle * .56 + motion.y * .0008), sb = Math.sin(angle * .56 + motion.y * .0008);
  const x = p.x * ca - p.z * sa;
  const z = p.x * sa + p.z * ca;
  const y = p.y * cb - z * sb;
  const zz = p.y * sb + z * cb;
  const scale = 620 / (620 + zz);
  return { x: x * scale + width * .76, y: y * scale + height * .45, z: zz, scale };
}

function render(now) {
  motion.x += (motion.tx - motion.x) * .03;
  motion.y += (motion.ty - motion.y) * .03;
  ctx.clearRect(0, 0, width, height);
  const t = now * .00022;
  const visible = points.map(p => ({ ...project(p, t), p })).filter(p => p.x > width * .40 && p.x < width + 20 && p.y > -10 && p.y < height + 10);
  for (let i = 0; i < visible.length; i++) {
    for (let j = i + 1; j < visible.length; j++) {
      const a = visible[i], b = visible[j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 78 && Math.abs(a.z - b.z) < 95) {
        ctx.beginPath();
        ctx.strokeStyle = `hsla(${a.p.hue}, 94%, 72%, ${.17 * (1 - distance / 78)})`;
        ctx.lineWidth = .55;
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
  }
  visible.sort((a, b) => a.z - b.z).forEach(({ x, y, scale, p }) => {
    const size = p.size * scale;
    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue}, 100%, 79%, ${Math.min(.9, .36 + scale * .55)})`;
    ctx.shadowBlur = 9 * scale;
    ctx.shadowColor = `hsl(${p.hue}, 100%, 70%)`;
    ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
  });
  ctx.shadowBlur = 0;
  requestAnimationFrame(render);
}

window.addEventListener('resize', resize);
window.addEventListener('pointermove', (event) => {
  motion.tx = (event.clientX / width - .5) * 160;
  motion.ty = (event.clientY / height - .5) * 100;
});

document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - .5;
    const y = (e.clientY - rect.top) / rect.height - .5;
    card.style.transform = `perspective(850px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});

document.querySelector('#sound').addEventListener('click', (event) => {
  event.currentTarget.classList.toggle('playing');
});

resize();
requestAnimationFrame(render);
