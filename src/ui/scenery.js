/**
 * Stage backdrops and lighting, drawn in code in world pixels (320 × 192). Each stage has
 * distant, middle and near parallax layers so the play area reads in front of a place, and a
 * light pass that lets lava, shots and cores actually glow.
 */

import { ROWS, TILE, VIEW_H, VIEW_W } from "../core/constants.js";
import { T_HAZARD, T_SOLID } from "../core/level.js";

const TAU = Math.PI * 2;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** A repeatable pseudo-random number in 0..1 for decoration that must not flicker. */
const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

export function createScenery(ctx) {
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  function poly(points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(Math.round(x), Math.round(y)) : ctx.moveTo(Math.round(x), Math.round(y))));
    ctx.closePath();
    ctx.fill();
  }

  function glow(x, y, r, rgb, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /** Call `draw(x, index)` for every copy of a repeating layer that is on screen. */
  function repeat(offset, spacing, draw) {
    const first = Math.floor(offset / spacing) - 1;
    for (let i = first; i * spacing - offset < VIEW_W + spacing; i += 1) draw(Math.round(i * spacing - offset), i);
  }

  function band(y0, y1, top, bottom) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, VIEW_W, y1 - y0);
  }

  // ---------------------------------------------------------------- ember foundry

  function ember(camX, t) {
    // A volcano on the horizon, breathing smoke.
    const vx = 230 - camX * 0.04;
    glow(vx, 74, 60, "255,110,30", 0.5);
    poly([[vx - 110, 160], [vx - 18, 70], [vx - 7, 76], [vx + 6, 68], [vx + 18, 72], [vx + 118, 160]], "#2a0d10");
    poly([[vx - 18, 70], [vx - 7, 76], [vx + 6, 68], [vx + 18, 72], [vx + 4, 82], [vx + 9, 104], [vx - 1, 86], [vx - 12, 96], [vx - 8, 78]], "#ff6a1a");
    for (let i = 0; i < 6; i += 1) {
      const k = (t * 0.07 + i / 6) % 1;
      ctx.fillStyle = `rgba(60,24,26,${0.55 * (1 - k)})`;
      ctx.beginPath();
      ctx.arc(vx + k * 46 + Math.sin(i * 3) * 6, 66 - k * 58, 6 + k * 16, 0, TAU);
      ctx.fill();
    }
    // Far chimneys with furnace windows.
    repeat(camX * 0.2, 74, (x, i) => {
      const h = 58 + hash(i) * 44;
      box(x + 8, VIEW_H - h - 20, 13, h + 20, "#2b0f0f");
      box(x + 6, VIEW_H - h - 24, 17, 4, "#3d1613");
      box(x + 30, 132 - hash(i + 9) * 24, 36, 80, "#341211");
      for (let w = 0; w < 4; w += 1) if (hash(i * 7 + w) > 0.4) box(x + 35 + w * 7, 140, 3, 5, "#c4531c");
    });
    // Near gantries, with a crucible that pours now and then.
    repeat(camX * 0.45, 128, (x, i) => {
      box(x, 58, 128, 5, "#4a1a10");
      box(x, 58, 128, 1, "#8a3518");
      for (let k = 0; k < 8; k += 1) box(x + k * 16 + 4, 63, 2, 6, "#3a140d");
      box(x + 8, 63, 6, VIEW_H, "#3a140d");
      box(x + 8, 63, 1, VIEW_H, "#7a2c16");
      if (i % 2 === 0) {
        box(x + 70, 63, 1, 20, "#6b2a16");
        poly([[x + 58, 83], [x + 84, 83], [x + 79, 100], [x + 63, 100]], "#57200f");
        box(x + 58, 83, 26, 3, "#ffb02e");
        if ((t + i) % 5 < 2.2) {
          box(x + 70, 100, 2, VIEW_H - 100, "#ff8a1e");
          box(x + 70, 100, 1, VIEW_H - 100, "#ffe27a");
        }
        glow(x + 71, 86, 30, "255,140,40", 0.35);
      }
    });
    band(120, VIEW_H, "rgba(255,90,20,0)", "rgba(255,110,30,.45)");
    for (let i = 0; i < 26; i += 1) {
      const x = (hash(i) * VIEW_W + t * (4 + hash(i + 3) * 9)) % VIEW_W;
      const y = VIEW_H - ((t * (10 + hash(i + 5) * 26) + hash(i + 7) * VIEW_H) % VIEW_H);
      box(x, y, 1, 1 + (i % 3 === 0 ? 1 : 0), i % 2 ? "#ffd27a" : "#ff7a2a");
    }
  }

  // ---------------------------------------------------------------- frost summit

  function frost(camX, t) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const [y, rgb, speed] of [[30, "60,210,160", 0.35], [46, "120,160,255", -0.25]]) {
      for (let x = 0; x < VIEW_W; x += 4) {
        const wave = Math.sin(x / 38 + t * speed) * 10 + Math.sin(x / 17 - t * speed * 1.7) * 4;
        const g = ctx.createLinearGradient(0, y + wave - 18, 0, y + wave + 14);
        g.addColorStop(0, `rgba(${rgb},0)`);
        g.addColorStop(0.7, `rgba(${rgb},.2)`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x, y + wave - 18, 4, 32);
      }
    }
    ctx.restore();
    glow(258 - camX * 0.02, 34, 34, "220,240,255", 0.55);
    ctx.fillStyle = "#f4fbff";
    ctx.beginPath();
    ctx.arc(258 - camX * 0.02, 34, 10, 0, TAU);
    ctx.fill();
    repeat(camX * 0.12, 112, (x, i) => {
      const top = 62 + hash(i) * 34;
      const peak = x + 56;
      poly([[x - 16, 156], [peak, top], [x + 128, 156]], "#31548a");
      poly([[peak, top], [x + 128, 156], [peak + 12, 156]], "#24416f");
      poly([[peak, top], [peak + 19, top + 24], [peak + 10, top + 20], [peak + 2, top + 30], [peak - 7, top + 18], [peak - 16, top + 23]], "#b9d3ec");
    });
    band(116, 164, "rgba(150,190,235,0)", "rgba(150,190,235,.3)");
    repeat(camX * 0.45, 30, (x, i) => {
      const h = 30 + hash(i) * 36;
      const base = 180;
      for (let k = 0; k < 3; k += 1) {
        const y = base - h + k * h * 0.25;
        const half = 6 + k * 4;
        poly([[x + 15, y], [x + 15 - half, y + h * 0.36], [x + 15 + half, y + h * 0.36]], "#1b3b62");
        poly([[x + 15, y], [x + 15 - half * 0.5, y + h * 0.18], [x + 15 + 2, y + h * 0.14]], "#86abd0");
      }
      box(x + 14, base - 8, 2, 20, "#1f3d5e");
    });
    band(164, VIEW_H, "rgba(120,165,215,.2)", "rgba(120,165,215,.35)");
    for (let i = 0; i < 46; i += 1) {
      const near = i % 4 === 0;
      const x = (hash(i) * VIEW_W + Math.sin(t + i) * 8 - camX * (near ? 0.8 : 0.4)) % VIEW_W;
      const y = (t * (near ? 26 : 12) + hash(i + 2) * VIEW_H) % VIEW_H;
      box((x + VIEW_W) % VIEW_W, y, near ? 2 : 1, near ? 2 : 1, near ? "#ffffff" : "rgba(255,255,255,.6)");
    }
  }

  // ---------------------------------------------------------------- storm spire

  function storm(camX, t) {
    const flash = !calm() && Math.sin(t * 0.7) > 0.985;
    const cloudRow = (y, offset, color, rim, r) =>
      repeat(offset, r * 2.4, (x, i) => {
        for (const [dx, dy, k, c] of [[0, -1.5, 1, rim], [0, 0, 1, color], [r, 4, 0.8, color], [-r * 0.7, 6, 0.7, color]]) {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(x + dx, y + dy + hash(i) * 8, r * k, 0, TAU);
          ctx.fill();
        }
      });
    cloudRow(14, camX * 0.08 - t * 3, "#22183e", "#4b3a78", 24);
    if (flash) {
      let x = 60 + hash(Math.floor(t * 0.7)) * 200;
      ctx.strokeStyle = "#f1dcff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 20);
      for (let y = 36; y < 150; y += 16) {
        x += (hash(y + Math.floor(t)) - 0.5) * 30;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      glow(x, 80, 120, "200,160,255", 0.35);
    }
    repeat(camX * 0.18, 66, (x, i) => {
      const top = 78 + hash(i) * 56;
      box(x + 14, top, 24, VIEW_H - top, "#1c1438");
      box(x + 14, top, 24, 2, "#4a3a78");
      box(x + 24, top - 14, 2, 14, "#2d2154");
      if (Math.floor(t * 1.4 + i) % 2) box(x + 24, top - 16, 2, 2, "#ff4d6d");
      for (let k = 0; k < 14; k += 1) if (hash(i * 31 + k) > 0.66) box(x + 18 + (k % 3) * 6, top + 8 + Math.floor(k / 3) * 10, 2, 3, "#ffd23f");
    });
    cloudRow(166, camX * 0.3 - t * 7, "rgba(42,30,78,.45)", "rgba(96,76,150,.22)", 13);
    repeat(camX * 0.45, 150, (x) => {
      ctx.strokeStyle = "#171130";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 20, 72);
      ctx.quadraticCurveTo(x + 95, 104, x + 170, 72);
      for (let y = 72; y < VIEW_H; y += 16) {
        ctx.moveTo(x + 12, y);
        ctx.lineTo(x + 28, y + 16);
        ctx.moveTo(x + 28, y);
        ctx.lineTo(x + 12, y + 16);
        ctx.moveTo(x + 12, y);
        ctx.lineTo(x + 28, y);
      }
      ctx.stroke();
      box(x + 11, 70, 2, 122, "#2f2458");
      box(x + 27, 70, 2, 122, "#171130");
    });
    ctx.strokeStyle = "rgba(190,180,255,.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 44; i += 1) {
      const x = ((hash(i) * VIEW_W * 1.3 - t * 60 - camX * 0.6) % VIEW_W + VIEW_W) % VIEW_W;
      const y = (t * 210 + hash(i + 4) * VIEW_H) % VIEW_H;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 2, y + 7);
    }
    ctx.stroke();
  }

  // ---------------------------------------------------------------- core fortress

  function core(camX, t) {
    ctx.strokeStyle = "rgba(79,209,197,.14)";
    ctx.lineWidth = 1;
    repeat(camX * 0.1, 28, (x, i) => {
      for (let y = 8; y < VIEW_H; y += 32) {
        const oy = i % 2 ? 16 : 0;
        ctx.beginPath();
        for (let k = 0; k < 6; k += 1) ctx.lineTo(x + Math.cos((k / 6) * TAU) * 15, y + oy + Math.sin((k / 6) * TAU) * 15);
        ctx.closePath();
        ctx.stroke();
      }
    });
    // The reactor: rings turning around a light that beats slowly.
    const cx = 190 - camX * 0.04;
    glow(cx, 84, 90, "60,230,200", 0.26 + Math.sin(t * 1.6) * 0.06);
    for (const [r, w, speed, span] of [[62, 6, 0.12, 4.6], [46, 3, -0.22, 3.6], [30, 2, 0.4, 5.2]]) {
      ctx.strokeStyle = "#1b4a4d";
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(cx, 84, r, t * speed, t * speed + span);
      ctx.stroke();
      ctx.fillStyle = "#7ff7ea";
      ctx.fillRect(Math.round(cx + Math.cos(t * speed) * r) - 1, Math.round(84 + Math.sin(t * speed) * r) - 1, 3, 3);
    }
    repeat(camX * 0.45, 72, (x, i) => {
      box(x, 46, 24, VIEW_H, "#10282d");
      box(x, 46, 2, VIEW_H, "#2b6a69");
      box(x + 22, 46, 2, VIEW_H, "#081417");
      box(x - 3, 42, 30, 5, "#1b4146");
      for (let k = 0; k < 11; k += 1) {
        const on = hash(i * 13 + k + Math.floor(t * 2 + k * 0.7) * 0.37) > 0.55;
        box(x + 6, 54 + k * 12, 9, 2, "#06181a");
        if (on) box(x + 6 + (k % 3) * 3, 54 + k * 12, 3, 2, k % 4 === 0 ? "#ff4d6d" : "#4fd1c5");
      }
      const y = 46 + ((t * 40 + i * 47) % 140);
      box(x + 34, 46, 1, VIEW_H, "rgba(79,209,197,.18)");
      box(x + 33, y, 3, 8, "#7ff7ea");
    });
    band(140, VIEW_H, "rgba(30,160,150,0)", "rgba(30,160,150,.3)");
  }

  const STAGE = { ember, frost, storm, core };

  function backdrop(theme, id, camX, time) {
    band(0, VIEW_H, theme.sky[0], theme.sky[2]);
    ctx.save();
    STAGE[id]?.(camX, calm() ? 0 : time);
    ctx.restore();
  }

  /** Shade the buried part of the ground so the walkable edge stands out. */
  function depth(level, camX) {
    const first = Math.max(0, Math.floor(camX / TILE));
    const last = Math.min(level.cols - 1, Math.floor((camX + VIEW_W) / TILE));
    for (let col = first; col <= last; col += 1) {
      let buried = 0;
      for (let row = 0; row < ROWS; row += 1) {
        if (level.tile(col, row) !== T_SOLID) {
          buried = 0;
          continue;
        }
        if (buried) box(col * TILE - camX, row * TILE, TILE, TILE, `rgba(0,0,0,${Math.min(0.45, buried * 0.16)})`);
        buried += 1;
      }
    }
  }

  /** A soft shadow on the first floor under a body. */
  function shadow(level, body, camX) {
    const col = Math.floor((body.x + body.w / 2) / TILE);
    for (let row = Math.max(0, Math.floor((body.y + body.h - 1) / TILE)); row < ROWS; row += 1) {
      if (level.tile(col, row) !== T_SOLID) continue;
      const height = row * TILE - (body.y + body.h);
      if (height < -2 || height > 80) return;
      const k = 1 - Math.max(0, height) / 90;
      ctx.fillStyle = `rgba(0,0,0,${0.42 * k})`;
      ctx.beginPath();
      ctx.ellipse(body.x + body.w / 2 - camX, row * TILE + 1, (body.w / 2 + 2) * k, 2.2, 0, 0, TAU);
      ctx.fill();
      return;
    }
  }

  /** Additive light from everything that burns, flies or crackles. */
  function lights(game, hazardRgb, camX, time) {
    const t = calm() ? 0 : time;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const first = Math.max(0, Math.floor(camX / TILE));
    const last = Math.min(game.level.cols - 1, Math.floor((camX + VIEW_W) / TILE));
    for (let col = first; col <= last; col += 1) {
      for (let row = 1; row < ROWS; row += 1) {
        if (game.level.tile(col, row) === T_HAZARD && game.level.tile(col, row - 1) !== T_HAZARD) {
          glow(col * TILE + 8 - camX, row * TILE + 4, 18 + Math.sin(t * 3 + col) * 2, hazardRgb, 0.22);
        }
      }
    }
    for (const b of game.bullets) {
      if (!b.melee) glow(b.x + b.w / 2 - camX, b.y + b.h / 2, Math.max(12, b.w * 1.4), game.player?.hero === "lam" ? "63,245,200" : "255,200,80", 0.4);
    }
    for (const b of game.enemyBullets) glow(b.x + b.w / 2 - camX, b.y + b.h / 2, 13, "255,90,110", 0.38);
    const p = game.player;
    if (p?.alive) glow(p.x + p.w / 2 - camX, p.y + p.h / 2, p.chargeLevel ? 30 + p.chargeLevel * 6 : 20, p.chargeLevel ? "110,240,255" : "255,230,180", p.chargeLevel ? 0.35 : 0.12);
    if (game.boss?.hp > 0) glow(game.boss.x + game.boss.w / 2 - camX, game.boss.y + game.boss.h / 2, 40, hazardRgb, 0.2);
    ctx.restore();
  }

  return { backdrop, depth, shadow, lights };
}
