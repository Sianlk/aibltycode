// Original typed missions for the read-only practice terminals, SQL data types, grouping and keys.
// Every folder, file, service, account and row is made up. Nothing here reaches a real system.
import { ddlTask, did, groupTask, mission, ok, predict, shellTask, type TypedMission } from "./practiceTyped";
import { misfit, typeText, type Column, type TableModel } from "./practiceDdl";
import type { Entry, World } from "./practiceShell";
import type { Cell, Database } from "./practiceSql";

const dir = (name: string, children: Entry[], extra: Partial<Entry> = {}): Entry => ({ name, children, ...extra });
const file = (name: string, text: string, extra: Partial<Entry> = {}): Entry => ({ name, text, ...extra });
const deepFreeze = <T,>(value: T): T => { if (value && typeof value === "object") { Object.values(value).forEach(deepFreeze); Object.freeze(value); } return value; };

// ---------- Made-up machines ----------
const SAM: World = deepFreeze({ user: "sam", groups: ["sam"], host: "fernhall", home: ["home", "sam"], root: dir("", [dir("home", [dir("sam", [
  dir("reports", [file("march.txt", "March visitors: 1,204\nBusiest day: Saturday\nSchool groups: 9"), file("april.txt", "April visitors: 1,390")]), dir("photos", []), file("todo.txt", "Order leaflets"),
])])]) });
const KIT: World = deepFreeze({ user: "kit", groups: ["kit"], host: "fernhall", home: ["home", "kit"], root: dir("", [
  dir("home", [dir("kit", [file("notes.txt", "Check the coin cabinet labels")])]),
  dir("srv", [dir("museum", [dir("exhibits", [dir("roman", [file("coins.txt", "Tray 1: 12 bronze coins\nTray 2: 4 silver coins\nTray 3: empty\nTray 4: 7 bronze coins")]), dir("viking", [file("combs.txt", "Case A: 3 bone combs")])])])]),
]) });
const MO: World = deepFreeze({ user: "mo", groups: ["mo", "volunteers"], host: "clubhouse", home: ["home", "mo"], root: dir("", [
  dir("home", [dir("mo", [])]),
  dir("srv", [dir("club", [
    file("rota.txt", "Sat: Mo, Priya\nSun: Lin", { mode: "rw-r-----", owner: "priya", group: "volunteers" }),
    file("accounts.txt", "Subs collected: 240", { mode: "rw-------", owner: "priya", group: "treasurers" }),
    file("notice.txt", "Hall closed on the 14th", { mode: "rw-r--r--", owner: "priya", group: "staff" }),
  ], { mode: "rwxr-xr-x", owner: "priya", group: "staff" })]),
]) });
const LIN: World = deepFreeze({ user: "lin", groups: ["lin", "kitchen"], host: "cafe-till", home: ["home", "lin"], root: dir("", [
  dir("home", [dir("lin", [])]),
  dir("srv", [dir("cafe", [
    file("menu.txt", "Soup of the day\nToasties", { mode: "rw-rw-r--", owner: "omar", group: "kitchen" }),
    file("wages.txt", "Private", { mode: "rw-r-----", owner: "omar", group: "managers" }),
    dir("recipes", [file("soup.txt", "Leek, potato, stock\nSimmer 25 minutes", { mode: "rw-r-----", owner: "omar", group: "kitchen" })], { mode: "rwxr-x---", owner: "omar", group: "kitchen" }),
    dir("office", [file("keys.txt", "Private", { mode: "rw-------", owner: "omar", group: "managers" })], { mode: "rwx------", owner: "omar", group: "managers" }),
  ], { mode: "rwxr-xr-x", owner: "omar", group: "staff" })]),
]) });
const AUTH = ["Mar 03 08:55:10 desk-07 login: accepted password for adm-lou", "Mar 03 09:12:01 desk-14 login: FAILED password for adm-kai", "Mar 03 09:12:04 desk-14 login: FAILED password for adm-kai", "Mar 03 09:12:09 desk-14 login: FAILED password for adm-kai", "Mar 03 09:12:15 desk-14 login: FAILED password for adm-kai", "Mar 03 09:13:40 desk-07 login: FAILED password for adm-lou", "Mar 03 09:13:52 desk-07 login: accepted password for adm-lou", "Mar 03 09:14:30 desk-14 login: accepted password for adm-kai"];
const ANA: World = deepFreeze({ user: "ana", groups: ["ana", "helpdesk"], host: "fernhall", home: ["home", "ana"], root: dir("", [dir("home", [dir("ana", [])]), dir("var", [dir("log", [dir("fernhall", [file("auth.log", AUTH.join("\n"), { mode: "rw-r-----", owner: "root", group: "helpdesk" })])])])]) });
const DOOR = ["07:58 badge B-101 granted staff door", "08:02 badge B-204 DENIED stock room", "08:02 badge B-204 denied stock room", "08:03 badge B-204 Denied stock room", "08:15 badge B-117 granted staff door", "08:40 badge B-204 DENIED office", "09:01 badge B-133 denied stock room"];
const JO: World = deepFreeze({ user: "jo", groups: ["jo", "helpdesk"], host: "kiosk-01", home: ["home", "jo"], root: dir("", [dir("home", [dir("jo", [])]), dir("var", [dir("log", [dir("kiosk", [file("door.log", DOOR.join("\n"), { mode: "rw-r-----", owner: "root", group: "helpdesk" })])])])]) });
const WIN: World = deepFreeze({ user: "Sam", groups: [], host: "TILL-01", home: ["Users", "Sam"], root: dir("", [
  dir("Users", [dir("Sam", [dir("Documents", [file("budget.txt", "Leaflets: 40\nPaint: 65"), file("notes.txt", "Call the printer\nBook the hall")]), dir("Downloads", []), dir("Projects", [file("readme.txt", "Till upgrade plan\nStep 1: back up\nStep 2: update\nStep 3: test a sale"), file("plan.txt", "Friday evening")])])]),
  dir("Shop", [dir("Orders", [dir("2026", [file("june.txt", "1041 sent\n1042 LATE\n1043 sent\n1044 LATE\n1045 LATE\n1046 collated")])])]),
  dir("Cafe", [dir("Rotas", [file("rota.txt", "Monday: Ana\nFriday: Bo\nSaturday: Cy\nFriday late: Di")])]),
]), services: [{ Status: "Running", Name: "TillSync", StartType: "Automatic" }, { Status: "Stopped", Name: "KioskPrint", StartType: "Automatic" }, { Status: "Running", Name: "ClockSync", StartType: "Automatic" }, { Status: "Stopped", Name: "OldFaxBridge", StartType: "Disabled" }, { Status: "Running", Name: "BackupAgent", StartType: "Automatic" }] });
const WIN2: World = deepFreeze({ user: "Kit", groups: [], host: "DESK-09", home: ["Users", "Kit"], root: dir("", [dir("Users", [dir("Kit", [])])]),
  services: [{ Status: "Running", Name: "DoorBadge", StartType: "Automatic" }, { Status: "Stopped", Name: "LabelPrinter", StartType: "Manual" }, { Status: "Stopped", Name: "LegacyScanner", StartType: "Disabled" }, { Status: "Running", Name: "TicketQueue", StartType: "Automatic" }, { Status: "Stopped", Name: "DemoMode", StartType: "Disabled" }] });
