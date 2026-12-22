import { Link } from "react-router-dom";
import { ExternalLink, Square, SquareCheck } from "lucide-react";
import { EvidenceChips } from "@/components/practice/ReviewToday";
import { MISSIONS, type PracticeProgress } from "@/lib/practiceMissions";
import { GOAL_MAPS, evidenceFor, goalCoverage, type PracticeMemory } from "@/lib/practiceMemory";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const badge = "rounded-full border border-warning/60 bg-warning/10 px-3 py-1 text-xs font-bold";

export function GoalMaps({ progress, memory }: { progress: PracticeProgress; memory: PracticeMemory }) {
  return (
    <div className="mt-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold">Starter goal maps</h2>
        <p className="mt-1 text-sm text-foreground/80">Each map lists the areas the exam body publishes and marks the ones you have practised here. Most areas have no practice in this beta yet. A tick means you solved a related mission, not that you are ready for the exam. No exam questions appear here.</p>
      </div>
      {GOAL_MAPS.map(map => {
        const cover = goalCoverage(map, progress, memory);
        return (
          <section key={map.id} aria-labelledby={`goal-${map.id}`} className="rounded-3xl border border-border bg-card p-4 sm:p-6">
            <h3 id={`goal-${map.id}`} className="text-lg font-bold">{map.title}</h3>
            <p className="mt-2 flex flex-wrap gap-2"><span className={badge}>Preparation, not a credential</span><span className={badge}>Incomplete coverage</span></p>
            <p className="mt-3 text-sm"><strong>{cover.practised} of {cover.total}</strong> published areas practised here. {cover.available} of {cover.total} have any practice in this beta.</p>
            <a href={map.url} target="_blank" rel="noopener noreferrer" className={`mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold text-primary underline ${focus}`}>{map.linkText}<ExternalLink aria-hidden="true" className="h-4 w-4" /><span className="sr-only">(opens in a new tab)</span></a>
            <p className="text-xs text-foreground/70">Area names are from {map.body}'s page as read on {new Date(`${map.checked}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}. They can change, so treat the official page as the source of truth. AIblty is not affiliated with {map.body}.</p>
            {map.groups.map(group => (
              <div key={group.name} className="mt-4">
                <h4 className="text-sm font-bold text-primary">{group.name}</h4>
                <ul className="mt-2 space-y-2">
                  {group.areas.map(area => {
                    const done = area.missions.some(id => evidenceFor(progress, memory, id).practised);
                    return (
                      <li key={area.name} className="flex gap-2 rounded-xl border border-border bg-background p-3 text-sm">
                        {done ? <SquareCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-success" /> : <Square aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />}
                        <div>
                          <p className="font-semibold">{area.name}<span className="sr-only">{done ? " (checked: practised here)" : " (unchecked)"}</span></p>
                          {area.missions.length === 0 ? <p className="text-xs text-foreground/70">No practice here yet.</p> : area.missions.map(id => (
                            <div key={id} className="mt-1 space-y-1">
                              <Link to={`/practice?mission=${id}`} className={`inline-flex min-h-11 items-center rounded-lg text-xs font-bold text-primary underline ${focus}`}>One related mission: {MISSIONS.find(mission => mission.id === id)!.title}</Link>
                              <EvidenceChips progress={progress} memory={memory} id={id} />
                              <p className="text-xs text-foreground/70">This touches one part of the area, not all of it.</p>
                            </div>
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
