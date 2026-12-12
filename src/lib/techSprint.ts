export interface SprintQuestion {
  topic: string;
  title: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

const banks: SprintQuestion[][] = [
  [
    { topic: "Basic coding", title: "A place for a value", prompt: "A variable is a named place to keep a value. After let points = 2; points = points + 3; what is points?", options: ["2", "5", "23"], answer: 1, explanation: "The variable starts at 2. Adding the number 3 gives 5, and the assignment stores 5 back in points. Think of a labelled box whose contents you can replace." },
    { topic: "Basic coding", title: "Make a decision", prompt: "An if statement runs code only when its condition is true. If temperature is 10, will if (temperature > 20) run its code?", options: ["Yes, always", "No, because 10 is not greater than 20", "Only on a phone"], answer: 1, explanation: "A condition is a true-or-false check. Here 10 > 20 is false, so the code inside the if statement is skipped. This is how a program chooses what to do." },
    { topic: "Basic coding", title: "Repeat a small task", prompt: "A loop repeats instructions. A loop adds 1 to a total three times, starting at 0. What is the final total?", options: ["1", "0", "3"], answer: 2, explanation: "Each repetition adds one: 0 → 1 → 2 → 3. A loop saves you from writing the same instruction three times. Always check how many repetitions it will make." },
  ],
  [
    { topic: "Safe browsing", title: "Pause before a click", prompt: "A message says your account will close today and asks you to sign in using a link. What is the safest next step?", options: ["Open the service using its known app or address", "Click quickly before time runs out", "Send your password in a reply"], answer: 0, explanation: "Urgency can be a phishing trick: a fake message tries to steal your details. Open the service independently using a trusted address or app and check there. Do not share your password." },
    { topic: "Safe browsing", title: "What the padlock means", prompt: "A website uses HTTPS, shown by a secure connection indicator. Does that prove the website is honest?", options: ["Yes, every HTTPS site is safe", "No, it protects the connection, not the site's honesty", "It means the site is free"], answer: 1, explanation: "HTTPS encrypts information travelling between your browser and the site. A scam site can also use HTTPS. Check the address and source before entering private information." },
    { topic: "Safe browsing", title: "Keep a code private", prompt: "Someone claiming to be support asks for your one-time sign-in code. What should you do?", options: ["Share it because it expires", "Post it in a public chat", "Keep it private and contact support independently"], answer: 2, explanation: "A one-time code can let someone into your account. Keep it private, even if someone sounds helpful. Contact support through the official app or website instead of trusting the message." },
  ],
  [
    { topic: "Accessible web design", title: "Name the action", prompt: "A screen reader reads interface labels aloud. Which label best describes a button that saves a document?", options: ["Click here", "Save document", "Button"], answer: 1, explanation: "Save document explains the action without relying on colour, position or an icon. A clear visible label helps screen-reader users and everyone else understand what will happen." },
    { topic: "Accessible web design", title: "Use more than colour", prompt: "A form marks an error with a red border. What should you add so more people can understand the problem?", options: ["An even brighter red", "A flashing animation", "A text message explaining how to fix it"], answer: 2, explanation: "Colour alone is not enough: people may not see it or distinguish it. A message such as Enter a valid email address explains the problem and the next step. Associate it with the field for screen readers." },
    { topic: "Accessible web design", title: "Make the keyboard welcome", prompt: "Someone uses Tab instead of a mouse. What helps them know which control they can activate?", options: ["A visible focus outline", "Hiding the selected control", "A sound with no visual change"], answer: 0, explanation: "A visible focus outline shows where keyboard input will go. Native buttons also support Enter and Space. Keep that outline visible so people can navigate without guessing." },
  ],
];

export const SPRINT_KEY = "aiblty.tech-sprint.v1";
export interface SprintState {
  day: string;
  step: number;
  attempts: number[];
  solved: boolean[];
  selected: number | null;
  streak: number;
  lastCompleted: string | null;
}

export function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function dayNumber(day: string): number { return Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000); }
export function dailyQuestions(day: string): SprintQuestion[] {
  return banks.map((bank, index) => bank[((dayNumber(day) + index) % bank.length + bank.length) % bank.length]);
}
export function techSprintEnabled(flag: string | undefined, host: string, search: string): boolean {
  return flag === "true" || ((host === "localhost" || host === "127.0.0.1" || /^id-preview-\d+--[^.]+\.lovable\.app$/.test(host)) && new URLSearchParams(search).get("preview") === "1");
}
export function freshSprint(day: string): SprintState {
  return { day, step: 0, attempts: [0, 0, 0], solved: [false, false, false], selected: null, streak: 0, lastCompleted: null };
}
export function restoreSprint(raw: string | null, day: string): SprintState {
  const fresh = freshSprint(day);
  try {
    const saved = JSON.parse(raw || "null") as SprintState;
    if (!saved || !/^\d{4}-\d{2}-\d{2}$/.test(saved.day) || !Number.isInteger(saved.streak) || saved.streak < 0 ||
      !(saved.lastCompleted === null || (typeof saved.lastCompleted === "string" && Number.isFinite(dayNumber(saved.lastCompleted))))) return fresh;
    const streak = saved.lastCompleted && dayNumber(day) - dayNumber(saved.lastCompleted) <= 1 ? saved.streak : 0;
    if (saved.day !== day) return { ...fresh, streak, lastCompleted: saved.lastCompleted };
    if (!Number.isInteger(saved.step) || saved.step < 0 || saved.step > 3 || !Array.isArray(saved.attempts) || saved.attempts.length !== 3 || !saved.attempts.every(n => Number.isInteger(n) && n >= 0) || !Array.isArray(saved.solved) || saved.solved.length !== 3 || !saved.solved.every(n => typeof n === "boolean") || !(saved.selected === null || (Number.isInteger(saved.selected) && saved.selected >= 0 && saved.selected < 3))) return fresh;
    return { ...saved, streak };
  } catch { return fresh; }
}
export function submitAnswer(state: SprintState, selected: number): SprintState {
  if (state.step >= 3 || state.selected !== null || state.solved[state.step] || !Number.isInteger(selected) || selected < 0 || selected > 2) return state;
  const attempts = [...state.attempts];
  const solved = [...state.solved];
  attempts[state.step] += 1;
  solved[state.step] = dailyQuestions(state.day)[state.step].answer === selected;
  return { ...state, attempts, solved, selected };
}
export function advanceSprint(state: SprintState): SprintState {
  if (state.step >= 3 || !state.solved[state.step]) return state;
  const next = { ...state, step: state.step + 1, selected: null };
  if (next.step !== 3 || state.lastCompleted === state.day || (state.lastCompleted && state.lastCompleted > state.day)) return next;
  const consecutive = state.lastCompleted && dayNumber(state.day) - dayNumber(state.lastCompleted) === 1;
  return { ...next, streak: consecutive ? state.streak + 1 : 1, lastCompleted: state.day };
}
export function firstTryScore(state: SprintState): number {
  return state.solved.filter((solved, index) => solved && state.attempts[index] === 1).length;
}