// The four bosses as pixel art with a dark outline, so each reads against its own arena (the old
// ones were pale shapes that melted into the ice and the forge). All of it stays near the hit box.
//   ember  Hỏa Thần Lò Rèn   an iron furnace golem: fire in his belly, horns, a flame crest
//   frost  Vệ Binh Băng      a navy-armoured ice knight with crystal pauldrons and a cyan visor
//   storm  Ong Chúa Bão      a wasp queen with beating wings and lightning at her sting
//   core   Lõi Tối Thượng    a floating reactor: armour plates circle a watching eye
// Phase two (hp under half) makes the glow hotter; cracks and sparks show the damage.

const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function drawBossSprite(t, b, time) {
  const flash = b.flash > 0 && Math.floor(time * 30) % 2 === 0;
  const angry = b.phase === 2;
  const hurt = 1 - b.hp / b.maxHp;
  const c = (col) => (flash ? "#ffffff" : col);
  const part = t.sprite(b.x, b.y, b.w, b.facing);
  const draw = { ember, frost, storm, core }[b.id];
  if (draw) draw(t, part, b, time, c, flash, angry, hurt);
  else t.rect(b.x, b.y, b.w, b.h, "#ff00ff");
}

/** A rectangle with a 1px outline, a lit top and a shaded bottom, in sprite space. */
function slab(part, c, x, y, w, h, tone, ink) {
  part(x - 1, y - 1, w + 2, h + 2, c(ink));
  part(x, y, w, h, c(tone.mid));
  part(x, y, w, 1, c(tone.hi));
  if (h > 4) part(x, y + h - 1, w, 1, c(tone.lo));
}

function glowDisc(t, x, y, r, col, a, flash) {
  if (flash) return;
  t.ctx.globalAlpha = a;
  t.circle(x, y, r, col);
  t.ctx.globalAlpha = 1;
}

function sparks(t, part, b, time, n = 3) {
  for (let i = 0; i < n; i += 1) {
    const k = (time * 3 + i * 0.41) % 1;
    if (k < 0.3) part(Math.round(4 + hash(i + Math.floor(time * 3)) * (b.w - 8)), Math.round(4 + hash(i * 3) * 10 - k * 6), 1, 1, k < 0.12 ? "#ffffff" : "#ffb02e");
  }
}

// ---------------------------------------------------------------------------------- ember

const IRON = { lo: "#2a1c1a", mid: "#5a3f38", hi: "#9a7360" };

function ember(t, part, b, time, c, flash, angry, hurt) {
  const ink = "#140806";
  const fire = Math.floor(time * (angry ? 12 : 7)) % 2;
  const glow = c(fire ? "#ffe27a" : "#ffb02e");
  const hot = c(angry ? "#ff4a14" : "#ff7a1a");
  const step = b.state === "walk" || Math.abs(b.vx) > 1 ? Math.floor(time * 9) % 2 : 0;
  // flame crest and horns
  for (let i = 0; i < 3; i += 1) {
    const h = 2 + ((Math.floor(time * 10) + i * 2) % 3);
    part(8 + i * 3, -2 - h, 2, h + 1, hot);
    if (i === 1) part(11, -3 - h, 1, 2, glow);
  }
  part(3, -4, 4, 6, c(ink)); part(4, -3, 2, 4, hot);
  part(17, -4, 4, 6, c(ink)); part(18, -3, 2, 4, hot);
  // boots
  slab(part, c, 3, 23 + step, 8, 5 - step, IRON, ink);
  slab(part, c, 13, 24 - step, 8, 4 + step, IRON, ink);
  // body
  slab(part, c, 3, 9, 18, 15, IRON, ink);
  // furnace door with the fire inside
  part(7, 12, 10, 9, c(ink));
  part(8, 13, 8, 7, c("#7a1e08"));
  part(9, 14, 6, 5, hot);
  part(10, 15, 4, 3, glow);
  part(11, 12, 1, 9, c(ink)); part(13, 12, 1, 9, c(ink)); // grate bars
  glowDisc(t, b.x + b.w / 2, b.y + 17, 11, "#ff7a1a", angry ? 0.3 : 0.18, flash);
  // pauldrons with vents
  slab(part, c, -3, 8, 7, 8, IRON, ink);
  slab(part, c, 20, 8, 7, 8, IRON, ink);
  part(-1, 10, 3, 1, c(ink)); part(22, 10, 3, 1, c(ink));
  part(0, 12, 1, 1, hot); part(23, 12, 1, 1, hot);
  // hammer fist on the front arm
  slab(part, c, 21, 15, 6, 7, IRON, ink);
  part(22, 16, 4, 1, hot);
  // head and visor
  slab(part, c, 6, 0, 12, 9, IRON, ink);
  part(7, 4, 10, 3, c(ink));
  part(8, 5, 3, 1, glow); part(13, 5, 3, 1, glow);
  part(9, 7, 6, 1, c(ink));
  // cracks and sparks as he weakens
  if (hurt > 0.35) { part(5, 11, 1, 4, hot); part(6, 15, 2, 1, hot); part(17, 20, 1, 3, hot); }
  if (hurt > 0.6) sparks(t, part, b, time);
  // embers rising off him
  for (let i = 0; i < 3; i += 1) {
    const k = (time * 0.9 + i / 3) % 1;
    t.ctx.globalAlpha = 1 - k;
    part(Math.round(4 + i * 7 + Math.sin(time * 3 + i) * 2), Math.round(-6 - k * 14), 1, 1, glow);
  }
  t.ctx.globalAlpha = 1;
}

