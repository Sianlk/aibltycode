import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Code2, Flame, ShieldCheck, Sparkles, Accessibility } from "lucide-react";
import { Button } from "@/components/ui/button";
import { advanceSprint, dailyQuestions, firstTryScore, freshSprint, localDay, restoreSprint, SPRINT_KEY, submitAnswer } from "@/lib/techSprint";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background";

export default function TechSprint() {
  const [day, setDay] = useState(localDay);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [state, setState] = useState(() => {
    try { return restoreSprint(localStorage.getItem(SPRINT_KEY), localDay()); }
    catch { return freshSprint(localDay()); }
  });
  const [choice, setChoice] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const questions = dailyQuestions(day);
  const question = questions[state.step];
  const complete = state.step === 3;
  const answered = state.selected !== null;
  const correct = !complete && state.solved[state.step];

  useEffect(() => {
    const checkDay = () => setDay(localDay());
    const timer = window.setInterval(checkDay, 30000);
    window.addEventListener("focus", checkDay);
    return () => { clearInterval(timer); window.removeEventListener("focus", checkDay); };
  }, []);
  useEffect(() => {
    if (state.day !== day) {
      setState(previous => restoreSprint(JSON.stringify(previous), day));
      setChoice(null);
      return;
    }
    try { localStorage.setItem(SPRINT_KEY, JSON.stringify(state)); }
    catch { setStorageAvailable(false); }
  }, [state, day]);
  useEffect(() => {
    if (started.current) heading.current?.focus();
    started.current = true;
  }, [state.step, day]);
  useEffect(() => { if (answered) feedback.current?.focus(); }, [answered]);

  return (
    <main id="main-content" className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 sm:py-10">
      <Helmet><title>Tech Sprint | AIblty</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 flex items-center justify-between gap-3">
          <Link to="/" className={`inline-flex min-h-11 items-center gap-2 rounded-lg font-bold ${focus}`}><ArrowLeft aria-hidden="true" className="h-4 w-4" /> AIblty</Link>
          <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">Private preview</span>
        </header>
        <div className="mb-6">
          <p className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary"><Sparkles aria-hidden="true" className="h-4 w-4" /> Small steps. Strong skills.</p>
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Tech Sprint</h1>
          <p className="mt-3 text-base text-foreground/80">Three questions. Three useful skills. A little more confidence every day.</p>
        </div>
        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-card p-4"><p className="text-sm text-foreground/80">First-try score</p><p className="mt-1 text-2xl font-bold">{firstTryScore(state)} <span className="text-base text-foreground/80">/ 3</span></p></div>
          <div className="rounded-2xl border border-border bg-card p-4"><p className="flex items-center gap-2 text-sm text-foreground/80"><Flame aria-hidden="true" className="h-4 w-4 text-secondary" /> Local streak</p><p className="mt-1 text-2xl font-bold">{state.streak} <span className="text-base text-foreground/80">{state.streak === 1 ? "day" : "days"}</span></p></div>
        </div>
        <nav aria-label="Sprint progress" className="mb-6">
          <ol className="grid grid-cols-3 gap-2">
            {questions.map((item, index) => {
              const Icon = [Code2, ShieldCheck, Accessibility][index];
              return <li key={item.topic} aria-current={state.step === index ? "step" : undefined} className={`rounded-xl border p-3 ${index <= state.step ? "border-primary/50 bg-primary/10" : "border-border bg-card"}`}><div className="mb-2 flex items-center gap-2 text-primary">{state.step > index ? <Check aria-hidden="true" className="h-4 w-4" /> : <Icon aria-hidden="true" className="h-4 w-4" />}<span className="text-xs font-bold">{index + 1} / 3</span></div><span className="block text-xs font-semibold sm:text-sm">{item.topic}</span><span className="sr-only">{state.step > index ? ": complete" : state.step === index ? ": current" : ": upcoming"}</span></li>;
            })}
          </ol>
        </nav>
        <section aria-labelledby="sprint-heading" className="rounded-3xl border border-primary/30 bg-card p-5 shadow-lg sm:p-8">
          {complete ? <>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary"><Check aria-hidden="true" /></div>
            <h2 id="sprint-heading" ref={heading} tabIndex={-1} className={`rounded text-2xl font-bold ${focus}`}>Today's sprint complete!</h2>
            <p className="mt-3 text-foreground/80">You practised coding, safer browsing and accessible design. Your first-try score is {firstTryScore(state)} out of 3. Every retry was another chance to learn.</p>
            <p className="mt-3 text-sm text-foreground/80">Come back tomorrow for a new mix. Replaying today will not add another streak day.</p>
            <Button className={`mt-6 min-h-12 w-full ${focus}`} onClick={() => { setState(previous => ({ ...freshSprint(day), streak: previous.streak, lastCompleted: previous.lastCompleted })); setChoice(null); }}>Replay today's sprint</Button>
          </> : <>
            <p className="mb-2 text-sm font-bold text-primary">Question {state.step + 1} of 3 · {question.topic}</p>
            <h2 id="sprint-heading" ref={heading} tabIndex={-1} className={`rounded text-2xl font-bold ${focus}`}>{question.title}</h2>
            <form onSubmit={event => { event.preventDefault(); if (choice !== null) setState(previous => submitAnswer(previous, choice)); }}>
              <fieldset disabled={answered} className="mt-5">
                <legend className="mb-4 text-base leading-relaxed">{question.prompt}</legend>
                <div className="space-y-3">
                  {question.options.map((option, index) => <label key={option} className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border p-4 motion-safe:transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background ${choice === index || state.selected === index ? "border-primary bg-primary/10" : "border-border bg-background"}`}><input type="radio" name="answer" value={index} checked={(answered ? state.selected : choice) === index} onChange={() => setChoice(index)} className="mt-1 h-4 w-4 shrink-0 accent-primary" /><span className="text-sm leading-relaxed sm:text-base">{option}</span></label>)}
                </div>
              </fieldset>
              {!answered && <Button type="submit" disabled={choice === null} className={`mt-5 min-h-12 w-full ${focus}`}>Check answer</Button>}
            </form>
            {answered && <div ref={feedback} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" className={`mt-5 rounded-xl border border-primary/40 bg-primary/5 p-4 ${focus}`}>
              <p className="font-bold">{correct ? "Correct — nicely done!" : "Not quite — let's learn from it."}</p>
              <p className="mt-2 text-sm leading-relaxed">{question.explanation}</p>
              {!correct && <p className="mt-2 text-sm">You can retry. Your first attempt still counts toward the first-try score.</p>}
            </div>}
            {answered && <Button className={`mt-4 min-h-12 w-full ${focus}`} onClick={() => { if (correct) setState(advanceSprint); else { setState(previous => ({ ...previous, selected: null })); } setChoice(null); if (!correct) heading.current?.focus(); }}>{correct ? state.step === 2 ? "Finish sprint" : "Next question" : "Try again"}</Button>}
          </>}
        </section>
        <footer className="mt-6 text-center text-xs leading-relaxed text-foreground/80">
          <p>Saved on this device only · No account needed · No course XP changes</p>
          <p className="mt-1">A streak day counts only after all three questions. Your device's local date sets the daily practice.</p>
          {!storageAvailable && <p role="status" className="mt-2 text-warning">Device storage is unavailable. You can still practise, but progress will not survive a refresh.</p>}
        </footer>
      </div>
    </main>
  );
}