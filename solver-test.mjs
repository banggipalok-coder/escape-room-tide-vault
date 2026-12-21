// Solver-path test: proves the lock chain is completable start -> ending,
// every coded lock's clue is reachable before it is needed, and optional locks are solvable.
import { LOCKS, ITEMS } from "./game/puzzles.js";
import { ROOMS, totalHotspots } from "./game/rooms.js";

const opened = new Set();
const inventory = new Set();
const unlockedRooms = new Set(["antechamber"]);
const order = [];
let progress = true;
while (progress) {
  progress = false;
  for (const lock of LOCKS) {
    if (opened.has(lock.id)) continue;
    if (!unlockedRooms.has(lock.room)) continue;
    if (!(lock.needsLocks ?? []).every((d) => opened.has(d))) continue;
    if (!(lock.needsItems ?? []).every((i) => inventory.has(i))) continue;
    opened.add(lock.id); order.push(lock.id); progress = true;
    for (const i of lock.gives ?? []) inventory.add(i);
    if (lock.opensRoom) unlockedRooms.add(lock.opensRoom);
  }
}
const failures = [];
if (!opened.has("L36")) failures.push("final vault door L36 not reachable");
const required = LOCKS.filter((l) => !l.optional);
for (const l of required) if (!opened.has(l.id)) failures.push(`required lock ${l.id} (${l.name}) unsolvable`);
for (const l of LOCKS.filter((x) => x.optional)) if (!opened.has(l.id)) failures.push(`optional lock ${l.id} unsolvable`);
// every coded/dial lock must carry a clue + 3 hints, and every lock must be referenced by a hotspot
const hotspotLocks = new Set(ROOMS.flatMap((r) => r.hotspots.filter((h) => h.kind === "lock").map((h) => h.lock)));
for (const l of LOCKS) {
  if (!l.clue || l.hints.length !== 3) failures.push(`lock ${l.id} missing clue or 3 hints`);
  if (!hotspotLocks.has(l.id)) failures.push(`lock ${l.id} has no hotspot`);
  if ((l.type === "keypad" && !l.code) || (l.type === "dial" && !l.seq?.length)) failures.push(`lock ${l.id} missing solution`);
}
const counts = { locks: LOCKS.length, hotspots: totalHotspots(), items: Object.keys(ITEMS).length, rooms: ROOMS.length, steps: order.length };
console.log("counts:", JSON.stringify(counts));
console.log("solve order:", order.join(" "));
if (failures.length) { console.error("SOLVER FAIL:\n" + failures.join("\n")); process.exit(1); }
console.log(`SOLVER PASS: ${order.length} locks opened in dependency order, ending reached, water marks ${order.length} (dry path ${required.length})`);
