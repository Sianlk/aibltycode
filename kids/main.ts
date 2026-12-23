import "./style.css";
import { checkPuzzle, ISLAND_STOPS } from "./math";

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const topics = byId("topics");
const panel = byId("puzzle");
const heading = byId("puzzle-title");
const feedback = byId("puzzle-feedback");
const hint = byId<HTMLButtonElement>("puzzle-hint");
const next = byId<HTMLButtonElement>("puzzle-next");
const answers = byId("puzzle-options");
const solved = new Set<string>(); // Session memory only; no storage or identifiers.
let active: (typeof ISLAND_STOPS)[number] = ISLAND_STOPS[0];
let at = 0;

function drawTopics() {
  topics.replaceChildren(...ISLAND_STOPS.map(stop => {
    const b = document.createElement("button");
    b.className = "stop";
    b.type = "button";
    const icon = document.createElement("span");
    icon.className = "stop-icon";
    icon.textContent = stop.icon;
    icon.setAttribute("aria-hidden", "true");
    const name = document.createElement("strong");
    name.textContent = stop.title;
    const skill = document.createElement("span");
    skill.textContent = stop.skill;
    const progress = document.createElement("small");
    progress.textContent = `${stop.puzzles.filter(item => solved.has(item.id)).length} of ${stop.puzzles.length} solved`;
    b.append(icon, name, skill, progress);
    b.onclick = () => { active = stop; at = 0; drawPuzzle(true); };
    return b;
  }));
}

function drawPuzzle(focus = false) {
  const item = active.puzzles[at];
  panel.hidden = false;
  heading.textContent = active.title;
  byId("puzzle-number").textContent = `Puzzle ${at + 1} of ${active.puzzles.length}`;
  byId("puzzle-story").textContent = item.story;
  byId("puzzle-question").textContent = item.question;
  byId("puzzle-visual").textContent = item.picture;
  feedback.textContent = solved.has(item.id) ? `Already solved. ${item.explain}` : "";
  next.hidden = !solved.has(item.id);
  next.textContent = at < active.puzzles.length - 1 ? "Next puzzle" : "Choose another stop";
  answers.replaceChildren(...item.answers.map(answer => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = answer;
    button.onclick = () => {
      const result = checkPuzzle(item, answer);
      feedback.textContent = result.solved ? `You got it! ${result.feedback}` : result.feedback;
      if (result.solved) { solved.add(item.id); next.hidden = false; drawTopics(); }
    };
    return button;
  }));
  if (focus) heading.focus();
}
hint.onclick = () => { feedback.textContent = active.puzzles[at].cue; };
next.onclick = () => {
  if (at + 1 < active.puzzles.length) { at++; drawPuzzle(true); }
  else { panel.hidden = true; topics.querySelector("button")?.focus(); }
};
drawTopics();
