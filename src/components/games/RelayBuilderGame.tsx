import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { relayLevels, toggleCable, evaluateRelay, type Cable } from "@/lib/relayGame";
import { RelayScene } from "./RelayScene";
import { ConsoleGameShell } from "./ConsoleGameShell";
import { Lightbulb, Pause, Play, RotateCcw, CheckCircle2, Radio } from "lucide-react";

function RelayMission({ lowEffects }: { lowEffects: boolean }) {
  const [index, setIndex] = useState(0), [cables, setCables] = useState<Cable[]>([]), [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<{ won: boolean; why: string } | null>(null);
  const [message, setMessage] = useState("Select two devices to connect them. Select the same pair again to remove a cable.");
  const [hint, setHint] = useState(false), [paused, setPaused] = useState(false), [hidden, setHidden] = useState(document.hidden);
  const [fallback, setFallback] = useState(false), [economy, setEconomy] = useState(false), [complete, setComplete] = useState(false);
  const [attempts, setAttempts] = useState(0), [totalAttempts, setTotalAttempts] = useState(0);
  const status = useRef<HTMLDivElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const unavailable = useCallback(() => setFallback(true), []);
  const level = relayLevels[index], frozen = paused || hidden;
  useEffect(() => { const change = () => setHidden(document.hidden); document.addEventListener("visibilitychange", change); return () => document.removeEventListener("visibilitychange", change); }, []);
  const select = (id: string) => {
    if (frozen || result?.won) return;
    setResult(null);
    if (!selected) { setSelected(id); setMessage(`${level.nodes.find(n => n.id === id)?.name} selected. Choose another device.`); }
    else if (selected === id) { setSelected(null); setMessage("Selection cancelled. Choose two devices."); }
    else { const next = toggleCable(cables, selected, id); setCables(next); setSelected(null); setMessage(`${next.length < cables.length ? "Cable removed" : "Cable connected"}. ${next.length} of ${level.budget} cables used.`); }
  };
  const reset = (next = index) => { setIndex(next); setCables([]); setSelected(null); setResult(null); setHint(false); setAttempts(0); setMessage("Select two devices to connect them."); requestAnimationFrame(() => heading.current?.focus()); };
  if (complete) return <div className="relay-recap">
    <CheckCircle2 size={56} className="text-success mx-auto mb-5" /><p className="console-eyebrow justify-center">ALL THREE MISSIONS COMPLETE</p><h2 ref={heading} tabIndex={-1} className="text-3xl font-bold my-4">Beacon network restored</h2>
    <p className="text-muted-foreground mb-6">You tested {totalAttempts} network builds. Retries helped you learn; there is no penalty.</p>
    <ol className="text-left space-y-4 max-w-xl mx-auto">{relayLevels.map((l, i) => <li key={l.title} className="p-4 rounded-xl bg-muted/40"><strong className="text-primary">0{i + 1} • {l.title}</strong><p className="text-sm mt-2">{l.recap}</p></li>)}</ol>
    <p className="my-6 text-sm text-muted-foreground">Skill recap: forwarding → permission checks → redundant paths. This fictional practice does not certify professional mastery or change course progress.</p>
    <Button size="lg" onClick={() => { setComplete(false); setTotalAttempts(0); reset(0); }}>Replay all missions</Button>
  </div>;
  return <div className="space-y-4">
    <div className="relay-hud"><div><p className="console-eyebrow">MISSION 0{index + 1} / 03</p><h2 ref={heading} tabIndex={-1} className="text-xl font-bold mt-1">{level.title}</h2></div><div className="text-right text-sm"><span className="text-primary font-mono text-xl">{cables.length}/{level.budget}</span><p className="text-muted-foreground">cables • {attempts} tests</p></div></div>
    <ol aria-label="Mission progress" className="flex gap-2">{relayLevels.map((l, i) => <li key={l.title} aria-current={index === i ? "step" : undefined} className={`h-1.5 flex-1 rounded ${i <= index ? "bg-primary" : "bg-muted"}`}><span className="sr-only">{l.title}: {i < index ? "complete" : i === index ? "current" : "up next"}</span></li>)}</ol>
    <p className="text-sm leading-relaxed">{level.goal}</p>
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => setPaused(p => !p)}>{paused ? <Play size={16} className="mr-2" /> : <Pause size={16} className="mr-2" />}{paused ? "Resume" : "Pause"}</Button>
      <Button variant="outline" disabled={frozen} onClick={() => setHint(h => !h)}><Lightbulb size={16} className="mr-2" />{hint ? "Hide hint" : "Show hint"}</Button>
      {!lowEffects && !fallback && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={economy} onChange={e => setEconomy(e.target.checked)} /> Economy graphics</label>}
    </div>
    {hint && <p className="p-3 rounded-lg bg-primary/10 text-sm">{level.hint} Hints never reduce a score.</p>}
    <div className={`relay-scene ${lowEffects || fallback ? "relay-flat" : ""}`} role="group" aria-label="Interactive network scene">
      {!lowEffects && !fallback && <RelayScene level={level} cables={cables} selected={selected} won={!!result?.won} paused={frozen} economy={economy} onUnavailable={unavailable} />}
      {(lowEffects || fallback) && <div className="relay-flat-title"><Radio size={24} /><p>{fallback ? "Graphics unavailable — accessible scene active" : "Accessible scene — effects off"}</p><span>Use the same devices and cable controls below.</span></div>}
      {level.nodes.map(n => <button key={n.id} type="button" aria-label={`Select ${n.name}`} title={n.role} aria-pressed={selected === n.id} disabled={frozen || !!result?.won} onClick={() => select(n.id)} className={`relay-device ${selected === n.id ? "relay-selected" : ""} ${result?.won ? "relay-powered" : ""}`} style={lowEffects || fallback ? undefined : { left: `${n.x * 100}%`, top: `${n.y * 100 + 4}%` }}><span>{n.name}</span><small>{lowEffects || fallback ? n.role : n.id === "relay" && result?.won && index === 2 ? "OFFLINE" : selected === n.id ? "SELECTED" : "SELECT"}</small></button>)}
      {frozen && <div className="relay-pause" role="status">{hidden ? "Paused while this tab is hidden" : "Mission paused"}</div>}
    </div>
    <div ref={status} role="status" aria-live="polite" aria-atomic="true" tabIndex={-1} className={`relay-status ${result?.won ? "border-success/50 bg-success/10" : result ? "border-warning/50 bg-warning/10" : "border-border"}`}>
      {result && <strong className={result.won ? "text-success" : "text-warning"}>{result.won ? "Beacon online" : "Network needs repair"} — </strong>}{result?.why || message}
    </div>
    <div className="flex flex-wrap gap-2">
      {!result?.won ? <Button size="lg" disabled={frozen} onClick={() => { setSelected(null); setResult(evaluateRelay(index, cables)); setAttempts(a => a + 1); setTotalAttempts(a => a + 1); requestAnimationFrame(() => status.current?.focus()); }}>{result ? "Retry network test" : "Test network"}</Button> : <Button size="lg" onClick={() => { if (index === 2) { setComplete(true); requestAnimationFrame(() => heading.current?.focus()); } else reset(index + 1); }}>{index === 2 ? "View skill recap" : "Next mission"}</Button>}
      <Button variant="outline" disabled={frozen} onClick={() => reset()}><RotateCcw size={16} className="mr-2" />Rebuild level</Button>
    </div>
    {result?.won && <div className="p-4 rounded-xl bg-success/10"><h3 className="font-semibold mb-2">What you made work</h3><p className="text-sm">{level.recap}</p></div>}
    <details className="text-sm rounded-xl border border-border p-3" open={lowEffects || fallback}><summary className="cursor-pointer font-semibold">Cable list & device guide ({cables.length})</summary><ul className="space-y-2 mt-3">{cables.map(([a, b]) => <li key={[a, b].sort().join("-")} className="flex gap-2 items-center justify-between"><span>{level.nodes.find(n => n.id === a)?.name} ↔ {level.nodes.find(n => n.id === b)?.name}</span><Button variant="outline" size="sm" disabled={frozen || !!result?.won} aria-label={`Remove cable ${a} to ${b}`} onClick={() => { setCables(toggleCable(cables, a, b)); setResult(null); setMessage("Cable removed. Test the repaired network."); }}>Remove</Button></li>)}</ul><ul className="space-y-1 mt-4 text-muted-foreground">{level.nodes.map(n => <li key={n.id}><strong>{n.name}:</strong> {n.role}</li>)}</ul></details>
  </div>;
}
export default function RelayBuilderGame() {
  return <ConsoleGameShell title="System Design: Beacon Relay" subtitle="Bring a sleeping network back to life. Every cable has a purpose." difficulty="3 missions • guided → resilient" skill="A network is a set of connected devices. A signal travels along cables from a sender to a receiver. Build a route, protect it, then prove it survives an outage — in a fictional orbital station." goals={["Connect devices with touch or keyboard, then test your route.", "Learn from each failed test. Ask for hints whenever you want.", "Complete three missions and explain the design in a skill recap."]}>{({ lowEffects }) => <RelayMission lowEffects={lowEffects} />}</ConsoleGameShell>;
}