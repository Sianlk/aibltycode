// Pure rules for the systems and access missions on /practice. Everything is a
// fixed-choice simulation over made-up fixtures: no shell, no cloud, no network.
import type { Check, SlotMission } from "./practiceMissions";

const check = (name: string, pass: boolean, good: string, bad: string): Check => ({ name, pass, detail: pass ? good : bad });
const options = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));

// ---------- 1. Change window (mock Windows and Linux servers) ----------
export const WINDOW_ACTIONS: Record<string, string> = {
  snapshot: "Take a VM snapshot",
  patch: "Install the approved patch",
  validate: "Validate services and sign-in",
};
export type WindowStep = { action: string; label: string; risk: boolean; note: string };
export type WindowOutcome = { steps: WindowStep[]; rollback: { risk: boolean; note: string }; recoverable: boolean; proven: boolean; summary: string };

// Walks the chosen order and reports what state each server would be left in.
export function simulateWindow(order: string[], rollbackWhen: string): WindowOutcome {
  let hasSnapshot = false, patched = false, recoverable = false, proven = false;
  const steps = order.map((action): WindowStep => {
    const label = WINDOW_ACTIONS[action] ?? "Not chosen yet";
    if (action === "snapshot") {
      if (patched) return { action, label, risk: true, note: "Taken after the patch, so it saves the changed server and cannot undo the patch." };
      hasSnapshot = true;
      return { action, label, risk: false, note: "Recovery point saved before anything changes." };
    }
    if (action === "patch") {
      const repeat = patched;
      patched = true;
      recoverable = recoverable || hasSnapshot;
      if (repeat) return { action, label, risk: true, note: "The patch is already installed. This slot is wasted." };
      return hasSnapshot ? { action, label, risk: false, note: "Patch installed with a recovery point behind it." } : { action, label, risk: true, note: "Patch installed with no recovery point. A bad patch cannot be undone." };
    }
    if (action === "validate") {
      if (!patched) return { action, label, risk: true, note: "Checked before the patch. This proves the old state, not the change." };
      proven = true;
      return { action, label, risk: false, note: "Services and a test sign-in checked on the patched server." };
    }
    return { action, label, risk: true, note: "Choose an action for this slot." };
  });
  const rollback = rollbackWhen === "fail" ? { risk: false, note: "Held in reserve. Used only if validation fails." }
    : rollbackWhen === "always" ? { risk: true, note: "Rolling back every time throws away the patch that was just proven." }
    : rollbackWhen === "before" ? { risk: true, note: "Rolling back before the patch reverts nothing useful." }
    : { risk: true, note: "Decide when rollback is used." };
  const summary = !patched ? "Window closes with nothing patched."
    : !recoverable ? "Patched, but with no way back if it had gone wrong."
    : !proven ? "Patched with a way back, but nobody proved the servers still work."
    : rollback.risk ? "Patched and proven, but the rollback rule would undo good work."
    : "Patched, proven and recoverable. The window closes cleanly.";
  return { steps, rollback, recoverable, proven, summary };
}

const jobs = options([["prepare", "Prepare (safety net)"], ["change", "Change"], ["verify", "Verify"], ["recover", "Recover"]]);
const actions = options([["snapshot", "Snapshot"], ["patch", "Patch"], ["validate", "Validate"]]);

