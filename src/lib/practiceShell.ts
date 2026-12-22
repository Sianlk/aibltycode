// Read-only practice terminal for three command dialects. Every command is looked up in a short
// allowlist and answered from a made-up, frozen file tree in memory. Nothing is executed, nothing is
// written, and nothing reaches a real shell, disk or network.
export type Dialect = "bash" | "cmd" | "ps";
export const DIALECT_NAMES: Record<Dialect, string> = { bash: "Ubuntu terminal (Bash)", cmd: "Windows Command Prompt", ps: "Windows PowerShell" };
export type Entry = { name: string; children?: Entry[]; text?: string; mode?: string; owner?: string; group?: string };
export type Row = Record<string, string>;
export type World = { root: Entry; home: string[]; user: string; groups: string[]; host: string; services?: Row[]; members?: Record<string, Row[]> };
export type ShellEvent = { op: "where" | "cd" | "list" | "read" | "search" | "who" | "table" | "denied"; path?: string; arg?: string; long?: boolean; lines?: number; pattern?: string; count?: boolean; matches?: number; alias?: boolean; source?: string; filter?: { prop: string; op: string; value: string }; rows?: number; step: number };
export type ShellStep = { prompt: string; input: string; out: string[]; error: boolean };
export type ShellRun = { steps: ShellStep[]; cwd: string; events: ShellEvent[]; errors: number; refused: string | null };
export const MAX_SHELL = 300;
const MAX_LINES = 8;

const WRITES: Record<Dialect, string[]> = {
  bash: ["rm", "mv", "cp", "mkdir", "rmdir", "touch", "chmod", "chown", "sudo", "su", "nano", "vi", "vim", "echo", "kill", "apt", "curl", "wget", "ssh", "ping", "nc", "nmap", "dd", "tee", "sh", "bash", "python", "python3"],
  cmd: ["del", "erase", "rd", "rmdir", "md", "mkdir", "copy", "move", "ren", "rename", "format", "net", "reg", "shutdown", "powershell", "curl", "ping", "echo", "start", "taskkill", "attrib", "icacls"],
  ps: ["remove-item", "rm", "del", "new-item", "set-content", "add-content", "stop-service", "start-service", "restart-service", "set-service", "set-executionpolicy", "invoke-webrequest", "iwr", "curl", "wget", "invoke-expression", "iex", "add-localgroupmember", "remove-localgroupmember", "copy-item", "move-item", "rename-item", "mkdir", "start-process", "stop-process", "test-netconnection", "ping"],
};
const NAMES: Record<Dialect, Record<string, string>> = {
  bash: { pwd: "where", cd: "cd", ls: "list", cat: "read", head: "head", grep: "search", whoami: "who", id: "id", groups: "groups", hostname: "host" },
  cmd: { cd: "cd", chdir: "cd", dir: "list", type: "read", find: "search", whoami: "who", hostname: "host" },
  ps: { "get-location": "where", pwd: "where", gl: "where", "set-location": "cd", cd: "cd", sl: "cd", chdir: "cd", "get-childitem": "list", ls: "list", dir: "list", gci: "list", "get-content": "read", cat: "read", gc: "read", type: "read", "select-string": "search", sls: "search", "get-service": "services", gsv: "services", "get-localgroupmember": "members", whoami: "who", hostname: "host" },
};
const FULL_PS = new Set(["get-location", "set-location", "get-childitem", "get-content", "select-string", "get-service", "get-localgroupmember", "where-object"]);
export const commandList = (dialect: Dialect) => Object.keys(NAMES[dialect]).filter(name => dialect !== "ps" || FULL_PS.has(name)).map(name => (dialect === "ps" ? name.replace(/(^|-)([a-z])/g, (_, dash, ch) => dash + ch.toUpperCase()).replace("Childitem", "ChildItem").replace("Localgroupmember", "LocalGroupMember") : name));

