import type { Cell, Database } from "@/lib/practiceSql";
import { ORDER_ENTITIES } from "@/lib/practiceMissions";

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

export function SlotVisual({ missionId, answers }: { missionId: string; answers: Answers }) {
  if (missionId === "web-signup") return <SignUpCode a={answers} />;
  if (missionId === "web-basket") return <BasketCode a={answers} />;
  if (missionId === "erd-library") return <LibraryDiagram a={answers} />;
  if (missionId === "erd-normalise") return <OrderTables a={answers} />;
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