const changeWindow: SlotMission = {
  id: "ops-change-window", track: "ops", kind: "slots", level: "Starter",
  title: "Run a safe change window",
  brief: "Harbourlight, a made-up company, has one hour tonight to patch two practice servers: HL-WIN01 (Windows) and HL-LNX02 (Linux). Both are virtual machines.",
  goal: "Say what job each action does, put the three routine steps in order, and decide when rollback is used. The timeline shows what would happen.",
  cue: "S.P.V.R. — Snapshot, Patch, Validate, Rollback: “Save, Push, Verify, Retreat”.",
  hints: [
    "Ask: if the patch broke the server, what would you wish you had done first?",
    "A snapshot only helps if it is older than the change. A check only proves the change if it happens after it.",
    "Order: Snapshot, Patch, Validate. Rollback is the Recover job and is used only when validation fails.",
  ],
  why: "A recovery point before the change and proof after it turn a risky patch into a reversible one. Rollback is the exception, not a routine step.",
  slots: [
    { id: "job-snapshot", label: "Job of “Take a VM snapshot”", options: jobs },
    { id: "job-patch", label: "Job of “Install the approved patch”", options: jobs },
    { id: "job-validate", label: "Job of “Validate services and sign-in”", options: jobs },
    { id: "job-rollback", label: "Job of “Roll back to the snapshot”", options: jobs },
    { id: "step1", label: "First step in the window", options: actions },
    { id: "step2", label: "Second step", options: actions },
    { id: "step3", label: "Third step", options: actions },
    { id: "rollback", label: "When is rollback used?", options: options([["always", "After every patch, to be safe"], ["fail", "Only if validation fails"], ["before", "Before the patch is installed"]]) },
  ],
  evaluate: a => {
    const order = [a.step1, a.step2, a.step3];
    const at = (action: string) => order.indexOf(action);
    const outcome = simulateWindow(order, a.rollback);
    return [
      check("Snapshot and rollback are the safety net", a["job-snapshot"] === "prepare" && a["job-rollback"] === "recover", "Snapshot prepares the way back; rollback is the act of recovering.", "One of these is mislabelled. The snapshot is taken in preparation; rolling back is how you recover."),
      check("Patch is the change and validation is the proof", a["job-patch"] === "change" && a["job-validate"] === "verify", "Only the patch alters the server. Validation checks the result.", "One of these is mislabelled. Installing the patch is the change itself; validating verifies it."),
      check("A recovery point exists before anything changes", at("snapshot") !== -1 && at("patch") !== -1 && at("snapshot") < at("patch"), "The snapshot is older than the patch, so it can undo it.", at("snapshot") === -1 || at("patch") === -1 ? "Each of the three actions must appear once in the order." : "The snapshot comes after the patch, so it would save the already-changed server."),
      check("The change is proven after it is made", outcome.proven, "Validation runs on the patched servers.", at("validate") === -1 ? "Validation is missing from the order, so nobody checks the result." : "Validation runs before the patch, so it only proves the old state."),
      check("Rollback is the exception path", a.rollback === "fail", "A good patch stays; a failed one is reverted.", outcome.rollback.note),
    ];
  },
};

// ---------- 2. Linux team folder ----------
export const FOLDER_PATH = "/srv/tidewatch";
export const FOLDER_PEOPLE = [
  { id: "mori", label: "Mori (team lead)", groups: ["tidewatch", "staff"] },
  { id: "kofi", label: "Kofi (team member)", groups: ["tidewatch", "staff"] },
  { id: "lena", label: "Lena (other staff)", groups: ["staff"] },
];
export type FolderRow = { id: string; label: string; via: "owner" | "group" | "other"; list: boolean; save: boolean; enter: boolean };

// Applies the standard owner / group / other rule to each made-up person.
export function folderAccess(owner: string, group: string, mode: string): FolderRow[] {
  return FOLDER_PEOPLE.map(person => {
    const via = person.id === owner ? "owner" : person.groups.includes(group) ? "group" : "other";
    const bits = Number(mode[via === "owner" ? 0 : via === "group" ? 1 : 2]) || 0;
    return { id: person.id, label: person.label, via, list: (bits & 4) !== 0, save: (bits & 2) !== 0, enter: (bits & 1) !== 0 };
  });
}
export function modeString(mode: string, setgid: boolean): string {
  const triple = (digit: string, special: boolean) => { const bits = Number(digit) || 0; return `${bits & 4 ? "r" : "-"}${bits & 2 ? "w" : "-"}${special ? (bits & 1 ? "s" : "S") : bits & 1 ? "x" : "-"}`; };
  return `d${triple(mode[0], false)}${triple(mode[1], setgid)}${triple(mode[2], false)}`;
}

