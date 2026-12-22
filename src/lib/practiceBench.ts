// Build Bench: pure models for six hands-on builds on a virtual bench. Everything here is a
// made-up fixture and a deterministic rule. No hardware, operating system or network is touched.
export type BenchCheck = { name: string; pass: boolean; detail: string };
export type BenchResult = { pass: boolean; headline: string; lines: string[]; checks: BenchCheck[] };
const check = (name: string, pass: boolean, good: string, bad: string): BenchCheck => ({ name, pass, detail: pass ? good : bad });

// ---------- Memory modules on a virtual board ----------
export type Module = { id: string; label: string; gen: "DDR4" | "DDR5"; gb: number };
export type SlotId = "A1" | "A2" | "B1" | "B2";
export type Seat = { module: string; latched: boolean };
export type Seats = Partial<Record<SlotId, Seat>>;
export const SLOTS: { id: SlotId; channel: "A" | "B"; note: string }[] = [
  { id: "A1", channel: "A", note: "nearest the processor" }, { id: "A2", channel: "A", note: "second from the processor" },
  { id: "B1", channel: "B", note: "third from the processor" }, { id: "B2", channel: "B", note: "furthest from the processor" },
];
export const BOARD = { name: "Larkspur B-450 (made-up board)", gen: "DDR4" as const, pair: ["A2", "B2"] as SlotId[], manual: "Manual, page 12: this board takes DDR4 only. With two modules, fill A2 and B2 first." };
export const NOTCH = { DDR4: "notch slightly right of centre", DDR5: "notch nearer the centre" };

// Why a module cannot go into a slot, or null when it can. A wrong-generation module is never seated.
export function placeProblem(module: Module, seats: Seats, slot: SlotId): string | null {
  if (seats[slot]) return `Slot ${slot} already holds a module. Remove it first.`;
  if (Object.values(seats).some(seat => seat.module === module.id)) return `${module.label} is already on the board.`;
  if (module.gen !== BOARD.gen) return `${module.label} does not go in: its ${NOTCH[module.gen]}, and this ${BOARD.gen} slot's key is in a different place. The key is there to stop the wrong type. Never force it.`;
  return null;
}
export function place(tray: Module[], seats: Seats, moduleId: string, slot: SlotId): Seats {
  const module = tray.find(item => item.id === moduleId);
  return !module || placeProblem(module, seats, slot) ? seats : { ...seats, [slot]: { module: moduleId, latched: false } };
}
export const latch = (seats: Seats, slot: SlotId): Seats => (seats[slot] ? { ...seats, [slot]: { ...seats[slot], latched: true } } : seats);
export function unseat(seats: Seats, slot: SlotId): Seats { const next = { ...seats }; delete next[slot]; return next; }

