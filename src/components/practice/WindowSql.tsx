import { useState } from "react";
import { Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/practice/MissionVisuals";
import type { SqlMission } from "@/lib/practiceMissions";
import { judgePrediction, type PredictEntry, type PredictQuestion, type Verdict } from "@/lib/practicePredict";
import type { Database } from "@/lib/practiceSql";
import { MAX_WINDOW_QUERY, readDraft } from "@/lib/practiceWindowSql";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const option = "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left font-mono text-sm motion-safe:transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background";

// Typed editor for the window-function grammar. The text is only read into a small model; it is never run.
// It reports whether the text reads as a query, never what the query returns.
export function WindowEditor({ id, value, onChange, database, onOutsideText, max = MAX_WINDOW_QUERY, read }: { id: string; value: string; onChange: (next: string) => void; database: Database; onOutsideText?: () => void; max?: number; read?: (query: string) => { state: string; message: string } }) {
  const draft = read ? read(value) : readDraft(database, value);
  const tone = draft.state === "ready" ? "border-success/50" : "border-border";
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">Your query</label>
      <textarea
        id={id} value={value} rows={7} maxLength={max} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off"
        aria-describedby={`${id}-reading ${id}-help`} placeholder="SELECT ..."
        onChange={event => onChange(event.target.value)}
        onPaste={() => onOutsideText?.()} onDrop={() => onOutsideText?.()}
        onKeyDown={event => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}
        className={`w-full rounded-xl border border-border bg-background p-3 font-mono text-sm leading-relaxed ${focus}`}
      />
      <p id={`${id}-reading`} data-state={draft.state} className={`mt-2 rounded-xl border bg-background p-3 text-sm leading-relaxed ${tone}`}><strong>Reading as you type: </strong>{draft.message}</p>
      <p id={`${id}-help`} className="mt-1 text-xs text-foreground/70">{value.length} of {max} characters. Upper or lower case, spaces and new lines are all fine. Tab moves to the next control and Ctrl+Enter checks. Typing speed is never measured.</p>
    </div>
  );
}

