export const tracks = [
  ["systems","Systems & support","Windows, Linux and practical support"],
  ["coding","Programming","Trace, test and build with Java"],
  ["web","Web development","HTML, responsive CSS and accessibility"],
  ["data","Databases","Model data and reason about SQL"],
  ["networks","Networks","Subnetting and data communications"],
  ["security","Defensive security","Protect data and investigate safely"],
  ["maths","Computing maths","Logic, graphs and matrices"],
  ["modelling","Systems analysis","Understand users and model a solution"],
  ["professional","Professional practice","Agile, strategy and decisions"],
] as const;
export type TrackId = (typeof tracks)[number][0];
export type Lesson = {
  id: string; track: TrackId; title: string; concept: string; game: string;
  choices: string[]; correct: number; prompt: string; answer: string;
  hint: string; transfer: string; format: "text" | "sql";
};
export const lessons: Lesson[] = [
  {
    "id": "lab-1",
    "track": "systems",
    "title": "Windows: count open tickets",
    "concept": "A pipeline filters objects before it counts them. Filter first, then count; counting first loses the individual records.",
    "game": "Three practice tickets have statuses Open, Closed, Open. How many survive an Open filter?",
    "choices": [
      "1",
      "2",
      "3"
    ],
    "correct": 1,
    "prompt": "The workbench now has five statuses: Open, Closed, Open, Pending, Open. Enter the count a correct filter would return.",
    "answer": "3",
    "hint": "Use the Status field and count only exact Open matches.",
    "transfer": "Write and run in PowerShell: @('Open','Closed','Open','Pending','Open') | Where-Object { $_ -eq 'Open' } | Measure-Object. Expect Count = 3. Try changing Pending to Open.",
    "format": "text"
  },
  {
    "id": "lab-2",
    "track": "systems",
    "title": "Linux: permissions",
    "concept": "The three octal digits cover owner, group and others. Read is 4, write is 2, and execute is 1. Add only the permissions each group needs.",
    "game": "Which mode gives the owner read/write, the group read, and others nothing?",
    "choices": [
      "604",
      "640",
      "660"
    ],
    "correct": 1,
    "prompt": "On a different file, the owner needs read/write, and neither group nor others need access. Enter the three octal digits.",
    "answer": "600",
    "hint": "Owner: 4 + 2. Group and others receive zero.",
    "transfer": "In Ubuntu or WSL, run: demo=$(mktemp); chmod 600 \"$demo\"; stat -c '%a' \"$demo\". Expect 600. No change to an existing file.",
    "format": "text"
  },
  {
    "id": "lab-3",
    "track": "web",
    "title": "Web: accessible form labels",
    "concept": "A label’s for attribute matches the input’s unique id. The name attribute is used for submitted data; it isn't the label connection.",
    "game": "Which attribute on a label supplies that connection?",
    "choices": [
      "name",
      "placeholder",
      "for"
    ],
    "correct": 2,
    "prompt": "Given <input id=\"employee-email\" name=\"email\">, type the attribute value the matching label needs.",
    "answer": "employee-email",
    "hint": "Copy the id, not the name.",
    "transfer": "Build <label for=\"employee-email\">Work email</label><input id=\"employee-email\" name=\"email\" type=\"email\"> in a local HTML file. Click the label in the browser; focus should go to the field.",
    "format": "text"
  },
  {
    "id": "lab-4",
    "track": "coding",
    "title": "Programming: trace a running total",
    "concept": "Trace each iteration in order. A running total changes only when the current item passes the condition.",
    "game": "Total starts at 0. Only positive numbers count. What does [4, -1, 2] produce?",
    "choices": [
      "5",
      "6",
      "7"
    ],
    "correct": 1,
    "prompt": "With the same rule, enter the result for [3, 0, -2, 5, 7].",
    "answer": "15",
    "hint": "Ignore zero and the negative number.",
    "transfer": "In a local JavaScript console, use [3,0,-2,5,7].filter(n => n > 0).reduce((total,n) => total+n,0). Check the result is 15 and an empty array returns 0.",
    "format": "text"
  },
  {
    "id": "lab-5",
    "track": "data",
    "title": "Databases: SQL filtering",
    "concept": "WHERE decides which rows count. COUNT(*) reports the number of rows that made it through the filter.",
    "game": "Which clause filters individual rows before aggregation?",
    "choices": [
      "HAVING",
      "WHERE",
      "ORDER BY"
    ],
    "correct": 1,
    "prompt": "Count OPEN rows in tickets with SELECT COUNT(*) or COUNT(1). You may add AS open_count. Expected data: OPEN, CLOSED, OPEN, PENDING, OPEN.",
    "answer": "select count(*) from tickets where status = 'OPEN'",
    "hint": "Use WHERE status = 'OPEN'. This exercise checks these two COUNT forms with or without the open_count alias; it does not run your SQL.",
    "transfer": "In a scratch Oracle worksheet you can use: WITH tickets(status) AS (SELECT 'OPEN' FROM dual UNION ALL SELECT 'CLOSED' FROM dual UNION ALL SELECT 'OPEN' FROM dual UNION ALL SELECT 'PENDING' FROM dual UNION ALL SELECT 'OPEN' FROM dual) SELECT COUNT(*) FROM tickets WHERE status = 'OPEN'; Expect 3. Now change the synthetic PENDING row to OPEN and rerun without changing the filter. Expect 4. No tables are changed.",
    "format": "sql"
  },
  {
    "id": "lab-6",
    "track": "networks",
    "title": "Networking: decide if hosts share a subnet",
    "concept": "A /26 splits the final octet into blocks of 64: 0–63, 64–127, 128–191 and 192–255. Compare blocks, not just the first three octets.",
    "game": "Do 192.0.2.10/26 and 192.0.2.70/26 share a subnet?",
    "choices": [
      "Yes",
      "No"
    ],
    "correct": 1,
    "prompt": "Enter the network address (IPv4 only) for 192.0.2.142/26.",
    "answer": "192.0.2.128",
    "hint": "142 is in the 128–191 block.",
    "transfer": "Draw the four blocks. Identify the first address, last address and ordinary host range for the 128–191 block. Expected: .128 network, .191 broadcast, .129–.190 hosts.",
    "format": "text"
  },
  {
    "id": "lab-7",
    "track": "security",
    "title": "Defensive security: minimum access",
    "concept": "Permissions should match a task. Reading a report does not require editing it or managing accounts.",
    "game": "A reviewer must check a report but not alter it. What role is appropriate?",
    "choices": [
      "Owner",
      "Editor",
      "Viewer"
    ],
    "correct": 2,
    "prompt": "In the simulated workbench Ava needs to read and update a report, but cannot change permissions. Enter VIEWER, EDITOR or OWNER.",
    "answer": "editor",
    "hint": "Choose the role that supports editing but not ownership.",
    "transfer": "Create a three-role test matrix on paper. Confirm the reviewer can read and cannot edit; Ava can edit but cannot change permissions. Record both positive and negative cases.",
    "format": "text"
  },
  {
    "id": "lab-8",
    "track": "professional",
    "title": "Agile: write a measurable check",
    "concept": "A useful acceptance check describes an observable result. Given/When/Then separates setup, trigger and expected behaviour.",
    "game": "Which is a testable outcome for archiving a ticket?",
    "choices": [
      "Make it nicer",
      "Ticket no longer appears in the active list",
      "The app is quick"
    ],
    "correct": 1,
    "prompt": "A synthetic active list has 4 tickets. One is archived; none are created. Enter the exact count you expect when the active list is refreshed.",
    "answer": "3",
    "hint": "Archiving removes one item from the active list; it doesn't remove the other three.",
    "transfer": "Write Given four active tickets, When one is archived, Then three appear in Active and the archived ticket appears in Archive. Add a repeat-action check to prevent a second count change.",
    "format": "text"
  },
  {
    "id": "lab-9",
    "track": "modelling",
    "title": "Systems modelling: cardinality",
    "concept": "A one-to-many relationship means one record on the first side can be linked to several on the second. Put the key for the one side on the many side.",
    "game": "A borrower can make many loans. Each loan belongs to one borrower. Which table should hold borrower_id as a foreign key?",
    "choices": [
      "Borrower",
      "Loan",
      "Neither"
    ],
    "correct": 1,
    "prompt": "A site has many printers, and each printer has one site. Enter the table that should store site_id: SITE or PRINTER.",
    "answer": "printer",
    "hint": "Ask which entity can occur many times under the same parent.",
    "transfer": "Draw Site(site_id) and Printer(printer_id, site_id). Add one site and two printers. Explain which rule prevents a printer pointing at an unknown site.",
    "format": "text"
  },
  {
    "id": "lab-10",
    "track": "maths",
    "title": "Computing maths: Boolean checks",
    "concept": "An AND condition is true only when both inputs are true. If either requirement fails, the entire decision is false.",
    "game": "A checkout can proceed only if the item is available AND the borrower is eligible. Available: yes. Eligible: no. Can it proceed?",
    "choices": [
      "Yes",
      "No"
    ],
    "correct": 1,
    "prompt": "For the same rule, both requirements are true on the first row, only availability is true on the second, and both are true on the third. How many checkouts proceed?",
    "answer": "2",
    "hint": "Evaluate each row independently, then count the true outcomes.",
    "transfer": "Draw the four-row AND truth table, including the two mixed rows. Compare the same rows with OR and explain why the result changes.",
    "format": "text"
  },
  {
    "id": "lab-11",
    "track": "professional",
    "title": "Project pitch: make the outcome measurable",
    "concept": "A strong pitch starts with a problem, proposes one small improvement, and says how you will know it worked. Use a baseline and a target.",
    "game": "Which claim gives a measure that can be checked?",
    "choices": [
      "Make it easy",
      "Reduce average checkout from 6 minutes to 4 minutes",
      "Build the best tool"
    ],
    "correct": 1,
    "prompt": "A prototype takes an average of 8 minutes today. The proposed goal is a 25% reduction. Enter the target time in whole minutes.",
    "answer": "6",
    "hint": "Find one quarter of eight and subtract it from the baseline.",
    "transfer": "Write a 45-second pitch: problem, people affected, smallest useful feature, baseline and target. State what you would measure before claiming improvement.",
    "format": "text"
  },
  {
    "id": "lab-12",
    "track": "networks",
    "title": "Data communications: throughput",
    "concept": "Eight bits make one byte. When both quantities use matching decimal prefixes, megabytes multiplied by eight gives megabits.",
    "game": "How many megabits is a 10 MB file?",
    "choices": [
      "1.25",
      "10",
      "80"
    ],
    "correct": 2,
    "prompt": "Ignoring overhead, a 30 MB file is sent at 60 Mb/s. Enter the ideal transfer time in seconds.",
    "answer": "4",
    "hint": "Convert 30 MB to megabits, then divide by 60 Mb/s.",
    "transfer": "Work through 25 MB over 20 Mb/s. Expect 10 seconds under these assumptions. Explain two reasons a real transfer might take longer.",
    "format": "text"
  },
  {
    "id": "lab-13",
    "track": "professional",
    "title": "Information systems strategy: weigh options",
    "concept": "A weighted decision gives each criterion a different importance. Multiply each score by its weight, then add the contributions.",
    "game": "An option scores 4 out of 5 in accessibility and 2 out of 5 in cost. With equal weights, what is the weighted average?",
    "choices": [
      "2",
      "3",
      "4"
    ],
    "correct": 1,
    "prompt": "Accessibility has weight 60% and scores 5. Cost has weight 40% and scores 2. Enter the weighted score out of five.",
    "answer": "3.8",
    "hint": "Multiply 5 by 0.6 and 2 by 0.4, then add.",
    "transfer": "Compare two fictional tools using accessibility, cost and reliability. Change the weights and document when the preferred option changes.",
    "format": "text"
  },
  {
    "id": "lab-14",
    "track": "professional",
    "title": "Computing practice: test both sides",
    "concept": "A boundary test checks the cutoff and the values next to it. A strict rule, less than X, excludes X itself.",
    "game": "A book can be renewed if it has fewer than 2 renewals. Which test hits the cutoff?",
    "choices": [
      "0 renewals",
      "1 renewal",
      "2 renewals"
    ],
    "correct": 2,
    "prompt": "A new rule allows fewer than 4 renewals. Enter the largest number of existing renewals that still passes.",
    "answer": "3",
    "hint": "Fewer than is strict; the cutoff itself fails.",
    "transfer": "Make a three-row table for 3, 4 and 5 renewals. Predict pass, fail, fail. Add a separate invalid-input test for a negative number without using it as a normal example.",
    "format": "text"
  },
  {
    "id": "lab-15",
    "track": "coding",
    "title": "Java: test the boundary",
    "concept": "A strict greater-than comparison excludes the threshold itself.",
    "game": "At threshold 40, which reading is the first to pass?",
    "choices": [
      "39",
      "40",
      "41"
    ],
    "correct": 2,
    "prompt": "Count readings strictly above 40 in 39, 40, 41, 57.",
    "answer": "2",
    "hint": "The value 40 does not pass.",
    "transfer": "In a scratch Java class, loop over an int array and increment a counter only for values above 40. Print 2. Repeat with an empty array and check that it prints 0.",
    "format": "text"
  },
  {
    "id": "lab-16",
    "track": "coding",
    "title": "Java: index a grid",
    "concept": "Java arrays start at zero. Use row first, then column, for a row-based grid.",
    "game": "In {{10,20},{30,40}}, which expression reads 30?",
    "choices": [
      "grid[0][1]",
      "grid[1][0]",
      "grid[1][1]"
    ],
    "correct": 1,
    "prompt": "In {{8,9,10},{11,12,13}}, enter the value at grid[1][2].",
    "answer": "13",
    "hint": "Index 1 is the second row; index 2 is the third column.",
    "transfer": "Write a method that sums a chosen row. Test the two rows and expect 27 and 36. Repeat with a grid whose rows have different lengths.",
    "format": "text"
  },
  {
    "id": "lab-17",
    "track": "web",
    "title": "Web: build a keyboard-friendly card",
    "concept": "A real button has standard keyboard behaviour. Use a heading to label the card and keep the keyboard focus outline visible.",
    "game": "Which HTML element is the right default for a button that reveals details?",
    "choices": [
      "div",
      "button",
      "span"
    ],
    "correct": 1,
    "prompt": "Type the name of the HTML attribute used to point an interactive control at the id of the section it controls.",
    "answer": "aria-controls",
    "hint": "It starts with aria- and ends with controls.",
    "transfer": "Build an original event card in plain HTML. Add a button with aria-controls and an updated aria-expanded state; verify Tab and Enter work without a mouse.",
    "format": "text"
  },
  {
    "id": "lab-18",
    "track": "data",
    "title": "SQL: filter grouped results",
    "concept": "WHERE filters individual rows. HAVING filters groups after their totals have been calculated.",
    "game": "Which clause keeps only teams with at least two open tickets after grouping?",
    "choices": [
      "WHERE",
      "ORDER BY",
      "HAVING"
    ],
    "correct": 2,
    "prompt": "Network has one open ticket, Data has two. Enter the only team that passes HAVING COUNT(*) >= 2.",
    "answer": "Data",
    "hint": "Only one team reaches two.",
    "transfer": "Build a four-row synthetic ticket list using SELECT from dual with UNION ALL in Oracle APEX. Filter open tickets, group by team, then use HAVING COUNT(*) >= 2. Expect Data, 2.",
    "format": "text"
  },
  {
    "id": "lab-19",
    "track": "data",
    "title": "Database: remove a repeated detail",
    "concept": "Store a fact with the entity it describes. A venue name describes a venue, not each booking.",
    "game": "What should a booking store to refer to its venue?",
    "choices": [
      "The venue name copied onto every booking",
      "A venue id referencing a venues table",
      "The list of all venue names"
    ],
    "correct": 1,
    "prompt": "Type the SQL term (two words) for a column linking a booking to the venues table.",
    "answer": "foreign key",
    "hint": "It references a key in another table.",
    "transfer": "Model Venue and Booking in a diagram, with one venue to many bookings. Change a venue label in one place; verify that a join shows the new label for both associated bookings.",
    "format": "text"
  },
  {
    "id": "lab-20",
    "track": "systems",
    "title": "Networking: lease or lookup?",
    "concept": "DHCP assigns network settings to a client; DNS resolves names. Troubleshoot one function at a time.",
    "game": "A client gets an address but cannot find the lab printer by name. Which service should you check first?",
    "choices": [
      "DHCP",
      "DNS",
      "File sharing"
    ],
    "correct": 1,
    "prompt": "Type the acronym for the service to inspect when a client cannot obtain an automatic IP address.",
    "answer": "DHCP",
    "hint": "The H in the acronym stands for Host.",
    "transfer": "On your own isolated practice VMs, inspect the client’s existing settings with ipconfig /all and write down whether DHCP is enabled, the DNS server and the IP configuration. Do not modify host networking.",
    "format": "text"
  },
  {
    "id": "lab-21",
    "track": "security",
    "title": "Defence: spot a login pattern",
    "concept": "Repeated failures followed by a success can warrant investigation, but do not prove compromise.",
    "game": "Three failures then a success in four minutes meets a five-minute alert rule. What can you conclude?",
    "choices": [
      "It is definitely an intrusion",
      "It is worth checking in context",
      "The logs should be erased"
    ],
    "correct": 1,
    "prompt": "Three failures begin at 09:00 and the success is at 09:07. Does the five-minute rule fire? Type yes or no.",
    "answer": "no",
    "hint": "Seven minutes is outside the window.",
    "transfer": "Write your own five-row synthetic login log. Mark the first failure and later success, calculate the gap, and note a benign explanation and one proportionate verification step.",
    "format": "text"
  },
  {
    "id": "lab-22",
    "track": "maths",
    "title": "Maths: walk a weighted graph",
    "concept": "Add the edge costs along each route; the best route can have more steps.",
    "game": "A→B→D costs 2+4; A→C→D costs 3+2. Which route is cheaper?",
    "choices": [
      "Through B",
      "Through C",
      "Tie"
    ],
    "correct": 1,
    "prompt": "A→B→D costs 2+4; A→C→E→D costs 1+2+2. Enter the minimum cost.",
    "answer": "5",
    "hint": "Compare the totals, not the number of stops.",
    "transfer": "Draw four or five nodes and label each connection with a positive cost. Write down two competing routes and verify the totals by hand, then change one weight and predict the resulting best route.",
    "format": "text"
  },
  {
    "id": "lab-23",
    "track": "coding",
    "title": "Java: choose the right class",
    "concept": "A class defines shared behaviour; each object holds its own state.",
    "game": "A booking and another booking have different reference numbers. What should be different?",
    "choices": [
      "The class name",
      "The object state",
      "The Java compiler"
    ],
    "correct": 1,
    "prompt": "In Java, what keyword calls a parent constructor explicitly?",
    "answer": "super",
    "hint": "The keyword can also refer to a method defined by the parent.",
    "transfer": "1. In a scratch file define Booking with an integer seats field and a constructor. 2. Define GroupBooking extending Booking and pass 4 to the parent constructor with super. 3. Print the seats field: expect 4. 4. Repeat with 6, then explain why the class definition did not need duplicating.",
    "format": "text"
  },
  {
    "id": "lab-24",
    "track": "web",
    "title": "CSS: make a layout adapt",
    "concept": "A layout should fit the available width rather than assume a desktop viewport.",
    "game": "Which property limits an element without forcing a fixed width?",
    "choices": [
      "max-width",
      "font-weight",
      "z-index"
    ],
    "correct": 0,
    "prompt": "Type the CSS function that repeats grid tracks.",
    "answer": "repeat",
    "hint": "It forms part of expressions such as repeat(2, 1fr).",
    "transfer": "1. In an empty HTML file create three fictional course cards. 2. Set display:grid and use repeat(auto-fit,minmax(min(100%,14rem),1fr)). 3. Resize down to 320px; expect one column and no horizontal scrollbar. 4. Resize back and verify the cards return to a row if space allows.",
    "format": "text"
  },
  {
    "id": "lab-25",
    "track": "data",
    "title": "SQL: reason about rollback",
    "concept": "ROLLBACK undoes uncommitted changes in the current transaction; COMMIT makes changes permanent.",
    "game": "A change has been made but not committed. Which command reverses it?",
    "choices": [
      "SELECT",
      "COMMIT",
      "ROLLBACK"
    ],
    "correct": 2,
    "prompt": "Type the SQL command to confirm the current transaction.",
    "answer": "COMMIT",
    "hint": "This is the opposite of rolling back an uncommitted transaction.",
    "transfer": "Use a disposable database, never assessed or production data. 1. Create a one-row fixture and commit it with value 10. 2. Begin a fresh transaction and update that value to 25. 3. Verify it is 25 in the same session. 4. Roll back and verify it reads 10 again.",
    "format": "text"
  },
  {
    "id": "lab-26",
    "track": "systems",
    "title": "PowerShell: work with objects",
    "concept": "PowerShell pipeline commands pass objects, so a property can be inspected without parsing displayed columns.",
    "game": "Which PowerShell cmdlet selects or projects named properties?",
    "choices": [
      "Select-Object",
      "Out-Host",
      "Clear-Host"
    ],
    "correct": 0,
    "prompt": "Type the cmdlet that filters pipeline items based on a condition.",
    "answer": "Where-Object",
    "hint": "Think: WHERE filters; SELECT picks the properties you want.",
    "transfer": "Run 1..5 | Where-Object { $_ -gt 3 } | Measure-Object in PowerShell. Expect Count: 2. Change the threshold to 4; expect Count: 1. No file or machine settings are changed.",
    "format": "text"
  },
  {
    "id": "lab-27",
    "track": "professional",
    "title": "Support: distinguish symptom and cause",
    "concept": "A useful support ticket separates what was observed from your theory of why it happened.",
    "game": "A laptop loses connection after waking. Which is an observation?",
    "choices": [
      "The router is broken",
      "Wi-Fi disappears after wake, but returns after reconnecting",
      "The driver is definitely corrupt"
    ],
    "correct": 1,
    "prompt": "What should a colleague be able to follow to trigger the same symptom: reproduction steps or an assumption? Enter reproduction steps or assumption.",
    "answer": "reproduction steps",
    "hint": "A repeatable test makes a theory easier to confirm or disprove.",
    "transfer": "1. Use a fictional laptop scenario. 2. Write environment, steps, expected result and actual result. 3. Add one safe read-only check. 4. Ask someone to role-play a handover and identify any missing detail.",
    "format": "text"
  },
  {
    "id": "lab-28",
    "track": "security",
    "title": "Cryptography: choose the right tool",
    "concept": "Encryption protects confidentiality. A digital signature lets a recipient verify origin and integrity when the key is trusted.",
    "game": "Which operation is intended to prove that an update came from the publisher?",
    "choices": [
      "Signing the update",
      "Base64 encoding the update",
      "Compressing the update"
    ],
    "correct": 0,
    "prompt": "What property means a reader can detect that contents have changed? Enter integrity or availability.",
    "answer": "integrity",
    "hint": "Availability is about getting access when needed.",
    "transfer": "Compare two fictional deployment cases: customer backup confidentiality and software publisher authenticity. For each, state what must be protected and which established feature you would choose. Do not implement a custom cryptographic algorithm.",
    "format": "text"
  },
  {
    "id": "lab-29",
    "track": "security",
    "title": "Privacy: minimise a support export",
    "concept": "Data minimisation means exporting only the details needed to perform a defined task.",
    "game": "A team needs the total number of open cases. Which export is the least sensitive?",
    "choices": [
      "Case notes and phone numbers",
      "All user accounts",
      "The total number of open cases"
    ],
    "correct": 2,
    "prompt": "Type the single word for removing direct identifying text from a copy before sharing: redaction or replication.",
    "answer": "redaction",
    "hint": "The original remains unchanged; the shared copy contains less information.",
    "transfer": "Make a five-row fictional ticket table with made-up identifiers. 1. State the purpose. 2. Export only counts by category. 3. Check that the export contains no identifiers, notes, links or files. 4. Explain who really needs access.",
    "format": "text"
  },
  {
    "id": "lab-30",
    "track": "maths",
    "title": "Maths: use a matrix",
    "concept": "The element of a matrix is selected by row and column; multiplying a vector requires each row's dot product.",
    "game": "For row [2,3] and column [4,1], what is the dot product?",
    "choices": [
      "9",
      "11",
      "15"
    ],
    "correct": 1,
    "prompt": "Calculate the dot product of row [1,5] and column [3,2].",
    "answer": "13",
    "hint": "Multiply corresponding entries and add.",
    "transfer": "In a spreadsheet write two small numeric arrays. Use SUMPRODUCT for each row and compare your manual results. Check the two examples return 11 and 13. Swap the first vector’s values and predict the result before recalculating.",
    "format": "text"
  },
  {
    "id": "lab-31",
    "track": "modelling",
    "title": "Systems analysis: draw a use case",
    "concept": "An actor is outside the system boundary and interacts with the system to achieve a goal.",
    "game": "In a room-booking app, which is an external actor?",
    "choices": [
      "Booking confirmation",
      "The staff member who reserves a room",
      "The button labelled Save"
    ],
    "correct": 1,
    "prompt": "What is the label for a person or external system that interacts with the system?",
    "answer": "actor",
    "hint": "Name the role, rather than the individual.",
    "transfer": "Draw a rectangle for a fictional workshop booking app. Place Visitor and Staff outside it. Place Reserve a place and Cancel a booking inside it. Connect each role only to the actions it performs, then explain one exception.",
    "format": "text"
  },
  {
    "id": "lab-32",
    "track": "professional",
    "title": "Professional practice: check your data story",
    "concept": "A percentage needs a denominator. A smaller count can be a higher rate if the totals differ.",
    "game": "Team A has 6 late tickets out of 60; Team B has 4 out of 20. Which has the higher late rate?",
    "choices": [
      "Team A",
      "Team B",
      "They are tied"
    ],
    "correct": 1,
    "prompt": "Enter the late percentage for 3 out of 25 as a whole number, without the % sign.",
    "answer": "12",
    "hint": "Divide 3 by 25 and multiply by 100.",
    "transfer": "Build a two-row fictional performance table. Calculate late count divided by total, format as a percentage, and write a neutral conclusion with both denominators. The rates for the game are 10% and 20%.",
    "format": "text"
  }
];
export function checkAnswer(lesson: Lesson, answer: string): boolean {
  if (typeof answer !== "string" || answer.length > 240) return false;
  const text = answer.trim().replace(/\s+/g, " ");
  if (lesson.format === "sql") {
    const query = text.replace(/\s*;$/, "");
    return query.match(/^select\s+count\s*\(\s*(?:\*|1)\s*\)(?:\s+as\s+open_count)?\s+from\s+tickets\s+where\s+status\s*=\s*'([^']+)'$/i)?.[1] === "OPEN";
  }
  return text.toLowerCase() === lesson.answer.toLowerCase();
}
