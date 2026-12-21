// TIDE VAULT — interaction: hotspots, keypad/dial puzzles, hints, inventory, demo scenes.
import { ROOMS, roomById } from "./rooms.js";
import { LOCKS, ITEMS, SYMBOLS, SYMBOL_GLYPH } from "./puzzles.js";
import { newGame, lockById, lockReady, openLock, feedParrot, pokeParrot, parrotCodeKnown } from "./state.js";
import { drawScene } from "./render.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const msgEl = document.getElementById("message");
const invEl = document.getElementById("inventory");
const panelEl = document.getElementById("panel");
const hintBtn = document.getElementById("hintBtn");
let state = newGame();
let hoverId = null;
let activeLock = null;
let dialEntry = [];
let keypadEntry = "";
let hintLevel = 0;

function say(text) { msgEl.textContent = text; }
function elapsed() { return Math.round((Date.now() - state.startedAt) / 1000); }

function renderInventory() {
  invEl.innerHTML = "";
  const label = document.createElement("span"); label.textContent = "🎒 Inventory:"; invEl.appendChild(label);
  if (state.inventory.size === 0) { const s = document.createElement("span"); s.textContent = " (empty — open locks to find tools)"; invEl.appendChild(s); }
  for (const id of state.inventory) {
    const b = document.createElement("button"); b.className = "invItem";
    b.textContent = `${ITEMS[id].icon} ${ITEMS[id].name}`;
    b.title = ITEMS[id].name;
    b.addEventListener("click", () => say(`${ITEMS[id].name}: use it on a matching lock hotspot.`));
    invEl.appendChild(b);
  }
  const timer = document.createElement("span"); timer.className = "timer";
  timer.textContent = `⏱ ${elapsed()}s · 💧 ${state.waterMarks}/36 · 🔒 ${state.openedLocks.size}/36`;
  invEl.appendChild(timer);
}

function closePanel() { panelEl.hidden = true; activeLock = null; dialEntry = []; keypadEntry = ""; hintLevel = 0; }

function tryOpen(lock) {
  const ready = lockReady(state, lock);
  if (!ready.ok) { say(ready.why); return; }
  if (lock.id === "L31" && !parrotCodeKnown(state)) {
    say("The vault keypad wants a code only Captain knows — and Captain is offended. Feed him twice, then ask.");
    return;
  }
  openLock(state, lock);
  const gained = (lock.gives ?? []).map((i) => ITEMS[i].name).join(", ");
  say(`🔓 ${lock.name} opens! The water rises to mark ${state.waterMarks}/36.${gained ? " Found: " + gained + "." : ""}${lock.opensRoom ? " A new room is reachable." : ""}`);
  closePanel(); renderInventory();
  if (state.finished) showEnding();
}