export function powerOn(tray: Module[], seats: Seats): BenchResult {
  const used = SLOTS.filter(slot => seats[slot.id]).map(slot => ({ ...slot, seat: seats[slot.id], module: tray.find(item => item.id === seats[slot.id].module) }));
  const loose = used.filter(item => !item.seat.latched);
  const live = used.filter(item => item.seat.latched);
  const total = live.reduce((sum, item) => sum + item.module.gb, 0);
  const channels = new Set(live.map(item => item.channel));
  const matched = used.length === 2 && used[0].module.gb === used[1].module.gb && used[0].module.gen === used[1].module.gen;
  const inPair = used.length === 2 && BOARD.pair.every(id => seats[id]);
  const post = live.length > 0 && !loose.length;
  const lines = [
    "Power button pressed (simulated).",
    !used.length ? "No POST: no memory found. The board gives a repeating beep." : loose.length ? `No POST: the module in ${loose.map(item => item.id).join(" and ")} is resting in the slot but not clicked in, so its contacts do not reach. Repeating beep.` : `POST ok: ${total} GB detected, ${channels.size === 2 ? "dual" : "single"} channel.`,
  ];
  const sameChannel = used.length === 2 && used[0].channel === used[1].channel;
  const checks = [
    check("Two modules are on the board", used.length === 2, "Two modules seated.", used.length < 2 ? `Only ${used.length} seated. The brief asks for two.` : `${used.length} are seated. The brief asks for two.`),
    check("Each module is pressed in until both latches click", used.length > 0 && !loose.length, "Both latches are closed on every module.", used.length ? `${loose.map(item => item.id).join(" and ")} still ${loose.length === 1 ? "needs" : "need"} pressing down. A module that only rests in the slot is not connected.` : "Nothing is seated yet."),
    check("The two modules are a matched pair", matched, `Two ${used[0]?.module.gb} GB ${used[0]?.module.gen} modules.`, used.length === 2 ? `${used[0].module.gb} GB and ${used[1].module.gb} GB are not a matched pair. The PC may start, but the brief asks for two the same.` : "A pair needs two modules."),
    check("They sit in the pair of slots the manual names", inPair, "A2 and B2: one module on each channel, in the slots the manual fills first.", used.length !== 2 ? "Seat two modules first." : sameChannel ? `${used[0].id} and ${used[1].id} are both on channel ${used[0].channel}. The PC starts, but only one memory channel is used. Put one module on each channel.` : `${used[0].id} and ${used[1].id} use both channels, but the manual says to fill A2 and B2 first.`),
  ];
  const pass = post && checks.every(item => item.pass);
  return { pass, headline: pass ? `POST ok: ${total} GB, dual channel.` : post ? "It starts, but the build is not what the brief asks for." : "No POST.", lines, checks };
}

// ---------- A low-voltage series circuit ----------
export const TERMINALS = ["bat+", "bat-", "res1", "res2", "sw1", "sw2", "led+", "led-"] as const;
export type Terminal = (typeof TERMINALS)[number];
export type Wire = [Terminal, Terminal];
export const TERMINAL_NAMES: Record<Terminal, string> = { "bat+": "Battery + (positive)", "bat-": "Battery − (negative)", res1: "Resistor end 1", res2: "Resistor end 2", sw1: "Switch contact 1", sw2: "Switch contact 2", "led+": "LED anode (+, longer leg)", "led-": "LED cathode (−, shorter leg, flat side)" };
export const CIRCUIT = { volts: 3, ledVolts: 2, ohms: 100, text: "3 V battery pack (two AA cells), 100 Ω resistor, push switch, red LED (needs about 2 V)" };
export type CircuitState = "lit" | "open-switch" | "broken" | "reversed" | "short" | "overload" | "no-led" | "parallel";
export type CircuitResult = BenchResult & { state: CircuitState; milliamps: number };
const sameLink = <T extends string>(a: [T, T], b: [T, T]) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
// Adds a link between two different points unless that link already exists.
export function connect<T extends string>(links: [T, T][], from: T, to: T): [T, T][] {
  return from === to || links.some(link => sameLink(link, [from, to])) ? links : [...links, [from, to]];
}
export const disconnect = <T extends string>(links: [T, T][], index: number): [T, T][] => links.filter((_, at) => at !== index);

