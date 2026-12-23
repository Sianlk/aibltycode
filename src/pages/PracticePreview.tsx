import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LessonPractice } from "@/components/lessons/LessonPractice";
import { practiceCoverage, practiceLesson } from "@/lib/practiceCatalog";
import { currentPracticeEnabled, dueReviews, isDraftPracticeHost, loadReviews, PRACTICE_SWITCH, retrievalItems, saveReviews, scheduleReview, type PracticeReview } from "@/lib/lessonPractice";

const coverage = practiceCoverage();
export default function PracticePreview() {
  const { moduleId, lessonId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [enabled, setEnabled] = useState(currentPracticeEnabled);
  const [queue, setQueue] = useState(loadReviews);
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const [reviewing, setReviewing] = useState<PracticeReview | null>(null);
  const [now, setNow] = useState(Date.now());
  const isQueue = location.pathname.endsWith("reviews");
  useEffect(() => { setEnabled(currentPracticeEnabled()); }, [location.search]);
  useEffect(() => { setReady(false); setReviewing(null); }, [moduleId, lessonId, location.pathname]);
  useEffect(() => {
    const refresh = () => { setQueue(loadReviews()); setNow(Date.now()); };
    window.addEventListener("practice-reviews-changed", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener("practice-reviews-changed", refresh); window.removeEventListener("focus", refresh); window.removeEventListener("storage", refresh); };
  }, []);
  const lesson = reviewing ? practiceLesson(reviewing.moduleId, reviewing.lessonId) : moduleId && lessonId ? practiceLesson(moduleId, lessonId) : undefined;
  const items = lesson ? retrievalItems(lesson).slice(-2) : [];
  const draft = isDraftPracticeHost(window.location.hostname);
  const updateQueue = (next: PracticeReview[]) => {
    if (saveReviews(next)) { setQueue(next); setNotice("Review queue updated. You decide what to revisit."); }
    else setNotice("Device storage is unavailable. The queue could not be saved.");
  };
  return <main id="main-content" className="min-h-screen bg-background px-4 py-8 text-foreground sm:py-12">
    <Helmet><title>Memory Practice | AIblty</title><meta name="robots" content="noindex, nofollow" /></Helmet>
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3"><Link to="/" className="inline-flex min-h-11 items-center rounded font-bold focus-visible:ring-2 focus-visible:ring-ring">← AIblty</Link><span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-sm text-primary">{draft ? "Private draft practice" : "Optional memory practice"}</span></header>
      <h1 className="font-display text-3xl font-bold">{isQueue ? "Your review queue" : "Memory Practice Lab"}</h1>
      <p className="mt-3 text-foreground/80">Remember useful ideas, not just answers. Short retrieval, clear reasons, and room to try again.</p>
      {draft && <div className="mt-5 rounded-xl border border-border bg-card p-4"><label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" checked={enabled} onChange={event => { const value = event.target.checked; setEnabled(value); try { sessionStorage.setItem(PRACTICE_SWITCH, value ? "on" : "off"); } catch { /* URL switch remains available. */ } navigate(`${location.pathname}${value ? "?practice=1" : ""}`, { replace: true }); }} className="h-5 w-5" /><span className="font-semibold">Enable lesson practice in this draft tab</span></label><p className="mt-2 text-sm text-foreground/80">This switch adds optional practice after an answered step in existing lessons. It changes no course progress or XP. Outside this draft it stays off.</p></div>}
      <nav aria-label="Memory practice navigation" className="my-5 flex flex-wrap gap-4">{draft && <Link className="inline-flex min-h-11 items-center rounded text-primary underline focus-visible:ring-2 focus-visible:ring-ring" to="/practice-preview?practice=1">Course coverage</Link>}<Link className="inline-flex min-h-11 items-center rounded text-primary underline focus-visible:ring-2 focus-visible:ring-ring" to={draft ? "/practice-preview/reviews?practice=1" : "/reviews"}>Review queue</Link></nav>
      {!enabled ? <p role="status" className="rounded-xl border border-border bg-card p-5">Practice is off. Enable the draft switch to explore it. Existing lessons are unchanged.</p> : <>
        {isQueue && !reviewing && <section aria-label="Scheduled reviews" className="space-y-4">
          <p className="text-sm text-foreground/80">{dueReviews(queue, now).length} due · {queue.length} scheduled. Review early, postpone, remove or clear — your choice. Saved only on this device, separately from existing mastery reviews.</p>
          {!queue.length && <p className="rounded-xl border border-border bg-card p-5">No reviews yet. Practise a lesson and choose Save review to add one.</p>}
          {[...queue].sort((a, b) => Date.parse(a.due) - Date.parse(b.due)).map(item => {
            const resolved = practiceLesson(item.moduleId, item.lessonId);
            const valid = resolved && retrievalItems(resolved).length > 0;
            return <article key={`${item.moduleId}/${item.lessonId}`} className="rounded-2xl border border-border bg-card p-5"><h2 className="text-lg font-bold">{resolved?.title || item.lessonId}</h2><p className="mt-1 text-sm text-foreground/80">{Date.parse(item.due) <= now ? "Due for review" : "Upcoming"} · {new Date(item.due).toLocaleDateString()} · {item.interval}-day spacing</p><div className="mt-3 flex flex-wrap gap-2"><Button className="min-h-11" disabled={!valid} onClick={() => { setReviewing(item); setReady(true); }}>Review this lesson</Button><Button variant="outline" className="min-h-11" onClick={() => updateQueue(scheduleReview(queue, item.moduleId, item.lessonId, 1))}>Postpone 1 day</Button><Button variant="ghost" className="min-h-11" onClick={() => updateQueue(queue.filter(entry => entry.moduleId !== item.moduleId || entry.lessonId !== item.lessonId))}>Remove review</Button></div>{!valid && <p className="mt-2 text-sm">The source is no longer eligible. Remove this review or choose another lesson.</p>}</article>;
          })}
          {!!queue.length && <Button variant="outline" className="min-h-11" onClick={() => updateQueue([])}>Clear review queue</Button>}
          <p role="status" className="text-sm">{notice}</p>
        </section>}
        {(lessonId || reviewing) && <section className="mt-6">
          {!lesson || !items.length ? <div className="rounded-xl border border-border bg-card p-5"><h2 className="text-xl font-bold">Practice unavailable for this lesson</h2><p className="mt-2">The source is missing, belongs to another course, or only has generic/invalid questions. We have not invented a replacement quiz.</p></div> : <>
            <h2 className="text-2xl font-bold">{lesson.title}</h2><p className="mt-2 text-sm text-foreground/80">{coverage.find(course => course.moduleId === lesson.moduleId)?.title} · Questions reused from this exact lesson.</p>
            {!ready && <div className="mt-5 rounded-2xl border border-border bg-card p-5"><h3 className="font-bold">Read the real lesson ideas first</h3><p className="mt-2 text-sm text-foreground/80">This preview shows the teaching behind the recall questions, not a replacement course.</p>{items.map(item => <div key={item.index} className="mt-4"><h4 className="font-semibold">{item.title}</h4><p className="mt-1 text-sm leading-relaxed">{item.why}</p></div>)}<Button className="mt-5 min-h-12 w-full" onClick={() => setReady(true)}>Hide notes and practise</Button></div>}
            {ready && <LessonPractice key={`${lesson.moduleId}/${lesson.id}`} lesson={lesson} onDone={reviewing ? () => { setReviewing(null); setReady(false); } : undefined} />}
            {draft && <Link to={`/lesson/${lesson.moduleId}/${lesson.id}?practice=1`} className="mt-4 inline-flex min-h-11 items-center rounded text-primary underline focus-visible:ring-2 focus-visible:ring-ring">Open original lesson (sign-in required)</Link>}
          </>}
        </section>}
        {!isQueue && !lessonId && <section aria-label="Catalog coverage" className="space-y-4"><p className="text-sm text-foreground/80">{coverage.length} courses · {coverage.reduce((sum, course) => sum + course.total, 0)} lesson entries. Eligible means a usable non-generic quiz, not a claim that every lesson has been manually checked.</p>{coverage.map(course => <details key={course.moduleId} className="rounded-2xl border border-border bg-card p-5"><summary className="min-h-11 cursor-pointer rounded font-bold focus-visible:ring-2 focus-visible:ring-ring">{course.title} — {course.eligible}/{course.total} eligible</summary><p className="mt-2 text-sm text-foreground/80">{course.questions} source questions eligible. {course.total - course.eligible} lesson gaps.</p><ul className="mt-4 space-y-2">{course.lessons.map(entry => <li key={entry.id} className="text-sm">{entry.questions ? <Link className="inline-flex min-h-11 items-center rounded text-primary underline focus-visible:ring-2 focus-visible:ring-ring" to={`/practice-preview/module/${course.moduleId}/lesson/${entry.id}?practice=1`}>{entry.title} ({entry.questions} questions)</Link> : <span className="block py-2">{entry.title} — {entry.reason}</span>}</li>)}</ul></details>)}</section>}
      </>}
    </div>
  </main>;
}