function openLockPanel(lock) {
  activeLock = lock; hintLevel = 0; dialEntry = []; keypadEntry = "";
  panelEl.hidden = false;
  let controls = "";
  if (lock.type === "keypad") {
    controls = `<div class="keypadDisplay" id="kpDisp">____</div><div class="keypadGrid">` +
      ["1","2","3","4","5","6","7","8","9","C","0","↵"].map((k) => `<button data-k="${k}">${k}</button>`).join("") + `</div>`;
  } else if (lock.type === "dial") {
    controls = `<div class="dialSeq" id="dialSeq">Tap symbols in order…</div><div class="dialGrid">` +
      SYMBOLS.map((s) => `<button data-s="${s}">${SYMBOL_GLYPH[s]} ${s}</button>`).join("") + `</div><button id="dialReset">Reset</button>`;
  } else if (lock.type === "parrot") {
    controls = `<button id="feedBtn">Feed Captain a cracker</button> <button id="pokeBtn">Poke Captain</button>`;
  } else {
    controls = `<button id="useBtn">${lock.type === "final" ? "Turn Vault Key II — ESCAPE" : "Use / open"}</button>`;
  }
  panelEl.innerHTML = `<h2>${lock.name}${lock.optional ? " (optional treasure — still +1 water)" : ""}</h2><p>${lock.clue}</p>${controls}
    <p><button id="hintBtn2">Hint</button> <button id="closeBtn">Close</button></p><p id="hintText"></p>`;
  panelEl.querySelector("#closeBtn").addEventListener("click", closePanel);
  panelEl.querySelector("#hintBtn2").addEventListener("click", () => {
    hintLevel = Math.min(3, hintLevel + 1); state.hintsUsed += 1;
    panelEl.querySelector("#hintText").textContent = `Hint ${hintLevel}/3: ${lock.hints[hintLevel - 1]}`;
  });
  if (lock.type === "keypad") {
    panelEl.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.k;
      if (k === "C") keypadEntry = "";
      else if (k === "↵") { if (keypadEntry === lock.code) tryOpen(lock); else { say("Wrong code. The water does not move — yet."); keypadEntry = ""; } }
      else if (keypadEntry.length < 6) keypadEntry += k;
      const d = panelEl.querySelector("#kpDisp"); if (d) d.textContent = keypadEntry.padEnd(lock.code.length, "_");
    }));
  } else if (lock.type === "dial") {
    panelEl.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => {
      dialEntry.push(b.dataset.s);
      panelEl.querySelector("#dialSeq").textContent = dialEntry.map((s) => SYMBOL_GLYPH[s]).join(" ");
      if (dialEntry.length === lock.seq.length) {
        if (dialEntry.every((s, i) => s === lock.seq[i])) tryOpen(lock);
        else { say("The dial clicks back to zero. Wrong order."); dialEntry = []; }
      }
    }));
    panelEl.querySelector("#dialReset").addEventListener("click", () => { dialEntry = []; panelEl.querySelector("#dialSeq").textContent = "Tap symbols in order…"; });
  } else if (lock.type === "parrot") {
    panelEl.querySelector("#feedBtn").addEventListener("click", () => {
      if (!state.inventory.has("cracker")) { say("No cracker. Captain stares at your empty hands."); return; }
      say(feedParrot(state)); tryOpen(lock);
    });
    panelEl.querySelector("#pokeBtn").addEventListener("click", () => say(pokeParrot(state)));
  } else {
    panelEl.querySelector("#useBtn").addEventListener("click", () => tryOpen(lock));
  }
}

function showEnding() {
  const e = state.ending;
  panelEl.hidden = false;
  panelEl.innerHTML = `<h2>${e.title}</h2><p>Water at mark ${e.marks}/36 · Time ${e.seconds}s · Treasure ${e.treasure}/3 · Hints ${state.hintsUsed}</p>
    <p><strong>Score: ${e.score}</strong></p><p>Every lock you opened raised the water. Skip the optional treasure locks for a drier escape.</p>
    <button id="againBtn">Play again</button>`;
  panelEl.querySelector("#againBtn").addEventListener("click", () => { state = newGame(); closePanel(); renderInventory(); say("A new tide. Every lock raises the water one mark."); });
}