const abs = (text: string | undefined) => /^([a-z]:)?\\/i.test(text ?? "");

// ---------- Terminals ----------
const shNavigate = mission({
  id: "sh-navigate", track: "terminal", level: "Starter", lang: "Ubuntu terminal (simulated)",
  cue: "P.L.C. — pwd is the “you are here” pin, ls looks around, cd walks through a door.",
  hints: ["Three small commands do three jobs: say where you are, show what is here, move somewhere else.", "cd reports moves into the folder. ls then lists what is in it. cat followed by a file name prints the file.", "Type, one per line: cd reports, then ls, then cat march.txt."],
  picture: { title: "A building, a pin and a door", flow: true, parts: [["pwd", "the “you are here” pin on the map"], ["ls", "look around the room you are in"], ["cd name", "walk through the door called name"], ["cd ..", "walk back out to the room above"]] },
  worked: { intro: "A different folder, the same three moves. Retype or copy, then adapt.", code: "cd photos\nls\npwd", notes: ["cd photos moves into photos.", "ls lists what is there (nothing yet).", "pwd confirms where you ended up."] },
  task: shellTask("bash", SAM, {
    title: "Find the March report",
    scenario: "Sam volunteers at Fernhall Museum, which is made up. Somewhere under Sam's home folder is a report on March's visitors.",
    goal: "Move into the reports folder, list what is in it, then print march.txt.",
    map: ["/home/sam", "├── reports/", "│   ├── april.txt", "│   └── march.txt", "├── photos/", "└── todo.txt"],
    predict: predict("You are in /home/sam. You type cd reports and then cd .. Where are you now?", ".. means the folder above. Into reports, then back up one, returns you to /home/sam.", [["/home", ".. climbs one level, and you had gone down one level first. You are back in /home/sam."], ["/home/sam/reports", "cd .. moved you back up out of reports, to /home/sam."], ["/home/sam"]]),
    checks: run => [
      ok("Moved into the reports folder", did(run, "cd", e => e.path === "/home/sam/reports"), "cd took you to /home/sam/reports.", "You have not moved into /home/sam/reports yet. Use cd with the folder's name."),
      ok("Listed what is inside it", did(run, "list", e => e.path === "/home/sam/reports"), "ls showed april.txt and march.txt.", "List the reports folder with ls, after moving into it or by naming it."),
      ok("Printed march.txt", did(run, "read", e => e.path === "/home/sam/reports/march.txt"), "cat printed the report.", "Print the file with cat march.txt (or head)."),
    ],
    why: "Every command works from the folder you are standing in, so moving first makes the next two commands short. The prompt changes to show where you are.",
  }),
  fresh: shellTask("bash", KIT, {
    title: "Check the Roman coin trays",
    scenario: "Kit is in their own home folder at Fernhall Museum. The exhibit notes live somewhere else entirely, under /srv.",
    goal: "Go to /srv/museum/exhibits/roman with a single cd using the full path, confirm where you are with pwd, then show only the first 2 lines of coins.txt.",
    map: ["/", "├── home/kit/notes.txt", "└── srv/museum/exhibits/", "    ├── roman/coins.txt", "    └── viking/combs.txt"],
    predict: predict("From /home/kit, what does cd srv/museum do?", "With no leading slash the path starts from where you are, so it looks for /home/kit/srv/museum, which does not exist: an error.", [["It goes to /srv/museum", "Without a leading / the path is relative, so it looks inside /home/kit and fails."], ["It fails: there is no srv inside /home/kit"], ["It goes to /home/srv/museum", "A relative path starts in the current folder, /home/kit, not in /home. It fails."]]),
    checks: run => [
      ok("Got there with one full (absolute) path", did(run, "cd", e => e.path === "/srv/museum/exhibits/roman" && (e.arg ?? "").startsWith("/")), "The path began with /, so it worked from anywhere.", "Use one cd with the whole path from the root: it must begin with /."),
      ok("Confirmed the location with pwd", did(run, "where", e => e.path === "/srv/museum/exhibits/roman"), "pwd printed /srv/museum/exhibits/roman.", "Run pwd once you are in the roman folder."),
      ok("Showed only the first 2 lines of coins.txt", did(run, "read", e => (e.path ?? "").endsWith("/roman/coins.txt") && e.lines === 2), "head -n 2 printed two lines and stopped.", "Use head -n 2 coins.txt. cat prints the whole file."),
    ],
    why: "A path that begins with / is the same from every folder; one without it depends on where you stand. head reads just the top of a file, which matters when files are long.",
  }),
});

