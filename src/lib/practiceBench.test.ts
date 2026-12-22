import { describe, expect, it } from "vitest";
import { BENCH_KEY, BUILDS, PC_A, TERMINALS, benchSummary, connect, disconnect, freshBench, latch, networkOf, parseIp, place, placeProblem, plug, powerOn, recordRecall, recordTest, resetBuild, restoreBench, simulateCircuit, simulatePing, unseat, type Cable, type RamBuild, type Seats, type Wire } from "./practiceBench";
import { MEMORY_KEY } from "./practiceMemory";
import { PRACTICE_KEY } from "./practiceMissions";

const build = <T,>(id: string) => BUILDS.find(item => item.id === id) as unknown as T;
const failed = (result: { checks: { name: string; pass: boolean }[] }) => result.checks.filter(item => !item.pass).map(item => item.name);
const seat = (ram: RamBuild, pairs: [string, "A1" | "A2" | "B1" | "B2", boolean][]) => pairs.reduce<Seats>((seats, [id, slot, click]) => { const next = place(ram.tray, seats, id, slot); return click ? latch(next, slot) : next; }, {});
const GOOD: Wire[] = [["bat+", "sw1"], ["sw2", "res1"], ["res2", "led+"], ["led-", "bat-"]];
const CABLED: Cable[] = [["pca", "sw1"], ["pcb", "sw2"]];
const B = (ip: string, mask = "255.255.255.0") => ({ ip, mask });

describe("build bench catalogue", () => {
  it("has six builds, each with a goal, a cue, three hints, an explanation and a fresh recall prompt with one right answer", () => {
    expect(BUILDS.map(item => item.id)).toEqual(["ram-seat", "ram-mismatch", "circuit-series", "circuit-reversed", "net-switch", "net-repair"]);
    for (const item of BUILDS) {
      expect(item.hints).toHaveLength(3);
      expect(item.cue).not.toBe("");
      expect(item.why.length).toBeGreaterThan(40);
      expect(item.recall.choices).toHaveLength(3);
      expect(item.recall.choices.filter(choice => choice.wrong === undefined)).toHaveLength(1);
      expect(item.recall.prompt).toMatch(/made-up/);
    }
  });
  it("starts every build in a state that does not already pass", () => {
    for (const item of BUILDS) {
      const result = item.kind === "ram" ? powerOn(item.tray, item.seats) : item.kind === "circuit" ? simulateCircuit(item.wires, item.closed) : simulatePing(item.cables, PC_A, item.pcB);
      expect(result.pass, item.id).toBe(false);
    }
  });
});

describe("memory modules", () => {
  const ram = build<RamBuild>("ram-seat");
  const mix = build<RamBuild>("ram-mismatch");
  it("POSTs in dual channel with a matched pair clicked into A2 and B2", () => {
    const result = powerOn(ram.tray, seat(ram, [["m1", "A2", true], ["m2", "B2", true]]));
    expect(result).toMatchObject({ pass: true, headline: "POST ok: 16 GB, dual channel." });
    expect(failed(result)).toEqual([]);
  });
  it("does not POST when a module only rests in its slot", () => {
    const result = powerOn(ram.tray, seat(ram, [["m1", "A2", true], ["m2", "B2", false]]));
    expect(result.pass).toBe(false);
    expect(result.headline).toBe("No POST.");
    expect(result.lines[1]).toMatch(/B2 is resting in the slot but not clicked in/);
    expect(failed(result)).toEqual(["Each module is pressed in until both latches click"]);
  });
  it("starts in single channel when both modules share channel A, and names the documented pair for A1 and B1", () => {
    const side = powerOn(ram.tray, seat(ram, [["m1", "A1", true], ["m2", "A2", true]]));
    expect(side.pass).toBe(false);
    expect(side.lines[1]).toBe("POST ok: 16 GB detected, single channel.");
    expect(side.checks[3].detail).toMatch(/both on channel A/);
    const other = powerOn(ram.tray, seat(ram, [["m1", "A1", true], ["m2", "B1", true]]));
    expect(other.pass).toBe(false);
    expect(other.checks[3].detail).toMatch(/fill A2 and B2 first/);
    expect(powerOn(ram.tray, {}).lines[1]).toMatch(/no memory found/);
    expect(powerOn(ram.tray, seat(ram, [["m1", "A2", true]])).pass).toBe(false);
  });
  it("never seats a DDR5 module in the DDR4 board, and explains the key notch", () => {
    expect(placeProblem(mix.tray[0], {}, "A2")).toMatch(/does not go in.*Never force it/);
    expect(place(mix.tray, {}, "n1", "A2")).toEqual({});
    expect(placeProblem(mix.tray[2], {}, "A2")).toBeNull();
    const seats = seat(mix, [["m1", "A2", true]]);
    expect(placeProblem(mix.tray[3], seats, "A2")).toMatch(/already holds/);
    expect(placeProblem(mix.tray[2], seats, "B2")).toMatch(/already on the board/);
    expect(unseat(seats, "A2")).toEqual({});
  });
  it("needs the matched DDR4 pair, not the odd 16 GB module", () => {
    expect(powerOn(mix.tray, seat(mix, [["m1", "A2", true], ["m2", "B2", true]])).pass).toBe(true);
    const odd = powerOn(mix.tray, seat(mix, [["m1", "A2", true], ["m3", "B2", true]]));
    expect(odd.pass).toBe(false);
    expect(failed(odd)).toEqual(["The two modules are a matched pair"]);
    expect(odd.headline).toBe("It starts, but the build is not what the brief asks for.");
  });
});