const win = (dialect: Dialect) => dialect !== "bash";
export function showPath(dialect: Dialect, path: string[]): string {
  return win(dialect) ? `C:\\${path.join("\\")}` : `/${path.join("/")}`;
}
function prompt(dialect: Dialect, world: World, cwd: string[]): string {
  if (dialect === "cmd") return `${showPath(dialect, cwd)}>`;
  if (dialect === "ps") return `PS ${showPath(dialect, cwd)}>`;
  const home = world.home.join("/");
  const here = cwd.join("/");
  return `${world.user}@${world.host}:${here === home ? "~" : here.startsWith(`${home}/`) ? `~${here.slice(home.length)}` : `/${here}`}$`;
}
const same = (dialect: Dialect, a: string, b: string) => (win(dialect) ? a.toLowerCase() === b.toLowerCase() : a === b);
function nodeAt(dialect: Dialect, world: World, path: string[]): { node: Entry; real: string[] } | null {
  let node = world.root;
  const real: string[] = [];
  for (const part of path) {
    const next = node.children?.find(child => same(dialect, child.name, part));
    if (!next) return null;
    node = next; real.push(next.name);
  }
  return { node, real };
}
function resolve(dialect: Dialect, world: World, cwd: string[], text: string): string[] {
  let rest = text;
  let base = cwd;
  if (win(dialect)) {
    rest = rest.replace(/\//g, "\\");
    if (/^[a-z]:\\?/i.test(rest)) { base = []; rest = rest.replace(/^[a-z]:\\?/i, ""); }
    else if (rest.startsWith("\\")) base = [];
    else if (dialect === "ps" && (rest === "~" || rest.startsWith("~\\"))) { base = world.home; rest = rest.slice(1); }
  } else if (rest.startsWith("/")) base = [];
  else if (rest === "~" || rest.startsWith("~/")) { base = world.home; rest = rest.slice(1); }
  const out = [...base];
  for (const part of rest.split(win(dialect) ? "\\" : "/")) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop(); else out.push(part);
  }
  return out;
}
// Unix-style permission check against the made-up user. Windows worlds carry no modes and allow reading.
function may(world: World, node: Entry, bit: 0 | 1 | 2): boolean {
  if (!node.mode) return true;
  const set = node.owner === world.user ? 0 : world.groups.includes(node.group ?? "") ? 3 : 6;
  return node.mode[set + bit] !== "-";
}

function words(line: string): string[] | string {
  const out: string[] = [];
  let at = 0;
  while (at < line.length) {
    if (line[at] === " " || line[at] === "\t") { at++; continue; }
    if (line[at] === '"' || line[at] === "'") {
      const close = line.indexOf(line[at], at + 1);
      if (close < 0) return "A quote is not closed.";
      out.push(line.slice(at + 1, close)); at = close + 1; continue;
    }
    let end = at;
    while (end < line.length && line[end] !== " " && line[end] !== "\t" && line[end] !== '"' && line[end] !== "'") end++;
    out.push(line.slice(at, end)); at = end;
  }
  return out;
}
const table = (rows: Row[], columns: string[]): string[] => {
  const widths = columns.map(column => Math.max(column.length, ...rows.map(row => (row[column] ?? "").length)));
  const line = (cells: string[]) => cells.map((cell, i) => cell.padEnd(widths[i])).join("  ").trimEnd();
  return [line(columns), line(widths.map(width => "-".repeat(width))), ...rows.map(row => line(columns.map(column => row[column] ?? "")))];
};