const cmdNavigate = mission({
  id: "cmd-navigate", track: "terminal", level: "Starter", lang: "Windows Command Prompt (simulated)",
  cue: "C.D.T. — cd to move, dir to look, type to read.",
  hints: ["Command Prompt has its own words for the same three jobs: move, look, read.", "dir lists a folder. type followed by a file name prints a text file. Windows ignores upper and lower case in names.", "Type, one per line: cd Documents, then dir, then type notes.txt."],
  picture: { title: "Same building, Windows words", flow: true, parts: [["cd Documents", "walk through the door"], ["dir", "look around the room"], ["type notes.txt", "read a page aloud"], ["cd", "on its own: where am I?"]] },
  worked: { intro: "A different folder, the same moves. Retype or copy, then adapt.", code: "cd Projects\ndir\ntype plan.txt", notes: ["The prompt changes to C:\\Users\\Sam\\Projects>.", "dir marks folders with <DIR> and shows each file's size.", "type prints the file's text."] },
  task: shellTask("cmd", WIN, {
    title: "Read the notes in Documents",
    scenario: "Sam's made-up Windows till PC has a notes file somewhere in the Documents folder.",
    goal: "Move into Documents, list it, then print notes.txt.",
    map: ["C:\\Users\\Sam", "├── Documents\\", "│   ├── budget.txt", "│   └── notes.txt", "├── Downloads\\", "└── Projects\\"],
    predict: predict("In Windows Command Prompt, which command prints the contents of a text file?", "type prints a text file. (cat is the Linux word, and dir lists a folder.)", [["cat notes.txt", "cat is the Linux command. Command Prompt uses type."], ["type notes.txt"], ["dir notes.txt", "dir lists files and folders. It shows the file's name and size, not what is inside."]]),
    checks: run => [
      ok("Moved into Documents", did(run, "cd", e => e.path === "C:\\Users\\Sam\\Documents"), "The prompt now shows C:\\Users\\Sam\\Documents.", "Use cd Documents."),
      ok("Listed the folder", did(run, "list", e => e.path === "C:\\Users\\Sam\\Documents"), "dir showed budget.txt and notes.txt.", "Use dir to list the Documents folder."),
      ok("Printed notes.txt", did(run, "read", e => e.path === "C:\\Users\\Sam\\Documents\\notes.txt"), "type printed the notes.", "Use type notes.txt."),
    ],
    why: "The ideas are the same on every system: a current folder, a way to look, a way to read. Only the words change.",
  }),
  fresh: shellTask("cmd", WIN, {
    title: "Count the late orders",
    scenario: "The shop's June order log is on the same made-up PC, in a different part of the drive from Sam's home folder. Late orders are marked LATE in capitals.",
    goal: "Go to C:\\Shop\\Orders\\2026 with one cd using the full path, then count the lines containing LATE in june.txt using find with /c.",
    map: ["C:\\", "├── Users\\Sam\\", "└── Shop\\Orders\\2026\\june.txt"],
    predict: predict("In Command Prompt, what does cd do when typed on its own, with nothing after it?", "On its own, cd prints the current folder. (In Linux, cd on its own goes home, and pwd prints the folder.)", [["Goes to your home folder", "That is what cd does in Linux. In Command Prompt it prints where you are."], ["Prints the current folder"], ["Shows an error", "It is allowed, and it prints the current folder."]]),
    checks: run => [
      ok("Got there with one full path", did(run, "cd", e => e.path === "C:\\Shop\\Orders\\2026" && abs(e.arg)), "The path began at the drive, so it worked from anywhere.", "Use one cd with the full path: cd C:\\Shop\\Orders\\2026"),
      ok("Counted the lines containing LATE", did(run, "search", e => (e.path ?? "").endsWith("june.txt") && e.pattern === "LATE" && e.count === true), "find /c counted 3 late orders.", "Use find /c \"LATE\" june.txt. The /c switch counts instead of listing, and the text goes in double quotes."),
    ],
    why: "find is case-sensitive unless told otherwise, so searching for LATE in capitals skips the word collated. /c turns a list of lines into a single number.",
  }),
});

const psNavigate = mission({
  id: "ps-navigate", track: "terminal", level: "Stretch", lang: "Windows PowerShell (simulated)",
  cue: "Verb-Noun: Get looks, Set changes. Get-Location, Set-Location, Get-ChildItem, Get-Content.",
  hints: ["PowerShell names say what they do: a verb, a hyphen, then the thing.", "Set-Location moves. Get-ChildItem lists what a folder holds. Get-Content prints a file, and -TotalCount limits how many lines.", "Type, one per line: Set-Location Projects, then Get-ChildItem, then Get-Content readme.txt -TotalCount 2"],
  picture: { title: "Every command is a Verb and a Noun", flow: false, parts: [["Get-", "look at something, change nothing"], ["Set-", "change something"], ["-Location", "the folder you are in"], ["-ChildItem / -Content", "what a folder holds / what a file holds"]] },
  worked: { intro: "A different folder, the same pattern. Retype or copy, then adapt.", code: "Set-Location Documents\nGet-ChildItem\nGet-Content budget.txt -TotalCount 1", notes: ["Set-Location Documents moves into Documents.", "Get-ChildItem lists the folder.", "-TotalCount 1 prints only the first line."] },
  task: shellTask("ps", WIN, {
    title: "Preview the upgrade plan",
    scenario: "On Sam's made-up Windows PC, the Projects folder holds a readme describing a till upgrade. You only need its first two lines.",
    goal: "Using full Verb-Noun names, move into Projects, list it, then show only the first 2 lines of readme.txt.",
    map: ["C:\\Users\\Sam", "├── Documents\\", "├── Downloads\\", "└── Projects\\", "    ├── plan.txt", "    └── readme.txt"],
    predict: predict("PowerShell commands are named Verb-Noun. Which one lists what a folder holds?", "Get-ChildItem: Get means look, and the child items of a folder are the things inside it.", [["List-Folder", "That is not a PowerShell command. Listing is Get (look) plus ChildItem (the things inside)."], ["Get-ChildItem"], ["Get-Content", "Get-Content prints what is inside a file. A folder's contents are its child items."]]),
    checks: run => [
      ok("Moved into Projects", did(run, "cd", e => e.path === "C:\\Users\\Sam\\Projects"), "Set-Location took you to C:\\Users\\Sam\\Projects.", "Use Set-Location Projects."),
      ok("Listed the folder", did(run, "list", e => e.path === "C:\\Users\\Sam\\Projects"), "Get-ChildItem showed plan.txt and readme.txt.", "Use Get-ChildItem."),
      ok("Showed only the first 2 lines of readme.txt", did(run, "read", e => (e.path ?? "").endsWith("readme.txt") && e.lines === 2), "-TotalCount 2 stopped after two lines.", "Use Get-Content readme.txt -TotalCount 2"),
      ok("Used full Verb-Noun names, not short aliases", run.events.length > 0 && !run.events.some(e => e.alias), "Full names say what each line does.", "cd, ls, dir and cat also work in PowerShell, but this brief asks for the full names: Set-Location, Get-ChildItem, Get-Content."),
    ],
    why: "Once you know the verbs, you can guess commands you have never seen: Get-Service, Get-Date, Set-Date. The short aliases are only nicknames for these names.",
  }),
  fresh: shellTask("ps", WIN, {
    title: "Find Friday on the rota",
    scenario: "The café rota is a text file elsewhere on the same made-up PC. You need every line that mentions Friday.",
    goal: "Using full Verb-Noun names, go to C:\\Cafe\\Rotas with one full path, then search rota.txt for Friday.",
    map: ["C:\\", "├── Users\\Sam\\", "└── Cafe\\Rotas\\rota.txt"],
    predict: predict("Which PowerShell command searches for text inside a file?", "Select-String selects the lines that contain a string of text.", [["Get-Content", "Get-Content prints the whole file. Select-String picks out the matching lines."], ["Find-Text", "That is not a PowerShell command. Searching text is Select-String."], ["Select-String"]]),
    checks: run => [
      ok("Got there with one full path", did(run, "cd", e => e.path === "C:\\Cafe\\Rotas" && abs(e.arg) && !e.alias), "Set-Location with the full path worked from anywhere.", "Use Set-Location C:\\Cafe\\Rotas"),
      ok("Searched rota.txt for Friday", did(run, "search", e => (e.path ?? "").endsWith("rota.txt") && (e.pattern ?? "").toLowerCase() === "friday" && !e.alias), "Select-String found 2 lines.", "Use Select-String -Pattern \"Friday\" -Path rota.txt"),
    ],
    why: "Select-String ignores upper and lower case by default and reports the file and line number of each match, which is why it is the usual way to search logs and notes.",
  }),
});

