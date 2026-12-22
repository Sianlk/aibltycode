import { isDraftPracticeHost } from "./lessonPractice";

export const CONSOLE_SWITCH = "aiblty.console-preview";
export function consolePreviewEnabled(host: string, search: string, setting?: string | null): boolean {
  return isDraftPracticeHost(host) && (new URLSearchParams(search).get("console") === "1" || setting === "on");
}
export function currentConsolePreview(): boolean {
  let setting: string | null = null;
  try { setting = sessionStorage.getItem(CONSOLE_SWITCH); } catch { /* The query remains available. */ }
  return consolePreviewEnabled(window.location.hostname, window.location.search, setting);
}
export type RelayNode = { id: string; name: string; role: string; x: number; y: number };
export type Cable = [string, string];
export interface RelayLevel { title: string; goal: string; skill: string; hint: string; recap: string; budget: number; nodes: RelayNode[] }
const source: RelayNode = { id: "source", name: "Uplink", role: "Sends the signal", x: .18, y: .36 };
const gate: RelayNode = { id: "gate", name: "Access gate", role: "Checks permission before forwarding", x: .43, y: .26 };
const relay: RelayNode = { id: "relay", name: "Relay", role: "Forwards a signal", x: .46, y: .57 };
const backup: RelayNode = { id: "backup", name: "Backup", role: "Independent forwarding route", x: .67, y: .28 };
const beacon: RelayNode = { id: "beacon", name: "Beacon", role: "Receives the signal", x: .83, y: .57 };
const archive: RelayNode = { id: "archive", name: "Archive", role: "Private storage; keep disconnected", x: .22, y: .73 };
export const relayLevels: RelayLevel[] = [
  { title: "Wake the beacon", goal: "Connect Uplink → Relay → Beacon using two cables.", skill: "A network path connects a sender to a receiver through a relay.", hint: "Select Uplink, then Relay. Select Relay, then Beacon. Test your network.", recap: "A relay forwards a signal. Your two links made one complete path.", budget: 2, nodes: [source, relay, beacon] },
  { title: "Protect the archive", goal: "Route the signal through Access gate and Relay. Keep Archive disconnected. Use at most three cables.", skill: "Access control checks permission before data reaches a service. Not every device belongs on a route.", hint: "Use Uplink → Access gate → Relay → Beacon. Archive should have no cables.", recap: "The gate checks permission. Keeping the archive separate avoids unnecessary access to private storage.", budget: 3, nodes: [source, gate, relay, archive, beacon] },
  { title: "Survive a relay outage", goal: "Keep the gate on every route. Build a Relay path AND a Backup path so the beacon survives Relay going offline. Five cables maximum.", skill: "Redundancy gives a system a second working path when one component fails.", hint: "Connect Uplink to Access gate. From the gate build two branches: Relay → Beacon and Backup → Beacon.", recap: "Both branches share the gate, but not the relay. The beacon stayed connected when Relay went offline. The gate is still a single point of failure.", budget: 5, nodes: [source, gate, relay, backup, beacon] },
];
export function toggleCable(cables: Cable[], a: string, b: string): Cable[] {
  if (a === b) return cables;
  const exists = cables.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  return exists ? cables.filter(([x, y]) => !((x === a && y === b) || (x === b && y === a))) : [...cables, [a, b]];
}
export function connected(cables: Cable[], start: string, end: string, excluded?: string | string[]): boolean {
  const blocked = new Set(typeof excluded === "string" ? [excluded] : excluded || []);
  if (blocked.has(start) || blocked.has(end)) return false;
  const visited = new Set([start]);
  const queue = [start];
  for (const node of queue) {
    for (const [a, b] of cables) {
      const next = a === node ? b : b === node ? a : null;
      if (next && !blocked.has(next) && !visited.has(next)) { visited.add(next); queue.push(next); }
    }
  }
  return visited.has(end);
}
export function evaluateRelay(levelIndex: number, cables: Cable[]): { won: boolean; why: string } {
  const level = relayLevels[levelIndex];
  if (!level || cables.some(([a, b]) => a === b || !level.nodes.some(n => n.id === a) || !level.nodes.some(n => n.id === b))) return { won: false, why: "Use only the devices in this mission." };
  if (cables.length > level.budget) return { won: false, why: `Too many cables. Remove unnecessary links to stay within ${level.budget}. Select the same pair again to remove its cable.` };
  if (cables.some(c => c.includes("archive"))) return { won: false, why: "Archive is private storage, not a forwarding device. Disconnect it so the signal cannot enter it." };
  if (!connected(cables, "source", "beacon")) return { won: false, why: "The beacon has no complete path from Uplink. Join the separate devices into one continuous route." };
  if (levelIndex === 0 && connected(cables, "source", "beacon", "relay")) return { won: false, why: "The signal bypasses Relay. This mission teaches forwarding: remove the direct cable and route through Relay." };
  if (levelIndex > 0 && connected(cables, "source", "beacon", "gate")) return { won: false, why: "A route bypasses Access gate. Permission must be checked on every route. Remove the bypass and start through the gate." };
  if (levelIndex === 1 && connected(cables, "source", "beacon", "relay")) return { won: false, why: "The gate is present, but Relay is bypassed. Connect the gate to Relay, then Relay to Beacon." };
  if (levelIndex === 2) {
    if (connected(cables, "source", "beacon", ["relay", "backup"])) return { won: false, why: "A cable skips both forwarding branches. Remove that shortcut: the beacon must use Relay or Backup, not a direct gate-to-beacon link." };
    if (!connected(cables, "source", "beacon", "backup")) return { won: false, why: "You have no independent primary route through Relay. Build that route as well as the backup." };
    if (!connected(cables, "source", "beacon", "relay")) return { won: false, why: "Outage test failed: taking Relay offline disconnects Beacon. Add a separate branch through Backup, still behind Access gate." };
  }
  return { won: true, why: levelIndex === 2 ? "Outage test passed. Relay is offline and Backup keeps Beacon connected behind the gate." : "Signal received. Your network meets every mission goal." };
}
export function renderScale(width: number, dpr: number, quality: "auto" | "economy"): number {
  return Math.min(Math.max(dpr, 1), quality === "economy" ? 1 : width < 600 ? 1.25 : 1.5);
}