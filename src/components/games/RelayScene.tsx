import { useEffect, useRef } from "react";
import { renderScale, type Cable, type RelayLevel } from "@/lib/relayGame";

// Canvas is decorative; all input and state have equivalent DOM controls.
export function RelayScene({ level, cables, selected, won, paused, economy, onUnavailable }: {
  level: RelayLevel; cables: Cable[]; selected: string | null; won: boolean; paused: boolean; economy: boolean; onUnavailable: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null;
    try { ctx = canvas.getContext("2d", { alpha: false }); } catch { onUnavailable(); return; }
    if (!ctx) { onUnavailable(); return; }
    const c = ctx;
    const styles = getComputedStyle(document.documentElement);
    const color = (token: string, alpha = 1) => `hsl(${styles.getPropertyValue(token).trim()} / ${alpha})`;
    const bg = color("--background"), card = color("--card"), primary = color("--primary"), accent = color("--accent"), success = color("--success");
    let width = 1, height = 1, scale = 1, frame = 0, last = 0, lastDraw = 0, raf = 0, disposed = false;
    const samples: number[] = [], draws: number[] = [];
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width; height = rect.height; scale = renderScale(width, window.devicePixelRatio, economy ? "economy" : "auto");
      canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
      canvas.dataset.pixelScale = String(scale);
      if (paused || document.hidden) draw(0);
    };
    const polygon = (points: number[][], fill: string, stroke?: string) => {
      c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill();
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); }
    };
    const draw = (time: number) => {
      c.setTransform(scale, 0, 0, scale, 0, 0);
      c.fillStyle = bg; c.fillRect(0, 0, width, height);
      const glow = c.createRadialGradient(width * .6, height * .3, 0, width * .6, height * .4, width * .7);
      glow.addColorStop(0, color("--accent", .18)); glow.addColorStop(1, bg); c.fillStyle = glow; c.fillRect(0, 0, width, height);
      // Distant racks, light columns and a vanishing-point floor.
      for (let i = 0; i < 18; i++) {
        const x = i * width / 17, h = height * (.06 + ((i * 7) % 9) / 60);
        c.fillStyle = color("--muted", .4); c.fillRect(x, height * .17 - h, width / 26, h);
        c.fillStyle = color("--primary", .2); c.fillRect(x + 3, height * .17 - h, 1, h);
      }
      polygon([[0, height * .36], [width * .5, height * .16], [width, height * .36], [width, height], [0, height]], color("--card", .65));
      c.strokeStyle = color("--primary", .09); c.lineWidth = 1;
      for (let i = -10; i <= 10; i++) {
        c.beginPath(); c.moveTo(width * .5 + i * width * .05, height * .18); c.lineTo(width * .5 + i * width * .2, height); c.stroke();
      }
      for (let i = 0; i < 14; i++) { const y = height * (.2 + (i / 13) ** 2 * .8); c.beginPath(); c.moveTo(0, y); c.lineTo(width, y); c.stroke(); }
      for (const [a, b] of cables) {
        const n = level.nodes.find(n => n.id === a), m = level.nodes.find(n => n.id === b);
        if (!n || !m) continue;
        const offline = won && level.nodes.some(n => n.id === "backup") && (a === "relay" || b === "relay");
        c.strokeStyle = offline ? color("--muted-foreground", .4) : won ? success : primary;
        c.shadowColor = c.strokeStyle; c.shadowBlur = economy ? 0 : 12; c.lineWidth = offline ? 1 : 3;
        c.beginPath(); c.moveTo(n.x * width, n.y * height); c.lineTo(m.x * width, m.y * height); c.stroke(); c.shadowBlur = 0;
        if (!offline) {
          const p = paused ? .5 : (time / 2000) % 1;
          c.fillStyle = won ? success : primary; c.beginPath(); c.arc((n.x + (m.x - n.x) * p) * width, (n.y + (m.y - n.y) * p) * height, 4, 0, Math.PI * 2); c.fill();
        }
      }
      for (const n of [...level.nodes].sort((a, b) => a.y - b.y)) {
        const x = n.x * width, y = n.y * height, s = Math.min(27, width * .044), h = s * 2.5;
        const offline = won && n.id === "relay" && level.nodes.some(n => n.id === "backup");
        const hue = offline ? color("--muted-foreground") : selected === n.id ? accent : won ? success : primary;
        c.fillStyle = color("--background", .7); c.beginPath(); c.ellipse(x + s, y + s / 2, s * 2, s / 2, 0, 0, Math.PI * 2); c.fill();
        polygon([[x - s * 1.8, y], [x, y - s], [x + s * 1.8, y], [x, y + s]], color("--primary", .09), color("--primary", .3));
        polygon([[x - s, y - h], [x, y - h + s / 2], [x, y], [x - s, y - s / 2]], card, color("--primary", .3));
        polygon([[x, y - h + s / 2], [x + s, y - h], [x + s, y - s / 2], [x, y]], color("--muted"), color("--primary", .25));
        c.shadowColor = hue; c.shadowBlur = economy ? 0 : 18;
        polygon([[x - s, y - h], [x, y - h - s / 2], [x + s, y - h], [x, y - h + s / 2]], color("--primary", .16), hue);
        c.shadowBlur = 0;
        for (let j = 0; j < 4; j++) { c.strokeStyle = hue; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s * .8, y - h + 10 + j * h / 6); c.lineTo(x - s * .2, y - h + 10 + j * h / 6 + s * .3); c.stroke(); }
        if (selected === n.id || won) { c.strokeStyle = hue; c.beginPath(); c.ellipse(x, y, s * 1.9, s * .75, 0, 0, Math.PI * 2); c.stroke(); }
      }
      if (!economy && !paused) for (let i = 0; i < 12; i++) {
        c.fillStyle = color("--primary", .25); const x = ((i * 79) % 100) / 100 * width, y = ((i * 47 + time / 80) % height);
        c.fillRect(x, y, 1.5, 1.5);
      }
    };
    const tick = (time: number) => {
      if (disposed || document.hidden || paused) return;
      if (!economy || time - lastDraw >= 32) {
        if (lastDraw) samples.push(time - lastDraw);
        const start = performance.now(); draw(time); draws.push(performance.now() - start);
        lastDraw = time; frame++;
        if (frame % 30 === 0) {
          const sorted = samples.slice(-120).sort((a, b) => a - b), work = draws.slice(-120).sort((a, b) => a - b);
          canvas.dataset.frames = String(frame); canvas.dataset.frameMedian = (sorted[Math.floor(sorted.length * .5)] || 0).toFixed(2);
          canvas.dataset.frameP95 = (sorted[Math.floor(sorted.length * .95)] || 0).toFixed(2);
          canvas.dataset.drawMedian = (work[Math.floor(work.length * .5)] || 0).toFixed(2);
          if (samples.length > 120) samples.splice(0, samples.length - 120);
          if (draws.length > 120) draws.splice(0, draws.length - 120);
        }
      }
      last = time; raf = requestAnimationFrame(tick);
    };
    const visibility = () => { cancelAnimationFrame(raf); last = 0; lastDraw = 0; canvas.dataset.running = String(!document.hidden && !paused); if (!document.hidden && !paused) raf = requestAnimationFrame(tick); };
    const observer = new ResizeObserver(resize); observer.observe(canvas); resize(); draw(last); visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => { disposed = true; cancelAnimationFrame(raf); observer.disconnect(); document.removeEventListener("visibilitychange", visibility); canvas.width = 1; canvas.height = 1; };
  }, [level, cables, selected, won, paused, economy, onUnavailable]);
  return <canvas ref={ref} className="relay-canvas" aria-hidden="true" data-testid="relay-canvas" />;
}