const teamFolder: SlotMission = {
  id: "ops-team-folder", track: "ops", kind: "slots", level: "Stretch",
  title: "Lock down the team folder",
  brief: `The Tidewatch project team shares ${FOLDER_PATH} on a practice Linux server. Mori leads the team and is accountable for the folder. Kofi is a team member. Lena works elsewhere in the company. Everyone is in the staff group; only Mori and Kofi are in tidewatch.`,
  goal: "Choose the owner, group and permissions so the team can list, open and save, nobody else gets in, and new files stay shared. The matrix shows who can do what.",
  cue: "U.G.O. — User, Group, Others: “You, Gang, Outsiders”. Read = 4, write = 2, enter = 1.",
  hints: [
    "Work through the matrix one row at a time. Each person is matched by the first rule that fits: owner, then group, then others.",
    "Each digit is a sum: 7 = read + write + enter, 5 = read + enter, 0 = nothing. The third digit is what outsiders get.",
    "Owner mori, group tidewatch, mode 770, and turn on “new files inherit the team group” so Kofi can edit what Mori creates.",
  ],
  why: "Least privilege means each person gets exactly what the job needs. Group ownership gives the team access without opening the folder to everyone.",
  slots: [
    { id: "owner", label: "Owner (user)", options: options([["root", "root"], ["mori", "mori"], ["kofi", "kofi"]]) },
    { id: "group", label: "Group", options: options([["staff", "staff"], ["root", "root"], ["tidewatch", "tidewatch"]]) },
    { id: "mode", label: "Permissions (owner, group, others)", options: options([["777", "777"], ["775", "775"], ["770", "770"], ["750", "750"]]) },
    { id: "setgid", label: "New files inherit the team group (setgid)", options: options([["off", "Off"], ["on", "On"]]) },
  ],
  evaluate: a => {
    const rows = folderAccess(a.owner, a.group, a.mode);
    const row = (id: string) => rows.find(item => item.id === id)!;
    const full = (item: FolderRow) => item.list && item.save && item.enter;
    const none = (item: FolderRow) => !item.list && !item.save && !item.enter;
    const kofi = row("kofi"), lena = row("lena");
    return [
      check("The accountable lead owns the folder", a.owner === "mori", "Mori can manage the folder without asking an administrator.", a.owner === "root" ? "With root as owner, every small change needs an administrator. The brief makes Mori accountable." : "Kofi is a member, not the person accountable for the folder."),
      check("Mori and Kofi can list, open and save", full(row("mori")) && full(kofi), "Both team rows are fully ticked in the matrix.", !full(kofi) ? `Kofi is matched by the “${kofi.via}” rule and is missing at least one ability.` : "Mori is missing at least one ability. Check which rule matches Mori."),
      check("Staff outside the team have no access", none(lena), "Lena's row is empty.", `Lena is matched by the “${lena.via}” rule and can still ${lena.save ? "save into" : "look inside"} the folder.`),
      check("New files stay shared with the team", a.setgid === "on", "Files created inside take the tidewatch group automatically.", "Without it, a new file takes its creator's own group and teammates may be locked out of it."),
    ];
  },
};

// ---------- 3. Synthetic Azure RBAC ----------
export const RBAC_ENTRIES = [
  { id: "ops", principal: "grp-platform-ops", role: "Contributor", scope: "Subscription", note: "Current team that runs every workload" },
  { id: "cost", principal: "svc-cost-export", role: "Cost Management Reader", scope: "Subscription", note: "Nightly cost report" },
  { id: "vendor", principal: "temp-vendor-07", role: "Owner", scope: "rg-reports", note: "Contract ended three months ago" },
];
export const RBAC_RESOURCES = [
  { id: "dash-reports", group: "rg-reports", label: "Dashboard dash-reports" },
  { id: "st-reports", group: "rg-reports", label: "Storage st-reports" },
  { id: "sql-payroll", group: "rg-payroll", label: "Database sql-payroll" },
];
export type RbacRow = { id: string; group: string; label: string; read: boolean; change: boolean; grant: boolean };

