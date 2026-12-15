const COLORS = ["#e0457b", "#f7a8c4", "#ffd1e0", "#ffffff", "#e2b07a", "#b0205a", "#ff8fb5"];

type P = { x: number; y: number; vx: number; vy: number; r: number; rot: number; vr: number; c: string; round: boolean };

export function fireConfetti(ms = 3200) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas.remove();
  ctx.scale(dpr, dpr);

  const parts: P[] = [];
  const burst = (ox: number, dir: number) => {
    for (let i = 0; i < 90; i++) {
      const a = (-Math.PI / 2) + dir * (0.15 + Math.random() * 0.75);
      const s = 9 + Math.random() * 13;
      parts.push({
        x: ox,
        y: h * 0.92,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        r: 4 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        round: Math.random() < 0.3,
      });
    }
  };
  burst(0, 1);
  burst(w, -1);

  const start = performance.now();
  const tick = (now: number) => {
    const t = now - start;
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.vy += 0.28;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t / ms);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.r / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      }
      ctx.restore();
    }
    if (t < ms) requestAnimationFrame(tick);
    else canvas.remove();
  };
  requestAnimationFrame(tick);
}