// One question of fixed choices. Shows no verdict of its own.
export function PredictFields({ name, questions, answers, onChange, disabled }: { name: string; questions: PredictQuestion[]; answers: Record<string, string>; onChange: (next: Record<string, string>) => void; disabled?: boolean }) {
  return <>{questions.map(question => (
    <fieldset key={question.id} disabled={disabled}>
      <legend className="mb-2 text-sm font-semibold leading-relaxed">{question.label}</legend>
      <div className="flex flex-wrap gap-2">
        {question.choices.map(choice => (
          <label key={choice.value} className={`${option} ${answers[question.id] === choice.value ? "border-primary bg-primary/15" : "border-border bg-background"} ${disabled ? "cursor-default opacity-80" : ""}`}>
            <input type="radio" name={`${name}-${question.id}`} value={choice.value} checked={answers[question.id] === choice.value} onChange={() => onChange({ ...answers, [question.id]: choice.value })} className="h-4 w-4 shrink-0 accent-primary" />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  ))}</>;
}

export function VerdictList({ verdicts }: { verdicts: Verdict[] }) {
  return (
    <ul className="space-y-2">
      {verdicts.map(item => (
        <li key={item.id} data-prediction={item.pass ? "right" : "missed"} className="rounded-xl border border-border bg-background p-3 text-sm leading-relaxed">
          <strong>You predicted {item.chosen}: {item.pass ? "that is right." : "not quite."}</strong> {item.detail}
        </li>
      ))}
    </ul>
  );
}

// The picture. Before reveal it is drawn from the input rows only: no place, no seat number, no positions.
// After reveal the positions come from the mission's own computed numbers.
export function PodiumQueue({ mission, show }: { mission: SqlMission; show: boolean }) {
  const lesson = mission.window;
  const table = Object.values(mission.database)[0];
  const people = table.rows.map(row => `${row[table.columns.indexOf(lesson.picture.who)]} (${row[table.columns.indexOf(lesson.picture.measure)]})`);
  const heights = ["h-20", "h-14", "h-9", "h-6"];
  const step = "flex w-full items-center justify-center rounded-t-lg border border-b-0 text-sm font-bold";
  const person = "rounded-full border border-accent/60 bg-accent/15 px-2 py-0.5 text-xs font-semibold";
  const frame = "rounded-2xl border border-accent/40 bg-background/60 p-3 sm:p-4";
  const half = "min-w-0 rounded-xl border border-border bg-card p-3";

  if (!show) return (
    <div role="img" data-picture="blank" aria-label={`Picture, not filled in yet: an empty winners' podium and an empty row of queue seats. ${people.join(", ")} are waiting to be placed.`} className={frame}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className={half}>
          <p className="text-sm font-bold">Podium</p>
          <div className="mt-3 flex items-end gap-1">{people.map((_, at) => <div key={at} className="flex-1"><div className={`${step} ${heights[Math.min(at, 3)]} border-dashed border-border text-foreground/60`}>?</div></div>)}</div>
        </div>
        <div className={half}>
          <p className="text-sm font-bold">Queue</p>
          <div className="mt-3 flex gap-1">{people.map((_, at) => <div key={at} className="flex h-14 flex-1 items-center justify-center rounded-lg border border-dashed border-border text-sm font-bold text-foreground/60">?</div>)}</div>
        </div>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-1 text-xs">Waiting to be placed: {people.map(name => <span key={name} className={person}>{name}</span>)}</p>
    </div>
  );

  const result = mission.run(lesson.compare);
  if (result.ok === false) return null;
  const at = (name: string) => result.columns.indexOf(name);
  const rows = result.rows.map(row => ({ who: String(row[at(lesson.picture.who)]), rank: Number(row[at(lesson.picture.rank)]), seat: Number(row[at(lesson.picture.rowNumber)]) }));
  const steps = rows.map((_, n) => ({ place: n + 1, on: rows.filter(row => row.rank === n + 1).map(row => row.who) }));
  const seats = [...rows].sort((a, b) => a.seat - b.seat);
  const list = (names: string[]) => names.join(" and ");
  const text = `Podium, the RANK picture: ${steps.map(item => (item.on.length ? `step ${item.place} holds ${list(item.on)}` : `step ${item.place} is empty`)).join("; ")}. Queue, the ROW_NUMBER picture: ${seats.map(row => `seat ${row.seat} is ${row.who}`).join("; ")}.`;
  return (
    <div role="img" data-picture="filled" aria-label={text} className={frame}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className={half}>
          <p className="text-sm font-bold">Podium = RANK</p>
          <p className="text-xs text-foreground/70">Level scores share a step. The next step stays empty.</p>
          <div className="mt-3 flex items-end gap-1">
            {steps.map((item, n) => (
              <div key={item.place} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                {item.on.map(name => <span key={name} className={person}>{name}</span>)}
                {!item.on.length && <span className="text-xs italic text-foreground/60">empty</span>}
                <div className={`${step} ${heights[Math.min(n, 3)]} ${item.on.length ? "border-primary bg-primary/20" : "border-dashed border-border text-foreground/60"}`}>{item.place}</div>
              </div>
            ))}
          </div>
        </div>
        <div className={half}>
          <p className="text-sm font-bold">Queue = ROW_NUMBER</p>
          <p className="text-xs text-foreground/70">One seat each. No sharing, no gaps.</p>
          <div className="mt-3 flex gap-1">
            {seats.map(row => (
              <div key={row.seat} className="flex h-14 min-w-0 flex-1 flex-col items-center justify-center rounded-lg border border-primary bg-primary/20 text-xs">
                <span className="text-sm font-bold">{row.seat}</span><span className="font-semibold">{row.who}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Step 1 of the guided mission: commit a prediction, or skip it on purpose. Nothing here is scored.
export function PredictStep({ mission, onCommit, onSkip }: { mission: SqlMission; onCommit: (answers: Record<string, string>) => void; onSkip: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const complete = !!judgePrediction(mission.window.predict, answers);
  return (
    <form className="mt-5 space-y-5" onSubmit={event => { event.preventDefault(); if (complete) onCommit(answers); }}>
      <PodiumQueue mission={mission} show={false} />
      <p className="text-sm leading-relaxed text-foreground/80"><strong>Step 1 of 3 · Predict. </strong>A podium has steps for places. A queue has one seat per person. Two of the three players are level. Commit to a guess for each picture. It is not marked, not timed and never lowers your progress.</p>
      <PredictFields name="predict" questions={mission.window.predict} answers={answers} onChange={setAnswers} />
      <Button type="submit" disabled={!complete} className={`min-h-12 w-full ${focus}`}>Lock in my prediction and show the result</Button>
      <Button type="button" variant="ghost" className={`min-h-11 w-full ${focus}`} onClick={onSkip}>Skip the prediction and show the result</Button>
    </form>
  );
}

// Shown once the prediction is committed or skipped: the filled picture, the learner's own guess and the short why.
export function PredictReveal({ mission, entry }: { mission: SqlMission; entry?: PredictEntry }) {
  const verdicts = entry && !entry.skipped ? judgePrediction(mission.window.predict, entry.answers) : null;
  return (
    <div className="space-y-3">
      <PodiumQueue mission={mission} show />
      {verdicts ? <VerdictList verdicts={verdicts} /> : entry?.skipped && <p className="rounded-xl border border-border bg-background p-3 text-sm leading-relaxed">You skipped the prediction, which is fine here. {mission.window.predict.map(question => question.good).join(" ")}</p>}
      <WindowCompare mission={mission} />
    </div>
  );
}

// The three numberings side by side, computed from the mission's own rows.
export function WindowCompare({ mission }: { mission: SqlMission }) {
  const lesson = mission.window;
  const compared = mission.run(lesson.compare);
  return (
    <div>
      {compared.ok && <DataTable caption="Three numberings of the same rows" columns={compared.columns} rows={compared.rows} />}
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed">{lesson.notes.map(item => <li key={item}>{item}</li>)}</ul>
    </div>
  );
}

export function WindowQuery({ mission, onCopy }: { mission: SqlMission; onCopy?: () => void }) {
  const [note, setNote] = useState("");
  const lesson = mission.window;
  const copy = async () => {
    onCopy?.();
    try { await navigator.clipboard.writeText(lesson.worked); setNote("Copied. Paste it into the editor, or retype it for practice."); }
    catch { setNote("Copying is blocked in this browser. Select the example text and copy it by hand."); }
  };
  return (
    <div>
      <p className="text-sm font-semibold" id="worked-code-label">The full query, with a final ORDER BY so the display does not change between runs</p>
      <pre tabIndex={0} aria-labelledby="worked-code-label" className={`mt-2 overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-xs leading-relaxed sm:text-sm ${focus}`}><code>{lesson.worked}</code></pre>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" className={`min-h-11 ${focus}`} onClick={copy}><Copy aria-hidden="true" className="mr-2 h-4 w-4" />Copy the worked example</Button>
        <span className="text-xs text-foreground/70">Copying is fine for learning. Retyping it helps it stick.</span>
      </div>
      <p role="status" aria-live="polite" className="mt-2 min-h-4 text-xs text-foreground/80">{note}</p>
      <ul className="mt-2 space-y-1 text-sm">
        {lesson.references.map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer" className={`inline-flex min-h-11 items-center gap-1 rounded font-semibold text-primary underline ${focus}`}>{item.label}<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /><span className="sr-only"> (opens in a new tab)</span></a></li>)}
      </ul>
    </div>
  );
}

// Full worked example, used as opt-in help: numbered table, notes and the query to copy or retype.
export function WindowWorked({ mission, onCopy }: { mission: SqlMission; onCopy?: () => void }) {
  return (
    <section aria-labelledby="worked-heading" className="rounded-2xl border border-accent/40 bg-background/60 p-4">
      <h3 id="worked-heading" className="font-bold">Worked example</h3>
      <p className="mt-1 text-sm leading-relaxed text-foreground/80">Two players are level on 90. The same rows are numbered three ways below, so you can see what each choice does to the tie.</p>
      <div className="mt-3"><WindowCompare mission={mission} /></div>
      <div className="mt-4"><WindowQuery mission={mission} onCopy={onCopy} /></div>
    </section>
  );
}
