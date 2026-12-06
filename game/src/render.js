// Warung Senja — the painter. Every scene is drawn in code on one canvas: dusk
// skies, a wooden warung, a warm kitchen, a moonlit garden. No images are loaded.
import { VIEW_W, VIEW_H, INV_H, DLG_H, PALETTE, ITEMS, SCENE_NAMES, objectiveFor } from './config.js';
import { hotspotsFor } from './world.js';
import { mulberry32 } from './random.js';

const rng = mulberry32(20261206);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, top, mid, low, stars) {
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 560);
  if (stars) {
    ctx.fillStyle = 'rgba(255,255,240,0.85)';
    for (let i = 0; i < 70; i++) {
      const x = rng() * VIEW_W;
      const y = rng() * 220;
      ctx.globalAlpha = 0.25 + rng() * 0.6;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}

function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(255,244,200,0.55)');
  g.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210,190,140,0.7)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
}

function stringLights(ctx, y, lit) {
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, y - 18);
  ctx.quadraticCurveTo(VIEW_W / 2, y + 26, VIEW_W, y - 18);
  ctx.stroke();
  const colors = ['#ff5a3c', '#ffc46b', '#7ddb8a', '#6bb8ff', '#ff8fd1'];
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const x = t * VIEW_W;
    const yy = y - 18 + Math.sin(t * Math.PI) * 26 + 8;
    if (lit) {
      const g = ctx.createRadialGradient(x, yy, 1, x, yy, 16);
      g.addColorStop(0, colors[i % colors.length]);
      g.addColorStop(1, 'rgba(255,180,80,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, yy, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(x, yy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lantern(ctx, x, y, s, lit) {
  if (lit) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, 70 * s);
    g.addColorStop(0, 'rgba(255,196,107,0.5)');
    g.addColorStop(1, 'rgba(255,196,107,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 70 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a2f1d';
  ctx.fillRect(x - 14 * s, y - 34 * s, 28 * s, 6 * s);
  ctx.fillRect(x - 14 * s, y + 28 * s, 28 * s, 6 * s);
  ctx.fillStyle = lit ? '#ff5a3c' : '#a34a38';
  ctx.beginPath();
  ctx.ellipse(x, y, 22 * s, 30 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#ffd98a' : '#7a3524';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y + i * 10 * s, 20 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 34 * s);
  ctx.lineTo(x, y - 52 * s);
  ctx.stroke();
}

// ---- Characters ----------------------------------------------------------
// Laras: 17, hair in a bun, teal kebaya top, batik sarong. Drawn as a readable
// silhouette with a few warm details; she bobs and swings her legs while walking.
export function drawLaras(ctx, x, y, facing, walking, t, scale = 1) {
  const bob = walking ? Math.sin(t * 0.012) * 3 : Math.sin(t * 0.002) * 1;
  const legSwing = walking ? Math.sin(t * 0.012) * 7 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing * scale, scale);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2 - bob, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs / sarong
  ctx.fillStyle = '#7a2e4d';
  ctx.beginPath();
  ctx.moveTo(-12, -52);
  ctx.lineTo(12, -52);
  ctx.lineTo(10 + legSwing * 0.4, -4);
  ctx.lineTo(-10 + legSwing * 0.4, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-12, -30, 24, 3);
  // feet
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-11 + legSwing, -6, 9, 5);
  ctx.fillRect(2 - legSwing, -6, 9, 5);
  // torso: teal kebaya
  ctx.fillStyle = '#1f7a6e';
  ctx.beginPath();
  ctx.moveTo(-13, -96);
  ctx.quadraticCurveTo(0, -104, 13, -96);
  ctx.lineTo(11, -52);
  ctx.lineTo(-11, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.moveTo(-4, -96);
  ctx.lineTo(4, -96);
  ctx.lineTo(2, -76);
  ctx.lineTo(-2, -76);
  ctx.closePath();
  ctx.fill();
  // arms
  ctx.strokeStyle = '#1f7a6e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const armSwing = walking ? Math.sin(t * 0.012) * 5 : 0;
  ctx.beginPath();
  ctx.moveTo(-11, -92);
  ctx.lineTo(-17, -62 + armSwing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(11, -92);
  ctx.lineTo(17, -62 - armSwing);
  ctx.stroke();
  // head + bun
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -112, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(0, -114, 13.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -126, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-3, -129, 6, 3);
  ctx.restore();
}

// Pak Darmo: seated old man, white shirt, sarong, peci cap.
function drawDarmo(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // seated body
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.moveTo(-20, -58);
  ctx.quadraticCurveTo(0, -66, 20, -58);
  ctx.lineTo(18, -8);
  ctx.lineTo(-18, -8);
  ctx.closePath();
  ctx.fill();
  // sarong over legs
  ctx.fillStyle = '#3d5a80';
  ctx.beginPath();
  ctx.ellipse(0, -4, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // arm resting on the table
  ctx.strokeStyle = '#f2e3c6';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -52);
  ctx.lineTo(34, -38);
  ctx.stroke();
  // head
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath();
  ctx.arc(0, -72, 14, 0, Math.PI * 2);
  ctx.fill();
  // white moustache + peci
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(-8, -66, 16, 4);
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(0, -80, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, -82, 28, 5);
  // gentle breathing
  const breathe = Math.sin(t * 0.002) * 1.5;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.ellipse(0, -40 + breathe, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Mochi: orange tabby cat, curled on a cushion (or sitting up after being fed).
function drawMochi(ctx, x, y, fed, t) {
  ctx.save();
  ctx.translate(x, y);
  const tail = Math.sin(t * 0.003) * 4;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // cushion
  ctx.fillStyle = '#8a2f3d';
  rr(ctx, -42, -8, 84, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-42, -2, 84, 3);
  // tail
  ctx.strokeStyle = '#d98a3d';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, -6);
  ctx.quadraticCurveTo(-44, -18, -34 + tail, -30);
  ctx.stroke();
  // body
  ctx.fillStyle = '#d98a3d';
  ctx.beginPath();
  ctx.ellipse(0, -14, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a86428';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 10 - 3, -26);
    ctx.lineTo(i * 10 + 3, -6);
    ctx.stroke();
  }
  // head
  ctx.fillStyle = '#d98a3d';
  ctx.beginPath();
  ctx.arc(24, -22, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -30);
  ctx.lineTo(18, -38);
  ctx.lineTo(23, -31);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(26, -32);
  ctx.lineTo(29, -39);
  ctx.lineTo(32, -31);
  ctx.closePath();
  ctx.fill();
  if (fed) {
    // sitting up, alert, eyes open
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(28, -24, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // asleep: closed eye line
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(25, -24);
    ctx.lineTo(31, -24);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- Scenes ---------------------------------------------------------------

function drawWarung(ctx, state, t) {
  sky(ctx, PALETTE.duskSkyTop, PALETTE.duskSkyMid, PALETTE.duskSkyLow, true);
  // low sun
  const sg = ctx.createRadialGradient(1050, 330, 10, 1050, 330, 130);
  sg.addColorStop(0, 'rgba(255,190,110,0.9)');
  sg.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(1050, 330, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1050, 330, 34, 0, Math.PI * 2);
  ctx.fill();
  // distant rooftops
  ctx.fillStyle = '#3a2a4a';
  for (let i = 0; i < 9; i++) {
    const x = i * 150 - 20;
    ctx.beginPath();
    ctx.moveTo(x, 430);
    ctx.lineTo(x + 40, 380);
    ctx.lineTo(x + 110, 380);
    ctx.lineTo(x + 150, 430);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,196,107,0.8)';
  for (let i = 0; i < 12; i++) ctx.fillRect(60 + i * 105, 398, 10, 12);
  // street
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(0, 430, VIEW_W, 130);
  ctx.fillStyle = '#5a483a';
  ctx.fillRect(0, 430, VIEW_W, 8);
  ctx.strokeStyle = 'rgba(242,227,198,0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 30]);
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.lineTo(VIEW_W, 500);
  ctx.stroke();
  ctx.setLineDash([]);
  // stall: posts + counter + awning
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(150, 250, 16, 210);
  ctx.fillRect(560, 250, 16, 210);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(140, 380, 446, 80);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(140, 380, 446, 10);
  ctx.fillStyle = PALETTE.woodDark;
  for (let i = 0; i < 6; i++) ctx.fillRect(160 + i * 72, 392, 4, 60);
  // awning stripes
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningRed : PALETTE.awningCream;
    ctx.beginPath();
    ctx.moveTo(130 + i * 48, 250);
    ctx.lineTo(178 + i * 48, 250);
    ctx.lineTo(188 + i * 48, 300);
    ctx.lineTo(140 + i * 48, 300);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(128, 244, 470, 10);
  // menu board on the stall
  ctx.fillStyle = '#2e2118';
  rr(ctx, 480, 262, 150, 88, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(486, 268, 138, 76);
  ctx.fillStyle = '#f2e3c6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MENU', 555, 292);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Nasi Senja — habis', 555, 314);
  ctx.fillText('Kopi Tubruk — 5rb', 555, 334);
  // radio on the counter
  ctx.fillStyle = '#6b4a2f';
  rr(ctx, 168, 336, 84, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#f2d38a';
  ctx.beginPath();
  ctx.arc(190, 358, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(214, 350, 26, 16);
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(240, 340);
  ctx.lineTo(258, 312);
  ctx.stroke();
  // table + Darmo (right side)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(905, 430, 90, 12);
  ctx.fillRect(940, 442, 14, 60);
  ctx.fillRect(890, 496, 120, 8);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(905, 430, 90, 6);
  // plate + cup on the table
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.ellipse(930, 428, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8452f';
  ctx.fillRect(962, 414, 12, 14);
  drawDarmo(ctx, 950, 500, t);
  // hanging lantern over the stall
  lantern(ctx, 665, 210, 1, state.flags.lanternsLit || !state.flags.served);
  stringLights(ctx, 120, true);
  // cat on its cushion, left of the stall
  drawMochi(ctx, 330, 505, state.flags.fedCat, t);
  // banana tree at the far right edge
  ctx.strokeStyle = '#3d2c1e';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(1230, 470);
  ctx.quadraticCurveTo(1210, 380, 1235, 300);
  ctx.stroke();
  ctx.fillStyle = PALETTE.leaf;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(1235, 300);
    ctx.rotate(-0.9 + i * 0.45);
    ctx.beginPath();
    ctx.ellipse(55, 0, 62, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // exits
  drawExit(ctx, 60, 430, 'DAPUR');
  drawExit(ctx, 1150, 430, 'KEBUN');
}

function drawExit(ctx, x, y, label) {
  ctx.fillStyle = 'rgba(20,14,10,0.55)';
  rr(ctx, x, y, 80, 130, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, x + 6, y + 6, 68, 118, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 40, y + 62);
  ctx.font = '22px Georgia, serif';
  ctx.fillText('›', x + 40, y + 92);
}

function drawDapur(ctx, state, t) {
  // warm interior
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, '#3a2418');
  g.addColorStop(1, '#6b4426');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 560);
  // window with night sky
  ctx.fillStyle = '#0e1330';
  rr(ctx, 980, 90, 200, 150, 8);
  ctx.fill();
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath();
  ctx.arc(1080, 150, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(1080, 90);
  ctx.lineTo(1080, 240);
  ctx.moveTo(980, 165);
  ctx.lineTo(1180, 165);
  ctx.stroke();
  // floor
  ctx.fillStyle = '#4a2e1c';
  ctx.fillRect(0, 460, VIEW_W, 100);
  ctx.fillStyle = '#5a3a22';
  for (let i = 0; i < 8; i++) ctx.fillRect(0, 470 + i * 12, VIEW_W, 2);
  // spice rack (left)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(170, 230, 180, 170);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(180, 240, 160, 150);
  const spices = ['#d9a03d', '#a86428', '#c96a3d', '#7a4a2e', '#e8dcc8', '#3f7a3e'];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const x = 196 + c * 52;
      const y = 258 + r * 66;
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      rr(ctx, x, y, 38, 52, 5);
      ctx.fill();
      ctx.fillStyle = spices[r * 3 + c];
      ctx.fillRect(x + 3, y + 18, 32, 31);
      ctx.fillStyle = '#2e2118';
      ctx.fillRect(x + 3, y, 32, 10);
    }
  }
  // stove with charcoal fire (center)
  ctx.fillStyle = '#2e2118';
  rr(ctx, 520, 380, 200, 110, 10);
  ctx.fill();
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(540, 360, 160, 22);
  // fire glow
  const flick = 0.75 + Math.sin(t * 0.02) * 0.12 + Math.sin(t * 0.047) * 0.08;
  const fg = ctx.createRadialGradient(620, 350, 4, 620, 350, 60);
  fg.addColorStop(0, `rgba(255,170,60,${0.75 * flick})`);
  fg.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(620, 350, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8a2a';
  for (let i = 0; i < 5; i++) {
    const fx = 575 + i * 22;
    const fh = 16 + Math.sin(t * 0.03 + i * 1.7) * 7;
    ctx.beginPath();
    ctx.moveTo(fx, 362);
    ctx.quadraticCurveTo(fx + 6, 362 - fh, fx + 12, 362);
    ctx.closePath();
    ctx.fill();
  }
  // pot on the stove
  ctx.fillStyle = '#3d3d46';
  ctx.beginPath();
  ctx.ellipse(620, 352, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(574, 330, 92, 24);
  ctx.fillStyle = '#55555f';
  ctx.fillRect(574, 330, 92, 5);
  // steam
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const sx = 600 + i * 20;
    ctx.beginPath();
    ctx.moveTo(sx, 322);
    ctx.quadraticCurveTo(sx + 8, 300 - Math.sin(t * 0.004 + i) * 6, sx - 4, 282);
    ctx.stroke();
  }
  // rice steamer (dandang)
  ctx.fillStyle = '#8a6b45';
  ctx.beginPath();
  ctx.ellipse(760, 330, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(708, 300, 104, 32);
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(708, 300, 104, 6);
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.ellipse(760, 300, 44, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // recipe drawer (right)
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, 900, 400, 150, 120, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(912, 412, 126, 44);
  ctx.strokeRect(912, 466, 126, 44);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(975, 434, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('"Untuk yang sabar"', 975, 490);
  if (state.flags.hasRecipe) {
    // open recipe book on the drawer
    ctx.fillStyle = '#f7ead0';
    ctx.save();
    ctx.translate(975, 400);
    ctx.rotate(-0.08);
    rr(ctx, -46, -26, 92, 52, 4);
    ctx.fill();
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-40, -14 + i * 10);
      ctx.lineTo(-4, -14 + i * 10);
      ctx.moveTo(6, -14 + i * 10);
      ctx.lineTo(40, -14 + i * 10);
      ctx.stroke();
    }
    ctx.restore();
  }
  // hanging pots
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const x = 420 + i * 60;
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x, 110);
    ctx.stroke();
    ctx.fillStyle = '#3d3d46';
    ctx.beginPath();
    ctx.arc(x, 126, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  lantern(ctx, 620, 120, 0.9, true);
  drawExit(ctx, 60, 430, 'WARUNG');
}

function drawKebun(ctx, state, t) {
  sky(ctx, PALETTE.nightSkyTop, '#1b2a52', PALETTE.nightSkyLow, true);
  moon(ctx, 1060, 130, 44);
  // distant tree line
  ctx.fillStyle = '#12263a';
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.arc(40 + i * 130, 430, 70, Math.PI, 0);
    ctx.fill();
  }
  // ground
  ctx.fillStyle = '#1d3a24';
  ctx.fillRect(0, 430, VIEW_W, 130);
  ctx.fillStyle = '#26502e';
  ctx.fillRect(0, 430, VIEW_W, 10);
  // grass tufts
  ctx.strokeStyle = '#3f7a3e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 97) % VIEW_W;
    const y = 470 + ((i * 53) % 80);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 12);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 8, y - 10);
    ctx.stroke();
  }
  // coconut tree (right)
  ctx.strokeStyle = '#3d2c1e';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(960, 470);
  ctx.quadraticCurveTo(950, 340, 970, 250);
  ctx.stroke();
  ctx.fillStyle = PALETTE.leaf;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(970, 250);
    ctx.rotate(-1.1 + i * 0.44);
    ctx.beginPath();
    ctx.ellipse(70, 0, 78, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // coconuts
  ctx.fillStyle = '#6b4a2f';
  for (const [cx, cy] of [[940, 268], [968, 280], [996, 264]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  // banana plant (left-mid)
  ctx.fillStyle = PALETTE.leafLight;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(420, 480);
    ctx.rotate(-0.8 + i * 0.4);
    ctx.beginPath();
    ctx.ellipse(60, 0, 66, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // pandan bushes
  ctx.fillStyle = PALETTE.leaf;
  for (const bx of [300, 350, 400]) {
    ctx.beginPath();
    ctx.moveTo(bx - 40, 512);
    ctx.quadraticCurveTo(bx - 20, 442, bx, 472);
    ctx.quadraticCurveTo(bx + 20, 442, bx + 40, 512);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.leafLight;
  ctx.beginPath();
  ctx.moveTo(330, 512);
  ctx.quadraticCurveTo(345, 452, 360, 482);
  ctx.quadraticCurveTo(375, 452, 390, 512);
  ctx.closePath();
  ctx.fill();
  // old well (far right)
  ctx.fillStyle = '#5a5a62';
  ctx.fillRect(1100, 440, 120, 80);
  ctx.fillStyle = '#3d3d46';
  ctx.fillRect(1100, 440, 120, 12);
  ctx.fillStyle = '#1a1a22';
  ctx.beginPath();
  ctx.ellipse(1160, 452, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7d5230';
  ctx.fillRect(1110, 380, 10, 66);
  ctx.fillRect(1200, 380, 10, 66);
  ctx.beginPath();
  ctx.moveTo(1100, 392);
  ctx.lineTo(1160, 356);
  ctx.lineTo(1220, 392);
  ctx.closePath();
  ctx.fillStyle = '#8a2f1d';
  ctx.fill();
  // fireflies
  for (let i = 0; i < 26; i++) {
    const fx = 500 + ((i * 137) % 620) + Math.sin(t * 0.001 + i * 2.1) * 22;
    const fy = 300 + ((i * 89) % 180) + Math.cos(t * 0.0013 + i * 1.3) * 14;
    const glow = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.002 + i));
    const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12);
    g.addColorStop(0, `rgba(220,255,150,${glow})`);
    g.addColorStop(1, 'rgba(220,255,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fx, fy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(240,255,180,${glow})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  drawExit(ctx, 60, 430, 'WARUNG');
}

// ---- Items, HUD, dialogue -------------------------------------------------

function drawItemGlyph(ctx, glyph, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (glyph === 'coin') {
    ctx.fillStyle = '#d99a3d';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5f1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#8a5f1d';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Rp', 0, 4);
  } else if (glyph === 'cloth') {
    ctx.fillStyle = '#e8dcc8';
    ctx.save();
    ctx.rotate(0.2);
    ctx.fillRect(-13, -10, 26, 20);
    ctx.strokeStyle = '#b8452f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-10, -7, 20, 14);
    ctx.restore();
    ctx.fillStyle = '#b8452f';
    ctx.beginPath();
    ctx.arc(6, -6, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === 'fish') {
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(22, -7);
    ctx.lineTo(22, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(-10, -2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -4, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, 5);
    ctx.lineTo(15, 11);
    ctx.moveTo(14, 2);
    ctx.lineTo(18, 8);
    ctx.stroke();
  } else if (glyph === 'leaf') {
    ctx.fillStyle = '#3f9e4d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 16, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f7a3e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, 10);
    ctx.lineTo(8, -10);
    ctx.stroke();
  } else if (glyph === 'nut') {
    ctx.fillStyle = '#8a6b45';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2e3c6';
    ctx.beginPath();
    ctx.arc(0, -3, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === 'bowl') {
    ctx.fillStyle = '#b8452f';
    ctx.beginPath();
    ctx.arc(0, 2, 15, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2d38a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f9e4d';
    ctx.fillRect(-8, -6, 16, 3);
  }
  ctx.restore();
}

function drawInventory(ctx, state, input, t) {
  const y0 = VIEW_H - INV_H;
  ctx.fillStyle = 'rgba(20,14,10,0.92)';
  ctx.fillRect(0, y0, VIEW_W, INV_H);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, y0, VIEW_W, 2);
  ctx.fillStyle = '#f2e3c6';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TAS LARAS', 24, y0 + 36);
  const slotW = 76;
  state.inv.forEach((id, i) => {
    const x = 140 + i * slotW;
    const y = y0 + 8;
    const item = ITEMS[id];
    const selected = state.selected === id;
    const hovered = input.hoverInv === i;
    ctx.fillStyle = selected ? 'rgba(232,182,76,0.35)' : hovered ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)';
    rr(ctx, x, y, 64, 48, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(242,227,198,0.35)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, x, y, 64, 48, 8);
    ctx.stroke();
    drawItemGlyph(ctx, item.glyph, x + 32, y + 22, 1);
    ctx.fillStyle = '#f2e3c6';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, x + 32, y + 44);
  });
  // hint on the right
  ctx.fillStyle = 'rgba(242,227,198,0.6)';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'right';
  const hint = state.selected
    ? `Memegang ${ITEMS[state.selected].name} — klik hotspot untuk menggunakannya`
    : 'Klik tas untuk memilih · klik hotspot untuk memakai';
  ctx.fillText(hint, VIEW_W - 24, y0 + 40);
  void t;
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,10,0.75)';
  ctx.fillRect(0, 0, VIEW_W, 44);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('WARUNG SENJA — Pesanan Terakhir', 20, 28);
  ctx.fillStyle = '#f2e3c6';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(SCENE_NAMES[state.scene], VIEW_W / 2, 28);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(242,227,198,0.85)';
  ctx.fillText(objectiveFor(state.flags), VIEW_W - 20, 28);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 44, VIEW_W, 1);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawDialogue(ctx, state, t) {
  const d = state.dialogue;
  if (!d) return;
  const y0 = VIEW_H - INV_H - DLG_H;
  ctx.fillStyle = 'rgba(16,11,8,0.92)';
  rr(ctx, 60, y0, VIEW_W - 120, DLG_H, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 60, y0, VIEW_W - 120, DLG_H, 12);
  ctx.stroke();
  const line = d.lines[state.dlgIndex];
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(line.who, 90, y0 + 28);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, line.text, VIEW_W - 240);
  lines.forEach((ln, i) => ctx.fillText(ln, 90, y0 + 54 + i * 22));
  // choices
  if (d.choices && d.picked === null && state.dlgIndex >= d.lines.length - 1) {
    const baseY = y0 + 78;
    d.choices.forEach((c, i) => {
      const y = baseY + i * 34;
      ctx.fillStyle = 'rgba(232,182,76,0.18)';
      rr(ctx, 90, y, 1100, 28, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1;
      rr(ctx, 90, y, 1100, 28, 6);
      ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.font = '14px Georgia, serif';
      ctx.fillText(`${i + 1}. ${c.label}`, 104, y + 19);
    });
  } else if (state.dlgIndex < d.lines.length - 1 || (d.choices && d.picked !== null)) {
    ctx.fillStyle = 'rgba(242,227,198,0.7)';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'right';
    const blink = Math.sin(t * 0.006) > 0 ? '▼ lanjut' : '  lanjut';
    ctx.fillText(blink, VIEW_W - 90, y0 + DLG_H - 12);
  }
}

function drawToast(ctx, state) {
  if (!state.toast || Date.now() > state.toastUntil) return;
  ctx.font = 'italic 15px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 36;
  const x = (VIEW_W - w) / 2;
  const y = 60;
  ctx.fillStyle = 'rgba(16,11,8,0.85)';
  rr(ctx, x, y, w, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, VIEW_W / 2, y + 21);
}

function drawHotspots(ctx, state, input, t) {
  for (const h of hotspotsFor(state)) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const pulse = 0.5 + 0.3 * Math.sin(t * 0.004 + h.x);
    const hovered = input.hover === h;
    ctx.strokeStyle = hovered ? '#ffe9b0' : `rgba(255,233,176,${pulse})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, h.w / 2 + 6, h.h / 2 + 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // small sparkle dot at the hotspot's focal point
    ctx.fillStyle = hovered ? '#ffe9b0' : `rgba(255,233,176,${0.6 + 0.4 * Math.sin(t * 0.005)})`;
    ctx.beginPath();
    ctx.arc(cx, h.y + 8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (hovered) {
      ctx.font = 'bold 14px Georgia, serif';
      const w = ctx.measureText(h.label).width + 24;
      const lx = Math.max(8, Math.min(VIEW_W - w - 8, cx - w / 2));
      const ly = h.y - 34;
      ctx.fillStyle = 'rgba(16,11,8,0.9)';
      rr(ctx, lx, ly, w, 26, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1;
      rr(ctx, lx, ly, w, 26, 6);
      ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.fillText(h.label, lx + w / 2, ly + 18);
    }
  }
}

function drawTitle(ctx, t) {
  sky(ctx, PALETTE.duskSkyTop, PALETTE.duskSkyMid, PALETTE.duskSkyLow, true);
  moon(ctx, 1060, 130, 40);
  stringLights(ctx, 150, true);
  lantern(ctx, 640, 260, 1.6, true);
  drawMochi(ctx, 330, 560, false, t);
  drawLaras(ctx, 900, 600, -1, false, t, 1.15);
  ctx.fillStyle = 'rgba(16,11,8,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('WARUNG SENJA', VIEW_W / 2, 220);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('— Pesanan Terakhir —', VIEW_W / 2, 262);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(247,234,208,0.9)';
  ctx.fillText('Point-and-click tentang malam terakhir sebuah warung, seekor kucing,', VIEW_W / 2, 320);
  ctx.fillText('dan resep yang hanya bisa dibuka oleh orang sabar.', VIEW_W / 2, 346);
  // start button
  const blink = 0.75 + 0.25 * Math.sin(t * 0.004);
  ctx.fillStyle = `rgba(184,69,47,${blink})`;
  rr(ctx, 540, 400, 200, 56, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 540, 400, 200, 56, 10);
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('MULAI MALAM INI', VIEW_W / 2, 436);
  ctx.fillStyle = 'rgba(247,234,208,0.75)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Klik untuk berjalan · klik hotspot untuk memakai · M untuk bisu · progres tersimpan otomatis', VIEW_W / 2, 500);
  ctx.fillText('Sebuah game orisinal — gambar, suara, dan cerita dibuat dari nol di dalam kode.', VIEW_W / 2, 524);
}

function drawEnding(ctx, state, t) {
  ctx.fillStyle = 'rgba(12,8,16,0.88)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  lantern(ctx, 420, 220, 1.3, true);
  lantern(ctx, 860, 220, 1.3, true);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('NASI SENJA TELAH DISAJIKAN', VIEW_W / 2, 180);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('Lampion menyala lagi. Warung boleh tutup — kenangannya tidak.', VIEW_W / 2, 230);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(247,234,208,0.9)';
  ctx.fillText('Pak Darmo makan perlahan, seperti orang yang pulang setelah lama pergi.', VIEW_W / 2, 330);
  ctx.fillText('"Terima kasih, Laras. Nenekmu pasti bangga."', VIEW_W / 2, 360);
  ctx.fillText('— TAMAT —', VIEW_W / 2, 410);
  ctx.fillStyle = '#b8452f';
  rr(ctx, 540, 560, 200, 50, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 540, 560, 200, 50, 10);
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('KEMBALI KE JUDUL', VIEW_W / 2, 592);
  void state;
  void t;
}

export function render(ctx, game, input, t) {
  const state = game.state;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (game.screen === 'title') {
    drawTitle(ctx, t);
    return;
  }
  if (state.scene === 'warung') drawWarung(ctx, state, t);
  else if (state.scene === 'dapur') drawDapur(ctx, state, t);
  else drawKebun(ctx, state, t);
  // Laras walks on top of the scene.
  drawLaras(ctx, state.px, state.py, state.facing, state.walking, t);
  drawHotspots(ctx, state, input, t);
  drawTopBar(ctx, state);
  drawDialogue(ctx, state, t);
  drawToast(ctx, state);
  drawInventory(ctx, state, input, t);
  if (game.screen === 'ending' || state.ending) drawEnding(ctx, state, t);
}