// What the analyst would be able to do to each mock resource for a role and scope.
export function analystAccess(role: string, scope: string): RbacRow[] {
  return RBAC_RESOURCES.map(resource => {
    const inScope = scope === "subscription" || scope === resource.group || scope === resource.id;
    return { ...resource, read: inScope && ["reader", "contributor", "owner"].includes(role), change: inScope && (role === "contributor" || role === "owner"), grant: inScope && role === "owner" };
  });
}

const rbac: SlotMission = {
  id: "access-rbac", track: "access", kind: "slots", level: "Starter",
  title: "Scope a read-only analyst",
  brief: "Lanternworks is a made-up company with one practice Azure subscription. Noor, a new analyst, must view everything in the reports resource group and nothing else. The access list also needs a tidy-up.",
  goal: "Pick Noor's role and scope, and flag the one existing entry that breaks least privilege. The map shows what Noor could reach.",
  cue: "W.W.W. — Who, What, Where: principal, role, scope. Smallest role, lowest scope that still does the job.",
  hints: [
    "Read the brief for two limits: what Noor may do (view only) and where (one resource group).",
    "Roles answer “what”: Reader views, Contributor changes, Owner changes and hands out access. A scope covers everything beneath it.",
    "Reader at rg-reports. For the tidy-up, look for powerful access that nobody needs any more: the Owner entry for a contract that has ended.",
  ],
  why: "Access is inherited downwards, so a high scope or a strong role quietly grants far more than intended. Stale powerful entries are the first thing to remove.",
  slots: [
    { id: "role", label: "Role for Noor", options: options([["owner", "Owner"], ["contributor", "Contributor"], ["reader", "Reader"]]) },
    { id: "scope", label: "Scope for Noor", options: options([["subscription", "Whole subscription"], ["rg-reports", "Resource group rg-reports"], ["st-reports", "Only storage st-reports"]]) },
    { id: "flag", label: "Existing entry to flag for removal", options: RBAC_ENTRIES.map(entry => ({ value: entry.id, label: `${entry.principal} (${entry.role})` })) },
  ],
  evaluate: a => {
    const rows = analystAccess(a.role, a.scope);
    const reports = rows.filter(item => item.group === "rg-reports");
    const outside = rows.filter(item => item.group !== "rg-reports");
    return [
      check("Noor can view everything in rg-reports", reports.every(item => item.read), "Both report resources are readable.", "At least one report resource is out of reach, so Noor cannot do the job."),
      check("Noor cannot change anything or grant access", rows.every(item => !item.change && !item.grant), "View only, everywhere.", a.role === "owner" ? "Owner can change resources and give access to others." : "Contributor can create, change and delete resources."),
      check("Nothing outside rg-reports is visible", outside.every(item => !item.read), "Payroll stays out of sight.", "A subscription scope is inherited by every resource group, including payroll."),
      check("The stale high-privilege entry is flagged", a.flag === "vendor", "Owner rights for an ended contract serve no purpose and carry the most risk.", a.flag === "ops" ? "The platform team is current and needs to change resources across the subscription." : "The cost export can only read cost data, and it is still in use."),
    ];
  },
};