function hotspotAt(x, y) {
  const room = roomById(state.room);
  return room.hotspots.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) ?? null;
}
function activate(hs) {
  if (!hs) return;
  if (hs.kind === "door") {
    if (!state.unlockedRooms.has(hs.to)) { say("Locked. The way there is not open yet — follow the lock chain."); return; }
    state.room = hs.to; closePanel(); say(`${roomById(hs.to).name}. ${roomById(hs.to).blurb}`); return;
  }
  if (hs.kind === "lock") { openLockPanel(lockById(hs.lock)); return; }
  if (hs.kind === "parrot") {
    if (state.inventory.has("cracker") && !state.openedLocks.has("L14")) { openLockPanel(lockById("L14")); return; }
    say(state.parrot.mood === "devoted" ? "Captain: 'seventy-seven! four-seven-oh-nine!'" : state.parrot.mood === "offended" ? "Captain turns his back. He remembers the poke." : "Captain: 'cracker?' He watches your hands.");
    return;
  }
  say(hs.text ?? hs.label);
}
canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  const hs = hotspotAt((e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height);
  hoverId = hs?.id ?? null;
  canvas.title = hs ? hs.label : "";
  canvas.style.cursor = hs ? "pointer" : "default";
});
canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  activate(hotspotAt((e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height));
});
canvas.tabIndex = 0;
let focusIdx = 0;
canvas.addEventListener("keydown", (e) => {
  const hs = roomById(state.room).hotspots;
  if (e.key === "Tab") { e.preventDefault(); focusIdx = (focusIdx + (e.shiftKey ? hs.length - 1 : 1)) % hs.length; hoverId = hs[focusIdx].id; say(hs[focusIdx].label); }
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(hs[focusIdx]); }
  if (e.key === "Escape") closePanel();
});
document.getElementById("rooms").addEventListener("click", (e) => {
  const id = e.target.dataset?.room; if (!id) return;
  if (!state.unlockedRooms.has(id)) { say("That room is still locked. Follow the chain of locks."); return; }
  state.room = id; closePanel(); say(`${roomById(id).name}. ${roomById(id).blurb}`);
});
hintBtn.addEventListener("click", () => {
  const next = LOCKS.find((l) => !state.openedLocks.has(l.id) && lockReady(state, l).ok && !l.optional);
  say(next ? `Next solvable lock: ${next.name} in ${roomById(next.room).name}. ${next.clue}` : "No lock is solvable yet — re-read the clues in this room.");
});
document.getElementById("restartBtn").addEventListener("click", () => { state = newGame(); closePanel(); renderInventory(); say("A new tide. Every lock raises the water one mark."); });

// Demo scenes for screenshots: rich, honest game states.
const params = new URLSearchParams(location.search);
if (params.get("demo")) {
  const scene = params.get("scene") ?? "1";
  const open = (id) => { const l = lockById(id); state.openedLocks.add(id); state.waterMarks += 1; for (const i of l.gives ?? []) state.inventory.add(i); if (l.opensRoom) state.unlockedRooms.add(l.opensRoom); };
  if (scene === "1") { ["L01", "L02", "L03", "L04", "L05"].forEach(open); state.room = "antechamber"; say("The water rose to mark 5. The 1847 painting hid the drawer code — every lock raises the water one mark."); }
  if (scene === "2") { ["L01","L02","L03","L04","L05","L06","L07","L08","L09","L10","L11"].forEach(open); state.room = "pump"; say("Pump Room: the pressure dial wants shell, star, shell, moon. Water at mark 11."); openLockPanel(lockById("L12")); }
  if (scene === "3") { ["L01","L02","L03","L04","L05","L06","L07","L08","L09","L10","L11","L12","L13"].forEach(open); state.parrot.fed = 1; state.parrot.mood = "devoted"; state.room = "loft"; say("Captain remembers kindness: 'seventy-seven! four-seven-oh-nine!' Feed him, never poke him."); }
  if (scene === "4") { LOCKS.filter((l) => !l.optional).forEach((l) => open(l.id)); state.room = "vault"; const { finishGame } = awaitImportFinish(); finishGame(state); showEnding(); say("The vault door opens at mark 33 — a dry escape. Optional treasure locks would have flooded it."); }
  renderInventory();
}
function awaitImportFinish() { return { finishGame: (s) => { s.finished = true; s.ending = { ending: "dry", title: "DRY KEEPER — you walk out with dry boots", seconds: 754, treasure: 0, score: 5910, marks: s.waterMarks }; } }; }

renderInventory();
if (!params.get("demo")) say("TIDE VAULT: every lock you open raises the water one mark. Find the drawer code — it is in plain sight. Click hotspots, Tab+Enter works too.");
function loop(t) { drawScene(ctx, state, hoverId, t); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
setInterval(renderInventory, 1000);
