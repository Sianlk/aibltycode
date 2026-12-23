import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PracticeProgress } from "@/lib/practiceMissions";
import { BACKUP_MAX_BYTES, createBackup, readBackup, utcDay, type BackupResult, type PracticeMemory } from "@/lib/practiceMemory";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
type Loaded = Extract<BackupResult, { ok: true }>;

export function BackupPanel({ progress, memory, replace }: { progress: PracticeProgress; memory: PracticeMemory; replace: (progress: PracticeProgress, memory: PracticeMemory) => void }) {
  const [pending, setPending] = useState<Loaded | null>(null);
  const [message, setMessage] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const download = () => {
    const now = new Date();
    const url = URL.createObjectURL(new Blob([createBackup(progress, memory, now)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `aiblty-practice-backup-${utcDay(now)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Backup file saved to this device.");
  };
  const choose = async (file: File | undefined) => {
    setPending(null);
    if (!file) return;
    // Size is checked before the file is read at all.
    const result = file.size > BACKUP_MAX_BYTES ? readBackup(" ".repeat(BACKUP_MAX_BYTES + 1)) : readBackup(await file.text().catch(() => ""));
    if (input.current) input.current.value = "";
    if (result.ok === false) { setMessage(result.error); return; }
    setPending(result);
    setMessage(`Backup from ${result.exportedAt.slice(0, 10)} is ready: ${result.solved} missions solved, ${result.topics} in the review queue. Nothing has changed yet.`);
  };

  return (
    <section aria-labelledby="backup-heading" className="mt-6 rounded-2xl border border-border bg-card p-4 text-left">
      <h2 id="backup-heading" className="font-bold">Back up practice data</h2>
      <p className="mt-1 text-xs leading-relaxed text-foreground/80">The file holds only your practice progress and review dates from this device. No account details. Nothing is uploaded.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="outline" className={`min-h-11 ${focus}`} onClick={download}><Download aria-hidden="true" className="mr-2 h-4 w-4" />Export backup file</Button>
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-input bg-background px-4 text-sm font-medium focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
          <Upload aria-hidden="true" className="mr-2 h-4 w-4" />Import backup file
          <input ref={input} type="file" accept="application/json,.json" className="sr-only" onChange={event => choose(event.target.files?.[0])} />
        </label>
      </div>
      <p role="status" className={`mt-3 text-sm ${message.startsWith("This backup was not loaded") ? "text-warning" : ""}`}>{message}</p>
      {pending && (
        <div className="mt-2 flex flex-wrap gap-2">
          <Button type="button" variant="destructive" className={`min-h-11 ${focus}`} onClick={() => { replace(pending.progress, pending.memory); setPending(null); setMessage("Practice data on this device was replaced with the backup."); }}>Replace this device's practice data</Button>
          <Button type="button" variant="outline" className={`min-h-11 ${focus}`} onClick={() => { setPending(null); setMessage("Import cancelled. Nothing changed."); }}>Cancel import</Button>
        </div>
      )}
    </section>
  );
}
