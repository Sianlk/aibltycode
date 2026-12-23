import { describe, expect, it } from "vitest";
import { MISSIONS, PRACTICE_KEY, PRACTICE_VERSION, evaluateMission, missionsFor, passed, recordAttempt, restoreProgress, solvedCount, type Mission } from "./practiceMissions";
import { OPS_MISSIONS, analystAccess, folderAccess, modeString, simulateWindow, triageBoard } from "./practiceOpsMissions";

const byId = (id: string) => MISSIONS.find(mission => mission.id === id) as Mission;
const right: Record<string, Record<string, string>> = {
  "ops-change-window": { "job-snapshot": "prepare", "job-patch": "change", "job-validate": "verify", "job-rollback": "recover", step1: "snapshot", step2: "patch", step3: "validate", rollback: "fail" },
  "ops-team-folder": { owner: "mori", group: "tidewatch", mode: "770", setgid: "on" },
  "access-rbac": { role: "reader", scope: "rg-reports", flag: "vendor" },
  "access-signin-triage": { a1: "first", a2: "next", a3: "close", verify: "call", contain: "revoke" },
};
const verdict = (id: string, change: Record<string, string> = {}) => evaluateMission(byId(id), { answers: { ...right[id], ...change } });
const failing = (id: string, change: Record<string, string>) => verdict(id, change).filter(item => !item.pass).map(item => item.name);

describe("second increment catalogue", () => {
  it("adds four fixed-choice missions, two per new track, each with three hints, a cue and a reason", () => {
    expect(OPS_MISSIONS.map(mission => mission.id)).toEqual(Object.keys(right));
    expect(missionsFor("ops").map(mission => mission.id)).toEqual(["ops-change-window", "ops-team-folder", "sh-perms"]);
    expect(missionsFor("access").map(mission => mission.id)).toEqual(["access-rbac", "access-signin-triage", "sh-logs"]);
    for (const mission of OPS_MISSIONS) {
      expect(mission.kind).toBe("slots");
      expect(mission.hints).toHaveLength(3);
      expect(mission.cue).not.toBe("");
      expect(mission.why).not.toBe("");
    }
  });
  it("right answers pass every check and give the same verdict when repeated", () => {
    for (const id of Object.keys(right)) {
      expect(passed(verdict(id)), id).toBe(true);
      expect(verdict(id)).toEqual(verdict(id));
    }
  });
});

describe("change window", () => {
  it("fails the specific check for each wrong choice", () => {
    expect(failing("ops-change-window", { step1: "patch", step2: "snapshot" })).toEqual(["A recovery point exists before anything changes"]);
    expect(failing("ops-change-window", { step2: "validate", step3: "patch" })).toEqual(["The change is proven after it is made"]);
    expect(failing("ops-change-window", { rollback: "always" })).toEqual(["Rollback is the exception path"]);
    expect(failing("ops-change-window", { "job-snapshot": "change" })).toEqual(["Snapshot and rollback are the safety net"]);
    expect(failing("ops-change-window", { "job-validate": "recover" })).toEqual(["Patch is the change and validation is the proof"]);
    expect(failing("ops-change-window", { step3: "patch" })).toEqual(["The change is proven after it is made"]);
  });
  it("simulates the outcome of the chosen order", () => {
    expect(simulateWindow(["snapshot", "patch", "validate"], "fail")).toMatchObject({ recoverable: true, proven: true, summary: "Patched, proven and recoverable. The window closes cleanly." });
    const late = simulateWindow(["patch", "snapshot", "validate"], "fail");
    expect(late.steps.map(step => step.risk)).toEqual([true, true, false]);
    expect(late).toMatchObject({ recoverable: false, proven: true, summary: "Patched, but with no way back if it had gone wrong." });
    expect(simulateWindow(["snapshot", "validate", "patch"], "fail")).toMatchObject({ recoverable: true, proven: false });
    expect(simulateWindow(["snapshot", "snapshot", "validate"], "fail").summary).toBe("Window closes with nothing patched.");
    expect(simulateWindow([undefined as unknown as string, "patch", "validate"], "").rollback.risk).toBe(true);
  });
});

