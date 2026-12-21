// TIDE VAULT — game state: water marks, inventory, parrot memory, endings.
import { LOCKS } from "./puzzles.js";

export const MAX_MARKS = 36;

export function newGame() {
  return {
    room: "antechamber",
    unlockedRooms: new Set(["antechamber"]),
    openedLocks: new Set(),
    inventory: new Set(),
    waterMarks: 0,
    startedAt: Date.now(),
    parrot: { fed: 0, poked: 0, mood: "wary" },
    hintsUsed: 0,
    finished: false,
    ending: null,
  };
}

export function lockById(id) { return LOCKS.find((l) => l.id === id); }

export function lockReady(state, lock) {
  if (state.openedLocks.has(lock.id)) return { ok: false, why: "Already open." };
  for (const dep of lock.needsLocks ?? []) {
    if (!state.openedLocks.has(dep)) return { ok: false, why: `Something must happen first (${lockById(dep).name}).` };
  }
  for (const item of lock.needsItems ?? []) {
    if (!state.inventory.has(item)) return { ok: false, why: `You need: ${item}.` };
  }
  return { ok: true };
}

export function openLock(state, lock) {
  state.openedLocks.add(lock.id);
  state.waterMarks = Math.min(MAX_MARKS, state.waterMarks + 1);
  for (const item of lock.gives ?? []) state.inventory.add(item);
  if (lock.opensRoom) state.unlockedRooms.add(lock.opensRoom);
  if (lock.id === "L36") finishGame(state);
  return state;
}

export function feedParrot(state) {
  state.parrot.fed += 1;
  state.parrot.mood = state.parrot.poked > 0 && state.parrot.fed < 2 ? "forgiving" : "devoted";
  return state.parrot.mood === "devoted"
    ? "Captain crunches happily: 'seventy-seven! four-seven-oh-nine!'"
    : "Captain takes the cracker, but side-eyes you. 'seventy-seven... maybe more.'";
}

export function pokeParrot(state) {
  state.parrot.poked += 1;
  state.parrot.mood = "offended";
  return "Captain shrieks and bites the air. He will remember that. Feed him twice to be forgiven.";
}

export function parrotCodeKnown(state) {
  return state.parrot.fed >= 1 && !(state.parrot.poked > 0 && state.parrot.fed < 2);
}

export function finishGame(state) {
  state.finished = true;
  const seconds = Math.round((Date.now() - state.startedAt) / 1000);
  const treasure = ["goldCoin", "silverCoin", "ruby"].filter((i) => state.inventory.has(i)).length;
  let ending, title;
  if (state.waterMarks <= 33) { ending = "dry"; title = "DRY KEEPER — you walk out with dry boots"; }
  else if (state.waterMarks <= 35) { ending = "wet"; title = "WET ESCAPE — waist-deep, but out"; }
  else { ending = "drowned"; title = "DROWNED-BUT-OUT — you swim through the vault door"; }
  const score = Math.max(0, 10000 - seconds * 5 - state.hintsUsed * 150 - state.waterMarks * 40 + treasure * 500);
  state.ending = { ending, title, seconds, treasure, score, marks: state.waterMarks };
  return state.ending;
}

export function waterFraction(state) { return state.waterMarks / MAX_MARKS; }
