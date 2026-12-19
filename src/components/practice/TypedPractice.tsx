import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, Lightbulb, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/practice/MissionVisuals";
import { PredictFields, VerdictList } from "@/components/practice/WindowSql";
import { MISSIONS, missionProgress, passed, recordAttempt, resetMission, revealHint, saveInput, type Check as MissionCheck, type PracticeProgress } from "@/lib/practiceMissions";
import { daysBetween, gradeReview, isDue, markAssisted, reviewKind, showDay, type Grade, type PracticeMemory } from "@/lib/practiceMemory";
import { clearPrediction, commitPrediction, judgePrediction, revealed, skipPrediction, typedAttempt, type PredictState, type TypedAttempt } from "@/lib/practicePredict";
import type { Block, Picture, TypedMission, TypedTask } from "@/lib/practiceTyped";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const inDays = (count: number) => (count === 1 ? "tomorrow" : `in ${count} days`);
// Phone keyboards swap straight quotes for curly ones, which no programming language accepts.
const straight = (text: string) => text.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");

export function BlockView({ block }: { block: Block }) {
  if (block.table) return <DataTable caption={block.caption} columns={block.table.columns} rows={block.table.rows} />;
  return (
    <figure className="min-w-0">
      <figcaption className="mb-1 text-xs font-semibold text-foreground/80">{block.caption}</figcaption>
      <pre tabIndex={0} className={`max-w-full overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-xs leading-relaxed sm:text-sm ${focus}`}>{(block.lines ?? []).join("\n")}</pre>
    </figure>
  );
}

