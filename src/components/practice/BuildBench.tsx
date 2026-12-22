import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, CircleDashed, Lightbulb, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BOARD, BUILDS, CIRCUIT, MASKS, NOTCH, PC_A, PORTS, PORT_NAMES, SLOTS, TERMINAL_NAMES, benchEntry, benchSummary, connect, disconnect, latch, place, placeProblem, plug, powerOn,
  recordRecall, recordTest, resetBuild, simulateCircuit, simulatePing, unseat,
  type BenchProgress, type BenchResult, type Build, type Cable, type CircuitBuild, type Host, type NetBuild, type Port, type RamBuild, type Seats, type Terminal, type Wire,
} from "@/lib/practiceBench";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const tile = "min-w-0 rounded-2xl border border-border bg-background p-3";
const point = (on: boolean) => `flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold ${on ? "border-primary bg-primary/20" : "border-border bg-card"} ${focus}`;
type Report = (result: BenchResult | null) => void;

// ---------- Memory ----------
function RamBench({ build, report, say }: { build: RamBuild; report: Report; say: (text: string) => void }) {
  const [seats, setSeats] = useState<Seats>(build.seats);
  const [picked, setPicked] = useState<string | null>(null);
  const change = (next: Seats, text: string) => { setSeats(next); report(null); say(text); };
  const where = (id: string) => SLOTS.find(slot => seats[slot.id]?.module === id)?.id;
  const chosen = build.tray.find(item => item.id === picked);
  return (
    <div className="space-y-4">
      <div className={tile}>
        <h4 className="font-bold">Parts on the bench</h4>
        <p className="mt-1 text-xs text-foreground/70">Choose a module, then choose a slot. Each module's type and key notch are written on it.</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {build.tray.map(module => {
            const slot = where(module.id);
            return (
              <li key={module.id}>
                <button type="button" aria-pressed={picked === module.id} disabled={!!slot} onClick={() => { setPicked(picked === module.id ? null : module.id); say(picked === module.id ? "Nothing selected." : `${module.label} selected. Now choose a slot.`); }} className={`${point(picked === module.id)} disabled:opacity-60`}>
                  <span className="min-w-0"><span className="block">{module.label}</span><span className="block text-xs font-normal text-foreground/70">{module.gen} · {NOTCH[module.gen]}</span></span>
                  <span className="shrink-0 text-xs font-normal">{slot ? `in ${slot}` : picked === module.id ? "selected" : "on the bench"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={tile}>
        <h4 className="font-bold">{BOARD.name}</h4>
        <p className="mt-1 text-sm leading-relaxed text-foreground/80">{BOARD.manual}</p>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2">
          {SLOTS.map(slot => {
            const seat = seats[slot.id];
            const module = seat && build.tray.find(item => item.id === seat.module);
            return (
              <li key={slot.id} className="rounded-xl border border-border bg-card p-3" data-slot={slot.id} data-state={!seat ? "empty" : seat.latched ? "clicked" : "resting"}>
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className={`mt-1 flex h-16 w-4 shrink-0 flex-col justify-between rounded border-2 ${seat ? (seat.latched ? "border-success bg-success/30" : "border-warning border-dashed bg-warning/10") : "border-border"}`}><span className="mx-auto mt-9 h-1 w-2 bg-foreground/60" /></span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold">Slot {slot.id} <span className="font-normal text-foreground/70">· channel {slot.channel} · {slot.note}</span></p>
                    <p className="text-sm">{!seat ? "Empty" : `${module.label}: ${seat.latched ? "clicked in, both latches closed" : "resting in the slot, latches open"}`}</p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {!seat && <Button type="button" variant="outline" disabled={!chosen} className={`min-h-11 ${focus}`} onClick={() => {
                    const problem = placeProblem(chosen, seats, slot.id);
                    if (problem) { say(problem); return; }
                    setPicked(null);
                    change(place(build.tray, seats, chosen.id, slot.id), `${chosen.label} is resting in slot ${slot.id}. Its latches are still open.`);
                  }}>Place the selected module in {slot.id}</Button>}
                  {seat && !seat.latched && <Button type="button" className={`min-h-11 ${focus}`} onClick={() => change(latch(seats, slot.id), `Click. The module in ${slot.id} is fully seated.`)}>Press in {slot.id} until the latches click</Button>}
                  {seat && <Button type="button" variant="ghost" className={`min-h-11 ${focus}`} onClick={() => change(unseat(seats, slot.id), `Module removed from ${slot.id}.`)}>Remove from {slot.id}</Button>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <Button type="button" className={`min-h-12 w-full ${focus}`} onClick={() => report(powerOn(build.tray, seats))}>Power on</Button>
    </div>
  );
}

// ---------- Circuit ----------
const PARTS: { name: string; note: string; ends: Terminal[] }[] = [
  { name: "Battery pack", note: "3 V, two AA cells", ends: ["bat+", "bat-"] }, { name: "Switch", note: "push to close", ends: ["sw1", "sw2"] },
  { name: "Resistor", note: "100 Ω, works either way round", ends: ["res1", "res2"] }, { name: "Red LED", note: "one-way: needs about 2 V", ends: ["led+", "led-"] },
];
function CircuitBench({ build, report, say }: { build: CircuitBuild; report: Report; say: (text: string) => void }) {
  const [wires, setWires] = useState<Wire[]>(build.wires);
  const [closed, setClosed] = useState(build.closed);
  const [picked, setPicked] = useState<Terminal | null>(null);
  const tap = (terminal: Terminal) => {
    if (!picked) { setPicked(terminal); say(`${TERMINAL_NAMES[terminal]} selected. Choose the terminal to wire it to.`); return; }
    if (picked === terminal) { setPicked(null); say("Nothing selected."); return; }
    const next = connect(wires, picked, terminal);
    say(next === wires ? "Those two are already wired together." : `Wire added: ${TERMINAL_NAMES[picked]} to ${TERMINAL_NAMES[terminal]}.`);
    setWires(next); setPicked(null); report(null);
  };
  return (
    <div className="space-y-4">
      <div className={tile}>
        <h4 className="font-bold">Parts on the practice board</h4>
        <p className="mt-1 text-xs text-foreground/70">To add a wire, choose one terminal and then another. {CIRCUIT.text}.</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {PARTS.map(part => (
            <li key={part.name} className="rounded-xl border border-border bg-card p-3">
              <p className="text-sm font-bold">{part.name} <span className="font-normal text-foreground/70">· {part.note}</span></p>
              <div className="mt-2 space-y-2">
                {part.ends.map(terminal => {
                  const count = wires.filter(wire => wire.includes(terminal)).length;
                  return <button key={terminal} type="button" aria-pressed={picked === terminal} onClick={() => tap(terminal)} className={point(picked === terminal)}><span className="min-w-0">{TERMINAL_NAMES[terminal]}</span><span className="shrink-0 text-xs font-normal">{picked === terminal ? "selected" : count ? `${count} wire${count === 1 ? "" : "s"}` : "no wire"}</span></button>;
                })}
                {part.name === "Switch" && <button type="button" aria-pressed={closed} onClick={() => { setClosed(!closed); report(null); say(closed ? "Switch opened." : "Switch closed."); }} className={point(closed)}><span>Switch is {closed ? "closed (pressed)" : "open (not pressed)"}</span><span className="shrink-0 text-xs font-normal">{closed ? "press to open" : "press to close"}</span></button>}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className={tile}>
        <h4 className="font-bold">Wires ({wires.length})</h4>
        {wires.length === 0 ? <p className="mt-1 text-sm text-foreground/80">No wires yet.</p> : (
          <ul className="mt-2 space-y-2">
            {wires.map((wire, at) => (
              <li key={wire.join()} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm">
                <span className="min-w-0">{TERMINAL_NAMES[wire[0]]} <span aria-hidden="true">↔</span><span className="sr-only">to</span> {TERMINAL_NAMES[wire[1]]}</span>
                <Button type="button" variant="ghost" className={`min-h-11 ${focus}`} onClick={() => { setWires(disconnect(wires, at)); report(null); say("Wire removed."); }}>Remove<span className="sr-only"> wire from {TERMINAL_NAMES[wire[0]]} to {TERMINAL_NAMES[wire[1]]}</span></Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button type="button" className={`min-h-12 w-full ${focus}`} onClick={() => report(simulateCircuit(wires, closed))}>Test the circuit</Button>
    </div>
  );
}

// ---------- Network ----------
function NetBench({ build, report, say }: { build: NetBuild; report: Report; say: (text: string) => void }) {
  const [cables, setCables] = useState<Cable[]>(build.cables);
  const [host, setHost] = useState<Host>(build.pcB);
  const [picked, setPicked] = useState<Port | null>(null);
  const far = (port: Port) => { const cable = cables.find(item => item.includes(port)); return cable ? (cable[0] === port ? cable[1] : cable[0]) : null; };
  const tap = (port: Port) => {
    if (!picked) { setPicked(port); say(`${PORT_NAMES[port]} selected. Choose where the other end of the cable goes.`); return; }
    if (picked === port) { setPicked(null); say("Nothing selected."); return; }
    setCables(plug(cables, picked, port)); setPicked(null); report(null);
    say(`Cable plugged in: ${PORT_NAMES[picked]} to ${PORT_NAMES[port]}.`);
  };
  const portButton = (port: Port) => <button key={port} type="button" aria-pressed={picked === port} onClick={() => tap(port)} className={point(picked === port)}><span className="min-w-0">{PORT_NAMES[port]}</span><span className="shrink-0 text-xs font-normal">{picked === port ? "selected" : far(port) ? `cabled to ${PORT_NAMES[far(port)].toLowerCase()}` : "empty"}</span></button>;
  return (
    <div className="space-y-4">
      <p className="text-xs text-foreground/70">To plug in a cable, choose one port and then another. One cable per port.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className={tile}>
          <h4 className="font-bold">PC-A</h4>
          <p className="text-sm">Address {PC_A.ip}</p><p className="text-sm">Mask {PC_A.mask}</p><p className="mb-2 text-xs text-foreground/70">Already set. Leave as it is.</p>
          {portButton("pca")}
        </div>
        <div className={tile}>
          <h4 className="font-bold">Switch <span className="text-xs font-normal text-foreground/70">· 4 ports, unmanaged</span></h4>
          <div className="mt-2 space-y-2">{PORTS.filter(port => port.startsWith("sw")).map(portButton)}</div>
        </div>
        <div className={tile}>
          <h4 className="font-bold">PC-B</h4>
          <div className="mb-2 mt-2">{portButton("pcb")}</div>
          <label htmlFor="pcb-ip" className="block text-sm font-semibold">PC-B address</label>
          <input id="pcb-ip" value={host.ip} inputMode="decimal" autoComplete="off" spellCheck={false} maxLength={15} placeholder="for example 192.168.10.x" aria-describedby="pcb-ip-help" onChange={event => { setHost({ ...host, ip: event.target.value.replace(/[^0-9.]/g, "") }); report(null); }} className={`mt-1 w-full rounded-xl border border-border bg-card p-3 font-mono text-sm ${focus}`} />
          <p id="pcb-ip-help" className="mt-1 text-xs text-foreground/70">Four numbers from 0 to 255, separated by dots.</p>
        </div>
      </div>
      <fieldset className={tile}>
        <legend className="px-1 text-sm font-semibold">PC-B subnet mask</legend>
        <div className="flex flex-col gap-2">
          {MASKS.map(mask => (
            <label key={mask.value} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background ${host.mask === mask.value ? "border-primary bg-primary/15" : "border-border bg-card"}`}>
              <input type="radio" name="pcb-mask" value={mask.value} checked={host.mask === mask.value} onChange={() => { setHost({ ...host, mask: mask.value }); report(null); }} className="h-4 w-4 shrink-0 accent-primary" />
              <span className="min-w-0 break-words">{mask.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={tile}>
        <h4 className="font-bold">Cables ({cables.length})</h4>
        {cables.length === 0 ? <p className="mt-1 text-sm text-foreground/80">No cables plugged in.</p> : (
          <ul className="mt-2 space-y-2">
            {cables.map((cable, at) => (
              <li key={cable.join()} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm">
                <span className="min-w-0">{PORT_NAMES[cable[0]]} <span aria-hidden="true">↔</span><span className="sr-only">to</span> {PORT_NAMES[cable[1]]}</span>
                <Button type="button" variant="ghost" className={`min-h-11 ${focus}`} onClick={() => { setCables(disconnect(cables, at)); report(null); say("Cable unplugged."); }}>Unplug<span className="sr-only"> cable from {PORT_NAMES[cable[0]]} to {PORT_NAMES[cable[1]]}</span></Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button type="button" className={`min-h-12 w-full ${focus}`} onClick={() => report(simulatePing(cables, PC_A, host))}>Run ping from PC-A to PC-B</Button>
    </div>
  );
}

// ---------- One build ----------
function BuildPanel({ build, progress, update }: { build: Build; progress: BenchProgress; update: (next: BenchProgress) => void }) {
  const entry = benchEntry(progress, build.id);
  const [result, setResult] = useState<BenchResult | null>(null);
  const [live, setLive] = useState("");
  const [hints, setHints] = useState(0);
  const [choice, setChoice] = useState("");
  const [round, setRound] = useState(0);
  const feedback = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => { if (!first.current) heading.current?.focus(); first.current = false; }, [round]);
  useEffect(() => { if (result) feedback.current?.focus(); }, [result]);
  const report: Report = next => { setResult(next); if (next) update(recordTest(progress, build.id, next.pass)); };
  const answered = entry.recall ? build.recall.choices.find(item => (item.wrong === undefined) === (entry.recall === "right")) : null;

  return (
    <section aria-labelledby="build-heading" className="rounded-3xl border border-primary/30 bg-card p-4 shadow-lg sm:p-8">
      <p className="mb-2 text-sm font-bold text-primary">Build Bench · simulated{entry.solved && " · Working"}</p>
      <h3 id="build-heading" ref={heading} tabIndex={-1} className={`rounded text-2xl font-bold ${focus}`}>{build.title}</h3>
      <p className="mt-3 leading-relaxed text-foreground/80">{build.brief}</p>
      <p className="mt-3 rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong>Goal: </strong>{build.goal}</p>
      <div className="mt-5" key={round}>
        {build.kind === "ram" ? <RamBench build={build} report={report} say={setLive} /> : build.kind === "circuit" ? <CircuitBench build={build} report={report} say={setLive} /> : <NetBench build={build} report={report} say={setLive} />}
      </div>
      <p role="status" aria-live="polite" data-testid="bench-live" className="mt-2 min-h-5 text-sm text-foreground/80">{live}</p>

      {result && (
        <div ref={feedback} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" data-testid="bench-result" data-pass={result.pass} className={`mt-4 rounded-xl border p-4 ${result.pass ? "border-success/50 bg-success/10" : "border-warning/50 bg-warning/5"} ${focus}`}>
          <p className="font-bold">{result.pass ? "Working: " : "Not yet: "}{result.headline}</p>
          <pre className="mt-3 max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-background p-3 font-mono text-xs leading-relaxed sm:text-sm">{result.lines.join("\n")}</pre>
          <ul className="mt-3 space-y-2">
            {result.checks.map(item => (
              <li key={item.name} className="flex gap-2 text-sm leading-relaxed">
                {item.pass ? <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <X aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />}
                <span className="min-w-0 break-words"><strong>{item.pass ? "Pass" : "Not yet"}: {item.name}.</strong> {item.detail}</span>
              </li>
            ))}
          </ul>
          {result.pass && <p className="mt-3 text-sm leading-relaxed"><strong>Why it works: </strong>{build.why}</p>}
        </div>
      )}

      {entry.solved && (
        <form aria-labelledby="recall-heading" className="mt-5 rounded-2xl border border-accent/40 bg-background/60 p-3 sm:p-4" onSubmit={event => { event.preventDefault(); if (choice) update(recordRecall(progress, build, choice)); }}>
          <h4 id="recall-heading" className="font-bold">Fresh recall prompt</h4>
          <fieldset disabled={!!entry.recall} className="mt-2">
            <legend className="mb-2 text-sm leading-relaxed">{build.recall.prompt}</legend>
            <div className="flex flex-col gap-2">
              {build.recall.choices.map(item => (
                <label key={item.value} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background ${choice === item.value ? "border-primary bg-primary/15" : "border-border bg-card"}`}>
                  <input type="radio" name={`recall-${build.id}`} value={item.value} checked={choice === item.value} onChange={() => setChoice(item.value)} className="h-4 w-4 shrink-0 accent-primary" />
                  <span className="min-w-0 break-words">{item.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {!entry.recall && <Button type="submit" disabled={!choice} className={`mt-3 min-h-11 ${focus}`}>Check my recall</Button>}
          <p role="status" aria-live="polite" data-testid="bench-recall" data-recall={entry.recall ?? "open"} className="mt-3 text-sm leading-relaxed">
            {entry.recall === "right" && <><strong>Right, first time. </strong>{build.recall.good}</>}
            {entry.recall === "missed" && <><strong>Not quite. </strong>{(choice && build.recall.choices.find(item => item.value === choice)?.wrong) || answered?.wrong} <span className="block">Your first answer is the one kept. Reset this build to try the whole thing again.</span></>}
            {!entry.recall && "Answer from memory. Your first answer is the one that is kept."}
          </p>
        </form>
      )}

      <div className="mt-6 border-t border-border pt-5">
        <p className="text-sm text-foreground/80"><strong className="text-accent">Memory cue: </strong>{build.cue}</p>
        <h4 className="mt-3 flex items-center gap-2 text-sm font-bold"><Lightbulb aria-hidden="true" className="h-4 w-4 text-accent" /> Hints ({hints} of {build.hints.length} shown)</h4>
        <ol aria-live="polite" className="mt-2 space-y-2">{build.hints.slice(0, hints).map((hint, at) => <li key={at} className="rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong>Hint {at + 1}: </strong>{hint}</li>)}</ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {hints < build.hints.length && <Button type="button" variant="outline" className={`min-h-11 ${focus}`} onClick={() => setHints(hints + 1)}>{hints === 0 ? "Show a hint" : "Show a stronger hint"}</Button>}
          <Button type="button" variant="ghost" className={`min-h-11 ${focus}`} onClick={() => { setResult(null); setLive(""); setHints(0); setChoice(""); setRound(round + 1); update(resetBuild(progress, build.id)); }}><RotateCcw aria-hidden="true" className="mr-2 h-4 w-4" />Reset this build</Button>
        </div>
        <p className="mt-3 text-xs text-foreground/70">Tests run: {entry.attempts}. Everything on this bench is a simulation: no real hardware, electricity or network is involved.</p>
      </div>
    </section>
  );
}

export function BuildBench({ progress, update, buildId }: { progress: BenchProgress; update: (next: BenchProgress) => void; buildId: string | null }) {
  const summary = benchSummary(progress);
  const build = BUILDS.find(item => item.id === buildId) ?? BUILDS.find(item => !progress.builds[item.id]?.solved) ?? BUILDS[0];
  return (
    <div className="mt-6 space-y-6">
      <section aria-labelledby="bench-heading">
        <h2 id="bench-heading" className="text-xl font-bold">Build Bench</h2>
        <p className="mt-1 text-sm text-foreground/80">Six builds on a virtual bench: memory, a low-voltage circuit and a two-PC network. Place, wire and cable the parts, then test. Every control is a labelled button, so it works by keyboard and by touch.</p>
        <p role="status" className="mt-3 rounded-2xl border border-border bg-card p-4 text-sm"><strong className="text-2xl">{summary.working}</strong> of {summary.total} builds working · {summary.recalled} recall prompt{summary.recalled === 1 ? "" : "s"} right first time</p>
      </section>
      <nav aria-label="Bench builds">
        <ol className="grid gap-2 sm:grid-cols-2">
          {BUILDS.map((item, at) => {
            const solved = progress.builds[item.id]?.solved;
            return (
              <li key={item.id}>
                <Link to={`/practice?view=bench&build=${item.id}`} aria-current={item.id === build.id ? "page" : undefined} className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${item.id === build.id ? "border-primary bg-primary/15" : "border-border bg-card"} ${focus}`}>
                  {solved ? <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-success" /> : <CircleDashed aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />}
                  <span>{at + 1}. {item.title}<span className="sr-only">{solved ? " (working)" : " (not working yet)"}</span></span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
      <BuildPanel key={build.id} build={build} progress={progress} update={update} />
    </div>
  );
}
