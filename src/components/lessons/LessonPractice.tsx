import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Brain, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LessonData } from "@/data/lessons";
import { isDraftPracticeHost, loadReviews, recommendedInterval, retrievalItems, saveReviews, scheduleReview, type ReviewInterval } from "@/lib/lessonPractice";

export function LessonPractice({ lesson, taughtThrough, onDone }: { lesson: LessonData; taughtThrough?: number; onDone?: () => void }) {
  const items = retrievalItems(lesson, taughtThrough).slice(-2);
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [saved, setSaved] = useState("");
  const previous = loadReviews().find(item => item.moduleId === lesson.moduleId && item.lessonId === lesson.id);
  const [interval, setInterval] = useState<ReviewInterval>(() => recommendedInterval(previous?.interval));
  const feedback = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (checked) feedback.current?.focus(); }, [checked]);
  if (!items.length) return null;
  const done = step >= items.length;
  const item = items[step];
  const correct = checked && choice === item?.answer;
  return <section aria-label="Optional memory practice" className="mt-6 rounded-2xl border border-primary/40 bg-card p-5 text-foreground sm:p-6">
    <p className="mb-2 flex items-center gap-2 text-sm font-bold text-primary"><Brain aria-hidden="true" className="h-5 w-5" /> Remember it, your way</p>
    <h2 ref={title} tabIndex={-1} className="rounded text-xl font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{done ? "Memory recap" : "A small memory challenge"}</h2>
    <p className="mt-2 text-sm text-foreground/80">Optional · No points lost · No timer · Your lesson can continue without this.</p>
    <p className="mt-3 text-sm font-semibold" aria-live="polite">{done ? items.length : step} / {items.length} recalled</p>
    {done ? <>
      <ul className="mt-4 space-y-3">{items.map(entry => <li key={entry.index} className="rounded-xl bg-background p-4"><p className="flex items-center gap-2 font-semibold"><CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />{entry.title}</p><p className="mt-2 text-sm leading-relaxed">{entry.why}</p></li>)}</ul>
      <fieldset className="mt-5"><legend className="font-bold">Would you like to revisit this lesson?</legend><p className="mt-1 text-sm text-foreground/80">Choose your spacing. Nothing is added until you choose Save review. No notifications.</p><div className="mt-3 flex flex-wrap gap-3">{([1, 3, 7] as const).map(days => <label key={days} className="flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 focus-within:ring-2 focus-within:ring-ring"><input type="radio" name={`spacing-${lesson.id}`} checked={interval === days} onChange={() => setInterval(days)} />{days} {days === 1 ? "day" : "days"}</label>)}</div></fieldset>
      <div className="mt-4 flex flex-wrap gap-3"><Button className="min-h-11" onClick={() => { const success = saveReviews(scheduleReview(loadReviews(), lesson.moduleId, lesson.id, interval)); setSaved(success ? `Review saved for ${interval} ${interval === 1 ? "day" : "days"} from now. Stored on this device only.` : "Storage is unavailable. Practice still works, but the review was not saved."); }}>Save review</Button><Button variant="outline" className="min-h-11" onClick={() => { setStep(0); setChoice(null); setChecked(false); setSaved(""); }}>Practise again</Button>{onDone && <Button variant="ghost" className="min-h-11" onClick={onDone}>Back to review queue</Button>}</div>
      <p role="status" className="mt-3 text-sm">{saved}</p>
    </> : <form onSubmit={event => { event.preventDefault(); if (choice !== null) setChecked(true); }}>
      <fieldset disabled={checked} className="mt-4"><legend className="whitespace-pre-line text-base font-semibold leading-relaxed">{item.question}</legend><div className="mt-4 space-y-3">{item.options.map(option => <label key={option.label} className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border p-4 focus-within:ring-2 focus-within:ring-ring ${choice === option.label ? "border-primary bg-primary/10" : "border-border bg-background"}`}><input type="radio" name={`retrieval-${lesson.id}`} checked={choice === option.label} onChange={() => setChoice(option.label)} className="mt-1 shrink-0" /><span className="text-sm leading-relaxed">{option.text}</span></label>)}</div></fieldset>
      {!checked && <Button type="submit" disabled={!choice} className="mt-4 min-h-12 w-full">Check recall</Button>}
      {checked && <><div ref={feedback} role="status" tabIndex={-1} aria-live="polite" aria-atomic="true" className="mt-4 rounded-xl border border-primary/40 bg-primary/5 p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><p className="font-bold">{correct ? "That's it — a useful idea remembered!" : "Not yet — no penalty. Here's why."}</p><p className="mt-2 text-sm leading-relaxed">{item.why}</p></div><Button type="button" className="mt-4 min-h-12 w-full" onClick={() => { if (correct) setStep(step + 1); setChecked(false); setChoice(null); title.current?.focus(); }}>{correct ? step === items.length - 1 ? "Show quick recap" : "Next recall" : "Retry recall"}</Button></>}
    </form>}
    <Link to={isDraftPracticeHost(window.location.hostname) ? "/practice-preview/reviews?practice=1" : "/reviews"} className="mt-4 inline-flex min-h-11 items-center rounded text-sm font-semibold text-primary underline focus-visible:ring-2 focus-visible:ring-ring">Your review queue</Link>
  </section>;
}