export function simulateCircuit(wires: Wire[], switchClosed: boolean): CircuitResult {
  // Terminals joined by wires become one net.
  const net: Record<string, string> = Object.fromEntries(TERMINALS.map(terminal => [terminal, terminal]));
  const find = (terminal: string): string => (net[terminal] === terminal ? terminal : (net[terminal] = find(net[terminal])));
  for (const [a, b] of wires) net[find(a)] = find(b);
  const parts = [{ id: "res", a: find("res1"), b: find("res2") }, { id: "sw", a: find("sw1"), b: find("sw2") }, { id: "led", a: find("led+"), b: find("led-") }].filter(part => part.a !== part.b);
  type Path = { parts: string[]; ledForward: boolean };
  const paths: Path[] = [];
  const walk = (at: string, used: string[], ledForward: boolean) => {
    if (at === find("bat-")) { paths.push({ parts: used, ledForward }); return; }
    for (const part of parts) {
      if (used.includes(part.id) || (part.a !== at && part.b !== at)) continue;
      walk(part.a === at ? part.b : part.a, [...used, part.id], part.id === "led" ? part.a === at : ledForward);
    }
  };
  const shorted = find("bat+") === find("bat-");
  if (!shorted) walk(find("bat+"), [], true);
  const flows = (path: Path) => (!path.parts.includes("sw") || switchClosed) && (!path.parts.includes("led") || path.ledForward);
  const live = paths.filter(flows);
  const path = live[0];
  const state: CircuitState = shorted ? "short" : !paths.length ? "broken" : !live.length ? (paths.some(item => !item.parts.includes("led") || item.ledForward) ? "open-switch" : "reversed")
    : live.length > 1 ? "parallel" : !path.parts.includes("led") && !path.parts.includes("res") ? "short" : !path.parts.includes("res") ? "overload" : !path.parts.includes("led") ? "no-led" : "lit";
  const milliamps = state === "lit" ? Math.round(((CIRCUIT.volts - CIRCUIT.ledVolts) / CIRCUIT.ohms) * 1000) : 0;
  const loose = TERMINALS.filter(terminal => !wires.some(wire => wire.includes(terminal)));
  const headline = {
    lit: `The LED is lit: about ${milliamps} mA is flowing.`, "open-switch": "The LED is dark: the switch is open, so the loop has a gap.", broken: "The LED is dark: there is no complete loop from battery + back to battery −.",
    reversed: "The LED is dark: it is in backwards, so it blocks the current.", short: "Short circuit: a path joins battery + to battery − with nothing to limit the current. The simulated battery was disconnected.",
    overload: "The LED flashes once and goes dark: with no resistor in the loop, too much current flowed. A real LED would be damaged.", "no-led": "Current flows through the resistor, but the LED is not in the loop, so nothing lights.", parallel: "There is more than one route for the current, so this is not a single series loop.",
  }[state];
  const inLoop = (id: string) => paths.some(item => item.parts.includes(id));
  const forward = paths.some(item => item.parts.includes("led") && item.ledForward);
  const checks = [
    check("There is one complete loop from battery + back to battery −", paths.length === 1 && !shorted, "One loop, with no branches.", shorted ? "A wire joins battery + straight to battery −. Remove it." : paths.length > 1 ? "There are branches. A series circuit has exactly one route." : loose.length ? `The loop has a gap. Not connected yet: ${loose.map(terminal => TERMINAL_NAMES[terminal]).join(", ")}.` : "Every terminal has a wire, but they do not form one loop. Each part needs one wire in and one wire out."),
    check("The switch is in the loop and closed", inLoop("sw") && switchClosed, "The switch completes the loop.", !inLoop("sw") ? "The switch is not part of the loop, so it cannot turn the LED off." : "The switch is open. Press it to close the gap."),
    check("The resistor is in the loop to limit the current", inLoop("res"), `${CIRCUIT.ohms} Ω holds the current to a safe level for the LED.`, "Without the resistor nothing limits the current through the LED."),
    check("Current enters the LED at its anode (+)", inLoop("led") && forward, "The LED faces the right way: anode towards battery +.", !inLoop("led") ? "The LED is not part of the loop." : "The LED is reversed. Following the loop from battery +, the current must reach the anode (+, longer leg) first."),
  ];
  const lines = [`Parts: ${CIRCUIT.text}.`, `Switch: ${switchClosed ? "closed" : "open"}.`, state === "lit" ? `Current = (${CIRCUIT.volts} V − ${CIRCUIT.ledVolts} V) ÷ ${CIRCUIT.ohms} Ω = ${milliamps} mA.` : "Current: 0 mA through the LED."];
  return { state, milliamps, pass: state === "lit" && checks.every(item => item.pass), headline, lines, checks };
}