const psServices = mission({
  id: "ps-services", track: "terminal", level: "Stretch", lang: "Windows PowerShell (simulated)",
  cue: "Get it, pipe it, filter it: the | passes whole objects, and Where-Object reads their labels.",
  hints: ["Get-Service lists every service. You only want some of them.", "The pipe | hands each service to the next command. Where-Object keeps the ones whose property matches.", "Type: Get-Service | Where-Object Status -eq Stopped"],
  picture: { title: "A conveyor belt of labelled parcels", flow: true, parts: [["Get-Service", "puts every service on the belt, each with labels: Status, Name, StartType"], ["|", "the belt itself: whole parcels move along, not plain text"], ["Where-Object Status -eq Stopped", "a sorter that reads one label and keeps the matches"], ["output", "only the parcels that passed"]] },
  worked: { intro: "Filtering on a different label. Retype or copy, then adapt.", code: "Get-Service | Where-Object Name -eq ClockSync", notes: ["Get-Service produces service objects.", "Where-Object keeps those whose Name equals ClockSync.", "PowerShell compares with -eq, not = or ==."] },
  task: shellTask("ps", WIN, {
    title: "Find the stopped services",
    scenario: "The made-up till PC is printing nothing. A good first look is which background services are not running. Looking changes nothing.",
    goal: "List only the services whose Status is Stopped, using Get-Service and one pipe.",
    map: ["Services on TILL-01 are listed by Get-Service.", "Each has three properties: Status, Name, StartType."],
    predict: predict("What travels along the | in PowerShell?", "Objects with named properties. That is why Where-Object can ask for Status directly without cutting up text.", [["Lines of plain text", "That is how Linux pipes work. PowerShell passes whole objects, each with properties such as Status."], ["Objects, each with named properties"], ["Files", "The pipe carries the objects a command produces, here services, not files."]]),
    checks: run => [
      ok("Listed services and filtered them with one pipe", did(run, "table", e => e.source === "services" && !!e.filter), "Get-Service fed Where-Object.", "Start with Get-Service, add | and then Where-Object."),
      ok("Kept only the services whose Status is Stopped", did(run, "table", e => e.source === "services" && e.filter?.prop === "Status" && e.filter.op === "-eq" && e.filter.value === "stopped"), "Two services matched: KioskPrint and OldFaxBridge.", "Filter with Where-Object Status -eq Stopped."),
    ],
    why: "Because the pipe carries objects, the filter names the property it cares about. KioskPrint being stopped while set to start automatically is the clue worth reporting.",
  }),
  fresh: shellTask("ps", WIN2, {
    title: "List the disabled services",
    scenario: "On a different made-up PC, DESK-09, an audit asks which services have been switched off on purpose, and for a closer look at one named service.",
    goal: "List only the services whose StartType is Disabled. Then show the single service named LabelPrinter.",
    map: ["Services on DESK-09 are listed by Get-Service.", "Each has three properties: Status, Name, StartType."],
    predict: predict("Which of these is how PowerShell tests “equals”?", "-eq. The = sign is for giving a variable a value, so comparisons use short words: -eq, -ne, -gt, -lt.", [["=", "= assigns a value in PowerShell. Comparing uses -eq."], ["==", "== is used in many languages, but not PowerShell. It uses -eq."], ["-eq"]]),
    checks: run => [
      ok("Kept only the services whose StartType is Disabled", did(run, "table", e => e.source === "services" && e.filter?.prop === "StartType" && e.filter.op === "-eq" && e.filter.value === "disabled"), "Two services matched: LegacyScanner and DemoMode.", "Use Get-Service | Where-Object StartType -eq Disabled"),
      ok("Showed the one service named LabelPrinter", did(run, "table", e => e.source === "services" && !e.filter && e.rows === 1), "Get-Service -Name LabelPrinter showed one row.", "Use Get-Service -Name LabelPrinter"),
    ],
    why: "The same pattern works on any property. A stopped service might be a fault; a disabled one was switched off deliberately, so they answer different questions.",
  }),
});

// ---------- Permissions and logs ----------
const shPerms = mission({
  id: "sh-perms", track: "ops", level: "Stretch", lang: "Ubuntu terminal (simulated)",
  cue: "U.G.O. — User, Group, Others: three sets of rwx, read left to right. You get the first set that matches you.",
  hints: ["id shows who you are and which groups you are in. ls -l shows each file's permissions, owner and group.", "Read rw-r----- as three sets: owner rw-, group r--, others ---. Mo is not the owner, so check whether Mo is in the file's group.", "Type: cd /srv/club, then id, then ls -l, then cat rota.txt, then cat notice.txt. Leave accounts.txt alone."],
  picture: { title: "Three doors, tried in order", flow: true, parts: [["rw-", "User: the file's owner"], ["r--", "Group: members of the file's group"], ["---", "Others: everyone else"], ["first match wins", "you use only the first set that fits you"]] },
  worked: { intro: "Looking before opening, in another folder. Retype or copy, then adapt.", code: "cd /srv/club\nid\nls -l", notes: ["id lists your groups.", "ls -l shows, per file: permissions, owner, group, size, name.", "Decide from those two outputs before you open anything."] },
  task: shellTask("bash", MO, {
    title: "Open only what Mo may read",
    scenario: "Mo is a volunteer at a made-up sports club. The folder /srv/club holds three files with different permissions. Trying to open a file you may not read is logged, so look first.",
    goal: "Go to /srv/club, show your groups with id, list the folder with permissions, then print every file Mo may read and no others.",
    map: ["/srv/club holds three files.", "Their permissions are not shown here: find them with ls -l."],
    predict: predict("A file shows -rw-r----- priya volunteers. Mo is in the group volunteers but is not priya. What may Mo do with it?", "Mo is not the owner, so the first set is skipped. Mo is in the group, so the second set applies: r--, read only.", [["Read and change it", "rw- is the owner's set, and Mo is not the owner. Mo gets the group's set, r--: read only."], ["Read it only"], ["Nothing", "Others get ---, but Mo matches the group first, and the group's set is r--: read only."]]),
    checks: run => [
      ok("Checked your own groups", did(run, "who", e => e.arg === "id"), "id showed mo and volunteers.", "Run id (or groups) to see which groups Mo is in."),
      ok("Listed the folder with permissions", did(run, "list", e => e.path === "/srv/club" && e.long === true), "ls -l showed the permissions, owner and group of each file.", "Use ls -l in /srv/club. Plain ls shows names only."),
      ok("Printed both files Mo may read", did(run, "read", e => e.path === "/srv/club/rota.txt") && did(run, "read", e => e.path === "/srv/club/notice.txt"), "rota.txt (through the group) and notice.txt (through others).", "Mo may read two of the three files. Print each with cat."),
      ok("Did not try a file Mo may not read", !did(run, "denied"), "No refused attempts.", "accounts.txt is rw------- for its owner only. Mo is neither the owner nor in treasurers, so do not try it."),
    ],
    why: "The system checks owner, then group, then others, and stops at the first that fits. notice.txt is readable through the others set even though Mo is not in staff.",
  }),
  fresh: shellTask("bash", LIN, {
    title: "Find the recipe Lin may read",
    scenario: "Lin works in the kitchen of a made-up café. Under /srv/cafe there are two folders and two files, and only some are meant for kitchen staff.",
    goal: "Go to /srv/cafe, show your groups, list the folder with permissions, enter the one folder Lin may enter, and print soup.txt.",
    map: ["/srv/cafe holds two files and two folders.", "Their permissions are not shown here: find them with ls -l."],
    predict: predict("A folder shows drwxr-x--- and you are in its group. What does the x in the group set let you do?", "On a folder, x means you may enter it (cd into it and reach what is inside).", [["Run the folder as a program", "x means “run” for a file. For a folder it means “may enter”."], ["Enter the folder"], ["Delete the folder", "Deleting needs write permission on the folder above. x on a folder means you may enter it."]]),
    checks: run => [
      ok("Checked your own groups", did(run, "who", e => e.arg === "id"), "id showed lin and kitchen.", "Run id (or groups)."),
      ok("Listed /srv/cafe with permissions", did(run, "list", e => e.path === "/srv/cafe" && e.long === true), "ls -l showed which folder belongs to kitchen.", "Use ls -l in /srv/cafe."),
      ok("Entered the recipes folder and printed soup.txt", did(run, "read", e => e.path === "/srv/cafe/recipes/soup.txt"), "recipes is r-x for the kitchen group, and soup.txt is readable by it.", "recipes is the folder whose group is kitchen. cd into it and cat soup.txt."),
      ok("Did not try anything Lin may not open", !did(run, "denied"), "No refused attempts.", "office and wages.txt belong to the managers group. Lin is not in it, so leave them alone."),
    ],
    why: "Folders use the same three sets, with x meaning “may enter”. Reading the listing first tells you which doors are yours without rattling the locked ones.",
  }),
});

