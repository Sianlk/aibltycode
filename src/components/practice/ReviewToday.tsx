import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Lightbulb, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, SchemaTables, SlotVisual } from "@/components/practice/MissionVisuals";
import { MAX_QUERY_LENGTH } from "@/lib/practiceSql";
import { MISSIONS, evaluateMission, passed, type Check as MissionCheck, type ClassicMission as Mission, type PracticeProgress, type Slot } from "@/lib/practiceMissions";
import { GOAL_MAPS, INTERVALS, daysBetween, evidenceFor, goalCoverage, gradeReview, isDue, markAssisted, memorySummary, reviewKind, showDay, type Grade, type PracticeMemory, type ReviewKind } from "@/lib/practiceMemory";
import { PredictFields, VerdictList, WindowEditor, WindowWorked } from "@/components/practice/WindowSql";
import { TypedReviewCard } from "@/components/practice/TypedPractice";
import { judgePrediction, typedAttempt, type TypedAttempt } from "@/lib/practicePredict";
import { evaluateVariant, typedStage, typedStages, typedTransferFor, variantFor } from "@/lib/practiceTransfers";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const card = "rounded-2xl border border-border bg-card p-4";
const inDays = (count: number) => (count === 1 ? "tomorrow" : `in ${count} days`);
const title = (id: string) => MISSIONS.find(mission => mission.id === id)!.title;

export function EvidenceChips({ progress, memory, id }: { progress: PracticeProgress; memory: PracticeMemory; id: string }) {
  const evidence = evidenceFor(progress, memory, id);
  const chip = (on: boolean, label: string) => <span className={`rounded-full border px-2 py-0.5 text-xs ${on ? "border-success/60 bg-success/10 font-semibold" : "border-border text-foreground/60"}`}>{label}: {on ? "yes" : "not yet"}</span>;
  return <span className="flex flex-wrap gap-1">{chip(evidence.practised, "Practised")}{chip(evidence.recalled, "Recalled")}{chip(evidence.applied, "Applied")}</span>;
}

type Props = { progress: PracticeProgress; memory: PracticeMemory; setMemory: (next: PracticeMemory) => void; today: string };