// ---------- Two PCs and a switch ----------
export const PORTS = ["pca", "pcb", "sw1", "sw2", "sw3", "sw4"] as const;
export type Port = (typeof PORTS)[number];
export type Cable = [Port, Port];
export const PORT_NAMES: Record<Port, string> = { pca: "PC-A network port", pcb: "PC-B network port", sw1: "Switch port 1", sw2: "Switch port 2", sw3: "Switch port 3", sw4: "Switch port 4" };
export type Host = { ip: string; mask: string };
export const MASKS = [{ value: "255.255.255.0", label: "255.255.255.0 (/24: first three numbers name the network)" }, { value: "255.255.0.0", label: "255.255.0.0 (/16: first two numbers name the network)" }, { value: "255.255.255.128", label: "255.255.255.128 (/25: half of a /24)" }];
export const PC_A: Host = { ip: "192.168.10.11", mask: "255.255.255.0" };

export function parseIp(text: string): number[] | null {
  const match = /^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*$/.exec(text ?? "");
  if (!match) return null;
  const parts = match.slice(1).map(Number);
  return parts.every(part => part <= 255) ? parts : null;
}
const asNumber = (parts: number[]) => parts.reduce((sum, part) => sum * 256 + part, 0);
export const networkOf = (ip: number[], mask: number[]) => ip.map((part, at) => part & mask[at]).join(".");
// One cable per port: plugging a cable into a port in use replaces the cable that was there.
export function plug(cables: Cable[], from: Port, to: Port): Cable[] {
  if (from === to) return cables;
  return [...cables.filter(cable => !cable.includes(from) && !cable.includes(to)), [from, to]];
}
const isSwitch = (port: Port) => port.startsWith("sw");
const other = (cables: Cable[], port: Port): Port | null => { const cable = cables.find(item => item.includes(port)); return cable ? (cable[0] === port ? cable[1] : cable[0]) : null; };

