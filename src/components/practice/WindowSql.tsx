import { useState } from "react";
import { Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/practice/MissionVisuals";
import type { SqlMission } from "@/lib/practiceMissions";
import type { Database } from "@/lib/practiceSql";
import { MAX_WINDOW_QUERY, readDraft } from "@/lib/practiceWindowSql";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

// Typed editor for the window-function grammar. The text is only read into a small model; it is never run.
export function WindowEditor({ id, value, onChange, database, preview, onOutsideText }: { id: string; value: string; onChange: (next: string) => void; database: Database; preview?: boolean; onOutsideText?: () => void }) {
  const draft = readDraft(database, value);
  const tone = draft.state === "ready" ? "border-success/50" : "border-border";
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">Your query</label>
      <textarea
        id={id} value={value} rows={7} maxLength={MAX_WINDOW_QUERY} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off"
        aria-describedby={`${id}-reading ${id}-help`} placeholder="SELECT ..."
        onChange={event => onChange(event.target.value)}
        onPaste={() => onOutsideText?.()} onDrop={() => onOutsideText?.()}
        onKeyDown={event => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}
        className={`w-full rounded-xl border border-border bg-background p-3 font-mono text-sm leading-relaxed ${focus}`}
      />
      <p id={`${id}-reading`} data-state={draft.state} className={`mt-2 rounded-xl border bg-background p-3 text-sm leading-relaxed ${tone}`}><strong>Reading as you type: </strong>{draft.message}</p>
      <p id={`${id}-help`} className="mt-1 text-xs text-foreground/70">{value.length} of {MAX_WINDOW_QUERY} characters. Upper or lower case, spaces and new lines are all fine. Tab moves to the next control and Ctrl+Enter checks. Typing speed is never measured.</p>
      {preview && draft.result?.ok && <div className="mt-3"><DataTable caption="Live preview: what this query returns" columns={draft.result.columns} rows={draft.result.rows} /></div>}
    </div>
  );
}

// Worked example with the three numberings side by side, computed from the mission's own rows.
export function WindowWorked({ mission, onCopy }: { mission: SqlMission; onCopy?: () => void }) {
  const [note, setNote] = useState("");
  const lesson = mission.window;
  const compared = mission.run(lesson.compare);
  const copy = async () => {
    onCopy?.();
    try { await navigator.clipboard.writeText(lesson.worked); setNote("Copied. Paste it into the editor, or retype it for practice."); }
    catch { setNote("Copying is blocked in this browser. Select the example text and copy it by hand."); }
  };
  return (
    <section aria-labelledby="worked-heading" className="rounded-2xl border border-accent/40 bg-background/60 p-4">
      <h3 id="worked-heading" className="font-bold">Worked example</h3>
      <p className="mt-1 text-sm leading-relaxed text-foreground/80">Two players are level on 90. The same rows are numbered three ways below, so you can see what each choice does to the tie.</p>
      {compared.ok && <div className="mt-3"><DataTable caption="Three numberings of the same rows" columns={compared.columns} rows={compared.rows} /></div>}
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed">{lesson.notes.map(item => <li key={item}>{item}</li>)}</ul>
      <p className="mt-4 text-sm font-semibold" id="worked-code-label">The full query, with a final ORDER BY so the display does not change between runs</p>
      <pre tabIndex={0} aria-labelledby="worked-code-label" className={`mt-2 overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-xs leading-relaxed sm:text-sm ${focus}`}><code>{lesson.worked}</code></pre>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" className={`min-h-11 ${focus}`} onClick={copy}><Copy aria-hidden="true" className="mr-2 h-4 w-4" />Copy the worked example</Button>
        <span className="text-xs text-foreground/70">Copying is fine for learning. Retyping it helps it stick.</span>
      </div>
      <p role="status" aria-live="polite" className="mt-2 min-h-4 text-xs text-foreground/80">{note}</p>
      <ul className="mt-2 space-y-1 text-sm">
        {lesson.references.map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer" className={`inline-flex min-h-11 items-center gap-1 rounded font-semibold text-primary underline ${focus}`}>{item.label}<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /><span className="sr-only"> (opens in a new tab)</span></a></li>)}
      </ul>
    </section>
  );
}