// One review sitting. Answers live only in this component, so nothing typed here is saved or shown again later.
function ReviewCard({ mission, memory, setMemory, today }: Omit<Props, "progress"> & { mission: Mission }) {
  const [start] = useState(() => { const item = memory.topics[mission.id]; return isDue(item, today) ? { kind: reviewKind(item, mission.id), assisted: item.assisted, applied: item.applied } : null; });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [checks, setChecks] = useState<MissionCheck[] | null>(null);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [firstPassed, setFirstPassed] = useState(false);
  // Fresh typed problem: the prediction is part of the first attempt and is locked once that attempt is graded.
  const [guess, setGuess] = useState<Record<string, string>>({});
  const [firstTyped, setFirstTyped] = useState<TypedAttempt | null>(null);
  const [rows, setRows] = useState<{ columns: string[]; rows: (string | number | boolean)[][] } | null>(null);
  const [cue, setCue] = useState(start?.assisted ?? false);
  const [worked, setWorked] = useState(false);
  const [helpNote, setHelpNote] = useState("");
  const feedback = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => { if (checks) feedback.current?.focus(); }, [checks]);

  const item = memory.topics[mission.id];
  if (!start) return (
    <section className={card} aria-labelledby="review-heading">
      <h2 id="review-heading" ref={heading} tabIndex={-1} className={`rounded text-xl font-bold ${focus}`}>{mission.title}</h2>
      <p className="mt-2 text-sm">{item ? `Not due yet. Next review: ${showDay(item.due)}.` : "Solve this mission first, and its first review is queued for the next day."}</p>
    </section>
  );

  const kind: ReviewKind = start.kind;
  const transfer = kind === "transfer" ? variantFor(mission.id) : undefined;
  // A typed transfer is a fresh query against new made-up rows; a typed mission also counts copy and paste as help.
  // The stage is fixed when the sitting starts, so grading this attempt cannot swap the problem on screen.
  const typed = kind === "transfer" ? typedTransferFor(mission.id, start.applied) : undefined;
  const fresh = typed ?? transfer;
  const typedEditor = mission.kind === "sql" && !!mission.window;
  const database = typed ? typed.database : mission.kind === "sql" ? mission.database : null;
  const assist = (message: string) => { if (grade) return; setHelpNote(message); setMemory(markAssisted(memory, mission.id, today)); };
  const slots: Slot[] | null = transfer ? transfer.slots : mission.kind === "slots" ? mission.slots : null;
  const ready = slots ? slots.every(slot => answers[slot.id]) : !!query.trim() && (!typed || !!judgePrediction(typed.predict, guess));
  const evaluate = () => (typed ? typed.evaluate(query) : transfer ? evaluateVariant(transfer, answers) : evaluateMission(mission, slots ? { answers } : { query }));
  const submit = () => {
    if (typed) {
      // An incomplete prediction or an empty query is not an attempt and leaves the review untouched.
      const attempt = typedAttempt(typed, guess, query);
      if (!attempt) return;
      if (!grade) { const graded = gradeReview(memory, mission.id, attempt.pass, today); setGrade(graded); setFirstPassed(attempt.pass); setFirstTyped(attempt); setMemory(graded.memory); }
      const shown = typed.run(query);
      setRows(shown.ok ? shown : null);
      setChecks(attempt.checks);
      return;
    }
    const result = evaluate();
    // Only the first submission is graded; the schedule ignores every later one.
    if (!grade) { const graded = gradeReview(memory, mission.id, passed(result), today); setGrade(graded); setFirstPassed(passed(result)); setMemory(graded.memory); }
    setChecks(result);
  };
  const change = (next: Record<string, string>) => { setAnswers(next); setChecks(null); };
  const success = !!checks && passed(checks);
  const assisted = cue || worked || !!helpNote || start.assisted;
  const back = grade?.nextDue ?? item.due;
  const second = checks && grade && typed?.extra ? typed.extra(query) : null;

  return (
    <section aria-labelledby="review-heading" className="rounded-3xl border border-primary/30 bg-card p-4 shadow-lg sm:p-8">
      <p className="mb-2 text-sm font-bold text-primary">{typed?.label ?? (fresh ? "Fresh problem · apply the idea somewhere new" : "Recall · from memory, your saved answer stays hidden")}</p>
      <h2 id="review-heading" ref={heading} tabIndex={-1} className={`rounded text-2xl font-bold ${focus}`}>{fresh ? fresh.title : mission.title}</h2>
      <p className="mt-3 leading-relaxed text-foreground/80">{fresh ? fresh.scenario : mission.brief}</p>
      <p className="mt-3 rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong>Goal: </strong>{fresh ? fresh.goal : mission.goal}</p>
      {typed?.note && <p className="mt-3 text-sm leading-relaxed text-foreground/80">{typed.note}</p>}
      {!grade && <p className="mt-3 text-sm text-foreground/80">Your first check is the one that counts. {typedEditor ? (assisted ? "Help has been used (a hint, copy or paste), so this review counts as assisted and comes back tomorrow." : "Type it from memory. Opening a hint, copying the example or pasting makes it count as assisted.") : assisted ? "A hint has been opened, so this review counts as assisted and comes back tomorrow." : "Opening the hint makes it count as assisted."}</p>}

      <form className="mt-6 space-y-5" onSubmit={event => { event.preventDefault(); if (ready) submit(); }}>
        {slots ? <>
          {!transfer && <SlotVisual missionId={mission.id} answers={answers} />}
          {slots.map(slot => (
            <fieldset key={slot.id}>
              <legend className="mb-2 text-sm font-semibold">{slot.label}</legend>
              <div className="flex flex-wrap gap-2">
                {slot.options.map(option => (
                  <label key={option.value} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left font-mono text-sm motion-safe:transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background ${answers[slot.id] === option.value ? "border-primary bg-primary/15" : "border-border bg-background"}`}>
                    <input type="radio" name={`review-${slot.id}`} value={option.value} checked={answers[slot.id] === option.value} onChange={() => change({ ...answers, [slot.id]: option.value })} className="h-4 w-4 shrink-0 accent-primary" />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </> : typedEditor ? <>
          <SchemaTables database={database} />
          {typed && <div className="space-y-3 rounded-2xl border border-accent/40 bg-background/60 p-3 sm:p-4">
            <p className="text-sm leading-relaxed text-foreground/80"><strong>Predict first. </strong>Using only the rows above, commit to an answer. Nothing is confirmed until you check, and your first check counts this prediction and your query together.</p>
            <PredictFields name="review-predict" questions={typed.predict} answers={guess} onChange={setGuess} disabled={!!grade} />
          </div>}
          <WindowEditor id="review-query" value={query} onChange={next => { setQuery(next); setChecks(null); setRows(null); }} database={database} max={typed?.max} read={typed?.read} onOutsideText={() => assist("Pasted text: this review now counts as assisted.")} />
        </> : mission.kind === "sql" && <>
          <SchemaTables database={mission.database} />
          <div>
            <label htmlFor="review-query" className="mb-2 block text-sm font-semibold">Your query</label>
            <textarea id="review-query" value={query} onChange={event => { setQuery(event.target.value); setChecks(null); }} maxLength={MAX_QUERY_LENGTH} rows={4} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" placeholder="SELECT ... FROM ..." className={`w-full rounded-xl border border-border bg-background p-3 font-mono text-sm ${focus}`} />
          </div>
        </>}
        <Button type="submit" disabled={!ready} className={`min-h-12 w-full ${focus}`}>{grade ? "Check again (practice only)" : "Check my recall"}</Button>
      </form>

      {checks && grade && (
        <div ref={feedback} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" className={`mt-5 rounded-xl border p-4 ${success ? "border-success/50 bg-success/10" : "border-warning/50 bg-warning/5"} ${focus}`}>
          <p className="font-bold">
            {grade.outcome === "advanced" ? `First try, no hint. Next review ${inDays(daysBetween(today, back))} (${showDay(back)}).`
              : firstTyped && !firstTyped.predictionPass && success ? `Your query is correct${firstTyped.queryPass ? "" : " now"}, but the prediction missed, so this does not count as applied yet and comes back tomorrow (${showDay(back)}).`
              : firstPassed && success ? `Correct, but ${typedEditor ? "help was used first (a hint, copy or paste)" : "a hint was opened first"}, so it counts as assisted and comes back tomorrow (${showDay(back)}).`
              : success ? `Now correct. The first try was wrong, so this comes back tomorrow (${showDay(back)}).`
              : `Not yet: ${checks.filter(entry => entry.pass).length} of ${checks.length} checks pass. This comes back tomorrow (${showDay(back)}). Relearn it now: adjust and check again.`}
          </p>
          {firstTyped && <div className="mt-3"><VerdictList verdicts={firstTyped.verdicts} /></div>}
          <ul className="mt-3 space-y-2">
            {checks.map(entry => (
              <li key={entry.name} className="flex gap-2 text-sm leading-relaxed">
                {entry.pass ? <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <X aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />}
                <span><strong>{entry.pass ? "Pass" : "Not yet"}: {entry.name}.</strong> {entry.detail}</span>
              </li>
            ))}
          </ul>
          {success && <p className="mt-3 text-sm leading-relaxed"><strong>Why it works: </strong>{fresh ? fresh.why : mission.why}</p>}
          {success && typed?.after && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed">{typed.after.map(line => <li key={line}>{line}</li>)}</ul>}
          {success && typed?.references && <ul className="mt-2 text-sm">{typed.references.map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer" className={`inline-flex min-h-11 items-center rounded font-semibold text-primary underline ${focus}`}>{item.label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}</ul>}
          <p className="mt-3 text-xs text-foreground/70">Checking again is for relearning only. It does not change the review date.</p>
        </div>
      )}
      {checks && grade && rows && <div className="mt-4"><DataTable caption={typed?.extra ? "Your result on the rows shown" : "Your result"} columns={rows.columns} rows={rows.rows} /></div>}
      {checks && grade && second && <div className="mt-4"><DataTable caption={second.caption} columns={second.columns} rows={second.rows} /></div>}

      <div className="mt-6 border-t border-border pt-5">
        {cue ? <p className="rounded-xl border border-border bg-background p-3 text-sm leading-relaxed"><strong className="text-accent">Memory cue: </strong>{mission.cue}</p>
          : <Button type="button" variant="outline" className={`min-h-11 ${focus}`} onClick={() => { setCue(true); if (!grade) setMemory(markAssisted(memory, mission.id, today)); }}><Lightbulb aria-hidden="true" className="mr-2 h-4 w-4" />Show the memory cue</Button>}
        {typedEditor && (worked ? <div className="mt-3"><WindowWorked mission={mission} onCopy={() => assist("Example copied: this review now counts as assisted.")} /></div>
          : <Button type="button" variant="outline" className={`mt-3 min-h-11 ${focus}`} onClick={() => { setWorked(true); assist("Worked example opened: this review now counts as assisted."); }}>Show the worked example</Button>)}
        <p className="mt-2 text-xs text-foreground/70" aria-live="polite">{grade ? "" : helpNote || (cue ? "Hint opened: this review now counts as assisted." : "")}</p>
        {success && <Button asChild variant="outline" className={`mt-3 min-h-12 w-full ${focus}`}><Link to="/practice?view=review">Back to Review Today</Link></Button>}
      </div>
    </section>
  );
}

export function ReviewToday({ progress, memory, setMemory, today, topicId }: Props & { topicId: string | null }) {
  const summary = memorySummary(progress, memory, today);
  const mission = MISSIONS.find(entry => entry.id === topicId);
  const stat = (value: string | number, label: string) => <div className={card}><p className="text-2xl font-bold">{value}</p><p className="text-xs text-foreground/80">{label}</p></div>;

  return (
    <div className="mt-6 space-y-6">
      <section aria-labelledby="review-summary">
        <h2 id="review-summary" className="text-xl font-bold">Review today</h2>
        <p className="mt-1 text-sm text-foreground/80">After you solve a mission it returns here after about {INTERVALS.join(", ")} days. A first-try pass with no hint moves it on. A miss or a hint brings it back tomorrow.</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {stat(summary.dueNow.length, "Due now")}
          {stat(summary.nextReview ? showDay(summary.nextReview) : "None queued", "Next review")}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {stat(`${summary.practised} of ${summary.total}`, "Practised: solved once")}
          {stat(`${summary.recalled} of ${summary.total}`, "Recalled: from memory, first try")}
          {stat(`${summary.applied} of ${summary.total}`, "Applied: fresh problem solved")}
        </div>
        <p className="mt-2 text-xs text-foreground/70">Days change at midnight UTC. These counts describe what you have done in these {summary.total} missions. They are too few to predict any exam result, so no prediction is shown.</p>
      </section>

      {mission && (mission.kind === "typed" ? <TypedReviewCard key={mission.id} mission={mission} memory={memory} setMemory={setMemory} today={today} /> : <ReviewCard key={mission.id} mission={mission} memory={memory} setMemory={setMemory} today={today} />)}

      <section aria-labelledby="due-heading" className={card}>
        <h2 id="due-heading" className="font-bold">Due now ({summary.dueNow.length})</h2>
        {summary.dueNow.length === 0 ? <p className="mt-2 text-sm text-foreground/80">{summary.upcoming.length ? "Nothing is due. Come back on the next review day." : "Nothing queued yet. Solve a mission and its first review appears here the next day."}</p> : (
          <ul className="mt-3 space-y-2">
            {summary.dueNow.map(id => {
              const late = daysBetween(memory.topics[id].due, today);
              const kind = reviewKind(memory.topics[id], id);
              return (
                <li key={id}>
                  <Link to={`/practice?view=review&topic=${id}`} aria-current={id === topicId ? "page" : undefined} className={`flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${id === topicId ? "border-primary bg-background" : "border-border bg-background/60"} ${focus}`}>
                    <span>{kind === "transfer" ? `${typedStage(id, memory.topics[id].applied) > 0 ? "Later challenge on" : "Fresh problem on"}: ${title(id)}` : `Recall: ${title(id)}`}</span>
                    <span className="text-xs font-normal text-foreground/70">{late > 0 ? `${late} day${late === 1 ? "" : "s"} overdue` : "due today"}{memory.topics[id].assisted ? " · hint opened" : ""}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="upcoming-heading" className={card}>
        <h2 id="upcoming-heading" className="font-bold">All missions</h2>
        <ul className="mt-3 space-y-3">
          {MISSIONS.map(entry => {
            const item = memory.topics[entry.id];
            return (
              <li key={entry.id} className="border-b border-border/50 pb-3 last:border-0 last:pb-0">
                <p className="text-sm font-semibold">{entry.title}</p>
                <p className="mb-1 text-xs text-foreground/70">{!item ? "Not learned yet" : isDue(item, today) ? "Due now" : `Next review ${showDay(item.due)} · step ${item.stage + 1} of ${INTERVALS.length}`}</p>
                <EvidenceChips progress={progress} memory={memory} id={entry.id} />
                {typedStages(entry.id).length > 1 && <p className="mt-1 text-xs text-foreground/70">Fresh problems solved unaided on a first try: {Math.min(item?.applied ?? 0, typedStages(entry.id).length)} of {typedStages(entry.id).length}. The later one unlocks after the first.</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="coverage-heading" className={card}>
        <h2 id="coverage-heading" className="font-bold">Exam-topic coverage</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {GOAL_MAPS.map(map => { const cover = goalCoverage(map, progress, memory); return <li key={map.id}><strong>{map.title}:</strong> {cover.practised} of {cover.total} published areas practised here ({cover.available} of {cover.total} have any practice in this beta).</li>; })}
        </ul>
        <p className="mt-2 text-xs text-foreground/70">Preparation, not a credential. Coverage is incomplete.</p>
        <Link to="/practice?view=goals" className={`mt-2 inline-flex min-h-11 items-center rounded-lg text-sm font-bold text-primary underline ${focus}`}>Open the goal maps</Link>
      </section>
    </div>
  );
}