describe("series circuit", () => {
  it("lights the LED at about 10 mA for a complete loop in any part order", () => {
    expect(simulateCircuit(GOOD, true)).toMatchObject({ pass: true, state: "lit", milliamps: 10 });
    const reordered: Wire[] = [["bat+", "res2"], ["res1", "led+"], ["led-", "sw2"], ["sw1", "bat-"]];
    expect(simulateCircuit(reordered, true)).toMatchObject({ pass: true, state: "lit" });
  });
  it("is dark with the switch open and with a gap in the loop", () => {
    expect(simulateCircuit(GOOD, false)).toMatchObject({ pass: false, state: "open-switch" });
    expect(failed(simulateCircuit(GOOD, false))).toEqual(["The switch is in the loop and closed"]);
    const gap = simulateCircuit(GOOD.slice(0, 3), true);
    expect(gap.state).toBe("broken");
    expect(gap.checks[0].detail).toMatch(/Not connected yet: Battery − \(negative\), LED cathode/);
    expect(simulateCircuit([], true).state).toBe("broken");
  });
  it("is dark and unharmed with the LED reversed, which is the starting state of the repair build", () => {
    const repair = build<{ wires: Wire[]; closed: boolean }>("circuit-reversed");
    const result = simulateCircuit(repair.wires, repair.closed);
    expect(result).toMatchObject({ pass: false, state: "reversed", milliamps: 0 });
    expect(failed(result)).toEqual(["Current enters the LED at its anode (+)"]);
    const fixed = connect(connect(disconnect(disconnect(repair.wires, 3), 2), "res2", "led+"), "led-", "bat-");
    expect(simulateCircuit(fixed, true).pass).toBe(true);
  });
  it("reports a missing resistor, a short circuit, a bypassed LED and a branch instead of lighting", () => {
    expect(simulateCircuit([["bat+", "sw1"], ["sw2", "led+"], ["led-", "bat-"]], true).state).toBe("overload");
    expect(simulateCircuit([...GOOD, ["bat+", "bat-"]], true)).toMatchObject({ state: "short", pass: false });
    expect(simulateCircuit([["bat+", "sw1"], ["sw2", "bat-"]], true).state).toBe("short");
    expect(simulateCircuit([["bat+", "sw1"], ["sw2", "res1"], ["res2", "bat-"]], true).state).toBe("no-led");
    expect(simulateCircuit([["bat+", "res1"], ["res2", "led+"], ["led-", "bat-"]], true)).toMatchObject({ state: "lit", pass: false });
    expect(simulateCircuit([...GOOD, ["sw1", "sw2"]], true).pass).toBe(false);
  });
  it("adds each wire once, ignores a wire to itself, and names every terminal in words", () => {
    expect(connect(connect([], "bat+", "sw1"), "sw1", "bat+")).toHaveLength(1);
    expect(connect([], "bat+", "bat+")).toEqual([]);
    expect(TERMINALS).toHaveLength(8);
  });
});