export function runShell(dialect: Dialect, world: World, text: string): ShellRun {
  let cwd = [...world.home];
  const result: ShellRun = { steps: [], cwd: showPath(dialect, cwd), events: [], errors: 0, refused: null };
  const lines = text.replace(/\r/g, "").split("\n").map(line => line.trim()).filter(Boolean);
  if (text.length > MAX_SHELL || lines.length > MAX_LINES) { result.refused = `Keep it to ${MAX_LINES} commands and ${MAX_SHELL} characters.`; result.errors = 1; return result; }
  lines.forEach((input, step) => {
    const out: string[] = [];
    let error = false;
    const bad = (message: string) => { out.push(message); error = true; };
    const event = (item: Omit<ShellEvent, "step">) => result.events.push({ ...item, step });
    const shown = prompt(dialect, world, cwd);
    const finish = () => { result.steps.push({ prompt: shown, input, out, error }); if (error) result.errors++; };
    const stages = dialect === "ps" ? input.split("|").map(part => part.trim()) : [input];
    const unsafe = /[;&<>`$(){}*?]/.exec(dialect === "ps" ? input.replace(/\|/g, "") : input) ?? (dialect !== "ps" && input.includes("|") ? ["|"] : null);
    if (unsafe && !(dialect === "ps" && unsafe[0] === "?")) { bad(`The character ${unsafe[0]} joins, redirects or expands commands. This practice terminal takes one plain command per line.`); return finish(); }
    if (stages.length > 2 || stages.some(part => !part)) { bad("This practice terminal allows one pipe: a list command, then Where-Object."); return finish(); }
    const parts = words(stages[0]);
    if (typeof parts === "string") { bad(parts); return finish(); }
    const typed = parts[0];
    const key = win(dialect) ? typed.toLowerCase() : typed;
    const op = Object.prototype.hasOwnProperty.call(NAMES[dialect], key) ? NAMES[dialect][key] : null;
    const alias = dialect === "ps" && !FULL_PS.has(key);
    if (!op) {
      bad(WRITES[dialect].includes(key.toLowerCase()) ? `${typed} would change something or reach outside this device. This practice terminal only reads made-up files, so nothing was run.` : `${typed} is not in this practice terminal. Available here: ${commandList(dialect).join(", ")}.`);
      return finish();
    }
    // Split flags and named values from plain arguments.
    const args: string[] = [];
    const flags = new Set<string>();
    const named: Record<string, string> = {};
    for (let i = 1; i < parts.length; i++) {
      const part = parts[i];
      if (dialect === "bash" && /^-[a-zA-Z]+$/.test(part)) { if (part === "-n" && op === "head") named.n = parts[++i] ?? ""; else [...part.slice(1)].forEach(flag => flags.add(flag)); }
      else if (dialect === "cmd" && /^\/[a-zA-Z]$/.test(part)) flags.add(part[1].toLowerCase());
      else if (dialect === "ps" && /^-[a-zA-Z]+$/.test(part)) named[part.slice(1).toLowerCase()] = parts[++i] ?? "";
      else args.push(part);
    }
    const missing = (shownPath: string) => (dialect === "bash" ? `${typed}: ${shownPath}: No such file or directory` : dialect === "cmd" ? "The system cannot find the path specified." : `Cannot find path '${shownPath}' because it does not exist.`);
    const fileAt = (target: string | undefined) => {
      if (!target) { bad(`${typed} needs the name of a file.`); return null; }
      const hit = nodeAt(dialect, world, resolve(dialect, world, cwd, target));
      if (!hit) { bad(missing(target)); return null; }
      if (hit.node.children) { bad(dialect === "bash" ? `${typed}: ${target}: Is a directory` : `${target} is a folder, not a file.`); return null; }
      if (!may(world, hit.node, 0)) { bad(`${typed}: ${target}: Permission denied`); event({ op: "denied", path: showPath(dialect, hit.real) }); return null; }
      return { path: showPath(dialect, hit.real), lines: (hit.node.text ?? "").split("\n"), name: hit.node.name };
    };
    let rows: Row[] | null = null;
    let source = "";

    if (op === "where") { out.push(showPath(dialect, cwd)); event({ op: "where", path: showPath(dialect, cwd), alias }); }
    else if (op === "cd") {
      const target = named.path ?? args[0];
      if (!target) {
        if (dialect === "cmd") { out.push(showPath(dialect, cwd)); event({ op: "where", path: showPath(dialect, cwd) }); }
        else if (dialect === "bash") { cwd = [...world.home]; event({ op: "cd", path: showPath(dialect, cwd), arg: "" }); }
        else bad("Set-Location needs a path.");
      } else {
        const hit = nodeAt(dialect, world, resolve(dialect, world, cwd, target));
        if (!hit) bad(missing(target));
        else if (!hit.node.children) bad(dialect === "bash" ? `cd: ${target}: Not a directory` : "The directory name is invalid.");
        else if (!may(world, hit.node, 2)) { bad(`cd: ${target}: Permission denied`); event({ op: "denied", path: showPath(dialect, hit.real) }); }
        else { cwd = hit.real; event({ op: "cd", path: showPath(dialect, cwd), arg: target, alias }); }
      }
    } else if (op === "list") {
      const bogus = dialect === "bash" ? [...flags].find(flag => !"lah".includes(flag)) : undefined;
      const target = named.path ?? args[0];
      const hit = nodeAt(dialect, world, target ? resolve(dialect, world, cwd, target) : cwd);
      if (bogus) bad(`ls: the option -${bogus} is not in this practice terminal. Try -l (details) or -a (hidden files).`);
      else if (!hit) bad(missing(target));
      else if (!may(world, hit.node, 0)) { bad(`${typed}: cannot open directory '${target ?? "."}': Permission denied`); event({ op: "denied", path: showPath(dialect, hit.real) }); }
      else {
        const items = (hit.node.children ?? [hit.node]).filter(item => dialect !== "bash" || flags.has("a") || !item.name.startsWith(".")).slice().sort((a, b) => a.name.localeCompare(b.name));
        const length = (item: Entry) => String((item.text ?? "").length);
        if (dialect === "bash") {
          if (flags.has("l")) items.forEach(item => out.push(`${item.children ? "d" : "-"}${item.mode ?? (item.children ? "rwxr-xr-x" : "rw-r--r--")} ${item.owner ?? world.user} ${item.group ?? world.user} ${(item.children ? "4096" : length(item)).padStart(5)} ${item.name}`));
          else out.push(items.map(item => item.name).join("  "));
        } else if (dialect === "cmd") {
          out.push(` Directory of ${showPath(dialect, hit.real)}`, "");
          items.forEach(item => out.push(item.children ? `    <DIR>          ${item.name}` : `${length(item).padStart(18)} ${item.name}`));
        } else {
          out.push(`    Directory: ${showPath(dialect, hit.real)}`, "", "Mode    Length  Name", "----    ------  ----");
          items.forEach(item => out.push(`${item.children ? "d-----" : "-a----"}  ${(item.children ? "" : length(item)).padStart(6)}  ${item.name}`));
        }
        event({ op: "list", path: showPath(dialect, hit.real), long: dialect === "bash" ? flags.has("l") : true, alias, rows: items.length });
      }
    } else if (op === "read" || op === "head") {
      const file = fileAt(named.path ?? args[0]);
      const limitText = op === "head" ? named.n ?? "10" : named.totalcount ?? named.head;
      const limit = limitText === undefined ? null : /^\d+$/.test(limitText) ? Number(limitText) : -1;
      if (file && limit === -1) bad("The number of lines must be a whole number.");
      else if (file) { const part = limit === null ? file.lines : file.lines.slice(0, limit); out.push(...part); event({ op: "read", path: file.path, lines: limit === null ? undefined : limit, alias }); }
    } else if (op === "search") {
      const pattern = dialect === "ps" ? named.pattern ?? args.shift() : args.shift();
      const target = dialect === "ps" ? named.path ?? args[0] : args[0];
      if (!pattern) bad(`${typed} needs the text to look for, in quotes, then a file name.`);
      else {
        const file = fileAt(target);
        if (file) {
          const loose = dialect === "ps" || flags.has("i");
          const hits = file.lines.filter(line => (loose ? line.toLowerCase().includes(pattern.toLowerCase()) : line.includes(pattern)));
          const count = flags.has("c");
          if (dialect === "cmd") out.push(count ? `---------- ${file.name.toUpperCase()}: ${hits.length}` : `---------- ${file.name.toUpperCase()}`, ...(count ? [] : hits));
          else if (dialect === "ps") out.push(...hits.map(line => `${file.name}:${file.lines.indexOf(line) + 1}:${line}`));
          else out.push(...(count ? [String(hits.length)] : hits));
          event({ op: "search", path: file.path, pattern, count, matches: hits.length, alias, arg: loose ? "any-case" : "exact-case" });
        }
      }
    } else if (op === "who") { out.push(dialect === "bash" ? world.user : `${world.host.toLowerCase()}\\${world.user.toLowerCase()}`); event({ op: "who", arg: "whoami" }); }
    else if (op === "id") { out.push(`uid=1001(${world.user}) gid=1001(${world.user}) groups=${world.groups.map((group, i) => `${1001 + i}(${group})`).join(",")}`); event({ op: "who", arg: "id" }); }
    else if (op === "groups") { out.push(world.groups.join(" ")); event({ op: "who", arg: "id" }); }
    else if (op === "host") { out.push(world.host); event({ op: "who", arg: "hostname" }); }
    else if (op === "services") {
      const name = named.name ?? args[0];
      rows = (world.services ?? []).filter(row => !name || row.Name.toLowerCase() === name.toLowerCase());
      source = "services";
      if (name && !rows.length) { bad(`Cannot find any service with service name '${name}'.`); rows = null; }
    } else if (op === "members") {
      const group = named.group ?? named.name ?? args[0];
      const found = group ? Object.keys(world.members ?? {}).find(item => item.toLowerCase() === group.toLowerCase()) : undefined;
      if (!group) bad("Get-LocalGroupMember needs -Group and a group name.");
      else if (!found) bad(`Group ${group} was not found.`);
      else { rows = world.members[found]; source = `members:${found}`; }
    }
    if (stages.length === 2 && !error) {
      const filter = words(stages[1]);
      const head = typeof filter === "string" ? "" : filter[0]?.toLowerCase();
      if (!rows) bad("Only Get-Service and Get-LocalGroupMember can be piped in this practice terminal.");
      else if (typeof filter === "string" || !["where-object", "where", "?"].includes(head)) bad("After the pipe this practice terminal accepts Where-Object Property -eq Value (or -ne).");
      else {
        const rest = filter.slice(1).filter(part => part.toLowerCase() !== "-property");
        const prop = Object.keys(rows[0] ?? {}).find(column => column.toLowerCase() === (rest[0] ?? "").toLowerCase());
        const compare = (rest[1] ?? "").toLowerCase();
        if (rest.length !== 3 || !["-eq", "-ne"].includes(compare)) bad(rest[1] === "=" || rest[1] === "==" ? "PowerShell compares with -eq, not = or ==." : "Write it as: Where-Object Property -eq Value");
        else if (!prop) bad(`These objects have no property called ${rest[0]}. They have: ${Object.keys(rows[0] ?? {}).join(", ")}.`);
        else {
          const value = rest[2];
          rows = rows.filter(row => (row[prop].toLowerCase() === value.toLowerCase()) === (compare === "-eq"));
          event({ op: "table", source, filter: { prop, op: compare, value: value.toLowerCase() }, rows: rows.length, alias: alias || head !== "where-object" });
          out.push(...(rows.length ? table(rows, Object.keys(rows[0])) : []));
          rows = null;
        }
      }
    }
    if (rows && !error) { event({ op: "table", source, rows: rows.length, alias }); out.push(...table(rows, Object.keys(rows[0] ?? { Name: "" }))); }
    finish();
  });
  result.cwd = showPath(dialect, cwd);
  return result;
}

export const transcript = (run: ShellRun): string[] => (run.refused ? [run.refused] : run.steps.flatMap(step => [`${step.prompt} ${step.input}`, ...step.out]));

// Says only whether each line names a command this terminal knows. It never shows any output.
export function readShell(dialect: Dialect, text: string): { state: "empty" | "partial" | "ready"; message: string } {
  const lines = text.replace(/\r/g, "").split("\n").map(line => line.trim()).filter(Boolean);
  if (!lines.length) return { state: "empty", message: "Nothing typed yet. One command per line." };
  if (text.length > MAX_SHELL || lines.length > MAX_LINES) return { state: "partial", message: `Keep it to ${MAX_LINES} commands and ${MAX_SHELL} characters.` };
  for (const [index, line] of lines.entries()) {
    const first = line.split(/\s+/)[0];
    const key = win(dialect) ? first.toLowerCase() : first;
    if (!Object.prototype.hasOwnProperty.call(NAMES[dialect], key)) return { state: "partial", message: `Line ${index + 1}: ${first} is not a command in this practice terminal${WRITES[dialect].includes(key.toLowerCase()) ? " (it would change something, and this terminal only reads)" : ""}.` };
  }
  return { state: "ready", message: `${lines.length} command${lines.length === 1 ? "" : "s"} recognised. Check to see the simulated output.` };
}
