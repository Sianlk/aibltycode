import { useRef, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Gamepad2, ArrowRight, ShieldCheck } from "lucide-react";

export interface ConsoleSettings { lowEffects: boolean; untimed: boolean }
export function ConsoleGameShell({ title, subtitle, skill, goals, difficulty, children, timed = false }: {
  title: string; subtitle: string; skill: string; goals: string[]; difficulty: string; timed?: boolean;
  children: (settings: ConsoleSettings) => ReactNode;
}) {
  const [started, setStarted] = useState(false);
  const [untimed, setUntimed] = useState(true);
  const [lowEffects, setLowEffects] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const heading = useRef<HTMLHeadingElement>(null);
  return <MotionConfig reducedMotion={lowEffects ? "always" : "user"}>
    <section className={`console-shell ${lowEffects ? "console-low" : ""}`} aria-label={title}>
      <header className="console-shell-header">
        <p className="console-eyebrow"><Gamepad2 size={16} /> AIBLTY • PRIVATE GAME LAB</p>
        <h1 ref={heading} tabIndex={-1} className="text-3xl sm:text-5xl font-display font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground mt-2 max-w-xl">{subtitle}</p>
        <div className="flex flex-wrap gap-4 mt-5 text-xs font-mono text-primary"><span>{difficulty}</span><span>{timed && !untimed ? "Optional timed challenge" : "No time pressure"}</span><span>No account rewards in this preview</span></div>
      </header>
      <div className="console-options">
        <label className="flex items-center gap-2"><input type="checkbox" checked={lowEffects} onChange={e => setLowEffects(e.target.checked)} /> Low effects / accessible scene</label>
        {timed && <label className="flex items-center gap-2"><input type="checkbox" checked={untimed} onChange={e => setUntimed(e.target.checked)} /> Untimed mode</label>}
      </div>
      {!started ? <div className="console-briefing">
        <div><p className="console-eyebrow">MISSION BRIEFING</p><h2 className="text-2xl font-bold mt-3 mb-4">Build a skill. Make it work.</h2><p className="text-muted-foreground leading-relaxed">{skill}</p></div>
        <div className="console-goals"><h3 className="font-semibold flex gap-2 items-center"><ShieldCheck size={18} className="text-primary" /> Your objectives</h3><ol className="space-y-3 my-5">{goals.map((g, i) => <li key={g} className="flex gap-3 text-sm"><span className="text-primary font-mono">0{i + 1}</span>{g}</li>)}</ol><Button size="lg" onClick={() => { setStarted(true); requestAnimationFrame(() => heading.current?.focus()); }} className="w-full">Start mission <ArrowRight size={18} className="ml-2" /></Button></div>
      </div> : <div className="console-play">{children({ lowEffects, untimed })}</div>}
    </section>
  </MotionConfig>;
}