describe("two PCs and a switch", () => {
  it("replies when both PCs are cabled to the switch and share a network", () => {
    const result = simulatePing(CABLED, PC_A, B("192.168.10.12"));
    expect(result.pass).toBe(true);
    expect(result.lines.slice(-1)[0]).toBe("2 sent, 2 received, 0 lost.");
    expect(simulatePing([["pca", "sw4"], ["pcb", "sw1"]], PC_A, B(" 192.168.10.200 ")).pass).toBe(true);
  });
  it("fails with a plain reason when a cable is missing or the PCs are joined directly", () => {
    expect(simulatePing([], PC_A, B("192.168.10.12")).lines[1]).toMatch(/cable is unplugged/);
    expect(failed(simulatePing([["pca", "sw1"]], PC_A, B("192.168.10.12")))).toEqual(["Both PCs are cabled to the switch"]);
    const direct = simulatePing([["pca", "pcb"]], PC_A, B("192.168.10.12"));
    expect(direct.pass).toBe(false);
    expect(direct.headline).toMatch(/straight to each other/);
  });
  it("is unreachable across different networks, which is the starting state of the repair build", () => {
    const repair = build<{ cables: Cable[]; pcB: { ip: string; mask: string } }>("net-repair");
    const result = simulatePing(repair.cables, PC_A, repair.pcB);
    expect(result.pass).toBe(false);
    expect(result.lines[1]).toBe("Destination host unreachable.");
    expect(result.lines[2]).toMatch(/192\.168\.20\.0, not its own network 192\.168\.10\.0/);
    expect(failed(result)).toEqual(["Both PCs agree they are on the same network"]);
    expect(simulatePing(repair.cables, PC_A, B("192.168.10.12")).pass).toBe(true);
  });
  it("does not accept widening only PC-B's mask, or narrowing it so the two disagree", () => {
    const wide = simulatePing(CABLED, PC_A, B("192.168.20.12", "255.255.0.0"));
    expect(wide.pass).toBe(false);
    expect(wide.lines[1]).toBe("Destination host unreachable.");
    const narrow = simulatePing(CABLED, PC_A, B("192.168.10.200", "255.255.255.128"));
    expect(narrow.pass).toBe(false);
    expect(narrow.lines[1]).toBe("Request timed out.");
    expect(narrow.checks[2].detail).toMatch(/Use the same mask on both/);
  });
  it("rejects a duplicate, a network, a broadcast and a malformed address", () => {
    expect(simulatePing(CABLED, PC_A, B("192.168.10.11")).checks[1].detail).toMatch(/address conflict/);
    expect(simulatePing(CABLED, PC_A, B("192.168.10.0")).checks[1].detail).toMatch(/name of the network itself/);
    expect(simulatePing(CABLED, PC_A, B("192.168.10.255")).checks[1].detail).toMatch(/broadcast/);
    for (const ip of ["", "192.168.10", "192.168.10.256", "abc", "192.168.10.12; rm", "1.2.3.4.5"]) { expect(parseIp(ip)).toBeNull(); expect(simulatePing(CABLED, PC_A, B(ip)).pass).toBe(false); }
    expect(simulatePing(CABLED, PC_A, B("192.168.10.12", "")).pass).toBe(false);
    expect(networkOf([192, 168, 10, 77], [255, 255, 255, 0])).toBe("192.168.10.0");
  });
  it("keeps one cable per port", () => {
    expect(plug(plug([], "pca", "sw1"), "pca", "sw2")).toEqual([["pca", "sw2"]]);
    expect(plug(plug([], "pca", "sw1"), "pcb", "sw1")).toEqual([["pcb", "sw1"]]);
    expect(plug([], "pca", "pca")).toEqual([]);
  });
});

describe("bench progress", () => {
  const first = BUILDS[0];
  const rightValue = first.recall.choices.find(choice => choice.wrong === undefined)!.value;
  const wrongValue = first.recall.choices.find(choice => choice.wrong !== undefined)!.value;
  it("uses its own key and leaves mission progress and review state alone", () => {
    expect(BENCH_KEY).toBe("aiblty.practice-bench.v1");
    expect(new Set([BENCH_KEY, PRACTICE_KEY, MEMORY_KEY]).size).toBe(3);
  });
  it("counts attempts, keeps a solve, and survives a reload", () => {
    let progress = recordTest(freshBench(), first.id, false);
    expect(benchSummary(progress)).toEqual({ total: 6, working: 0, recalled: 0 });
    progress = recordTest(progress, first.id, true);
    progress = recordTest(progress, first.id, false);
    expect(progress.builds[first.id]).toEqual({ solved: true, attempts: 3, recall: null });
    expect(restoreBench(JSON.stringify(progress))).toEqual(progress);
    expect(resetBuild(progress, first.id)).toEqual(freshBench());
  });
  it("takes the recall answer once, only after the build works", () => {
    expect(recordRecall(freshBench(), first, rightValue)).toEqual(freshBench());
    const solved = recordTest(freshBench(), first.id, true);
    expect(recordRecall(solved, first, "nope")).toBe(solved);
    const missed = recordRecall(solved, first, wrongValue);
    expect(missed.builds[first.id].recall).toBe("missed");
    expect(recordRecall(missed, first, rightValue)).toBe(missed);
    expect(benchSummary(recordRecall(solved, first, rightValue))).toEqual({ total: 6, working: 1, recalled: 1 });
  });
  it("discards corrupt, wrong-version or forged state", () => {
    for (const raw of [null, "", "{", "[]", JSON.stringify({ version: 2, builds: {} }), JSON.stringify({ version: 1, builds: null })]) expect(restoreBench(raw)).toEqual(freshBench());
    const forged = restoreBench(JSON.stringify({ version: 1, builds: { ghost: { solved: true }, [first.id]: { solved: false, attempts: -4, recall: "right" }, __proto__: { solved: true } } }));
    expect(forged).toEqual({ version: 1, builds: { [first.id]: { solved: false, attempts: 0, recall: null } } });
  });
});
