// Rede de fundo compartilhada pelos dois sites. Todas as distâncias estão em px CSS.
(() => {
  const canvas = document.getElementById('network');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, active: false };
  const radius = 170, link = 130, turn = 2 * Math.PI;
  let width, height, spacing, columns, frame = 0;
  let accent = '', theme;
  const rows = new Map();

  function resize() {
    width = innerWidth;
    height = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    spacing = Math.max(width < 600 ? 92 : 108, Math.sqrt(width * height / 160));
    columns = Math.ceil(width / spacing) + 3;
    rows.clear();
  }

  // Mesma distribuição ao voltar para uma seção depois de rolar.
  function noise(x, y, seed) {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function createRow(row) {
    return Array.from({length: columns}, (_, i) => {
      const col = i - 1;
      return {
        baseX: spacing * (col + .6 * (noise(col, row, 1) - .5)),
        baseY: spacing * (row + .6 * (noise(col, row, 2) - .5)),
        phase: turn * noise(col, row, 3)
      };
    });
  }

  function line(a, b, alpha) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function draw(time) {
    const mode = document.documentElement.dataset.theme || 'dark';
    if (theme !== mode) {
      theme = mode;
      accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    }
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = ctx.fillStyle = accent;
    const top = scrollY;
    const first = Math.floor(top / spacing) - 2;
    const last = Math.ceil((top + height) / spacing) + 2;
    for (const row of rows.keys()) {
      if (row < first || row > last) rows.delete(row);
    }
    for (let row = first; row <= last; row++) {
      if (!rows.has(row)) rows.set(row, createRow(row));
      const points = rows.get(row);
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const angle = time * .0003 + p.phase;
        p.x = p.baseX + 5 * Math.sin(angle);
        p.y = p.baseY + 5 * Math.cos(angle) - top;
        const dx = p.x - pointer.x, dy = p.y - pointer.y;
        const dist = p.distance = pointer.active ? Math.hypot(dx, dy) : Infinity;
        if (dist < radius) {
          const weight = 1 - dist / radius;
          if (dist > 1) {
            p.x += dx / dist * weight * 26;
            p.y += dy / dist * weight * 26;
          }
          line(pointer, p, weight * .52);
        }
        ctx.globalAlpha = dist < radius ? .8 : .35;
        ctx.beginPath();
        ctx.arc(p.x, p.y, dist < radius ? 2 : 1.2, 0, turn);
        ctx.fill();

        // Só compara vizinhos já posicionados dentro do alcance possível.
        const reach = Math.ceil((link + 62) / spacing + .6);
        for (let r = Math.max(first, row - reach); r <= row; r++) {
          const neighbors = rows.get(r);
          const end = r === row ? i : Math.min(columns, i + reach + 1);
          for (let j = Math.max(0, i - reach); j < end; j++) {
            const q = neighbors[j];
            const x = p.x - q.x, y = p.y - q.y;
            if (Math.abs(x) >= link || Math.abs(y) >= link) continue;
            const distance = Math.hypot(x, y);
            if (distance >= link) continue;
            const near = Math.min(dist, q.distance) < 180;
            line(p, q, (1 - distance / link) * (near ? .42 : .13));
          }
        }
      }
    }
    frame = requestAnimationFrame(draw);
  }

  function track(point) {
    if (!point) return;
    pointer.x = point.clientX;
    pointer.y = point.clientY;
    pointer.active = true;
  }
  const release = () => { pointer.active = false; };
  const passive = {passive: true};
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch') track(e);
  }, passive);
  window.addEventListener('pointerout', e => {
    if (!e.relatedTarget && e.pointerType !== 'touch') release();
  }, passive);
  for (const name of ['touchstart', 'touchmove']) {
    window.addEventListener(name, e => track(e.touches[0]), passive);
  }
  for (const name of ['touchend', 'touchcancel', 'blur']) {
    window.addEventListener(name, release, passive);
  }
  function sync() {
    cancelAnimationFrame(frame);
    release();
    if (document.hidden || motion.matches) {
      ctx.clearRect(0, 0, width, height);
      return;
    }
    resize();
    frame = requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize, passive);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  sync();
})();