describe("Linux team folder", () => {
  const abilities = (owner: string, group: string, mode: string) => folderAccess(owner, group, mode).map(row => `${row.id}:${row.via}:${row.list ? "r" : "-"}${row.save ? "w" : "-"}${row.enter ? "x" : "-"}`);
  it("builds the access matrix from owner, group and mode", () => {
    expect(abilities("mori", "tidewatch", "770")).toEqual(["mori:owner:rwx", "kofi:group:rwx", "lena:other:---"]);
    expect(abilities("mori", "tidewatch", "775")).toEqual(["mori:owner:rwx", "kofi:group:rwx", "lena:other:r-x"]);
    expect(abilities("mori", "staff", "770")).toEqual(["mori:owner:rwx", "kofi:group:rwx", "lena:group:rwx"]);
    expect(abilities("root", "root", "750")).toEqual(["mori:other:---", "kofi:other:---", "lena:other:---"]);
    expect(modeString("770", true)).toBe("drwxrws---");
    expect(modeString("750", false)).toBe("drwxr-x---");
  });
  it("fails the specific check for each wrong choice", () => {
    expect(failing("ops-team-folder", { mode: "777" })).toEqual(["Staff outside the team have no access"]);
    expect(failing("ops-team-folder", { mode: "750" })).toEqual(["Mori and Kofi can list, open and save"]);
    expect(failing("ops-team-folder", { group: "staff" })).toEqual(["Staff outside the team have no access"]);
    expect(failing("ops-team-folder", { owner: "root" })).toEqual(["The accountable lead owns the folder"]);
    expect(failing("ops-team-folder", { setgid: "off" })).toEqual(["New files stay shared with the team"]);
    expect(verdict("ops-team-folder", { mode: "775" }).find(item => !item.pass)?.detail).toBe("Lena is matched by the “other” rule and can still look inside the folder.");
  });
});

describe("synthetic Azure RBAC", () => {
  const reach = (role: string, scope: string) => analystAccess(role, scope).map(row => `${row.id}:${row.read ? "r" : "-"}${row.change ? "c" : "-"}${row.grant ? "g" : "-"}`);
  it("inherits a role down from its scope", () => {
    expect(reach("reader", "rg-reports")).toEqual(["dash-reports:r--", "st-reports:r--", "sql-payroll:---"]);
    expect(reach("reader", "subscription")).toEqual(["dash-reports:r--", "st-reports:r--", "sql-payroll:r--"]);
    expect(reach("owner", "st-reports")).toEqual(["dash-reports:---", "st-reports:rcg", "sql-payroll:---"]);
    expect(reach("contributor", "rg-reports")).toEqual(["dash-reports:rc-", "st-reports:rc-", "sql-payroll:---"]);
    expect(reach("nonsense", "subscription")).toEqual(["dash-reports:---", "st-reports:---", "sql-payroll:---"]);
  });
  it("fails the specific check for each wrong choice", () => {
    expect(failing("access-rbac", { scope: "subscription" })).toEqual(["Nothing outside rg-reports is visible"]);
    expect(failing("access-rbac", { scope: "st-reports" })).toEqual(["Noor can view everything in rg-reports"]);
    expect(failing("access-rbac", { role: "contributor" })).toEqual(["Noor cannot change anything or grant access"]);
    expect(failing("access-rbac", { flag: "ops" })).toEqual(["The stale high-privilege entry is flagged"]);
  });
});