const shLogs = mission({
  id: "sh-logs", track: "access", level: "Stretch", lang: "Ubuntu terminal (simulated)",
  cue: "Count, then look: grep -c for how many, grep for which ones.",
  hints: ["grep prints the lines of a file that contain some text. With -c it prints how many there are instead.", "Failed sign-ins are written FAILED in capitals in this log. After counting, narrow down to one account's lines by searching for its name.", "Type: cd /var/log/fernhall, then grep -c FAILED auth.log, then grep adm-kai auth.log"],
  picture: { title: "A sieve with a word on it", flow: true, parts: [["grep WORD file", "keeps only the lines containing WORD"], ["grep -c WORD file", "counts them instead of showing them"], ["grep -i", "ignores capitals"], ["then narrow", "search again for one account to read its story in order"]] },
  worked: { intro: "Counting successful sign-ins instead. Retype or copy, then adapt.", code: "cd /var/log/fernhall\ngrep -c accepted auth.log\ngrep adm-lou auth.log", notes: ["The first grep prints a number: how many lines contain accepted.", "The second shows every line for adm-lou, in time order.", "Both only read the file."] },
  task: shellTask("bash", ANA, {
    title: "Triage the sign-in log",
    scenario: "Ana is on the helpdesk at Fernhall Museum. A made-up sign-in log for two administrator accounts needs a first look. This is a defensive review: you only read the log.",
    goal: "Go to /var/log/fernhall, count the FAILED lines in auth.log, then show only the lines for the account you would look at first.",
    map: ["/var/log/fernhall/auth.log", "Each line: date, time, desk, then accepted or FAILED and the account name.", "Two accounts appear: adm-kai and adm-lou."],
    predict: predict("One account has four failed sign-ins within 15 seconds and then a success. Another has one failure and then a success a few seconds later. Which deserves the first look?", "A fast burst of failures followed by a success suggests guessing that eventually worked. One slip then a success is an ordinary typo.", [["The single failure then success", "That is what a mistyped password looks like. The fast burst that ends in a success is the stronger warning sign."], ["The burst of four failures then a success"], ["Neither: both ended in a success, so both are fine", "A success after a burst of failures is exactly the worrying case: the guessing may have worked."]]),
    checks: run => [
      ok("Counted the FAILED lines", did(run, "search", e => (e.path ?? "").endsWith("auth.log") && e.count === true && e.matches === 5), "grep -c found 5 failed sign-ins.", "Use grep -c FAILED auth.log. The word is in capitals in this log, and -c counts."),
      ok("Showed the lines for the account with the burst", did(run, "search", e => (e.path ?? "").endsWith("auth.log") && !e.count && (e.pattern ?? "").toLowerCase().includes("adm-kai")), "adm-kai: four failures in 14 seconds from desk-14, then a success.", "Show one account's lines with grep and its name. The burst of failures belongs to adm-kai."),
    ],
    why: "The count tells you how big the problem is and the filtered lines tell its story in order. The next defensive step is to confirm with Kai through a trusted route and reset the password if it was not them.",
  }),
  fresh: shellTask("bash", JO, {
    title: "Review the door-badge log",
    scenario: "Jo reviews a made-up door log at a museum kiosk. Refused badge swipes are written as denied, but different door readers use different capital letters.",
    goal: "Go to /var/log/kiosk, count every denied line in door.log whatever its capitals, then show only the lines for the badge with the most refusals.",
    map: ["/var/log/kiosk/door.log", "Each line: time, badge number, granted or denied (in mixed capitals), door."],
    predict: predict("Some lines say DENIED, some Denied and some denied. What does grep -c denied door.log report?", "grep matches capitals exactly unless told otherwise, so it counts only the lower-case lines and reports too few. -i fixes that.", [["Every refused swipe", "Without -i, grep is case-sensitive: DENIED and Denied are missed, so the count is too low."], ["Too few: only the lower-case ones"], ["Nothing, because the capitals vary", "It still counts the lines written in lower case. The count is too low, not zero."]]),
    checks: run => [
      ok("Counted every denied line, whatever its capitals", did(run, "search", e => (e.path ?? "").endsWith("door.log") && e.count === true && e.matches === 5), "5 refusals, counted with -i.", "Use grep -c -i denied door.log (or -ci). Without -i the capitalised lines are missed."),
      ok("Showed the lines for the badge with the most refusals", did(run, "search", e => (e.path ?? "").endsWith("door.log") && !e.count && (e.pattern ?? "").toUpperCase().includes("B-204")), "B-204: three refusals at the stock room in a minute, then one at the office.", "Show one badge's lines with grep and its number. B-204 has four of the five refusals."),
    ],
    why: "A count is only as good as the pattern behind it. Checking how the log actually writes the word, and ignoring case when it varies, stops a quiet undercount.",
  }),
});