// ----------------------------------------------------------------------------------- frost

const NAVY = { lo: "#162a4e", mid: "#2f5a96", hi: "#6fa6dc" };

function frost(t, part, b, time, c, flash, angry, hurt) {
  const ink = "#08142a";
  const crouch = b.state === "dash" && b.step === 1 ? 3 : 0;
  const cyan = c(Math.floor(time * 8) % 2 ? "#5ff2ff" : "#b5fbff");
  const ice = c("#e6f6ff");
  const step = Math.abs(b.vx) > 1 ? Math.floor(time * 10) % 2 : 0;
  // cold mist at the feet
  if (!flash) { t.ctx.globalAlpha = 0.25; part(-2, 24, b.w + 4, 3, "#bff0ff"); t.ctx.globalAlpha = 1; }
  // boots
  slab(part, c, 3, 19 + step, 6, 7 - step, NAVY, ink);
  slab(part, c, 12, 20 - step, 6, 6 + step, NAVY, ink);
  part(3, 25, 6, 1, ice); part(12, 25, 6, 1, ice);
  // body with a crystal in the chest
  slab(part, c, 3, 8 + crouch, 16, 12, NAVY, ink);
  part(8, 11 + crouch, 6, 6, c(ink));
  part(9, 12 + crouch, 4, 4, cyan);
  part(10, 13 + crouch, 2, 2, "#ffffff");
  glowDisc(t, b.x + b.w / 2, b.y + 14 + crouch, 9, "#5ff2ff", angry ? 0.3 : 0.18, flash);
  // pauldrons with ice crystal spikes
  slab(part, c, -3, 5 + crouch, 7, 7, NAVY, ink);
  slab(part, c, 18, 5 + crouch, 7, 7, NAVY, ink);
  for (const [x, h] of [[-2, 5], [1, 7], [19, 7], [22, 5]]) { part(x - 1, 5 + crouch - h, 4, h, c(ink)); part(x, 5 + crouch - h + 1, 2, h - 1, ice); part(x, 5 + crouch - h + 1, 1, h - 1, cyan); }
  // helm with an icicle plume and a visor
  slab(part, c, 5, 0 + crouch, 12, 9, NAVY, ink);
  part(6, 4 + crouch, 10, 3, c(ink));
  part(7, 5 + crouch, 8, 1, cyan);
  for (const x of [8, 10, 12]) { part(x, -3 + crouch - (x === 10 ? 2 : 0), 2, 4 + (x === 10 ? 2 : 0), c(ink)); part(x, -2 + crouch - (x === 10 ? 2 : 0), 1, 3 + (x === 10 ? 2 : 0), ice); }
  // a lance of ice in the front hand
  part(18, 15 + crouch, 7, 3, c(ink)); part(19, 16 + crouch, 6, 1, ice);
  if (hurt > 0.4) { part(5, 10 + crouch, 1, 4, c(ink)); part(6, 14 + crouch, 2, 1, c(ink)); sparks(t, part, b, time, 2); }
  // glints
  for (let i = 0; i < 2; i += 1) { const k = (time * 1.3 + i * 0.5) % 1; if (k < 0.2) part(Math.round(2 + hash(i + 3) * 18), Math.round(2 + hash(i) * 20), 1, 1, "#ffffff"); }
}

// ----------------------------------------------------------------------------------- storm