// The memory picture is real text in boxes, so sighted and screen-reader users get the same content.
export function PictureView({ picture }: { picture: Picture }) {
  return (
    <section aria-label={`Memory picture: ${picture.title}`} className="rounded-2xl border border-accent/40 bg-background/60 p-3 sm:p-4">
      <h4 className="text-sm font-bold">Memory picture: {picture.title}</h4>
      <ol className="mt-3 grid gap-2 sm:grid-cols-2">
        {picture.parts.map(([label, note], at) => (
          <li key={label} className="flex min-w-0 items-start gap-2 rounded-xl border border-border bg-card p-3">
            {picture.flow && <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent/60 text-xs font-bold">{at + 1}</span>}
            <span className="min-w-0"><span className="block break-words font-mono text-sm font-bold">{label}</span><span className="block text-sm leading-relaxed text-foreground/80">{note}</span></span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TypedEditor({ id, task, lang, value, onChange, onOutsideText }: { id: string; task: TypedTask; lang: string; value: string; onChange: (next: string) => void; onOutsideText?: () => void }) {
  const draft = task.read(value);
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">Your answer <span className="font-normal text-foreground/70">({lang})</span></label>
      <textarea
        id={id} value={value} rows={task.rows} maxLength={task.max} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off"
        aria-describedby={`${id}-reading ${id}-help`} placeholder={task.placeholder}
        onChange={event => onChange(straight(event.target.value))}
        onPaste={() => onOutsideText?.()} onDrop={() => onOutsideText?.()}
        onKeyDown={event => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}
        className={`w-full rounded-xl border border-border bg-background p-3 font-mono text-sm leading-relaxed ${focus}`}
      />
      <p id={`${id}-reading`} data-state={draft.state} className={`mt-2 rounded-xl border bg-background p-3 text-sm leading-relaxed ${draft.state === "ready" ? "border-success/50" : "border-border"}`}><strong>Reading as you type: </strong>{draft.message}</p>
      <p id={`${id}-help`} className="mt-1 text-xs text-foreground/70">{value.length} of {task.max} characters. Indent with spaces: Tab moves to the next control. Ctrl+Enter checks. Typing speed is never measured, and nothing you type is run on this device or sent anywhere.</p>
    </div>
  );
}

function Worked({ mission, onCopy }: { mission: TypedMission; onCopy?: () => void }) {
  const [note, setNote] = useState("");
  const copy = async () => {
    onCopy?.();
    try { await navigator.clipboard.writeText(mission.worked.code); setNote("Copied. Paste it into the answer box and adapt it."); }
    catch { setNote("Copying is blocked here. Select the text above and copy it by hand."); }
  };
  return (
    <div className="rounded-2xl border border-accent/40 bg-background/60 p-3 sm:p-4">
      <h4 className="text-sm font-bold">Worked example (a different problem, the same idea)</h4>
      <p className="mt-1 text-sm leading-relaxed text-foreground/80">{mission.worked.intro}</p>
      <pre tabIndex={0} className={`mt-3 max-w-full overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-xs leading-relaxed sm:text-sm ${focus}`}>{mission.worked.code}</pre>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed">{mission.worked.notes.map(line => <li key={line}>{line}</li>)}</ul>
      <Button type="button" variant="outline" className={`mt-3 min-h-11 ${focus}`} onClick={copy}><Copy aria-hidden="true" className="mr-2 h-4 w-4" />Copy the worked example</Button>
      <p className="mt-2 text-xs text-foreground/70" aria-live="polite">{note}</p>
    </div>
  );
}

function CheckList({ checks }: { checks: MissionCheck[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {checks.map(item => (
        <li key={item.name} className="flex gap-2 text-sm leading-relaxed">
          {item.pass ? <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <X aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />}
          <span className="min-w-0 break-words"><strong>{item.pass ? "Pass" : "Not yet"}: {item.name}.</strong> {item.detail}</span>
        </li>
      ))}
    </ul>
  );
}

// Guided practice: predict, then type and check, then explain. Nothing that gives the answer away is
// rendered until the learner commits a prediction or explicitly skips it.
export function TypedPanel({ mission, progress, update, predictions, setPredictions }: { mission: TypedMission; progress: PracticeProgress; update: (next: PracticeProgress) => void; predictions: PredictState; setPredictions: (next: PredictState) => void }) {
  const state = missionProgress(progress, mission.id);
  const [checks, setChecks] = useState<MissionCheck[] | null>(null);
  const [shown, setShown] = useState<Block | null>(null);
  const [guess, setGuess] = useState<Record<string, string>>({});
  const [justRevealed, setJustRevealed] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const reveal = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const open = revealed(predictions, mission.id, progress.missions[mission.id]);
  const entry = predictions.missions[mission.id];
  const text = state.input.query ?? "";
  const next = MISSIONS[MISSIONS.findIndex(item => item.id === mission.id) + 1];

  useEffect(() => { setChecks(null); setShown(null); setGuess({}); setJustRevealed(false); if (!first.current) heading.current?.focus(); first.current = false; }, [mission.id]);
  useEffect(() => { if (checks) feedback.current?.focus(); }, [checks]);
  useEffect(() => { if (justRevealed) reveal.current?.focus(); }, [justRevealed]);

  const submit = () => {
    if (!text.trim()) return;
    const outcome = recordAttempt(progress, mission, { query: text });
    setShown(mission.task.run(text));
    update(outcome.progress);
    setChecks(outcome.checks);
  };
  const success = !!checks && passed(checks);
  const verdicts = entry && !entry.skipped ? judgePrediction(mission.predict, entry.answers) : null;

  return (
    <section aria-labelledby="mission-heading" className="rounded-3xl border border-primary/30 bg-card p-4 shadow-lg sm:p-8">
      <p className="mb-2 text-sm font-bold text-primary">{mission.level} mission · typed · {mission.lang}{state.solved && " · Solved"}</p>
      <h2 id="mission-heading" ref={heading} tabIndex={-1} className={`rounded text-2xl font-bold ${focus}`}>{mission.title}</h2>
      <p className="mt-3 leading-relaxed text-foreground/80">{mission.brief}</p>
      {!open ? (
        <form className="mt-5 space-y-4" onSubmit={event => { event.preventDefault(); if (judgePrediction(mission.predict, guess)) { setPredictions(commitPrediction(predictions, mission, guess)); setJustRevealed(true); } }}>
          {mission.task.fixture.map(block => <BlockView key={block.caption} block={block} />)}
          <p className="text-sm leading-relaxed text-foreground/80"><strong>Step 1 of 3 · Predict. </strong>Commit to an answer before anything is explained. It is not scored or timed, and a wrong guess is useful: it shows you what to watch for.</p>
          <PredictFields name={`predict-${mission.id}`} questions={mission.predict} answers={guess} onChange={setGuess} />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={!judgePrediction(mission.predict, guess)} className={`min-h-12 ${focus}`}>Lock in my prediction</Button>
            <Button type="button" variant="ghost" className={`min-h-12 ${focus}`} onClick={() => { setPredictions(skipPrediction(predictions, mission)); setJustRevealed(true); }}>Skip the prediction</Button>
          </div>
        </form>
      ) : <>
        <div className="mt-5 space-y-4">
          <h3 ref={reveal} tabIndex={-1} className={`rounded font-bold ${focus}`}>The idea, before you type</h3>
          {verdicts ? <VerdictList verdicts={verdicts} /> : <p className="rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong>{entry?.skipped ? "Prediction skipped. " : ""}</strong>{mission.predict[0].good}</p>}
          <PictureView picture={mission.picture} />
          <Worked mission={mission} />
        </div>
        <p className="mt-5 text-sm leading-relaxed text-foreground/80"><strong>Step 2 of 3 · Type and check. </strong>Now write your own answer for this problem. The result appears when you check, not while you type.</p>
        <p className="mt-3 rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong>Goal: </strong>{mission.goal}</p>
        <p className="mt-3 text-sm text-foreground/80"><strong className="text-accent">Memory cue: </strong>{mission.cue}</p>
        <form className="mt-5 space-y-4" onSubmit={event => { event.preventDefault(); submit(); }}>
          {mission.task.fixture.map(block => <BlockView key={block.caption} block={block} />)}
          <TypedEditor id="typed-answer" task={mission.task} lang={mission.lang} value={text} onChange={value => { setChecks(null); setShown(null); update(saveInput(progress, mission, { query: value })); }} />
          <Button type="submit" disabled={!text.trim()} className={`min-h-12 w-full ${focus}`}>Check my answer</Button>
        </form>
        {checks && (
          <div ref={feedback} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" className={`mt-5 rounded-xl border p-4 ${success ? "border-success/50 bg-success/10" : "border-warning/50 bg-warning/5"} ${focus}`}>
            <p className="font-bold">{success ? "All checks pass — mission solved!" : `${checks.filter(item => item.pass).length} of ${checks.length} checks pass. Adjust and try again.`}</p>
            <CheckList checks={checks} />
            {success && <p className="mt-3 text-sm leading-relaxed"><strong>Step 3 of 3 · Explain. Why it works: </strong>{mission.why}</p>}
            {success && <p className="mt-2 text-sm leading-relaxed">A blank recall of this mission is queued for tomorrow in Review today, followed later by a fresh problem: “{mission.fresh.title}”.</p>}
          </div>
        )}
        {checks && shown && <div className="mt-4"><BlockView block={shown} /></div>}
        {success && next && <Button asChild variant="outline" className={`mt-4 min-h-12 w-full ${focus}`}><Link to={`/practice?mission=${next.id}`}>Next mission: {next.title}</Link></Button>}
        <div className="mt-6 border-t border-border pt-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Lightbulb aria-hidden="true" className="h-4 w-4 text-accent" /> Hints ({state.hints} of {mission.hints.length} shown)</h3>
          <ol aria-live="polite" className="mt-3 space-y-2">
            {mission.hints.slice(0, state.hints).map((hint, at) => <li key={at} className="break-words rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong>Hint {at + 1}: </strong>{hint}</li>)}
          </ol>
          <div className="mt-3 flex flex-wrap gap-2">
            {state.hints < mission.hints.length && <Button type="button" variant="outline" className={`min-h-11 ${focus}`} onClick={() => update(revealHint(progress, mission))}>{state.hints === 0 ? "Show a hint" : "Show a stronger hint"}</Button>}
            <Button type="button" variant="ghost" className={`min-h-11 ${focus}`} onClick={() => { setChecks(null); setShown(null); setGuess({}); setJustRevealed(false); setPredictions(clearPrediction(predictions, mission.id)); update(resetMission(progress, mission.id)); }}><RotateCcw aria-hidden="true" className="mr-2 h-4 w-4" />Reset this mission</Button>
          </div>
          <p className="mt-3 text-xs text-foreground/70">Attempts: {state.attempts}. Hints, copying and pasting are free in guided practice. In a review they count as help.</p>
        </div>
      </>}
    </section>
  );
}

// One review sitting for a typed mission. What is typed here lives only in this component.
export function TypedReviewCard({ mission, memory, setMemory, today }: { mission: TypedMission; memory: PracticeMemory; setMemory: (next: PracticeMemory) => void; today: string }) {
  const [start] = useState(() => { const item = memory.topics[mission.id]; return isDue(item, today) ? { kind: reviewKind(item, mission.id), assisted: item.assisted } : null; });
  const [text, setText] = useState("");
  const [guess, setGuess] = useState<Record<string, string>>({});
  const [checks, setChecks] = useState<MissionCheck[] | null>(null);
  const [shown, setShown] = useState<Block | null>(null);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [firstPassed, setFirstPassed] = useState(false);
  const [firstTyped, setFirstTyped] = useState<TypedAttempt | null>(null);
  const [cue, setCue] = useState(start?.assisted ?? false);
  const [worked, setWorked] = useState(false);
  const [helpNote, setHelpNote] = useState("");
  const feedback = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => { if (checks) feedback.current?.focus(); }, [checks]);

  const item = memory.topics[mission.id];
  if (!start) return (
    <section className="rounded-2xl border border-border bg-card p-4" aria-labelledby="review-heading">
      <h2 id="review-heading" ref={heading} tabIndex={-1} className={`rounded text-xl font-bold ${focus}`}>{mission.title}</h2>
      <p className="mt-2 text-sm">{item ? `Not due yet. Next review: ${showDay(item.due)}.` : "Solve this mission first, and its first review is queued for the next day."}</p>
    </section>
  );
  const fresh = start.kind === "transfer";
  const task = fresh ? mission.fresh : mission.task;
  const assist = (message: string) => { if (grade) return; setHelpNote(message); setMemory(markAssisted(memory, mission.id, today)); };
  const ready = !!text.trim() && (!fresh || !!judgePrediction(task.predict, guess));
  const submit = () => {
    if (!ready) return;
    // An empty answer or an incomplete prediction is not an attempt and leaves the review untouched.
    const attempt = fresh ? typedAttempt(task, guess, text) : null;
    const result = attempt ? attempt.checks : task.evaluate(text);
    if (fresh && !attempt) return;
    const pass = attempt ? attempt.pass : passed(result);
    // Only the first check is graded; the schedule ignores every later one.
    if (!grade) { const graded = gradeReview(memory, mission.id, pass, today); setGrade(graded); setFirstPassed(pass); setFirstTyped(attempt); setMemory(graded.memory); }
    setShown(task.run(text));
    setChecks(result);
  };
  const success = !!checks && passed(checks);
  const assisted = cue || worked || !!helpNote || start.assisted;
  const back = grade?.nextDue ?? item.due;

  return (
    <section aria-labelledby="review-heading" className="rounded-3xl border border-primary/30 bg-card p-4 shadow-lg sm:p-8">
      <p className="mb-2 text-sm font-bold text-primary">{fresh ? "Fresh problem · apply the idea somewhere new" : "Recall · from memory, your saved answer stays hidden"} · {mission.lang}</p>
      <h2 id="review-heading" ref={heading} tabIndex={-1} className={`rounded text-2xl font-bold ${focus}`}>{task.title}</h2>
      <p className="mt-3 leading-relaxed text-foreground/80">{task.scenario}</p>
      <p className="mt-3 rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong>Goal: </strong>{task.goal}</p>
      {!grade && <p className="mt-3 text-sm text-foreground/80">Your first check is the one that counts. {assisted ? "Help has been used (a hint, copy or paste), so this review counts as assisted and comes back tomorrow." : "Type it from memory. Opening a hint, copying the example or pasting makes it count as assisted."}</p>}

      <form className="mt-6 space-y-5" onSubmit={event => { event.preventDefault(); submit(); }}>
        {task.fixture.map(block => <BlockView key={block.caption} block={block} />)}
        {fresh && <div className="space-y-3 rounded-2xl border border-accent/40 bg-background/60 p-3 sm:p-4">
          <p className="text-sm leading-relaxed text-foreground/80"><strong>Predict first. </strong>Commit to an answer. Nothing is confirmed until you check, and your first check counts this prediction and your typed answer together.</p>
          <PredictFields name="review-predict" questions={task.predict} answers={guess} onChange={setGuess} disabled={!!grade} />
        </div>}
        <TypedEditor id="review-answer" task={task} lang={mission.lang} value={text} onChange={value => { setText(value); setChecks(null); setShown(null); }} onOutsideText={() => assist("Pasted text: this review now counts as assisted.")} />
        <Button type="submit" disabled={!ready} className={`min-h-12 w-full ${focus}`}>{grade ? "Check again (practice only)" : "Check my recall"}</Button>
      </form>

      {checks && grade && (
        <div ref={feedback} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" className={`mt-5 rounded-xl border p-4 ${success ? "border-success/50 bg-success/10" : "border-warning/50 bg-warning/5"} ${focus}`}>
          <p className="font-bold">
            {grade.outcome === "advanced" ? `First try, no hint. Next review ${inDays(daysBetween(today, back))} (${showDay(back)}).`
              : firstTyped && !firstTyped.predictionPass && success ? `Your answer is correct${firstTyped.queryPass ? "" : " now"}, but the prediction missed, so this does not count as applied yet and comes back tomorrow (${showDay(back)}).`
              : firstPassed && success ? `Correct, but help was used first (a hint, copy or paste), so it counts as assisted and comes back tomorrow (${showDay(back)}).`
              : success ? `Now correct. The first try was wrong, so this comes back tomorrow (${showDay(back)}).`
              : `Not yet: ${checks.filter(entry => entry.pass).length} of ${checks.length} checks pass. This comes back tomorrow (${showDay(back)}). Relearn it now: adjust and check again.`}
          </p>
          {firstTyped && <div className="mt-3"><VerdictList verdicts={firstTyped.verdicts} /></div>}
          <CheckList checks={checks} />
          {success && <p className="mt-3 text-sm leading-relaxed"><strong>Why it works: </strong>{task.why}</p>}
          <p className="mt-3 text-xs text-foreground/70">Checking again is for relearning only. It does not change the review date.</p>
        </div>
      )}
      {checks && grade && shown && <div className="mt-4"><BlockView block={shown} /></div>}

      <div className="mt-6 border-t border-border pt-5">
        {cue ? <p className="rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong className="text-accent">Memory cue: </strong>{mission.cue}</p>
          : <Button type="button" variant="outline" className={`min-h-11 ${focus}`} onClick={() => { setCue(true); assist("Hint opened: this review now counts as assisted."); }}><Lightbulb aria-hidden="true" className="mr-2 h-4 w-4" />Show the memory cue</Button>}
        {worked ? <div className="mt-3"><Worked mission={mission} onCopy={() => assist("Example copied: this review now counts as assisted.")} /></div>
          : <Button type="button" variant="outline" className={`mt-3 min-h-11 ${focus}`} onClick={() => { setWorked(true); assist("Worked example opened: this review now counts as assisted."); }}>Show the worked example</Button>}
        <p className="mt-2 text-xs text-foreground/70" aria-live="polite">{grade ? "" : helpNote}</p>
        {success && <Button asChild variant="outline" className={`mt-3 min-h-12 w-full ${focus}`}><Link to="/practice?view=review">Back to Review Today</Link></Button>}
      </div>
    </section>
  );
}
