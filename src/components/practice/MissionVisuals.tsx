import type { Cell, Database } from "@/lib/practiceSql";
import { Check, Minus, TriangleAlert } from "lucide-react";
import { ORDER_ENTITIES } from "@/lib/practiceMissions";
import { FOLDER_PATH, RBAC_ENTRIES, SIGN_IN_ALERTS, analystAccess, folderAccess, modeString, simulateWindow, triageBoard } from "@/lib/practiceOpsMissions";

type Answers = Record<string, string>;
const gap = (value?: string) => <mark className="rounded bg-primary/20 px-1 font-bold text-primary">{value ?? "____"}</mark>;
const codeBox = "overflow-x-auto rounded-xl border border-border bg-background p-4 font-mono text-xs leading-relaxed sm:text-sm";

function SignUpCode({ a }: { a: Answers }) {
  const alt = a.alt === "empty" ? 'alt=""' : a.alt === "image" ? 'alt="image"' : a.alt === "file" ? 'alt="sparkle.svg"' : undefined;
  return (
    <pre className={codeBox} aria-label="Sign-up form markup with your choices"><code>
      {"<form>\n  <"}{gap(a.label)}{' for="email">Email address</'}{gap(a.label)}{'>\n  <input id="email" type="'}{gap(a.type)}{'">\n  <img src="sparkle.svg" '}{gap(alt)}{">\n  <"}{gap(a.submit)}{">Join the club</"}{gap(a.submit)}{">\n</form>"}
    </code></pre>
  );
}

function BasketCode({ a }: { a: Answers }) {
  return (
    <pre className={codeBox} aria-label="Basket total function with your choices"><code>
      {"function basketTotal(prices) {\n  let total = "}{gap(a.start)}{";\n  for (let i = 0; i "}{gap(a.comparison)}{" prices.length; i++) {\n    total "}{gap(a.operator)}{" prices[i];\n  }\n  return total;\n}"}
    </code></pre>
  );
}

const ends: Record<string, [string, string]> = { "one-many": ["1", "N"], "many-one": ["N", "1"], "one-one": ["1", "1"] };

