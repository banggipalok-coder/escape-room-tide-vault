// TIDE VAULT — painted 2.5D canvas rendering: layered gradients, window light, focal objects,
// a rising water plane and a big water-mark ruler that reads at thumbnail size.
import { roomById } from "./rooms.js";
import { lockById, waterFraction, MAX_MARKS } from "./state.js";

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function shade(ctx, x, y, w, h, hue, light) {
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, `hsl(${hue} 30% ${light + 14}%)`], [1, `hsl(${hue} 35% ${light - 8}%)`]]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(x, y + h - 4, w, 4);
}
function glow(ctx, x, y, r, hue) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, `hsla(${hue} 90% 75% / .5)`); g.addColorStop(1, "transparent");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function drawLockBadge(ctx, x, y, open, label) {
  ctx.save();
  ctx.fillStyle = open ? "#2f9e6e" : "#c8452c";
  ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "bold 19px system-ui"; ctx.textAlign = "center";
  ctx.fillText(open ? "✓" : "🔒", x, y + 6);
  ctx.font = "700 13px system-ui"; ctx.fillStyle = "rgba(0,0,0,.75)";
  const w = ctx.measureText(label).width + 14;
  ctx.fillRect(x - w / 2, y + 22, w, 19);
  ctx.fillStyle = "#ffe9b0"; ctx.fillText(label, x, y + 36);
  ctx.restore();
}
function drawKeypad(ctx, x, y, w, h) {
  shade(ctx, x, y, w, h, 220, 30);
  ctx.fillStyle = "#0d2b1d"; ctx.fillRect(x + 10, y + 8, w - 20, 20);
  ctx.fillStyle = "#7dffb0"; ctx.font = "bold 14px monospace"; ctx.textAlign = "center";
  ctx.fillText("1 8 4 7", x + w / 2, y + 23);
  ctx.fillStyle = "#e8eef7";
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ctx.fillRect(x + 12 + c * ((w - 24) / 3), y + 36 + r * 16, (w - 24) / 3 - 4, 12);
}
function drawParrot(ctx, x, y, mood) {
  glow(ctx, x, y - 40, 150, 45);
  ctx.fillStyle = "#7a4a21"; ctx.fillRect(x - 90, y + 60, 180, 10);
  ctx.fillStyle = grad(ctx, x - 45, y - 90, x + 45, y + 70, [[0, "#e8452c"], [0.6, "#d13a4e"], [1, "#8c2438"]]);
  ctx.beginPath(); ctx.ellipse(x, y, 48, 70, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#f4b942"; ctx.beginPath(); ctx.ellipse(x, y + 18, 30, 44, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#2f9e6e"; ctx.beginPath(); ctx.ellipse(x - 52, y + 10, 16, 52, 0.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 52, y + 10, 16, 52, -0.4, 0, 7); ctx.fill();
  ctx.fillStyle = "#e8452c"; ctx.beginPath(); ctx.arc(x, y - 78, 34, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x - 12, y - 86, 11, 0, 7); ctx.arc(x + 12, y - 86, 11, 0, 7); ctx.fill();
  ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(x - 12, y - 86, 5, 0, 7); ctx.arc(x + 12, y - 86, 5, 0, 7); ctx.fill();
  ctx.fillStyle = "#f7d154"; ctx.beginPath(); ctx.moveTo(x - 10, y - 70); ctx.lineTo(x + 10, y - 70); ctx.lineTo(x, y - 52); ctx.fill();
  ctx.fillStyle = "#2b6cb0"; ctx.beginPath(); ctx.moveTo(x - 14, y + 62); ctx.lineTo(x + 14, y + 62); ctx.lineTo(x + 26, y + 130); ctx.lineTo(x - 26, y + 130); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 13px system-ui"; ctx.textAlign = "center";
  ctx.fillText(mood === "devoted" ? "“seventy-seven!”" : mood === "offended" ? "“HMPH. POKE.”" : "“cracker?”", x, y - 128);
}
function drawFocal(ctx, room, state) {
  const { focal, hue } = room;
  if (focal === "gate") {
    shade(ctx, 560, 110, 240, 400, hue, 34);
    ctx.fillStyle = grad(ctx, 580, 130, 780, 490, [[0, "#5b7fa6"], [1, "#22364d"]]); ctx.fillRect(580, 130, 200, 360);
    ctx.strokeStyle = "#0e1a28"; ctx.lineWidth = 6;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(580, 180 + i * 70); ctx.lineTo(780, 180 + i * 70); ctx.stroke(); }
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(680, 310, 34, 0, 7); ctx.fill();
    ctx.fillStyle = "#7a5a10"; ctx.font = "bold 22px system-ui"; ctx.textAlign = "center"; ctx.fillText("⚓", 680, 318);
  } else if (focal === "pump") {
    shade(ctx, 500, 200, 300, 290, hue, 36);
    ctx.fillStyle = "#b8542e"; ctx.beginPath(); ctx.arc(650, 330, 105, 0, 7); ctx.fill();
    ctx.fillStyle = "#7c3319"; ctx.beginPath(); ctx.arc(650, 330, 62, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(650, 330, 20, 0, 7); ctx.fill();
    ctx.strokeStyle = "#31435c"; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(650, 225); ctx.lineTo(650, 90); ctx.moveTo(545, 330); ctx.lineTo(180, 330); ctx.moveTo(755, 330); ctx.lineTo(1100, 330); ctx.stroke();
    ctx.fillStyle = "#e8eef7"; ctx.font = "bold 20px monospace"; ctx.textAlign = "left"; ctx.fillText("PUMP-0923", 140, 165);
  } else if (focal === "parrot") {
    drawParrot(ctx, 640, 300, state.parrot.mood);
    ctx.strokeStyle = "rgba(220,230,240,.5)"; ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(640 + i * 34, 170); ctx.lineTo(640 + i * 34, 430); ctx.stroke(); }
  } else if (focal === "shelves") {
    for (let s = 0; s < 3; s++) {
      shade(ctx, 110, 120 + s * 105, 330, 92, hue, 30);
      for (let b = 0; b < 9; b++) { ctx.fillStyle = `hsl(${(hue + b * 37) % 360} 45% ${38 + (b % 3) * 8}%)`; ctx.fillRect(126 + b * 35, 132 + s * 105, 26, 68); }
    }
    ctx.fillStyle = "rgba(255,240,170,.35)"; ctx.beginPath(); ctx.moveTo(150, 60); ctx.lineTo(330, 60); ctx.lineTo(430, 420); ctx.lineTo(120, 420); ctx.fill();
    ctx.fillStyle = "#fff3b0"; ctx.font = "bold 34px monospace"; ctx.textAlign = "center"; ctx.fillText("6 2 0 5", 540, 200);
  } else if (focal === "engine") {
    shade(ctx, 420, 200, 320, 280, hue, 34);
    ctx.fillStyle = "#8c4a2f"; ctx.beginPath(); ctx.arc(580, 330, 110, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd76a";
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.save(); ctx.translate(580, 330); ctx.rotate(a); ctx.fillRect(84, -10, 34, 20); ctx.restore(); }
    ctx.fillStyle = "#2b2b2b"; ctx.beginPath(); ctx.arc(580, 330, 34, 0, 7); ctx.fill();
    glow(ctx, 580, 330, 190, 25);
  } else if (focal === "vaultdoor") {
    shade(ctx, 460, 80, 360, 450, hue, 38);
    ctx.fillStyle = grad(ctx, 480, 100, 800, 510, [[0, "#c9a227"], [0.5, "#8a6d14"], [1, "#5c470c"]]);
    ctx.beginPath(); ctx.arc(640, 300, 170, 0, 7); ctx.fill();
    ctx.strokeStyle = "#3d2f06"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(640, 300, 132, 0, 7); ctx.stroke();
    ctx.fillStyle = "#2b2104"; ctx.font = "bold 30px system-ui"; ctx.textAlign = "center";
    ctx.fillText(state.finished ? "OPEN" : "TIDE VAULT", 640, 312);
    ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui";
    ctx.fillText(state.finished ? state.ending.title : `${state.openedLocks.size} / 36 locks open`, 640, 345);
  }
}
function drawWater(ctx, state, t) {
  const frac = waterFraction(state);
  const top = 640 - frac * 430;
  ctx.fillStyle = grad(ctx, 0, top, 0, 720, [[0, "rgba(64,170,230,.82)"], [1, "rgba(10,70,140,.95)"]]);
  ctx.beginPath(); ctx.moveTo(0, top);
  for (let x = 0; x <= 1280; x += 32) ctx.lineTo(x, top + Math.sin(x / 60 + t / 500) * 5);
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(0, top - 2, 1280, 3);
  // Big water-mark ruler: current mark + next mark must read at 160px.
  shade(ctx, 1140, 60, 110, 470, 210, 22);
  ctx.fillStyle = "#fff"; ctx.font = "bold 15px system-ui"; ctx.textAlign = "center";
  ctx.fillText("WATER", 1195, 84);
  for (let m = 0; m <= MAX_MARKS; m += 3) {
    const y = 510 - (m / MAX_MARKS) * 400;
    ctx.fillStyle = m <= state.waterMarks ? "#54c8ff" : "#5a6b7d";
    ctx.fillRect(1152, y - 2, m % 9 === 0 ? 34 : 20, 3);
    ctx.font = "bold 12px system-ui"; ctx.fillText(String(m), 1212, y + 4);
  }
  const curY = 510 - frac * 400;
  ctx.fillStyle = "#ffdf6b"; ctx.beginPath(); ctx.moveTo(1130, curY); ctx.lineTo(1152, curY - 11); ctx.lineTo(1152, curY + 11); ctx.fill();
  ctx.font = "bold 40px system-ui"; ctx.fillStyle = "#ffdf6b";
  ctx.fillText(`${state.waterMarks}`, 1200, curY - 16);
  ctx.font = "bold 14px system-ui"; ctx.fillText("next lock +1", 1195, curY + 34);
  ctx.font = "bold 17px system-ui"; ctx.fillStyle = "#bfe3ff";
  ctx.fillText("every lock", 1195, 540); ctx.fillText("raises water", 1195, 562);
}
export function drawScene(ctx, state, hoverId, t = 0) {
  const room = roomById(state.room);
  ctx.fillStyle = grad(ctx, 0, 0, 0, 720, [[0, `hsl(${room.hue} 32% 30%)`], [0.7, `hsl(${room.hue} 36% 18%)`], [1, `hsl(${room.hue} 40% 10%)`]]);
  ctx.fillRect(0, 0, 1280, 720);
  // back wall panels + window light (painted depth)
  for (let i = 0; i < 6; i++) shade(ctx, 40 + i * 210, 60, 180, 480, room.hue, 24 + (i % 2) * 4);
  glow(ctx, 1060, 150, 260, 45);
  ctx.fillStyle = "rgba(255,236,170,.16)";
  ctx.beginPath(); ctx.moveTo(980, 60); ctx.lineTo(1140, 60); ctx.lineTo(880, 540); ctx.lineTo(640, 540); ctx.fill();
  ctx.fillStyle = grad(ctx, 0, 540, 0, 720, [[0, `hsl(${room.hue} 30% 16%)`], [1, "#06090f"]]);
  ctx.fillRect(0, 540, 1280, 180);
  drawFocal(ctx, room, state);
  // room props from hotspots (clue props readable in frame)
  for (const hs of room.hotspots) {
    if (hs.kind === "clue") { shade(ctx, hs.x, hs.y, Math.min(hs.w, 150), 54, room.hue, 42); ctx.fillStyle = "#ffe9b0"; ctx.font = "600 11px system-ui"; ctx.textAlign = "left"; ctx.fillText(hs.label.slice(0, 24), hs.x + 8, hs.y + 30); }
    if (hs.kind === "lock") {
      const lock = lockById(hs.lock);
      if (lock.type === "keypad") drawKeypad(ctx, hs.x, hs.y + 34, Math.min(hs.w, 130), 90);
      drawLockBadge(ctx, hs.x + hs.w / 2, hs.y + 14, state.openedLocks.has(hs.lock), lock.name);
    }
    if (hs.id === hoverId) { ctx.strokeStyle = "#ffdf6b"; ctx.lineWidth = 3; ctx.strokeRect(hs.x, hs.y, hs.w, hs.h); }
  }
  if (room.id === "antechamber") {
    // clue in plain sight: the 1847 painting, big
    shade(ctx, 90, 90, 300, 190, 35, 40);
    ctx.fillStyle = grad(ctx, 104, 104, 376, 266, [[0, "#f7c873"], [0.6, "#7fb3d5"], [1, "#1d4e6b"]]); ctx.fillRect(104, 104, 272, 162);
    ctx.fillStyle = "#fff7d6"; ctx.beginPath(); ctx.arc(150, 140, 20, 0, 7); ctx.fill();
    ctx.fillStyle = "#123"; ctx.beginPath(); ctx.moveTo(240, 190); ctx.lineTo(290, 190); ctx.lineTo(272, 216); ctx.lineTo(252, 216); ctx.fill();
    ctx.fillStyle = "#0b2233"; ctx.font = "bold 40px Georgia, serif"; ctx.textAlign = "center"; ctx.fillText("1847", 240, 308);
  }
  drawWater(ctx, state, t);
  ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(24, 18, 430, 54);
  ctx.fillStyle = "#fff"; ctx.font = "bold 26px system-ui"; ctx.textAlign = "left";
  ctx.fillText("TIDE VAULT", 40, 42);
  ctx.font = "600 13px system-ui"; ctx.fillStyle = "#bfe3ff";
  ctx.fillText(`${room.name} · water ${state.waterMarks}/36 · locks ${state.openedLocks.size}/36`, 40, 62);
}