// ---------- SQL data types ----------
type Rule = { name: string; label: string; good: string; test: (column: Column, table: TableModel) => string | null };
type Sample = Record<string, Cell>;
const textual = (column: Column) => column.kind === "VARCHAR" || column.kind === "CHAR";
function typeChecks(table: TableModel | undefined, wanted: string, rules: Rule[], samples: Sample[]) {
  if (!table) return [ok(`Defines a table called ${wanted}`, false, "", `Start with CREATE TABLE ${wanted} ( … ).`)];
  return [ok(`Defines a table called ${wanted}`, true, "Found it.", ""), ...rules.map(rule => {
    const column = table.columns.find(item => item.name === rule.name);
    const problem = !column ? `There is no column called ${rule.name}.` : rule.test(column, table) ?? samples.map(row => misfit(column, row[rule.name])).find(Boolean) ?? null;
    return ok(rule.label, !problem, `${rule.name} ${column ? typeText(column) : ""}: ${rule.good}`, problem ? `${problem}${problem.endsWith(".") ? "" : "."}` : "");
  })];
}
const fitLines = (table: TableModel | undefined, samples: Sample[]) => (!table ? ["No table yet."] : samples.map((row, at) => {
  const problems = Object.entries(row).map(([name, value]) => { const column = table.columns.find(item => item.name === name); return column ? misfit(column, value) : `no column for ${name}`; }).filter(Boolean);
  return `Sample row ${at + 1}: ${problems.length ? `does not fit — ${problems.join("; ")}` : "fits"}`;
}));
const MEMBERS: Sample[] = [{ member_id: 1, name: "Oluwaseun Adebayo-Richards", phone: "07700 900123", joined: "2026-03-01", fee: 12.5 }, { member_id: 2, name: "Bo Li", phone: "07700 900456", joined: "2026-04-17", fee: 120 }];
const PARCELS: Sample[] = [{ parcel_id: 501, postcode: "LS1 4AB", weight_kg: 0.4, sent: "2026-06-02", fragile: true }, { parcel_id: 502, postcode: "YO10 5DD", weight_kg: 125.5, sent: "2026-06-03", fragile: false }];
const sampleTable = (rows: Sample[]) => ({ columns: Object.keys(rows[0]), rows: rows.map(row => Object.values(row)) });
const key = (name: string, label: string): Rule => ({ name, label, good: "a whole number that identifies each row.", test: (column, table) => (column.kind !== "INT" ? `${name} should be a whole number (INT)` : table.pk.length === 1 && table.pk[0] === name ? null : `${name} must be the PRIMARY KEY, so no two rows share it`) });
const date = (name: string, label: string): Rule => ({ name, label, good: "a real calendar date that can be sorted and compared.", test: column => (column.kind === "DATE" ? null : textual(column) ? `Stored as text, ${name} would sort alphabetically and accept impossible dates. Use DATE` : `${name} should be a DATE`) });

const sqlTypes = mission({
  id: "sql-types", track: "sql", level: "Starter", lang: "SQL table definition (read, never run)",
  cue: "Ask of each column: is it counted, measured, named or dated? INT, DECIMAL, VARCHAR, DATE.",
  hints: ["A data type says what a column may hold. Choose it from what you will do with the value: add it up, sort it, or just show it.", "A phone number is never added up and may start with 0, so it is text. Money needs exact pennies, so it is DECIMAL(p,s), not a rounded float. VARCHAR(n) must be long enough for the longest value.", "Shape: CREATE TABLE members (member_id INT PRIMARY KEY, name VARCHAR(40) NOT NULL, phone VARCHAR(15), joined DATE, fee DECIMAL(5,2))"],
  picture: { title: "Four kinds of container", flow: false, parts: [["INT", "counting beads: whole numbers you can add up"], ["VARCHAR(n)", "a stretchy bag for text, up to n characters"], ["DECIMAL(p,s)", "a price tag: p digits in all, s of them after the point"], ["DATE", "one square on a calendar"]] },
  worked: { intro: "A different table, the same decisions. Retype or copy, then adapt.", code: "CREATE TABLE books (\n  book_id INT PRIMARY KEY,\n  title VARCHAR(80) NOT NULL,\n  isbn CHAR(13),\n  price DECIMAL(6,2),\n  published DATE\n)", notes: ["book_id is a whole number and the primary key.", "isbn looks like a number but is never added up, so it is text of a fixed length.", "DECIMAL(6,2) holds up to 9999.99 exactly."] },
  task: ddlTask({
    title: "Design the members table",
    scenario: "A made-up sports club keeps members on paper. Two of the cards are shown below, and the new table must store both exactly as written.",
    goal: "Write CREATE TABLE members with columns member_id, name, phone, joined and fee. Choose a type for each so both sample rows fit, make member_id the primary key and make name required.",
    given: [{ caption: "Two sample members (made up) that must fit", table: sampleTable(MEMBERS) }],
    predict: predict("The phone number 07700 900123 is stored in an INT column. What is kept?", "A whole-number column stores the value 7700900123: the leading zero and the space are gone, and the number can no longer be dialled as written.", [["07700 900123, exactly as typed", "An INT stores a number, not characters. The leading zero and the space cannot be kept: 7700900123."], ["7700900123: the leading zero and the space are lost"], ["Nothing: it is too long for any number column", "Losing its formatting is the real problem. Treated as a number it becomes 7700900123."]]),
    checks: tables => typeChecks(tables.find(table => table.name === "members"), "members", [
      key("member_id", "member_id is a whole-number primary key"),
      { name: "name", label: "name is required text, long enough for the longest name", good: "room for the 26-character name, and it cannot be left empty.", test: column => (!textual(column) ? "A name is text. Use VARCHAR(n)" : !column.notNull ? "Add NOT NULL so a member cannot be saved without a name" : null) },
      { name: "phone", label: "phone is stored as text", good: "the leading zero and the space are kept.", test: column => (textual(column) ? null : "A phone number is never added up and may start with 0. Store it as text with VARCHAR(n)") },
      date("joined", "joined is a date"),
      { name: "fee", label: "fee is exact money", good: "pennies are stored exactly.", test: column => (column.kind === "DECIMAL" ? (column.scale === 2 ? null : "Money needs two digits after the point: DECIMAL(p,2)") : column.kind === "FLOAT" ? "FLOAT stores approximations, so pennies can drift. Money uses DECIMAL(p,2)" : column.kind === "INT" ? "An INT would lose the pence in 12.50. Use DECIMAL(p,2)" : "Money is a number with exactly two decimal places: DECIMAL(p,2)") },
    ], MEMBERS),
    shown: tables => ({ caption: "Storing the two sample members (simulated)", lines: fitLines(tables.find(table => table.name === "members"), MEMBERS) }),
    why: "The type is a promise about every future row. Text for things you only display, exact decimals for money, real dates for dates, and a length that fits the longest honest value.",
  }),
  fresh: ddlTask({
    title: "Design the parcels table",
    scenario: "Kestrel Couriers, the made-up delivery firm, records each parcel's postcode, weight in kilograms to one decimal place, the date sent and whether it is fragile.",
    goal: "Write CREATE TABLE parcels with columns parcel_id, postcode, weight_kg, sent and fragile, so both sample rows fit. Make parcel_id the primary key.",
    given: [{ caption: "Two sample parcels (made up) that must fit", table: sampleTable(PARCELS) }],
    predict: predict("What is the largest value a DECIMAL(4,1) column can hold?", "Four digits in total with one after the point leaves three before it: 999.9.", [["9999.1", "The 4 counts every digit, including the one after the point. Three are left before it: 999.9."], ["999.9"], ["4.1", "4 and 1 are the number of digits, not the value. The largest value is 999.9."]]),
    checks: tables => typeChecks(tables.find(table => table.name === "parcels"), "parcels", [
      key("parcel_id", "parcel_id is a whole-number primary key"),
      { name: "postcode", label: "postcode is text, long enough for both samples", good: "letters, digits and the space are kept.", test: column => (textual(column) ? null : "A postcode has letters and a space, so it is text: VARCHAR(n)") },
      { name: "weight_kg", label: "weight_kg keeps one decimal place and fits 125.5", good: "one digit after the point, with room before it.", test: column => (column.kind === "DECIMAL" ? (column.scale >= 1 ? null : "With no digits after the point, 0.4 kg would be stored as 0. Use DECIMAL(p,1)") : column.kind === "INT" ? "An INT would store 0.4 kg as 0. Use DECIMAL(p,1)" : column.kind === "FLOAT" ? "FLOAT is approximate. The brief asks for exactly one decimal place: DECIMAL(p,1)" : "A weight is a number: DECIMAL(p,1)") },
      date("sent", "sent is a date"),
      { name: "fragile", label: "fragile is a yes/no value", good: "only two possible values.", test: column => (column.kind === "BOOL" ? null : "Fragile is yes or no. Use BIT (or BOOLEAN), not text or a number that could hold anything") },
    ], PARCELS),
    shown: tables => ({ caption: "Storing the two sample parcels (simulated)", lines: fitLines(tables.find(table => table.name === "parcels"), PARCELS) }),
    why: "The same four questions decide every column, and DECIMAL's two numbers must be read together: total digits first, digits after the point second.",
  }),
});

