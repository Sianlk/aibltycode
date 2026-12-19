import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, CircleDashed, EyeOff, Database, Lightbulb, Network, RotateCcw, Code2, Server, ShieldCheck, X, FileCode2, Coffee, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BackupPanel } from "@/components/practice/BackupPanel";
import { BuildBench } from "@/components/practice/BuildBench";
import { BENCH_KEY, freshBench, restoreBench, type BenchProgress } from "@/lib/practiceBench";
import { GoalMaps } from "@/components/practice/GoalMaps";
import { DataTable, SchemaTables, SlotVisual } from "@/components/practice/MissionVisuals";
import { ReviewToday } from "@/components/practice/ReviewToday";
import { TypedPanel } from "@/components/practice/TypedPractice";
import { PredictReveal, PredictStep, WindowEditor, WindowQuery } from "@/components/practice/WindowSql";
import { MEMORY_KEY, enrol, freshMemory, isDue, memorySummary, migrateMemory, restoreMemory, showDay, utcDay, type PracticeMemory } from "@/lib/practiceMemory";
import { PREDICT_KEY, clearPrediction, commitPrediction, freshPredictions, restorePredictions, revealed, skipPrediction, type PredictState } from "@/lib/practicePredict";
import { MAX_QUERY_LENGTH } from "@/lib/practiceSql";
import {
  MISSIONS, PRACTICE_KEY, TRACKS, freshProgress, missionProgress, missionsFor, passed, recordAttempt, resetMission, restoreProgress,
  revealHint, saveInput, solvedCount, type Check as MissionCheck, type ClassicMission as Mission, type MissionInput, type PracticeProgress, type SqlRun,
} from "@/lib/practiceMissions";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const icons = { web: Code2, sql: Database, erd: Network, ops: Server, access: ShieldCheck, python: FileCode2, java: Coffee, terminal: Terminal };

function ready(mission: Mission, input: MissionInput) {
  return mission.kind === "sql" ? !!input.query?.trim() : mission.slots.every(slot => input.answers?.[slot.id]);
}