function storm(t, part, b, time, c, flash, angry, hurt) {
  const ink = "#1a1030";
  const flap = Math.floor(time * (angry ? 34 : 24)) % 2;
  const yellow = c("#ffd23f");
  const dark = c("#3a2d63");
  // wings: translucent, with an outline
  t.ctx.globalAlpha = 0.65;
  for (const [x, w] of [[2, 11], [8, 10]]) {
    part(x - 1, flap ? -9 : -6, w + 2, 7, c(ink));
    part(x, flap ? -8 : -5, w, 5, c("#efe0ff"));
    part(x + 1, flap ? -8 : -5, w - 4, 1, "#ffffff");
  }
  t.ctx.globalAlpha = 1;
  // abdomen with stripes and a sting
  part(-2, 5, 20, 14, c(ink));
  part(-1, 6, 18, 12, yellow);
  part(-1, 6, 18, 2, c("#fff2a0"));
  for (const x of [3, 9]) part(x, 6, 3, 12, dark);
  part(-1, 16, 18, 2, c("#c79a1a"));
  part(-7, 10, 6, 4, c(ink)); part(-6, 11, 4, 2, dark); part(-9, 11, 3, 2, c("#ff5ad9"));
  // head with red eyes and mandibles
  part(15, 2, 10, 13, c(ink));
  part(16, 3, 8, 11, c("#8e5cd6"));
  part(16, 3, 8, 2, c("#c9a0ff"));
  part(19, 6, 4, 4, c("#ffffff")); part(21, 7, 2, 2, c(angry ? "#ff4d6d" : "#ff3b3b"));
  part(22, 12, 4, 2, c(ink));
  // antennae
  part(17, -1, 1, 3, c(ink)); part(22, -1, 1, 3, c(ink));
  // lightning at the sting, hotter in phase two
  if (!flash) {
    t.ctx.strokeStyle = Math.floor(time * 30) % 2 ? "#fff6a0" : "#8fd8ff";
    t.ctx.lineWidth = 1;
    t.ctx.beginPath();
    let x = b.facing >= 0 ? b.x - 9 : b.x + b.w + 9;
    let y = b.y + 12;
    t.ctx.moveTo(x - t.cam(), y);
    const n = angry ? 6 : 4;
    for (let i = 0; i < n; i += 1) { x += (b.facing >= 0 ? -1 : 1) * 3; y += (hash(Math.floor(time * 20) + i) - 0.5) * 8; t.ctx.lineTo(x - t.cam(), y); }
    t.ctx.stroke();
    glowDisc(t, b.x + b.w / 2, b.y + 10, 16, "#8fd8ff", angry ? 0.22 : 0.12, flash);
  }
  if (hurt > 0.4) sparks(t, part, b, time);
}

// ------------------------------------------------------------------------------------ core

function core(t, part, b, time, c, flash, angry, hurt) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const cam = t.cam();
  const ctx = t.ctx;
  const eye = c(angry ? "#ff4d6d" : "#4fd1c5");
  const body = angry ? "#5a1020" : "#1f2a36";
  const rim = angry ? "#a02a40" : "#3d566e";
  const spin = time * (angry ? 4 : 2);
  glowDisc(t, cx, cy, 26, angry ? "#ff4d6d" : "#4fd1c5", 0.12 + 0.05 * Math.sin(time * 5), flash);
  // far half of the orbit ring, behind the body
  ctx.lineWidth = 3;
  ctx.strokeStyle = c("#0a1018");
  ctx.beginPath(); ctx.ellipse(cx - cam, cy, 26, 9, spin, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = eye;
  ctx.beginPath(); ctx.ellipse(cx - cam, cy, 26, 9, spin, Math.PI, Math.PI * 2); ctx.stroke();
  // outer shell, rim light, plate seams
  t.circle(cx, cy, 20, c("#0a1018"));
  t.circle(cx, cy, 19, c(rim));
  t.circle(cx + 1, cy + 1, 17, c(body));
  t.circle(cx, cy, 14, c("#2f3e4e"));
  t.circle(cx, cy, 13, c("#0a1018"));
  t.circle(cx, cy, 12, c(angry ? "#3a0c18" : "#16212c"));
  for (let i = 0; i < 4; i += 1) { // plates orbiting the shell
    const a = spin * 0.6 + (i * Math.PI) / 2;
    const px = cx + Math.cos(a) * 17;
    const py = cy + Math.sin(a) * 17;
    t.rect(px - 3, py - 2, 6, 4, c("#0a1018"));
    t.rect(px - 2, py - 1, 4, 2, c(rim));
  }
  // the eye follows the hero's side
  const ex = cx + b.facing * 3;
  t.circle(ex, cy, 8, c("#0a1018"));
  t.circle(ex, cy, 7, eye);
  t.circle(ex + b.facing, cy, 3, c("#0a1018"));
  t.circle(ex + b.facing * 2, cy - 2, 1.5, "#ffffff");
  // near half of the orbit ring, in front
  ctx.lineWidth = 3;
  ctx.strokeStyle = c("#0a1018");
  ctx.beginPath(); ctx.ellipse(cx - cam, cy, 26, 9, spin, 0, Math.PI); ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = eye;
  ctx.beginPath(); ctx.ellipse(cx - cam, cy, 26, 9, spin, 0, Math.PI); ctx.stroke();
  if (hurt > 0.4) { t.rect(cx - 9, cy - 12, 1, 7, c("#0a1018")); t.rect(cx + 7, cy + 5, 1, 6, c("#0a1018")); }
  if (hurt > 0.6) sparks(t, part, b, time);
}