export function simulatePing(cables: Cable[], a: Host, b: Host): BenchResult {
  const farA = other(cables, "pca"), farB = other(cables, "pcb");
  const viaSwitch = !!farA && !!farB && isSwitch(farA) && isSwitch(farB);
  const direct = farA === "pcb";
  const linked = viaSwitch || direct;
  const ipA = parseIp(a.ip), ipB = parseIp(b.ip), maskA = parseIp(a.mask), maskB = parseIp(b.mask);
  const hostBits = ipB && maskB ? asNumber(ipB.map((part, at) => part & (255 - maskB[at]))) : -1;
  const allOnes = maskB ? asNumber(maskB.map(part => 255 - part)) : -1;
  const addressProblem = !ipB ? "PC-B's address is not four numbers from 0 to 255 separated by dots." : !maskB ? "PC-B has no subnet mask." : ipB.join(".") === ipA.join(".") ? "PC-B has the same address as PC-A. Two devices cannot share one address: this is an address conflict." : hostBits === 0 ? "That address is the name of the network itself, not a device on it." : hostBits === allOnes ? "That address is the network's broadcast address, which no single device may use." : null;
  const aSeesB = !!ipB && networkOf(ipA, maskA) === networkOf(ipB, maskA);
  const bSeesA = !!ipB && !!maskB && networkOf(ipB, maskB) === networkOf(ipA, maskB);
  const reply = linked && !addressProblem && aSeesB && bSeesA;
  const target = ipB ? ipB.join(".") : b.ip.trim() || "(no address)";
  const lines = [`PC-A (${a.ip}, mask ${a.mask})> ping ${target}   [simulated]`];
  if (!ipB) lines.push("Ping request could not find the host. Check the address.");
  else if (!maskB) lines.push("PC-B has no subnet mask yet, so it cannot tell which addresses are on its own network.");
  else if (!farA) lines.push("General failure: PC-A's network cable is unplugged.");
  else if (!linked) lines.push("Request timed out.", "Request timed out.", `PC-A is cabled, but ${farB ? "the two cables do not end at the same device" : "PC-B's cable is unplugged"}.`);
  else if (addressProblem && ipB.join(".") === ipA.join(".")) lines.push("Address conflict: another device on the network is already using this address.");
  else if (!aSeesB) lines.push("Destination host unreachable.", `PC-A works out that ${target} is on network ${networkOf(ipB, maskA)}, not its own network ${networkOf(ipA, maskA)}. There is no router on this bench to carry it across.`);
  else if (!bSeesA) lines.push("Request timed out.", `The request arrives, but PC-B (mask ${b.mask}) believes PC-A is on a different network (${networkOf(ipA, maskB)} against its own ${networkOf(ipB, maskB)}), so its reply has nowhere to go.`);
  else if (addressProblem) lines.push("Request timed out.");
  else lines.push(`Reply from ${target}: time<1ms`, `Reply from ${target}: time<1ms`, "2 sent, 2 received, 0 lost.");
  const checks = [
    check("Both PCs are cabled to the switch", viaSwitch, `PC-A is in ${PORT_NAMES[farA]?.toLowerCase()} and PC-B is in ${PORT_NAMES[farB]?.toLowerCase()}. Any free ports will do.`, direct ? "The PCs are cabled straight to each other. The brief asks for both to go through the switch, which is how a third device could join later." : !farA || !farB ? `${!farA ? "PC-A" : "PC-B"} has no cable.` : "Each PC's cable must end at a port on the switch."),
    check("PC-B has a usable address of its own", !addressProblem, `${target} is a valid address for one device.`, addressProblem ?? ""),
    check("Both PCs agree they are on the same network", !!ipB && !!maskB && aSeesB && bSeesA, `Both work out network ${ipB && maskA ? networkOf(ipB, maskA) : ""}, so they talk directly through the switch.`, !ipB || !maskB ? "This is checked once PC-B has an address and a mask." : !aSeesB ? `With mask ${a.mask}, PC-A is on ${networkOf(ipA, maskA)} but PC-B's address is on ${networkOf(ipB, maskA)}. The network parts must match.` : `PC-B's mask ${b.mask} makes it compare a different number of positions than PC-A's ${a.mask}, so the two do not agree. Use the same mask on both.`),
  ];
  return { pass: reply && viaSwitch, headline: reply ? (viaSwitch ? "Ping replied: the two PCs can talk through the switch." : "Ping replied, but the PCs are cabled straight to each other, not through the switch.") : "Ping failed.", lines, checks };
}

// ---------- The six builds ----------
export type RecallChoice = { value: string; label: string; wrong?: string };
export type Recall = { prompt: string; good: string; choices: RecallChoice[] };
type Common = { id: string; title: string; brief: string; goal: string; cue: string; hints: string[]; why: string; recall: Recall };
export type RamBuild = Common & { kind: "ram"; tray: Module[]; seats: Seats };
export type CircuitBuild = Common & { kind: "circuit"; wires: Wire[]; closed: boolean };
export type NetBuild = Common & { kind: "net"; cables: Cable[]; pcB: Host };
export type Build = RamBuild | CircuitBuild | NetBuild;
const recall = (prompt: string, good: string, choices: [string, string?][]): Recall => ({ prompt, good, choices: choices.map(([label, wrong], at) => ({ value: `c${at}`, label, wrong })) });
const ddr4 = (id: string, gb: number, n: number): Module => ({ id, gb, gen: "DDR4", label: `DDR4 ${gb} GB module ${n}` });
const ddr5 = (id: string, n: number): Module => ({ id, gb: 16, gen: "DDR5", label: `DDR5 16 GB module ${n}` });