function MissionPanel({ mission, progress, update, predictions, setPredictions }: { mission: Mission; progress: PracticeProgress; update: (next: PracticeProgress) => void; predictions: PredictState; setPredictions: (next: PredictState) => void }) {
  const state = missionProgress(progress, mission.id);
  const [checks, setChecks] = useState<MissionCheck[] | null>(null);
  const [result, setResult] = useState<SqlRun | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const reveal = useRef<HTMLHeadingElement>(null);
  const [justRevealed, setJustRevealed] = useState(false);
  const [showQuery, setShowQuery] = useState(false);
  // Predict first: until the learner commits or skips, no goal, cue, hint, worked output or editor is rendered at all.
  const lesson = mission.kind === "sql" && mission.window ? mission : null;
  const open = !lesson || revealed(predictions, mission.id, progress.missions[mission.id]);
  const answers = state.input.answers ?? {};
  const query = state.input.query ?? "";
  const next = MISSIONS[MISSIONS.findIndex(item => item.id === mission.id) + 1];

  useEffect(() => {
    setChecks(null);
    setResult(null);
    setShowQuery(false);
    setJustRevealed(false);
    if (!first.current) heading.current?.focus();
    first.current = false;
  }, [mission.id]);
  useEffect(() => { if (checks) feedback.current?.focus(); }, [checks]);
  useEffect(() => { if (justRevealed) reveal.current?.focus(); }, [justRevealed]);

  const change = (input: MissionInput) => { setChecks(null); setResult(null); update(saveInput(progress, mission, input)); };
  const submit = () => {
    const outcome = recordAttempt(progress, mission, state.input);
    if (mission.kind === "sql") setResult(mission.run(query));
    update(outcome.progress);
    setChecks(outcome.checks);
  };
  const success = !!checks && passed(checks);

  return (
    <section aria-labelledby="mission-heading" className="rounded-3xl border border-primary/30 bg-card p-4 shadow-lg sm:p-8">
      <p className="mb-2 text-sm font-bold text-primary">{mission.level} mission{state.solved && " · Solved"}</p>
      <h2 id="mission-heading" ref={heading} tabIndex={-1} className={`rounded text-2xl font-bold ${focus}`}>{mission.title}</h2>
      {!open && lesson ? <>
        <p className="mt-3 leading-relaxed text-foreground/80">{lesson.window.intro}</p>
        <div className="mt-4"><SchemaTables database={lesson.database} /></div>
        <PredictStep mission={lesson} onCommit={answers => { setPredictions(commitPrediction(predictions, lesson, answers)); setJustRevealed(true); }} onSkip={() => { setPredictions(skipPrediction(predictions, lesson)); setJustRevealed(true); }} />
      </> : <>
      <p className="mt-3 leading-relaxed text-foreground/80">{mission.brief}</p>
      {lesson && <div className="mt-5">
        <h3 ref={reveal} tabIndex={-1} className={`mb-3 rounded font-bold ${focus}`}>The tie, two ways</h3>
        <PredictReveal mission={lesson} entry={predictions.missions[mission.id]} />
        <p className="mt-5 text-sm leading-relaxed text-foreground/80"><strong>Step 2 of 3 · Type and check. </strong>Now write the query that produces those numbers. The result table appears when you check, not while you type.</p>
      </div>}
      <p className="mt-3 rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong>Goal: </strong>{mission.goal}</p>
      <p className="mt-3 text-sm text-foreground/80"><strong className="text-accent">Memory cue: </strong>{mission.cue}</p>

      <form className="mt-6 space-y-5" onSubmit={event => { event.preventDefault(); if (ready(mission, state.input)) submit(); }}>
        {mission.kind === "slots" ? <>
          <SlotVisual missionId={mission.id} answers={answers} />
          {mission.slots.map(slot => (
            <fieldset key={slot.id}>
              <legend className="mb-2 text-sm font-semibold">{slot.label}</legend>
              <div className="flex flex-wrap gap-2">
                {slot.options.map(option => (
                  <label key={option.value} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left font-mono text-sm motion-safe:transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background ${answers[slot.id] === option.value ? "border-primary bg-primary/15" : "border-border bg-background"}`}>
                    <input type="radio" name={`${mission.id}-${slot.id}`} value={option.value} checked={answers[slot.id] === option.value} onChange={() => change({ answers: { ...answers, [slot.id]: option.value } })} className="h-4 w-4 shrink-0 accent-primary" />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </> : mission.window ? <>
          <SchemaTables database={mission.database} />
          <WindowEditor id="sql-query" value={query} onChange={next => change({ query: next })} database={mission.database} />
        </> : <>
          <SchemaTables database={mission.database} />
          <div>
            <label htmlFor="sql-query" className="mb-2 block text-sm font-semibold">Your query</label>
            <textarea id="sql-query" value={query} onChange={event => change({ query: event.target.value })} maxLength={MAX_QUERY_LENGTH} rows={4} spellCheck={false} autoCapitalize="off" autoCorrect="off" placeholder="SELECT ... FROM ..." className={`w-full rounded-xl border border-border bg-background p-3 font-mono text-sm ${focus}`} />
            <p className="mt-1 text-xs text-foreground/70">Read-only practice data on this device. Supports SELECT, FROM, JOIN … ON, WHERE … AND, ORDER BY and LIMIT.</p>
          </div>
        </>}
        <Button type="submit" disabled={!ready(mission, state.input)} className={`min-h-12 w-full ${focus}`}>{mission.kind === "sql" ? (mission.window ? "Check my query" : "Run query") : mission.id === "web-basket" ? "Run tests" : "Check my answer"}</Button>
      </form>

      {checks && (
        <div ref={feedback} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" className={`mt-5 rounded-xl border p-4 ${success ? "border-success/50 bg-success/10" : "border-warning/50 bg-warning/5"} ${focus}`}>
          <p className="font-bold">{success ? "All checks pass — mission solved!" : `${checks.filter(item => item.pass).length} of ${checks.length} checks pass. Adjust and try again.`}</p>
          <ul className="mt-3 space-y-2">
            {checks.map(item => (
              <li key={item.name} className="flex gap-2 text-sm leading-relaxed">
                {item.pass ? <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <X aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />}
                <span><strong>{item.pass ? "Pass" : "Not yet"}: {item.name}.</strong> {item.detail}</span>
              </li>
            ))}
          </ul>
          {success && <p className="mt-3 text-sm leading-relaxed"><strong>{lesson ? "Step 3 of 3 · Explain. " : ""}Why it works: </strong>{mission.why}</p>}
        </div>
      )}
      {result?.ok && <div className="mt-4"><DataTable caption="Your result" columns={result.columns} rows={result.rows} /></div>}
      {lesson && <div className="mt-5 rounded-2xl border border-accent/40 bg-background/60 p-4">
        <h3 className="font-bold">Worked query</h3>
        {showQuery ? <div className="mt-3"><WindowQuery mission={lesson} /></div> : <>
          <p className="mt-1 text-sm leading-relaxed text-foreground/80">Try typing it yourself first. The full query is here whenever you want it, to copy or retype, at no cost in guided practice.</p>
          <Button type="button" variant="outline" className={`mt-3 min-h-11 ${focus}`} onClick={() => setShowQuery(true)}>Show the worked query</Button>
        </>}
      </div>}
      {success && next && <Button asChild variant="outline" className={`mt-4 min-h-12 w-full ${focus}`}><Link to={`/practice?mission=${next.id}`}>Next mission: {next.title}</Link></Button>}

      <div className="mt-6 border-t border-border pt-5">
        <h3 className="flex items-center gap-2 text-sm font-bold"><Lightbulb aria-hidden="true" className="h-4 w-4 text-accent" /> Hints ({state.hints} of {mission.hints.length} shown)</h3>
        <ol aria-live="polite" className="mt-3 space-y-2">
          {mission.hints.slice(0, state.hints).map((hint, at) => <li key={at} className="rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong>Hint {at + 1}: </strong>{hint}</li>)}
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {state.hints < mission.hints.length && <Button type="button" variant="outline" className={`min-h-11 ${focus}`} onClick={() => update(revealHint(progress, mission))}>{state.hints === 0 ? "Show a hint" : "Show a stronger hint"}</Button>}
          <Button type="button" variant="ghost" className={`min-h-11 ${focus}`} onClick={() => { setChecks(null); setResult(null); setShowQuery(false); setJustRevealed(false); setPredictions(clearPrediction(predictions, mission.id)); update(resetMission(progress, mission.id)); }}><RotateCcw aria-hidden="true" className="mr-2 h-4 w-4" />Reset this mission</Button>
        </div>
        <p className="mt-3 text-xs text-foreground/70">Attempts: {state.attempts}. Hints are optional and never lower your progress.</p>
      </div>
      </>}
    </section>
  );
}

export default function Practice() {
  const [params] = useSearchParams();
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [progress, setProgress] = useState<PracticeProgress>(() => {
    try { return restoreProgress(localStorage.getItem(PRACTICE_KEY)); } catch { return freshProgress(); }
  });
  // Resume at the first unsolved mission, decided once so solving it does not move the learner on unasked.
  const [resumeId] = useState(() => (MISSIONS.find(item => !progress.missions[item.id]?.solved) ?? MISSIONS[0]).id);
  const mission = MISSIONS.find(item => item.id === params.get("mission")) ?? MISSIONS.find(item => item.id === resumeId);
  const today = utcDay(new Date());
  // Review state lives under its own key. Missions solved before reviews existed are queued once, on first load.
  const [memory, setMemory] = useState<PracticeMemory>(() => {
    let saved = freshMemory();
    try { saved = restoreMemory(localStorage.getItem(MEMORY_KEY)); } catch { /* storage unavailable */ }
    return migrateMemory(saved, progress, today);
  });
  const [predictions, setPredictions] = useState<PredictState>(() => {
    try { return restorePredictions(localStorage.getItem(PREDICT_KEY), MISSIONS); } catch { return freshPredictions(); }
  });
  const [bench, setBench] = useState<BenchProgress>(() => {
    try { return restoreBench(localStorage.getItem(BENCH_KEY)); } catch { return freshBench(); }
  });
  const view = params.get("view") === "review" ? "review" : params.get("view") === "goals" ? "goals" : params.get("view") === "bench" ? "bench" : "missions";
  const due = memorySummary(progress, memory, today).dueNow.length;
  const hidden = isDue(memory.topics[mission.id], today);
  // A newly solved mission joins the review queue for the next day.
  const updateProgress = (next: PracticeProgress) => {
    setProgress(next);
    setMemory(before => MISSIONS.reduce((result, item) => (next.missions[item.id]?.solved ? enrol(result, item.id, today) : result), before));
  };

  useEffect(() => {
    try { localStorage.setItem(PRACTICE_KEY, JSON.stringify(progress)); }
    catch { setStorageAvailable(false); }
  }, [progress]);
  useEffect(() => {
    try { localStorage.setItem(MEMORY_KEY, JSON.stringify(memory)); }
    catch { setStorageAvailable(false); }
  }, [memory]);
  useEffect(() => {
    try { localStorage.setItem(BENCH_KEY, JSON.stringify(bench)); }
    catch { setStorageAvailable(false); }
  }, [bench]);
  useEffect(() => {
    try { localStorage.setItem(PREDICT_KEY, JSON.stringify(predictions)); }
    catch { setStorageAvailable(false); }
  }, [predictions]);

  return (
    <main id="main-content" className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 sm:py-10">
      <Helmet><title>Practice missions | AIblty</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex items-center justify-between gap-3">
          <Link to="/" className={`inline-flex min-h-11 items-center gap-2 rounded-lg font-bold ${focus}`}><ArrowLeft aria-hidden="true" className="h-4 w-4" /> AIblty</Link>
          <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">Private beta</span>
        </header>
        <h1 className="font-display text-3xl font-bold sm:text-5xl">Practice missions</h1>
        <p className="mt-3 text-foreground/80">Hands-on missions with made-up data. Try, check, adjust — nothing here can break anything.</p>
        <p className="mt-4 rounded-2xl border border-border bg-card p-4 text-sm" role="status"><strong className="text-2xl">{solvedCount(progress)}</strong> of {MISSIONS.length} missions solved</p>

        <nav aria-label="Practice views" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {([["missions", "Missions", "/practice"], ["review", `Review today (${due})`, "/practice?view=review"], ["bench", "Build Bench", "/practice?view=bench"], ["goals", "Goal maps", "/practice?view=goals"]] as const).map(([id, label, to]) => (
            <Link key={id} to={to} aria-current={view === id ? "page" : undefined} className={`flex min-h-11 items-center justify-center rounded-xl border px-2 py-2 text-center text-sm font-bold ${view === id ? "border-primary bg-primary/15" : "border-border bg-card"} ${focus}`}>{label}</Link>
          ))}
        </nav>

        {view === "review" && <ReviewToday progress={progress} memory={memory} setMemory={setMemory} today={today} topicId={params.get("topic")} />}
        {view === "goals" && <GoalMaps progress={progress} memory={memory} />}
        {view === "bench" && <BuildBench progress={bench} update={setBench} buildId={params.get("build")} />}

        {view === "missions" && <><nav aria-label="Practice tracks" className="mt-6 grid gap-3 sm:grid-cols-3">
          {TRACKS.map(track => {
            const Icon = icons[track.id];
            return (
              <div key={track.id} className={`rounded-2xl border p-4 ${mission.track === track.id ? "border-primary/60 bg-primary/10" : "border-border bg-card"}`}>
                <h2 className="flex items-center gap-2 font-bold"><Icon aria-hidden="true" className="h-4 w-4 text-primary" />{track.title}</h2>
                <p className="mt-1 text-xs text-foreground/80">{track.summary}</p>
                <p className="mt-2 text-xs font-semibold text-primary">{solvedCount(progress, track.id)} of {missionsFor(track.id).length} solved</p>
                <ul className="mt-3 space-y-2">
                  {missionsFor(track.id).map(item => {
                    const solved = progress.missions[item.id]?.solved;
                    return (
                      <li key={item.id}>
                        <Link to={`/practice?mission=${item.id}`} aria-current={mission.id === item.id ? "page" : undefined} className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${mission.id === item.id ? "border-primary bg-background" : "border-border bg-background/60"} ${focus}`}>
                          {solved ? <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-success" /> : <CircleDashed aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />}
                          <span>{item.title}<span className="sr-only">{solved ? " (solved)" : " (not solved yet)"}</span></span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="mt-6">
          {hidden ? (
            <section aria-labelledby="mission-heading" className="rounded-3xl border border-primary/30 bg-card p-4 shadow-lg sm:p-8">
              <h2 id="mission-heading" className="flex items-center gap-2 text-2xl font-bold"><EyeOff aria-hidden="true" className="h-5 w-5 text-primary" />{mission.title}</h2>
              <p className="mt-3 leading-relaxed text-foreground/80">This mission is due for review (since {showDay(memory.topics[mission.id].due)}). Your saved answer stays hidden until you have tried it from memory.</p>
              <Button asChild className={`mt-4 min-h-12 w-full ${focus}`}><Link to={`/practice?view=review&topic=${mission.id}`}>Review it now</Link></Button>
            </section>
          ) : mission.kind === "typed" ? <TypedPanel mission={mission} progress={progress} update={updateProgress} predictions={predictions} setPredictions={setPredictions} />
            : <MissionPanel mission={mission} progress={progress} update={updateProgress} predictions={predictions} setPredictions={setPredictions} />}
        </div></>}

        <BackupPanel progress={progress} memory={memory} replace={(nextProgress, nextMemory) => { setProgress(nextProgress); setMemory(migrateMemory(nextMemory, nextProgress, today)); }} />

        <footer className="mt-6 text-center text-xs leading-relaxed text-foreground/80">
          <p>Progress, bench builds and review dates are saved on this device only · No account needed · No course XP changes</p>
          {!storageAvailable && <p role="status" className="mt-2 text-warning">Device storage is unavailable. You can still practise, but progress will not survive a refresh.</p>}
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {confirming ? <>
              <Button variant="destructive" className={`min-h-11 ${focus}`} onClick={() => { setProgress(freshProgress()); setMemory(freshMemory()); setPredictions(freshPredictions()); setBench(freshBench()); setConfirming(false); }}>Yes, clear all practice progress and reviews</Button>
              <Button variant="outline" className={`min-h-11 ${focus}`} onClick={() => setConfirming(false)}>Keep my progress</Button>
            </> : <Button variant="ghost" className={`min-h-11 ${focus}`} onClick={() => setConfirming(true)}>Reset all practice progress and reviews</Button>}
          </div>
        </footer>
      </div>
    </main>
  );
}
