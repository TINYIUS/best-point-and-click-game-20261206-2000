// The painter: one canvas, everything drawn in code — the dusk sky,
// the sea, the cliff, the lighthouse, the hut, the keeper and the
// old man. No image files, no network: the picture is the program.

import { state } from './state.js';
import { VIEW, GROUND_Y, HOTSPOTS, NPC, HUT, LIGHTHOUSE, STRIP, DIALOGUE_BAR, WIN_BUTTON } from './world.js';
import { scatter } from './random.js';

const stars = scatter(11, 90, 0, 0, 1280, 260);
const sparkles = scatter(23, 60, 0, 320, 1280, 180);
const tufts = scatter(47, 70, 0, 522, 1280, 62);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

function drawSparkle(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

export function render(ctx) {
  const t = state.time;
  const lit = state.flags.lampLit ? 1 : 0;
  const W = VIEW.w;

  // ---- sky: dusk, warmer when the lamp is lit ----
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#232c52');
  sky.addColorStop(0.55, '#7a5a7d');
  sky.addColorStop(1, lit ? '#f2a95e' : '#e8915a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 330);

  // ---- low sun, setting over the sea ----
  const sunGlow = ctx.createRadialGradient(700, 150, 8, 700, 150, 130);
  sunGlow.addColorStop(0, 'rgba(255, 217, 160, 0.9)');
  sunGlow.addColorStop(1, 'rgba(255, 217, 160, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(560, 10, 280, 280);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(700, 150, 32, 0, Math.PI * 2);
  ctx.fill();

  // ---- stars, coming out as the light fades ----
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    ctx.globalAlpha = s.a * (0.5 + 0.5 * Math.sin(t * 1.3 + i));
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // ---- slow clouds ----
  ctx.fillStyle = 'rgba(230, 200, 220, 0.20)';
  for (let i = 0; i < 3; i++) {
    const cx = ((180 + i * 420 + t * 6) % 1500) - 120;
    const cy = 70 + i * 55;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 110, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 60, cy + 8, 80, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- sea, with a ship and its light ----
  const sea = ctx.createLinearGradient(0, 300, 0, 540);
  sea.addColorStop(0, '#2c5570');
  sea.addColorStop(1, '#1d3a4d');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, W, 240);
  ctx.strokeStyle = 'rgba(255, 220, 170, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 330 + i * 32;
    ctx.beginPath();
    ctx.moveTo(40 + (i % 2) * 60, y);
    ctx.lineTo(300 + (i % 3) * 120, y);
    ctx.stroke();
  }
  for (const s of sparkles) {
    ctx.globalAlpha = s.a * (0.4 + 0.6 * Math.abs(Math.sin(t + s.x)));
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(s.x, s.y, 3, 2);
  }
  ctx.globalAlpha = 1;
  // a small ship, waiting for the light
  ctx.fillStyle = '#16222e';
  ctx.beginPath();
  ctx.moveTo(150, 392); ctx.lineTo(250, 392); ctx.lineTo(235, 408); ctx.lineTo(165, 408);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(196, 352, 6, 40);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath(); ctx.arc(199, 348, 4, 0, Math.PI * 2); ctx.fill();

  // ---- the headland: grass on top, rock below ----
  ctx.fillStyle = '#3d5a3a';
  ctx.beginPath();
  ctx.moveTo(0, 548); ctx.lineTo(700, 532); ctx.lineTo(1280, 508);
  ctx.lineTo(1280, 600); ctx.lineTo(0, 600); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c4630';
  ctx.fillRect(0, 588, W, 12);
  ctx.strokeStyle = '#2c4630';
  ctx.lineWidth = 3;
  for (const p of tufts) {
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + 8);
    ctx.lineTo(p.x - 3, p.y - 4);
    ctx.moveTo(p.x, p.y + 8);
    ctx.lineTo(p.x + 3, p.y - 4);
    ctx.stroke();
  }

  drawLighthouse(ctx, t, lit);
  drawHut(ctx, t);
  drawBarrel(ctx);
  drawChest(ctx);
  drawMarlow(ctx, t);
  drawPip(ctx, t);
  drawHotspotShimmer(ctx, t);
  drawTitle(ctx);
  drawDialogueBar(ctx);
  drawInventory(ctx);
  if (state.won) drawWinOverlay(ctx, t);
}

function drawLighthouse(ctx, t, lit) {
  const L = LIGHTHOUSE;
  // tower: tapered, red and white bands
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(L.baseX, L.baseY); ctx.lineTo(L.baseX + L.baseW, L.baseY);
  ctx.lineTo(1100, 204); ctx.lineTo(1004, 204); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b8452f';
  for (const [y0, y1] of [[500, 540], [380, 420], [260, 300]]) {
    const w0 = 130 - ((600 - y0) / 396) * 26;
    const w1 = 130 - ((600 - y1) / 396) * 26;
    const x0 = 1055 - w0 / 2;
    const x1 = 1055 - w1 / 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0); ctx.lineTo(x0 + w0, y0);
    ctx.lineTo(x1 + w1, y1); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill();
  }
  // gallery
  ctx.fillStyle = '#2b2f3a';
  ctx.fillRect(992, 196, 124, 12);
  ctx.strokeStyle = '#2b2f3a';
  ctx.lineWidth = 3;
  for (let x = 996; x <= 1112; x += 14) {
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x, 182); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(992, 182); ctx.lineTo(1116, 182); ctx.stroke();
  // lamp room: glass, frame, dome
  const glass = lit ? '#ffe9a8' : '#9fb4c4';
  ctx.fillStyle = glass;
  ctx.fillRect(1008, 112, 88, 70);
  ctx.strokeStyle = '#2b2f3a';
  ctx.lineWidth = 5;
  ctx.strokeRect(1008, 112, 88, 70);
  ctx.beginPath(); ctx.moveTo(1052, 112); ctx.lineTo(1052, 182); ctx.stroke();
  ctx.fillStyle = '#2b2f3a';
  ctx.beginPath();
  ctx.moveTo(1000, 112); ctx.quadraticCurveTo(1052, 62, 1104, 112); ctx.closePath(); ctx.fill();
  ctx.fillRect(1048, 58, 8, 14);
  if (lit) {
    const glow = ctx.createRadialGradient(1052, 147, 6, 1052, 147, 150);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.85)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(902, -3, 300, 300);
    // the beam, sweeping the sea
    const a = state.beamAngle;
    ctx.save();
    ctx.translate(1052, 147);
    ctx.rotate(a);
    const beam = ctx.createLinearGradient(0, 0, 760, 0);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(760, -90); ctx.lineTo(760, 90); ctx.lineTo(0, 14);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawHut(ctx, t) {
  const H = HUT;
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(H.x, 470, H.w, 130);
  ctx.fillStyle = '#5d3a20';
  ctx.beginPath();
  ctx.moveTo(H.x - 20, 470); ctx.lineTo(H.x + H.w + 20, 470);
  ctx.lineTo(H.x + H.w - 20, 420); ctx.lineTo(H.x + 20, 420); ctx.closePath(); ctx.fill();
  // warm window
  const wg = ctx.createRadialGradient(128, 528, 4, 128, 528, 70);
  wg.addColorStop(0, 'rgba(255, 210, 122, 0.8)');
  wg.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = wg;
  ctx.fillRect(58, 458, 140, 140);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(100, 500, 56, 56);
  ctx.strokeStyle = '#5d3a20';
  ctx.lineWidth = 4;
  ctx.strokeRect(100, 500, 56, 56);
  ctx.beginPath(); ctx.moveTo(128, 500); ctx.lineTo(128, 556); ctx.moveTo(100, 528); ctx.lineTo(156, 528); ctx.stroke();
  // door
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(200, 520, 50, 80);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath(); ctx.arc(242, 562, 4, 0, Math.PI * 2); ctx.fill();
  // chimney smoke
  ctx.fillStyle = 'rgba(220, 220, 230, 0.35)';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.25 + i / 3) % 1;
    ctx.beginPath();
    ctx.arc(252 + Math.sin(ph * 9) * 8, 396 - ph * 70, 7 + ph * 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBarrel(ctx) {
  const oiled = state.flags.oil;
  ctx.fillStyle = '#8a6238';
  roundRect(ctx, 330, 498, 92, 102, 10);
  ctx.fill();
  ctx.strokeStyle = '#5d3a20';
  ctx.lineWidth = 3;
  for (const x of [352, 376, 400]) {
    ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x, 598); ctx.stroke();
  }
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(330, 520); ctx.lineTo(422, 520); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(330, 572); ctx.lineTo(422, 572); ctx.stroke();
  ctx.fillStyle = oiled ? '#3a6a8a' : '#c98a2e';
  ctx.beginPath(); ctx.ellipse(376, 502, 42, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (!oiled) drawSparkle(ctx, 404, 488, 7, 0.7 + 0.3 * Math.sin(state.time * 3));
}

function drawChest(ctx) {
  const open = state.flags.chestOpen;
  ctx.fillStyle = '#6a4a22';
  ctx.fillRect(596, 540, 128, 60);
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(596, 520, 128, 24);
  ctx.strokeStyle = '#d8a83c';
  ctx.lineWidth = 4;
  ctx.strokeRect(596, 540, 128, 60);
  ctx.beginPath(); ctx.moveTo(660, 520); ctx.lineTo(660, 600); ctx.stroke();
  if (open) {
    const glow = ctx.createRadialGradient(660, 540, 4, 660, 540, 80);
    glow.addColorStop(0, 'rgba(255, 210, 122, 0.8)');
    glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(580, 460, 160, 140);
    ctx.save();
    ctx.translate(596, 520);
    ctx.rotate(-1.1);
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(0, -24, 128, 24);
    ctx.restore();
  } else {
    ctx.fillStyle = '#d8a83c';
    ctx.beginPath(); ctx.arc(660, 540, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath(); ctx.arc(660, 540, 4, 0, Math.PI * 2); ctx.fill();
    drawSparkle(ctx, 724, 512, 7, 0.7 + 0.3 * Math.sin(state.time * 3 + 1));
  }
}

function drawMarlow(ctx, t) {
  const x = NPC.x + NPC.w / 2;
  const feet = GROUND_Y;
  ctx.fillStyle = '#2e3a5c';
  ctx.beginPath();
  ctx.moveTo(x - 26, feet); ctx.lineTo(x - 18, feet - 92); ctx.lineTo(x + 18, feet - 92); ctx.lineTo(x + 26, feet);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(x, feet - 106, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(x - 13, feet - 100); ctx.lineTo(x + 13, feet - 100);
  ctx.lineTo(x, feet - 74); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath(); ctx.ellipse(x, feet - 118, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 12, feet - 136, 24, 18);
  // his little lantern, always lit
  const lg = ctx.createRadialGradient(x + 34, feet - 52, 2, x + 34, feet - 52, 26);
  lg.addColorStop(0, 'rgba(255, 210, 122, 0.9)');
  lg.addColorStop(1, 'rgba(255, 210, 122, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(x + 8, feet - 78, 52, 52);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath(); ctx.arc(x + 34, feet - 52, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2e3a5c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 18, feet - 84); ctx.lineTo(x + 30, feet - 58); ctx.stroke();
}

function drawPip(ctx, t) {
  const pip = state.pip;
  const bob = pip.walking ? Math.abs(Math.sin(pip.bob)) * 4 : Math.sin(t * 2) * 1.5;
  const swing = pip.walking ? Math.sin(pip.bob) * 9 : 0;
  ctx.save();
  ctx.translate(pip.x, GROUND_Y - bob);
  ctx.scale(pip.facing, 1);
  // legs
  ctx.strokeStyle = '#2b2f3a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-8 + swing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(8 - swing, 0); ctx.stroke();
  // coat
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(-16, -96); ctx.lineTo(16, -96); ctx.lineTo(20, -50); ctx.lineTo(-20, -50);
  ctx.closePath(); ctx.fill();
  // arm
  ctx.strokeStyle = '#2e7f7a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(12, -88); ctx.lineTo(22, -62); ctx.stroke();
  // head and hair
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -110, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath(); ctx.arc(0, -114, 14, Math.PI, Math.PI * 2); ctx.fill();
  // red scarf, fluttering behind
  ctx.fillStyle = '#c23b2e';
  ctx.fillRect(-14, -98, 28, 9);
  const flutter = Math.sin(t * 5) * 4;
  ctx.beginPath();
  ctx.moveTo(-12, -96); ctx.lineTo(-34 - flutter, -90 + flutter);
  ctx.lineTo(-34 - flutter, -82 + flutter); ctx.lineTo(-12, -89);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawHotspotShimmer(ctx, t) {
  for (let i = 0; i < HOTSPOTS.length; i++) {
    const h = HOTSPOTS[i];
    const hovered = state.hover === h.id;
    const a = hovered ? 0.85 : 0.22 + 0.12 * Math.sin(t * 2 + i * 1.7);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = hovered ? 3 : 2;
    roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 12);
    ctx.stroke();
    ctx.restore();
    drawSparkle(ctx, h.x + h.w - 4, h.y + 2, 6, hovered ? 1 : 0.5 + 0.3 * Math.sin(t * 3 + i));
  }
  if (state.hover === 'marlow') {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 3;
    roundRect(ctx, NPC.x - 6, NPC.y - 6, NPC.w + 12, NPC.h + 12, 12);
    ctx.stroke();
    ctx.restore();
  }
}

function drawTitle(ctx) {
  ctx.save();
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#ffe9c0';
  ctx.fillText("The Lantern Keeper's Hut", 24, 40);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255, 233, 192, 0.85)';
  ctx.fillText('Relight the lamp before nightfall. Click to walk, click again to use.', 24, 64);
  ctx.restore();
}

function drawDialogueBar(ctx) {
  const b = DIALOGUE_BAR;
  ctx.fillStyle = 'rgba(10, 14, 28, 0.88)';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 233, 168, 0.35)';
  ctx.lineWidth = 1;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffcf7a';
  ctx.fillText(`${state.dialogue.speaker}:`, b.x + 16, b.y + 21);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#f4f1e8';
  const lines = wrapText(ctx, state.dialogue.text, b.w - 150);
  lines.forEach((line, i) => ctx.fillText(line, b.x + 120, b.y + 21 + i * 19));
  if (state.muted) {
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(244, 241, 232, 0.6)';
    ctx.textAlign = 'right';
    ctx.fillText('muted (M)', b.x + b.w - 12, b.y + 21);
    ctx.textAlign = 'left';
  }
}

function drawItemIcon(ctx, id, cx, cy) {
  if (id === 'key') {
    ctx.strokeStyle = '#d8a83c';
    ctx.fillStyle = '#d8a83c';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx - 10, cy - 8, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 2, cy - 4); ctx.lineTo(cx + 16, cy + 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 10, cy + 4); ctx.lineTo(cx + 14, cy + 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 16, cy + 10); ctx.lineTo(cx + 20, cy + 18); ctx.stroke();
  } else if (id === 'flask') {
    const oiled = state.flags.oil;
    ctx.fillStyle = oiled ? '#c98a2e' : '#9fb4c4';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 18); ctx.lineTo(cx + 4, cy - 18); ctx.lineTo(cx + 4, cy - 8);
    ctx.quadraticCurveTo(cx + 14, cy + 2, cx + 12, cy + 12);
    ctx.quadraticCurveTo(cx, cy + 22, cx - 12, cy + 12);
    ctx.quadraticCurveTo(cx - 14, cy + 2, cx - 4, cy - 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d3a20';
    ctx.fillRect(cx - 6, cy - 22, 12, 6);
  } else if (id === 'sunstone') {
    ctx.fillStyle = '#e8703a';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18); ctx.lineTo(cx + 14, cy - 4); ctx.lineTo(cx + 8, cy + 16);
    ctx.lineTo(cx - 8, cy + 16); ctx.lineTo(cx - 14, cy - 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18); ctx.lineTo(cx + 14, cy - 4); ctx.lineTo(cx, cy - 2); ctx.lineTo(cx - 14, cy - 4);
    ctx.closePath(); ctx.fill();
  }
}

function drawInventory(ctx) {
  ctx.fillStyle = 'rgba(10, 14, 28, 0.75)';
  roundRect(ctx, STRIP.x - 8, STRIP.y - 6, 1248 + 16, STRIP.h + 12, 10);
  ctx.fill();
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(244, 241, 232, 0.75)';
  ctx.fillText('Inventory — click an item, then a hotspot  ·  1/2/3 select · Esc put away', 260, STRIP.y + 40);
  for (let i = 0; i < state.inventory.length; i++) {
    const item = state.inventory[i];
    const sx = STRIP.x + i * (STRIP.slot + STRIP.gap);
    const sy = STRIP.y + (state.selected === item.id ? -4 : 0);
    ctx.fillStyle = state.selected === item.id ? '#3a2f16' : '#1d2742';
    roundRect(ctx, sx, sy, STRIP.slot, STRIP.slot, 10);
    ctx.fill();
    ctx.strokeStyle = state.selected === item.id ? '#ffcf7a' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = state.selected === item.id ? 3 : 1;
    roundRect(ctx, sx, sy, STRIP.slot, STRIP.slot, 10);
    ctx.stroke();
    drawItemIcon(ctx, item.id, sx + STRIP.slot / 2, sy + 26);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#f4f1e8';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, sx + STRIP.slot / 2, sy + STRIP.slot - 8);
    ctx.textAlign = 'left';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(244, 241, 232, 0.55)';
    ctx.fillText(String(i + 1), sx + 6, sy + 14);
  }
}

function drawWinOverlay(ctx, t) {
  if (state.time - state.winAt < 1.0) return;
  ctx.fillStyle = 'rgba(8, 10, 22, 0.45)';
  ctx.fillRect(0, 0, VIEW.w, 600);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(255, 210, 122, 0.9)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('THE LIGHT IS BACK!', VIEW.w / 2, 300);
  ctx.shadowBlur = 0;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#f4f1e8';
  ctx.fillText('The beam walks the sea, and the ships will see us tonight.', VIEW.w / 2, 340);
  ctx.fillText('Pip is a keeper now. Thanks for playing!', VIEW.w / 2, 368);
  ctx.restore();
  ctx.fillStyle = '#ffcf7a';
  roundRect(ctx, WIN_BUTTON.x, WIN_BUTTON.y, WIN_BUTTON.w, WIN_BUTTON.h, 12);
  ctx.fill();
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillStyle = '#241a08';
  ctx.textAlign = 'center';
  ctx.fillText('Play again  (R)', WIN_BUTTON.x + WIN_BUTTON.w / 2, WIN_BUTTON.y + 35);
  ctx.textAlign = 'left';
}
