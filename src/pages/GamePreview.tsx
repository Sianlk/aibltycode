import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { CONSOLE_SWITCH, currentConsolePreview } from "@/lib/relayGame";
import { isDraftPracticeHost } from "@/lib/lessonPractice";
import RelayBuilderGame from "@/components/games/RelayBuilderGame";
import NumberSystemsGame from "@/components/games/NumberSystemsGame";
import DebuggingGame from "@/components/games/DebuggingGame";
import { ConsoleGameShell } from "@/components/games/ConsoleGameShell";
import NotFound from "./NotFound";

export default function GamePreview() {
  const { gameId } = useParams<{ gameId: string }>();
  const [enabled, setEnabled] = useState(currentConsolePreview);
  const [notice, setNotice] = useState("");
  if (!isDraftPracticeHost(window.location.hostname) || (gameId && !enabled)) return <NotFound />;
  const titles = { "system-design": "System Design: Beacon Relay", "number-systems": "Number Systems", debugging: "Bug Hunter" };
  if (gameId && !(gameId in titles)) return <NotFound />;
  return <div className="min-h-screen bg-background text-foreground console-lab">
    <Helmet><title>Private Game Lab | AIBLTY</title><meta name="robots" content="noindex, nofollow" /></Helmet>
    <main id="main-content" className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
      <nav aria-label="Game lab navigation" className="flex flex-wrap justify-between gap-3 mb-6 text-sm"><Link className="text-primary underline underline-offset-4" to={gameId ? "/game-preview" : "/practice-preview"}>{gameId ? "← Game lab" : "← Lesson practice"}</Link><span className="text-muted-foreground">Draft only • progress unchanged</span></nav>
      {!gameId ? <section className="console-shell p-5 sm:p-8"><p className="console-eyebrow">PLAYABLE / ORIGINAL / PRIVATE</p><h1 className="text-3xl font-bold my-4">The game lab</h1><p className="text-muted-foreground">A new three-mission network scene, plus two existing games with shared briefing and accessible controls. No account rewards are saved here.</p><label className="flex gap-3 items-center my-6"><input type="checkbox" checked={enabled} onChange={e => { setEnabled(e.target.checked); try { sessionStorage.setItem(CONSOLE_SWITCH, e.target.checked ? "on" : "off"); } catch { setNotice("Tab storage is unavailable. Use the preview links below."); } }} /> Enable game preview in this draft tab</label>{notice && <p role="status">{notice}</p>}<ul className="space-y-3">{Object.entries(titles).map(([id, title]) => <li key={id}><Button asChild variant="outline" className="w-full justify-start"><Link to={`/game-preview/${id}?console=1`}>{title} →</Link></Button></li>)}</ul><p className="text-sm text-muted-foreground mt-6">The tab switch also previews these three titles at their existing /game/ addresses when signed in. Turning it off restores the originals. Other games are untouched.</p></section> : gameId === "system-design" ? <RelayBuilderGame /> : gameId === "number-systems" ? <ConsoleGameShell title="Number Systems" subtitle="Decode the language of machines, one conversion at a time." difficulty="15 challenges • easy → hard" skill="Binary uses powers of two. Hexadecimal groups four binary bits into one digit. Practise conversion and then signed values." goals={["Type a conversion and check it against the existing challenge.", "Use the position-value reference and explanation to repair a mistake.", "Finish the original 15 challenges and review the quick reference."]}>{() => <NumberSystemsGame practiceOnly />}</ConsoleGameShell> : <ConsoleGameShell title="Bug Hunter" subtitle="Trace the code. Find the line that breaks the logic." difficulty="20 challenges • easy → hard" skill="A loop needs a starting value, a condition and an update that moves toward stopping. Trace each change before choosing a line." goals={["Tap a code line or focus it and press Enter or Space.", "Retry a missed line, reveal the hint, then read the actual repair.", "Finish the existing debugging challenges and replay."]}>{() => <DebuggingGame consoleControls />}</ConsoleGameShell>}
    </main>
  </div>;
}