/** What moves on a result card: the hero posed on a lit dais, numbers counting up, and sparks. */

const W = 160;
const H = 56;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function pose(canvas, renderer, { mood, hero, weapon, color }) {
  const scale = 4;
  canvas.width = W * scale;
  canvas.height = H * scale;
  const c = canvas.getContext("2d");
  const t0 = performance.now();
  const frame = (now) => {
    const t = still() ? 1 : (now - t0) / 1000;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.clearRect(0, 0, W, H);
    const lost = mood === "lost";
    const g = c.createRadialGradient(W / 2, H - 12, 2, W / 2, H - 12, 64);
    g.addColorStop(0, lost ? "rgba(255,77,109,.4)" : color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.globalAlpha = lost ? 1 : 0.55;
    c.fillRect(0, 0, W, H);
    if (!lost) {
      // Rays turning behind the winner.
      c.save();
      c.translate(W / 2, H - 20);
      c.rotate(t * 0.35);
      c.fillStyle = color;
      c.globalAlpha = 0.16;
      for (let i = 0; i < 9; i += 1) {
        const a = (i / 9) * Math.PI * 2;
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, 90, a, a + 0.3);
        c.fill();
      }
      c.restore();
    }
    c.globalAlpha = 1;
    c.fillStyle = "#2a3050";
    c.fillRect(W / 2 - 22, H - 9, 44, 5);
    c.fillStyle = "#4a548a";
    c.fillRect(W / 2 - 22, H - 9, 44, 1);
    c.fillStyle = "#1a1f36";
    c.fillRect(W / 2 - 28, H - 4, 56, 4);
    c.save();
    if (lost) c.filter = "grayscale(.9) brightness(.6)";
    const hop = mood === "won" && !still() ? Math.max(0, Math.sin(t * 5)) * 4 : 0;
    renderer.portrait(c, { hero, weapon, x: W / 2 - 6, y: H - 31 - hop + (lost ? 4 : 0), time: t, running: lost });
    c.restore();
    if (!lost) {
      for (let i = 0; i < 16; i += 1) {
        const k = (t * (0.25 + (i % 5) * 0.06) + i / 16) % 1;
        c.fillStyle = i % 3 ? color : "#ffffff";
        c.globalAlpha = 1 - k;
        c.fillRect(Math.round(12 + ((i * 53) % (W - 24))), Math.round(H - 4 - k * (H - 6)), 1 + (i % 2), 1 + (i % 2));
      }
      c.globalAlpha = 1;
    }
    if (canvas.isConnected && !still()) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function countUp(el, i) {
  const to = Number(el.dataset.count);
  if (still() || !Number.isFinite(to)) return;
  const final = el.textContent;
  const start = performance.now() + 200 + i * 400;
  el.textContent = "0";
  const step = (now) => {
    const k = Math.min(1, Math.max(0, now - start) / 900);
    el.textContent = k < 1 ? Math.round(to * (1 - (1 - k) ** 3)).toLocaleString("vi-VN") : final;
    if (k < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Bring a freshly opened card to life. */
export function settle(panel, renderer, options) {
  const canvas = panel.querySelector(".cast");
  if (canvas) pose(canvas, renderer, options);
  panel.querySelectorAll("[data-count]").forEach(countUp);
}