export const BUILDS: Build[] = [
  {
    id: "ram-seat", kind: "ram", title: "Seat two memory modules",
    brief: "A made-up desktop is being assembled. Its board has four memory slots and two matching DDR4 modules are on the bench. The power is off and unplugged.",
    goal: "Seat both modules in the pair of slots the manual names, press each one in until its latches click, then power on.",
    cue: "Match, pair, click: matching modules, the manual's pair of slots, pressed until both latches click.",
    hints: ["Read the manual line on the board. It names two slots, and they are not next to each other.", "A2 and B2 put one module on each channel. Two modules side by side in A1 and A2 share one channel.", "A module that only rests in the slot is not connected. Use “Press in until the latches click” on each one before powering on."],
    why: "One module per channel lets the processor use both memory channels at once, the manual's slots are the ones the board is tuned for with two modules, and the click means the contacts are fully home.",
    tray: [ddr4("m1", 8, 1), ddr4("m2", 8, 2)], seats: {},
    recall: recall("A different made-up board's manual says: “Two modules: use DIMM_A2 and DIMM_B2.” You fit your two matching modules in A1 and A2 instead. What is the most likely result?", "A1 and A2 are both on channel A, so the PC starts but uses one memory channel instead of two.", [["It will not start at all", "Two seated modules on one channel still work. The PC starts, but in single-channel mode."], ["It starts, but both modules share one channel, so memory is slower"], ["It starts and nothing is different", "The amount of memory is the same, but both modules share channel A, so only one channel is used."]]),
  },
  {
    id: "ram-mismatch", kind: "ram", title: "Fix the DDR4 / DDR5 mix-up",
    brief: "The same DDR4 board will not start. Someone bought two DDR5 modules for it, and they are lying on the bench beside three DDR4 modules from the spares box. The power is off and unplugged.",
    goal: "Get the PC to POST with a matched pair this board supports, in the slots the manual names.",
    cue: "The notch is the key: if it does not line up, it is the wrong generation. Never force it.",
    hints: ["Try to place a DDR5 module and read why the board refuses it.", "The board is DDR4 only. In the spares box, look for two DDR4 modules of the same size.", "Seat the two 8 GB DDR4 modules in A2 and B2, click both in, and power on. The 16 GB module is the odd one out."],
    why: "DDR4 and DDR5 use different voltages and signalling, so the slot is keyed to refuse the wrong one. No setting can make them compatible: the fix is the right generation, as a matched pair.",
    tray: [ddr5("n1", 1), ddr5("n2", 2), ddr4("m1", 8, 1), ddr4("m2", 8, 2), ddr4("m3", 16, 3)], seats: {},
    recall: recall("A made-up laptop's label says “DDR5 SO-DIMM”. A friend offers a spare DDR4 SO-DIMM “because it is the same size”. What happens if you try it?", "The key notch is in a different place, so it will not seat. Pushing harder damages the slot.", [["It works, just slower", "The generations are not interchangeable. The notch will not line up, so it does not seat at all."], ["The notch does not line up, so it will not seat, and it must not be forced"], ["It works after a firmware update", "No update changes the slot's key or its voltage. It will not seat."]]),
  },
  {
    id: "circuit-series", kind: "circuit", title: "Wire a switch, resistor and LED in series",
    brief: "On a low-voltage practice board there is a 3 V battery pack, a 100 Ω resistor, a push switch and a red LED. Nothing is connected yet.",
    goal: "Wire all four parts into one loop so that closing the switch lights the LED. Then close the switch and test.",
    cue: "One loop, one way: out of battery +, through every part, back to battery −, entering the LED at its + leg.",
    hints: ["Each part needs one wire in and one wire out, so four parts make a loop of four wires.", "Start at battery +. The order of switch and resistor does not matter, but the LED's anode (+) must face battery +.", "One working loop: battery + to switch 1, switch 2 to resistor 1, resistor 2 to LED anode, LED cathode to battery −. Then close the switch."],
    why: "In a series loop the same current passes through every part, so a gap anywhere stops all of it, the resistor limits all of it, and the LED only allows it one way.",
    wires: [], closed: false,
    recall: recall("A made-up bike light has a battery, a switch and a bulb in one loop. The switch is moved from before the bulb to after it. What changes?", "Nothing. In a single loop the same current passes through every part, so the order does not matter.", [["The bulb is dimmer", "Brightness depends on the current, and the same current flows whichever side the switch is on. Nothing changes."], ["The switch stops working", "A gap anywhere in a single loop stops the current, so the switch works on either side."], ["Nothing: in one loop, order does not matter"]]),
  },
  {
    id: "circuit-reversed", kind: "circuit", title: "Find why the LED stays dark",
    brief: "Someone has already wired the practice board and closed the switch, but the LED stays dark. Every part is connected and the battery is fresh.",
    goal: "Test it, read the result, then change the wiring so the LED lights.",
    cue: "An LED is a one-way gate: long leg (+) towards battery +.",
    hints: ["Press “Test the circuit” first and read which check fails.", "Follow the loop from battery +. Which leg of the LED does the current reach first?", "Remove the two wires on the LED and swap them: resistor 2 to LED anode, LED cathode to battery −."],
    why: "A diode conducts in one direction only. Reversed, it blocks the current without harm at this low voltage, so turning it round is the whole fix.",
    wires: [["bat+", "sw1"], ["sw2", "res1"], ["res2", "led-"], ["led+", "bat-"]], closed: true,
    recall: recall("A made-up LED torch does nothing after its battery holder is put in the wrong way round. The battery is fresh. Why is the LED dark?", "The current now tries to enter the LED the wrong way, and an LED only conducts in one direction.", [["The resistor blocks reversed current", "A resistor behaves the same in both directions. It is the LED that conducts one way only."], ["An LED lets current through in one direction only"], ["The battery drained instantly", "No current flowed at all, so nothing was drained. The LED blocked it."]]),
  },
  {
    id: "net-switch", kind: "net", title: "Join two PCs through a switch",
    brief: "Two made-up PCs sit on the bench with an unmanaged 4-port switch and two network cables. PC-A is already set to 192.168.10.11 with mask 255.255.255.0. PC-B has no address yet. Nothing here is connected to a real network.",
    goal: "Cable both PCs to the switch, give PC-B an address on PC-A's network with a matching mask, then ping.",
    cue: "Same mask, same network part, different last number.",
    hints: ["Each PC gets its own cable to any free port on the switch. Tap a PC port, then a switch port.", "A mask of 255.255.255.0 means the first three numbers name the network. PC-B needs the same first three numbers as PC-A.", "Give PC-B 192.168.10.12 with mask 255.255.255.0. The last number must differ from PC-A's 11, and must not be 0 or 255."],
    why: "A switch passes traffic between devices on one network. Each PC uses its mask to decide whether the other is on its own network; when both agree, they talk directly.",
    cables: [], pcB: { ip: "", mask: "" },
    recall: recall("On a made-up office switch, a printer is 10.0.5.20 and a laptop is 10.0.5.77. Both use mask 255.255.255.0. Can they talk without a router?", "With that mask the first three numbers name the network, and both are 10.0.5, so they are on the same network.", [["No: the last numbers are too far apart", "The last number only identifies the device. The network part, 10.0.5, is the same for both, so yes."], ["Yes: both are on network 10.0.5.0"], ["Only if they are in neighbouring switch ports", "Which port each uses makes no difference on an unmanaged switch. They share network 10.0.5.0, so yes."]]),
  },
  {
    id: "net-repair", kind: "net", title: "Repair the failing ping",
    brief: "Both made-up PCs are cabled to the switch and the link lights are on, but PC-A cannot ping PC-B. PC-A is 192.168.10.11 with mask 255.255.255.0 and must not be changed.",
    goal: "Run the ping, read why it fails, then correct PC-B's settings so the ping replies.",
    cue: "Lights on but no reply? Compare the network parts before touching a cable.",
    hints: ["Run the ping first. The message says which network PC-A thinks PC-B is on.", "PC-A's network is 192.168.10. PC-B's third number is different, so PC-A treats it as far away.", "Change PC-B to 192.168.10.12 and keep the mask 255.255.255.0. Widening only PC-B's mask does not help, because PC-A still disagrees."],
    why: "Link lights only prove the cable. Reaching another device also needs both to place each other on the same network, which is decided by address and mask together.",
    cables: [["pca", "sw1"], ["pcb", "sw3"]], pcB: { ip: "192.168.20.12", mask: "255.255.255.0" },
    recall: recall("Two made-up shop tills are plugged into one switch, with link lights on: 172.16.4.10 and 172.16.5.10, both with mask 255.255.255.0. Ping fails. What do you check first?", "With that mask the networks are 172.16.4 and 172.16.5, which differ, so the tills are on different networks.", [["Replace both cables", "The link lights show the cables are working. The third numbers differ, so the tills are on different networks."], ["Restart the switch", "An unmanaged switch has nothing to reset here. The addresses put the tills on different networks."], ["The addresses: the third numbers put them on different networks"]]),
  },
];