// ---------- GROUP BY ----------
const SALES: Database = deepFreeze({ sales: { columns: ["id", "city", "total"], rows: [[1, "Leeds", 72], [2, "York", 95], [3, "Leeds", 40], [4, "Leeds", 55], [5, "Hull", 60], [6, "York", 120]] } });
const CLASSES: Database = deepFreeze({ classes: { columns: ["id", "instructor", "attendees"], rows: [[1, "Asha", 12], [2, "Ben", 8], [3, "Asha", 15], [4, "Cho", 9], [5, "Ben", 7], [6, "Asha", 6], [7, "Cho", 14]] } });
const sqlGroup = mission({
  id: "sql-group", track: "sql", level: "Stretch", lang: "SQL (read-only, simulated)",
  cue: "Sort the post into pigeonholes (GROUP BY), then write one slip per hole (COUNT, SUM).",
  hints: ["GROUP BY puts rows with the same value together. Each group then becomes one row of the result.", "COUNT(*) counts the rows in each group. Give it a column name with AS. Every plain column you show must also be in GROUP BY.", "Shape: SELECT city, COUNT(*) AS orders FROM sales GROUP BY city ORDER BY city"],
  picture: { title: "Pigeonholes and summary slips", flow: true, parts: [["FROM sales", "a pile of order slips"], ["GROUP BY city", "sort them into one pigeonhole per city"], ["COUNT(*)", "write one summary slip per hole: how many"], ["HAVING", "afterwards, throw away the holes that fail a test"]] },
  worked: { intro: "Adding up instead of counting. Retype or copy, then adapt.", code: "SELECT city, SUM(total) AS takings\nFROM sales\nGROUP BY city\nORDER BY city", notes: ["One result row per city.", "SUM(total) adds the totals inside each city's group.", "AS takings names the calculated column."] },
  task: groupTask(SALES, "SELECT city, COUNT(*) AS orders FROM sales GROUP BY city ORDER BY city", {
    title: "Count the orders in each city",
    scenario: "Tuckbox, the made-up snack shop, wants to know how many orders came from each city.",
    goal: "Show each city once with its number of orders in a column named orders, sorted by city A to Z.",
    predict: predict("The sales table has 6 rows: Leeds three times, York twice and Hull once. How many rows does GROUP BY city return?", "One row per different city: Hull, Leeds and York make 3.", [["6", "Grouping folds rows with the same city into one. Three different cities give 3 rows."], ["3"], ["1", "That would be a count of the whole table with no grouping. Per city, there are 3 rows."]]),
    why: "GROUP BY changes what one result row means: no longer one order, but one city. Everything you show must therefore be either the grouping column or a summary of the group.",
  }),
  fresh: groupTask(CLASSES, "SELECT instructor, SUM(attendees) AS total FROM classes GROUP BY instructor HAVING SUM(attendees) > 20 ORDER BY total DESC", {
    title: "Find the busiest instructors",
    scenario: "Kestrel Gym, the made-up gym, records how many people came to each class. Management wants only the instructors whose classes drew more than 20 people in total.",
    goal: "Show instructor and the total attendees in a column named total, only for instructors whose total is over 20, biggest total first.",
    predict: predict("You need to keep only groups whose total is over 20. Where does that test go?", "HAVING, because it tests a figure that only exists after the groups are made. WHERE runs before grouping and sees single rows.", [["In WHERE, before GROUP BY", "WHERE tests single rows before any group exists, so it cannot see a group's total. Use HAVING."], ["In HAVING, after GROUP BY"], ["In ORDER BY", "ORDER BY only arranges rows. Removing groups is HAVING's job."]]),
    why: "WHERE filters rows going into the groups; HAVING filters the groups coming out. A test on SUM or COUNT can only be a HAVING.",
  }),
});