function LibraryDiagram({ a }: { a: Answers }) {
  const boxes = [{ name: "Member", x: 6 }, { name: "Loan", x: 123 }, { name: "Book", x: 240 }];
  const lines = [{ id: "member-loan", x1: 100, x2: 123 }, { id: "book-loan", x1: 240, x2: 217, flip: true }];
  const described = [
    a["member-loan"] ? `Member to Loan is ${ends[a["member-loan"]].join(" to ")}` : "Member to Loan not set",
    a["book-loan"] ? `Book to Loan is ${ends[a["book-loan"]].join(" to ")}` : "Book to Loan not set",
    a.keys ? `keys stored in ${a.keys}` : "keys not placed",
    a.direct === "direct" ? "direct Member to Book line drawn" : a.direct === "via" ? "Member and Book linked through Loan" : "Member to Book not decided",
  ].join("; ");
  return (
    <svg viewBox="0 0 340 150" role="img" aria-label={`Library diagram: ${described}.`} className="w-full rounded-xl border border-border bg-background text-foreground">
      {a.direct === "direct" && <>
        <path d="M53 46 C 110 2, 230 2, 287 46" fill="none" stroke="hsl(var(--warning))" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="170" y="14" textAnchor="middle" fontSize="10" fill="hsl(var(--warning))">N : N</text>
      </>}
      {lines.map(line => {
        const pair = ends[a[line.id]];
        return <g key={line.id}>
          <line x1={line.x1} y1="78" x2={line.x2} y2="78" stroke={pair ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"} strokeWidth="2" strokeDasharray={pair ? undefined : "3 3"} />
          <text x={line.x1 + (line.flip ? -5 : 5)} y="70" textAnchor="middle" fontSize="11" fontWeight="700" fill="hsl(var(--primary))">{pair ? pair[0] : "?"}</text>
          <text x={line.x2 + (line.flip ? 5 : -5)} y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="hsl(var(--primary))">{pair ? pair[1] : "?"}</text>
        </g>;
      })}
      {boxes.map(box => <g key={box.name}>
        <rect x={box.x} y="46" width="94" height="88" rx="8" fill="hsl(var(--card))" stroke="hsl(var(--primary) / 0.5)" />
        <rect x={box.x} y="46" width="94" height="22" rx="8" fill="hsl(var(--primary) / 0.18)" />
        <text x={box.x + 47} y="61" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">{box.name}</text>
        <text x={box.x + 8} y="83" fontSize="9.5" fill="currentColor">{box.name.toLowerCase()}_id (key)</text>
        {a.keys === box.name && <>
          <text x={box.x + 8} y="99" fontSize="9.5" fill="hsl(var(--accent))">member_id → Member</text>
          <text x={box.x + 8} y="114" fontSize="9.5" fill="hsl(var(--accent))">book_id → Book</text>
        </>}
      </g>)}
    </svg>
  );
}

function OrderTables({ a }: { a: Answers }) {
  const keys: Record<string, string> = { Customer: "customer_id", Product: "product_id", Order: "order_id, customer_id →", OrderLine: "order_id →, product_id →" };
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Tables built from your choices">
      {ORDER_ENTITIES.map(entity => (
        <div key={entity} className="rounded-xl border border-primary/30 bg-background">
          <p className="rounded-t-xl bg-primary/15 px-3 py-1.5 text-sm font-bold">{entity}</p>
          <ul className="space-y-1 p-3 font-mono text-xs">
            <li className="text-muted-foreground">{keys[entity]}</li>
            {Object.entries(a).filter(([, value]) => value === entity).map(([name]) => <li key={name} className="text-accent">{name}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

const panel = "rounded-xl border border-border bg-background";
const th = "border-b border-border px-2 py-1.5 sm:px-3 text-left text-xs font-bold text-primary";
const td = "border-b border-border/50 px-2 py-1.5 sm:px-3 align-top text-xs";
// A tick or a dash with the same meaning in text, so colour is never the only signal.
const Mark = ({ on, yes, no }: { on: boolean; yes: string; no: string }) => (
  <span className={`inline-flex items-center gap-1 ${on ? "text-success" : "text-muted-foreground"}`}>
    {on ? <Check aria-hidden="true" className="h-4 w-4" /> : <Minus aria-hidden="true" className="h-4 w-4" />}{on ? yes : no}
  </span>
);

function ChangeTimeline({ a }: { a: Answers }) {
  const outcome = simulateWindow([a.step1, a.step2, a.step3], a.rollback);
  const complete = !!(a.step1 && a.step2 && a.step3 && a.rollback);
  return (
    <div className={`${panel} p-3`} role="group" aria-label="Change window timeline built from your choices">
      <p className="text-xs font-bold text-primary">Tonight's window · HL-WIN01 (Windows) and HL-LNX02 (Linux)</p>
      <ol className="mt-3 space-y-2">
        {outcome.steps.map((step, at) => (
          <li key={at} className={`flex gap-3 rounded-lg border p-2 text-sm ${!step.action ? "border-dashed border-border" : step.risk ? "border-warning/60 bg-warning/5" : "border-success/50 bg-success/10"}`}>
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 font-mono text-xs font-bold">{at + 1}</span>
            <span><strong>Step {at + 1}: {step.label}.</strong> {step.action && step.risk && <span className="font-semibold text-warning">Risk: </span>}{step.note}</span>
          </li>
        ))}
        <li className={`flex gap-3 rounded-lg border p-2 text-sm ${!a.rollback ? "border-dashed border-border" : outcome.rollback.risk ? "border-warning/60 bg-warning/5" : "border-success/50 bg-success/10"}`}>
          <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 font-mono text-xs font-bold">↩</span>
          <span><strong>Rollback: </strong>{a.rollback && outcome.rollback.risk && <span className="font-semibold text-warning">Risk: </span>}{outcome.rollback.note}</span>
        </li>
      </ol>
      <p className="mt-3 text-sm"><strong>Outcome: </strong>{complete ? outcome.summary : "Finish the order and the rollback rule to see how the window ends."}</p>
    </div>
  );
}

function FolderMatrix({ a }: { a: Answers }) {
  const complete = !!(a.owner && a.group && a.mode);
  const rows = folderAccess(a.owner, a.group, a.mode ?? "000");
  return (
    <div className="space-y-2">
      <pre className={codeBox} aria-label="Folder listing with your choices"><code>
        {complete ? modeString(a.mode, a.setgid === "on") : "d?????????"}{"  "}{gap(a.owner)}{" "}{gap(a.group)}{"  "}{FOLDER_PATH}
      </code></pre>
      <div className={`${panel} overflow-x-auto`}>
        <table className="w-full">
          <caption className="bg-primary/10 px-3 py-1.5 text-left text-sm font-bold">Who can do what in {FOLDER_PATH}</caption>
          <thead><tr><th scope="col" className={th}>Person</th><th scope="col" className={th}>List</th><th scope="col" className={th}>Open</th><th scope="col" className={th}>Save</th></tr></thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id}>
                <th scope="row" className={`${td} text-left font-semibold`}>{row.label}{complete && <span className="block font-normal text-foreground/70">matched as {row.via === "other" ? "others" : row.via}</span>}</th>
                {complete ? <>
                  <td className={td}><Mark on={row.list} yes="Yes" no="No" /></td>
                  <td className={td}><Mark on={row.enter} yes="Yes" no="No" /></td>
                  <td className={td}><Mark on={row.save} yes="Yes" no="No" /></td>
                </> : <td colSpan={3} className={`${td} text-muted-foreground`}>Choose owner, group and permissions</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-foreground/80">New files inside: {a.setgid === "on" ? "take the folder's group automatically." : a.setgid === "off" ? "take their creator's own group." : "not decided yet."}</p>
    </div>
  );
}

function RbacMap({ a }: { a: Answers }) {
  const complete = !!(a.role && a.scope);
  const rows = analystAccess(a.role, a.scope);
  return (
    <div className="space-y-3">
      <div className={`${panel} overflow-x-auto`}>
        <table className="w-full">
          <caption className="bg-primary/10 px-3 py-1.5 text-left text-sm font-bold">Current access list (made-up)</caption>
          <thead><tr><th scope="col" className={th}>Who</th><th scope="col" className={th}>Role</th><th scope="col" className={th}>Scope</th><th scope="col" className={th}>Note</th></tr></thead>
          <tbody>
            {RBAC_ENTRIES.map(entry => (
              <tr key={entry.id} className={a.flag === entry.id ? "bg-warning/10" : undefined}>
                <th scope="row" className={`${td} text-left font-mono`}>{entry.principal}{a.flag === entry.id && <span className="ml-2 inline-flex items-center gap-1 font-sans font-bold text-warning"><TriangleAlert aria-hidden="true" className="h-3.5 w-3.5" />Flagged</span>}</th>
                <td className={td}>{entry.role}</td><td className={`${td} font-mono`}>{entry.scope}</td><td className={td}>{entry.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={`${panel} p-3`} role="group" aria-label="What Noor could reach with your choices">
        <p className="text-xs font-bold text-primary">Subscription: Lanternworks-Practice{a.scope === "subscription" && " ← Noor's scope"}</p>
        <ul className="mt-2 space-y-2 border-l-2 border-primary/30 pl-3">
          {["rg-reports", "rg-payroll"].map(group => (
            <li key={group}>
              <p className="font-mono text-xs font-bold">{group}{a.scope === group && <span className="font-sans text-primary"> ← Noor's scope</span>}</p>
              <ul className="mt-1 space-y-1 border-l-2 border-border pl-3">
                {rows.filter(row => row.group === group).map(row => (
                  <li key={row.id} className={`rounded-lg border p-2 text-xs ${!complete || !row.read ? "border-border" : row.change || group !== "rg-reports" ? "border-warning/60 bg-warning/5" : "border-success/50 bg-success/10"}`}>
                    <span className="font-semibold">{row.label}</span>{a.scope === row.id && <span className="text-primary"> ← Noor's scope</span>}
                    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                      {complete ? <><Mark on={row.read} yes="Can view" no="Cannot view" /><Mark on={row.change} yes="Can change" no="Cannot change" /><Mark on={row.grant} yes="Can grant access" no="Cannot grant access" /></> : <span className="text-muted-foreground">Choose a role and scope</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TriageBoard({ a }: { a: Answers }) {
  return (
    <div className="space-y-3">
      <ul className="space-y-2" aria-label="Alerts waiting (made-up)">
        {SIGN_IN_ALERTS.map(alert => <li key={alert.id} className={`${panel} p-3 text-sm`}><strong className="font-mono">{alert.account}</strong> · {alert.time}<br /><span className="text-foreground/80">{alert.summary}</span></li>)}
      </ul>
      <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Your triage board">
        {triageBoard(a).filter(lane => lane.id !== "unsorted" || lane.alerts.length > 0).map(lane => (
          <div key={lane.id} className={`${panel} ${lane.id === "unsorted" ? "border-dashed sm:col-span-3" : ""}`}>
            <p className="rounded-t-xl bg-primary/15 px-3 py-1.5 text-sm font-bold">{lane.label} ({lane.alerts.length})</p>
            <ul className="space-y-1 p-3 font-mono text-xs">
              {lane.alerts.length === 0 && <li className="font-sans text-muted-foreground">Empty</li>}
              {lane.alerts.map(alert => <li key={alert.id} className="text-accent">{alert.account}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SlotVisual({ missionId, answers }: { missionId: string; answers: Answers }) {
  if (missionId === "web-signup") return <SignUpCode a={answers} />;
  if (missionId === "web-basket") return <BasketCode a={answers} />;
  if (missionId === "erd-library") return <LibraryDiagram a={answers} />;
  if (missionId === "erd-normalise") return <OrderTables a={answers} />;
  if (missionId === "ops-change-window") return <ChangeTimeline a={answers} />;
  if (missionId === "ops-team-folder") return <FolderMatrix a={answers} />;
  if (missionId === "access-rbac") return <RbacMap a={answers} />;
  if (missionId === "access-signin-triage") return <TriageBoard a={answers} />;
  return null;
}

export function DataTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: Cell[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-left font-mono text-xs">
        <caption className="bg-primary/10 px-3 py-1.5 text-left font-sans text-sm font-bold">{caption}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col" className="whitespace-nowrap border-b border-border px-3 py-1.5 text-primary">{column}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={columns.length} className="px-3 py-2 text-muted-foreground">No rows</td></tr>}
          {rows.map((row, at) => <tr key={at} className="border-b border-border/50 last:border-0">{row.map((cell, i) => <td key={i} className="whitespace-nowrap px-3 py-1.5">{String(cell)}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function SchemaTables({ database }: { database: Database }) {
  return <div className="space-y-3">{Object.entries(database).map(([name, table]) => <DataTable key={name} caption={`Table: ${name}`} columns={table.columns} rows={table.rows} />)}</div>;
}