// ---------- Browser-local bench progress, under its own key ----------
export const BENCH_KEY = "aiblty.practice-bench.v1";
export const BENCH_VERSION = 1;
export type BenchEntry = { solved: boolean; attempts: number; recall: "right" | "missed" | null };
export type BenchProgress = { version: number; builds: Record<string, BenchEntry> };
export const freshBench = (): BenchProgress => ({ version: BENCH_VERSION, builds: {} });
export const benchEntry = (progress: BenchProgress, id: string): BenchEntry => progress.builds[id] ?? { solved: false, attempts: 0, recall: null };
export function restoreBench(raw: string | null): BenchProgress {
  const result = freshBench();
  try {
    const data = JSON.parse(raw ?? "");
    if (typeof data !== "object" || data === null || data.version !== BENCH_VERSION || typeof data.builds !== "object" || data.builds === null) return result;
    for (const build of BUILDS) {
      const saved = Object.prototype.hasOwnProperty.call(data.builds, build.id) ? data.builds[build.id] : null;
      if (typeof saved !== "object" || saved === null) continue;
      const solved = saved.solved === true;
      result.builds[build.id] = { solved, attempts: Number.isInteger(saved.attempts) && saved.attempts >= 0 ? Math.min(saved.attempts, 999) : 0, recall: solved && (saved.recall === "right" || saved.recall === "missed") ? saved.recall : null };
    }
  } catch { /* unreadable: start fresh */ }
  return result;
}
export function recordTest(progress: BenchProgress, id: string, pass: boolean): BenchProgress {
  const before = benchEntry(progress, id);
  return { ...progress, builds: { ...progress.builds, [id]: { ...before, attempts: Math.min(before.attempts + 1, 999), solved: before.solved || pass } } };
}
// The recall prompt is answered once, after the build works. The first answer stands.
export function recordRecall(progress: BenchProgress, build: Build, value: string): BenchProgress {
  const before = benchEntry(progress, build.id);
  const choice = build.recall.choices.find(item => item.value === value);
  if (!before.solved || before.recall || !choice) return progress;
  return { ...progress, builds: { ...progress.builds, [build.id]: { ...before, recall: choice.wrong === undefined ? "right" : "missed" } } };
}
export function resetBuild(progress: BenchProgress, id: string): BenchProgress { const builds = { ...progress.builds }; delete builds[id]; return { ...progress, builds }; }
export const benchSummary = (progress: BenchProgress) => ({ total: BUILDS.length, working: BUILDS.filter(build => progress.builds[build.id]?.solved).length, recalled: BUILDS.filter(build => progress.builds[build.id]?.recall === "right").length });