// ---------- Keys between tables ----------
const refs = (table: TableModel | undefined, target: string, column: string) => table?.columns.find(item => item.ref?.table === target && item.ref.column === column);
const erdKeys = mission({
  id: "erd-keys", track: "erd", level: "Stretch", lang: "SQL table definition (read, never run)",
  cue: "The many wear the name tag of the one: the foreign key lives on the “many” side.",
  hints: ["One owner has many pets, so each pet row must say which owner it belongs to.", "Add a column to pets holding the owner's id, with the same type as owners.owner_id, and say what it points at with REFERENCES.", "Shape: CREATE TABLE pets (pet_id INT PRIMARY KEY, name VARCHAR(30), owner_id INT REFERENCES owners(owner_id))"],
  picture: { title: "Name tags on the many", flow: true, parts: [["owners", "the one: each owner has one row and one owner_id"], ["pets", "the many: each pet wears a tag saying whose it is"], ["owner_id … REFERENCES owners(owner_id)", "the tag, and a promise that it names a real owner"], ["result", "one owner_id can appear on many pets"]] },
  worked: { intro: "Books and authors instead of pets and owners. Retype or copy, then adapt.", code: "CREATE TABLE books (\n  book_id INT PRIMARY KEY,\n  title VARCHAR(80),\n  author_id INT REFERENCES authors(author_id)\n)", notes: ["One author writes many books, so books carries author_id.", "REFERENCES says the value must match a real author.", "The types match: both are INT."] },
  task: ddlTask({
    title: "Link pets to their owners",
    scenario: "A made-up vet practice already has an owners table. Each owner can bring several pets, and each pet has exactly one owner.",
    goal: "Write CREATE TABLE pets with pet_id as the primary key, a name, and a foreign key that links each pet to its owner.",
    given: [{ caption: "Already defined (do not retype)", lines: ["CREATE TABLE owners (", "  owner_id INT PRIMARY KEY,", "  name VARCHAR(40)", ")"] }],
    predict: predict("One owner has many pets. Which table holds the foreign key?", "pets. Each pet row can hold one owner_id, but an owner row has no room for a growing list of pets.", [["owners", "An owner row would need a list of pets that keeps growing, which one column cannot hold. The key goes on pets."], ["pets"], ["Both tables", "One tag on the many side is enough. Storing the link twice lets the two copies disagree."]]),
    checks: tables => {
      const pets = tables.find(table => table.name === "pets");
      const link = refs(pets, "owners", "owner_id");
      return [
        ok("Defines pets with pet_id as its primary key", !!pets && pets.pk.length === 1 && pets.pk[0] === "pet_id", "Each pet has its own id.", pets ? "Make pet_id the PRIMARY KEY." : "Start with CREATE TABLE pets ( … )."),
        ok("pets has a foreign key pointing at owners(owner_id)", !!link, `${link?.name} carries the owner's id.`, "Add a column such as owner_id INT REFERENCES owners(owner_id)."),
        ok("The foreign key has the same type as the key it points at", !!link && link.kind === "INT", "INT matches owners.owner_id.", link ? "owners.owner_id is an INT, so the column pointing at it must be an INT too." : "Checked once the foreign key exists."),
        ok("Each pet has a name stored as text", !!pets?.columns.some(column => column.name === "name" && textual(column)), "A pet's name is text.", "Add name VARCHAR(n)."),
      ];
    },
    shown: tables => { const pets = tables.find(table => table.name === "pets"); const link = refs(pets, "owners", "owner_id"); return { caption: "The relationship your definition draws (simulated)", lines: link ? ["owners (one) ────< pets (many)", `pets.${link.name} → owners.owner_id`, "One owner_id can appear on many pets rows; each pets row names exactly one owner."] : ["owners        pets", "No line between them yet: nothing in pets points at owners."] }; },
    why: "A foreign key is how a relationship line on a diagram is actually stored: a column on the many side whose values must match the key of the one side.",
  }),
  fresh: ddlTask({
    title: "Build the enrolments bridge",
    scenario: "A made-up evening college has students and courses tables. A student can take several courses and a course has many students, so a middle table is needed. The same student must not be enrolled on the same course twice.",
    goal: "Write CREATE TABLE enrolments with a foreign key to each of the two tables, an enrolled date, and a primary key made of both foreign keys together.",
    given: [{ caption: "Already defined (do not retype)", lines: ["CREATE TABLE students (student_id INT PRIMARY KEY, name VARCHAR(40))", "CREATE TABLE courses (course_id INT PRIMARY KEY, title VARCHAR(60))"] }],
    predict: predict("What does PRIMARY KEY (student_id, course_id) prevent?", "The pair must be unique, so the same student cannot appear twice on the same course. Each value on its own can still repeat.", [["A student taking more than one course", "Only the pair must be unique. One student_id can appear with many different course_ids."], ["The same student being enrolled on the same course twice"], ["A course having more than one student", "Only the pair must be unique. One course_id can appear with many different student_ids."]]),
    checks: tables => {
      const table = tables.find(item => item.name === "enrolments");
      const student = refs(table, "students", "student_id"), course = refs(table, "courses", "course_id");
      return [
        ok("Defines enrolments with a foreign key to students", !!student && student.kind === "INT", "Each row names a real student.", table ? "Add student_id INT REFERENCES students(student_id)." : "Start with CREATE TABLE enrolments ( … )."),
        ok("It also has a foreign key to courses", !!course && course.kind === "INT", "Each row names a real course.", "Add course_id INT REFERENCES courses(course_id)."),
        ok("The primary key is both foreign keys together", !!table && !!student && !!course && table.pk.length === 2 && table.pk.includes(student.name) && table.pk.includes(course.name), "The pair is unique, so no double enrolment.", "Add PRIMARY KEY (student_id, course_id) as its own line inside the brackets. A key on one column alone would stop a student taking two courses."),
        ok("The enrolled date is a DATE", !!table?.columns.some(column => column.name === "enrolled" && column.kind === "DATE"), "A fact about the pairing, stored on the bridge.", "Add enrolled DATE."),
      ];
    },
    shown: tables => { const table = tables.find(item => item.name === "enrolments"); const student = refs(table, "students", "student_id"), course = refs(table, "courses", "course_id"); return { caption: "The relationships your definition draws (simulated)", lines: [student ? "students (one) ────< enrolments (many)" : "students: no line yet", course ? "courses  (one) ────< enrolments (many)" : "courses: no line yet", student && course ? "Together these two lines store the many-to-many link between students and courses." : "A many-to-many link needs both lines."] }; },
    why: "A many-to-many relationship is stored as two one-to-many relationships meeting in a bridge table, and the pair of foreign keys makes a natural primary key for it.",
  }),
});

export const SYSTEM_MISSIONS: TypedMission[] = [shNavigate, cmdNavigate, psNavigate, psServices, shPerms, shLogs, sqlTypes, sqlGroup, erdKeys];
