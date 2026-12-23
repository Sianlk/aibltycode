import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Gamepad2, Terminal } from "lucide-react";
import { practiceHubEnabled } from "@/lib/practiceMissions";
import { Seo } from "@/components/seo/Seo";
import { checkAnswer, lessons, tracks, type Lesson, type TrackId } from "@/data/skillsWorkbench";

function Practice({ lesson, done, onPass, next }: {
  lesson: Lesson; done: boolean; onPass: () => void; next: (() => void) | null;
}) {
  const [guess, setGuess] = useState<number | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<"pass" | "retry" | null>(null);
  const gameWon = guess === lesson.correct;
  return <article className="space-y-5" aria-labelledby="lesson-title">
    <section className="rounded-2xl border bg-card p-5 sm:p-7">
      <p className="flex items-center gap-2 text-sm font-semibold text-primary"><BookOpen size={18} aria-hidden="true" /> 1. Learn</p>
      <h2 id="lesson-title" className="mt-3 text-2xl font-bold">{lesson.title}</h2>
      <p className="mt-3 max-w-prose text-muted-foreground">{lesson.concept}</p>
    </section>
    <section className="rounded-2xl border bg-card p-5 sm:p-7">
      <h3 className="flex items-center gap-2 font-semibold"><Gamepad2 size={18} aria-hidden="true" /> 2. Play</h3>
      <p className="mt-3">{lesson.game}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {lesson.choices.map((choice, i) => <button className="rounded-lg border px-3 py-2 text-left hover:border-primary focus-visible:outline focus-visible:outline-primary" key={choice} type="button" aria-pressed={guess === i} disabled={gameWon} onClick={() => setGuess(i)}>{choice}</button>)}
      </div>
      <p className="mt-2 min-h-6 text-sm" aria-live="polite">{guess === null ? "" : gameWon ? "Correct. Now try a new example in the workbench." : "Not quite. Look back at the rule and try again."}</p>
    </section>
    <section className="rounded-2xl border bg-card p-5 sm:p-7">
      <h3 className="flex items-center gap-2 font-semibold"><Terminal size={18} aria-hidden="true" /> 3. Workbench</h3>
      <form className="mt-3 space-y-3" onSubmit={(event) => {
        event.preventDefault();
        const pass = checkAnswer(lesson, answer);
        setResult(pass ? "pass" : "retry");
        if (pass) onPass();
      }}>
        <label className="block" htmlFor="practice-answer">{lesson.prompt}</label>
        <textarea id="practice-answer" className="w-full rounded-lg border bg-background p-3" rows={lesson.format === "sql" ? 3 : 1} maxLength={240} required value={answer} onChange={event => { setAnswer(event.target.value); setResult(null); }} />
        <button className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground" type="submit">Check answer</button>
      </form>
      <p className="mt-2 min-h-6 text-sm" aria-live="polite">{result === "pass" ? "Passed. Try the real-tool practice next." : result === "retry" ? "Not yet. Use the hint or try a new answer." : ""}</p>
      <details className="mt-2"><summary className="cursor-pointer font-semibold">Show a hint</summary><p className="mt-2 text-muted-foreground">{lesson.hint}</p></details>
      <details className="mt-4"><summary className="cursor-pointer font-semibold">Practise in the real tool</summary><p className="mt-2 max-w-prose text-muted-foreground">{lesson.transfer}</p><p className="mt-2 text-sm">This step is self-checked. It does not run software or record evidence.</p></details>
      {done && next && <button className="mt-5 inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-semibold" type="button" onClick={next}>Next lesson <ArrowRight size={16} aria-hidden="true" /></button>}
    </section>
  </article>;
}

export default function SkillsWorkbench() {
  const [trackId, setTrackId] = useState<TrackId>("systems");
  const [selected, setSelected] = useState(lessons[0].id);
  const [passed, setPassed] = useState<Set<string>>(() => new Set());
  const trackLessons = lessons.filter(item => item.track === trackId);
  const current = trackLessons.find(item => item.id === selected) ?? trackLessons[0];
  const upcoming = trackLessons[trackLessons.indexOf(current) + 1];

  function openLesson(id: string) {
    setSelected(id);
    requestAnimationFrame(() => document.getElementById("workbench-title")?.focus());
  }

  return <main id="main-content" className="min-h-screen bg-background px-4 py-8 text-foreground sm:py-12">
    <Seo title="Skills Workbench | AIBLTY Tech" description="Original interactive practice for coding, systems, networks, data, web, maths and defensive security." path="/skills-workbench" />
    <div className="mx-auto max-w-6xl">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline"><ArrowLeft size={16} aria-hidden="true" /> AIBLTY Tech</Link>
      <header className="mb-7 mt-4 rounded-3xl border bg-gradient-to-br from-primary/15 via-card to-background p-5 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Guided practice</p>
        <h1 id="workbench-title" tabIndex={-1} className="mt-2 text-3xl font-bold sm:text-5xl">Skills Workbench</h1>
        <p className="mt-3 max-w-prose text-muted-foreground">Learn a concept, take a short challenge, then solve a fresh example. Answers stay in this session and are checked, not executed.</p>
        <p aria-live="polite" className="mt-3 text-sm font-semibold">{passed.size} of {lessons.length} workbench answers passed this session</p>
        {practiceHubEnabled(import.meta.env.VITE_PRACTICE_HUB_ENABLED, window.location.hostname) && <Link to="/practice" className="mt-3 inline-block text-sm font-semibold text-primary underline">Open the Practice Lab and Build Bench</Link>}
      </header>
      <div className="grid gap-5 md:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="self-start rounded-2xl border bg-card p-4">
          <label htmlFor="practice-track" className="text-sm font-semibold">Choose a learning track</label>
          <select id="practice-track" className="my-2 w-full rounded-lg border bg-background p-2" value={trackId} onChange={e => {
            const next = tracks.find(track => track[0] === e.target.value);
            if (next) { setTrackId(next[0]); setSelected(lessons.find(item => item.track === next[0])?.id ?? ""); }
          }}>{tracks.map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select>
          <p className="mb-2 text-sm text-muted-foreground">{tracks.find(track => track[0] === trackId)?.[2]}</p>
          <nav aria-label="Lessons in this track"><ol className="space-y-1">
            {trackLessons.map(item => <li key={item.id}><button type="button" aria-current={item.id === current.id ? "step" : undefined} className={`flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm hover:bg-muted ${item.id === current.id ? "bg-muted font-semibold" : ""}`} onClick={() => openLesson(item.id)}>
              {passed.has(item.id) && <CheckCircle2 size={15} aria-label="Passed" className="shrink-0 text-primary" />}{item.title}
            </button></li>)}
          </ol></nav>
        </aside>
        <Practice key={current.id} lesson={current} done={passed.has(current.id)} onPass={() => setPassed(previous => new Set([...previous, current.id]))} next={upcoming ? () => openLesson(upcoming.id) : null} />
      </div>
      <footer className="my-6 text-sm text-muted-foreground">Independent practice. It does not award a qualification or replace assessed work.</footer>
    </div>
  </main>;
}