// ---------- 4. Fictional admin sign-in alerts (defensive triage only) ----------
export const SIGN_IN_ALERTS = [
  { id: "a1", account: "adm-rowan", time: "03:12", summary: "14 failed sign-ins, then a success from a country Rowan has never signed in from. No second-step prompt was recorded." },
  { id: "a2", account: "adm-tessa", time: "09:40", summary: "3 second-step prompts denied in 10 minutes from Tessa's usual city. No successful sign-in." },
  { id: "a3", account: "svc-backup", time: "01:00", summary: "Success from the usual data-centre address at its nightly scheduled time." },
];
export const TRIAGE_LANES = [{ id: "first", label: "Investigate first" }, { id: "next", label: "Investigate next" }, { id: "close", label: "Close with a note" }];
export const triageBoard = (answers: Record<string, string>) => [
  ...TRIAGE_LANES.map(lane => ({ ...lane, alerts: SIGN_IN_ALERTS.filter(alert => answers[alert.id] === lane.id) })),
  { id: "unsorted", label: "Not sorted yet", alerts: SIGN_IN_ALERTS.filter(alert => !TRIAGE_LANES.some(lane => lane.id === answers[alert.id])) },
];

const lanes = options(TRIAGE_LANES.map(lane => [lane.id, lane.label] as [string, string]));

const triage: SlotMission = {
  id: "access-signin-triage", track: "access", kind: "slots", level: "Stretch",
  title: "Triage the admin sign-in alerts",
  brief: "You are on the morning support desk at Quillmoor, a made-up company. Three alerts about administrator accounts are waiting. All names and events are invented.",
  goal: "Put each alert in the right lane, then choose how to confirm the most serious one and how to contain it. The board shows your queue.",
  cue: "V.C.R. — Verify, Contain, Record. Confirm through a trusted channel, cut off access, keep the evidence.",
  hints: [
    "Sort by one question: did someone get in who may not be the real owner?",
    "A success after many failures from a new place is the most serious. Denied prompts with no success still mean a password may be known. A scheduled job at its usual time and place is expected.",
    "Confirm by calling Rowan on a number already on file, never through the account in question. Contain by ending sessions and resetting the password; keep the account and its logs.",
  ],
  why: "Priority follows impact: a possible break-in beats an attempt, which beats expected activity. Good containment removes access while keeping the evidence needed to understand what happened.",
  slots: [
    ...SIGN_IN_ALERTS.map(alert => ({ id: alert.id, label: `Lane for ${alert.account} (${alert.time})`, options: lanes })),
    { id: "verify", label: "How to confirm the adm-rowan sign-in", options: options([["email", "Email adm-rowan and ask"], ["call", "Call Rowan on a number already on file"], ["wait", "Wait to see if another alert arrives"]]) },
    { id: "contain", label: "Containment for adm-rowan", options: options([["delete", "Delete the account straight away"], ["relax", "Turn off the second step so Rowan can get back in"], ["revoke", "End active sessions and reset the password"]]) },
  ],
  evaluate: a => [
    check("The possible break-in is handled first", a.a1 === "first", "A success after repeated failures from a new place is the highest risk.", "Someone may already be signed in as an administrator. Nothing else on the board outranks that."),
    check("Repeated denied prompts are followed up", a.a2 === "next", "Nobody got in, but someone appears to know Tessa's password.", a.a2 === "close" ? "Prompts Tessa did not ask for suggest her password is known. That needs a follow-up, not closing." : "This matters, but nobody got in. The alert with a successful sign-in comes before it."),
    check("Expected scheduled activity is closed with a note", a.a3 === "close", "Usual place, usual time, usual job. A short note records why it was closed.", "This matches the backup job's normal pattern. Chasing it takes time away from the real alerts."),
    check("The owner is confirmed through a trusted channel", a.verify === "call", "A phone number already on file cannot be answered by whoever is in the account.", a.verify === "email" ? "If the account is in the wrong hands, so is its inbox. The reply cannot be trusted." : "Waiting leaves a possible intruder signed in as an administrator."),
    check("Containment removes access and keeps the evidence", a.contain === "revoke", "Sessions end, the old password stops working, and the account's history stays for review.", a.contain === "delete" ? "Deleting the account can destroy the history needed to see what was done, and locks Rowan out for good." : "Removing the second step makes the account weaker at the worst moment."),
  ],
};

export const OPS_MISSIONS: SlotMission[] = [changeWindow, teamFolder, rbac, triage];