describe("sign-in alert triage", () => {
  it("fails the specific check for each wrong choice", () => {
    expect(failing("access-signin-triage", { a1: "close" })).toEqual(["The possible break-in is handled first"]);
    expect(failing("access-signin-triage", { a2: "close" })).toEqual(["Repeated denied prompts are followed up"]);
    expect(failing("access-signin-triage", { a3: "first" })).toEqual(["Expected scheduled activity is closed with a note"]);
    expect(failing("access-signin-triage", { verify: "email" })).toEqual(["The owner is confirmed through a trusted channel"]);
    expect(failing("access-signin-triage", { contain: "delete" })).toEqual(["Containment removes access and keeps the evidence"]);
    expect(failing("access-signin-triage", { contain: "relax" })).toEqual(["Containment removes access and keeps the evidence"]);
  });
  it("sorts alerts into the chosen lanes for the board", () => {
    const lanes = (answers: Record<string, string>) => triageBoard(answers).map(lane => `${lane.id}:${lane.alerts.map(alert => alert.id).join(",")}`);
    expect(lanes({})).toEqual(["first:", "next:", "close:", "unsorted:a1,a2,a3"]);
    expect(lanes(right["access-signin-triage"])).toEqual(["first:a1", "next:a2", "close:a3", "unsorted:"]);
    expect(lanes({ a1: "first", a2: "first", a3: "bogus" })).toEqual(["first:a1,a2", "next:", "close:", "unsorted:a3"]);
  });
});

describe("version 1 saves from the first increment", () => {
  // Exactly what the first increment wrote to this device for a learner who had solved all six missions.
  const v1 = JSON.stringify({ version: 1, missions: {
    "web-signup": { solved: true, attempts: 2, hints: 1, input: { answers: { label: "label", type: "email", alt: "empty", submit: "button" } } },
    "web-basket": { solved: true, attempts: 4, hints: 3, input: { answers: { start: "0", comparison: "<", operator: "+=" } } },
    "sql-overdue": { solved: true, attempts: 3, hints: 2, input: { query: "SELECT member, title FROM loans WHERE returned = false AND days_out > 14 ORDER BY days_out DESC" } },
    "sql-join": { solved: false, attempts: 5, hints: 3, input: { query: "SELECT name FROM customers" } },
    "erd-library": { solved: true, attempts: 1, hints: 0, input: { answers: { "member-loan": "one-many", "book-loan": "one-many", keys: "Loan", direct: "via" } } },
    "erd-normalise": { solved: false, attempts: 1, hints: 0, input: { answers: { order_date: "Order", quantity: "Order" } } },
  } });
  it("keeps the same storage key and version", () => {
    expect(PRACTICE_KEY).toBe("aiblty.practice-hub.v1");
    expect(PRACTICE_VERSION).toBe(1);
  });
  it("restores every saved mission unchanged and starts the new ones empty", () => {
    const restored = restoreProgress(v1);
    expect(restored).toEqual(JSON.parse(v1));
    expect([solvedCount(restored), solvedCount(restored, "web"), solvedCount(restored, "sql"), solvedCount(restored, "erd"), solvedCount(restored, "ops"), solvedCount(restored, "access")]).toEqual([4, 2, 1, 1, 0, 0]);
  });
  it("adds new-mission progress alongside old saves and survives a reload", () => {
    const mission = byId("access-rbac");
    let state = recordAttempt(restoreProgress(v1), mission, { answers: { ...right["access-rbac"], scope: "subscription" } }).progress;
    expect(state.missions["access-rbac"]).toMatchObject({ solved: false, attempts: 1 });
    state = recordAttempt(state, mission, { answers: right["access-rbac"] }).progress;
    const reloaded = restoreProgress(JSON.stringify(state));
    expect(reloaded.missions["access-rbac"]).toMatchObject({ solved: true, attempts: 2 });
    expect(reloaded.missions["web-basket"]).toEqual(JSON.parse(v1).missions["web-basket"]);
    expect(solvedCount(reloaded)).toBe(5);
  });
  it("does not trust a solved flag on a new mission whose saved answers are wrong", () => {
    const forged = restoreProgress(JSON.stringify({ version: 1, missions: { "ops-team-folder": { solved: true, attempts: 1, hints: 0, input: { answers: { owner: "mori", group: "tidewatch", mode: "777", setgid: "on" } } } } }));
    expect(forged.missions["ops-team-folder"].solved).toBe(false);
  });
});
