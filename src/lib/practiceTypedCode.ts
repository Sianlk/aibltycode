// Original typed missions for Python, Java, HTML and JavaScript. All names, shops and numbers are made up.
import { codeTask, htmlTask, mission, ok, predict, type TypedMission } from "./practiceTyped";
import { labelOf, tags, textOf, within, type El } from "./practiceHtml";

const says = (el: El | undefined, words: string) => !!el && textOf(el).toLowerCase().includes(words);
const kids = (el: El, tag: string) => el.children.filter((child): child is El => typeof child !== "string" && child.tag === tag);

// ---------- Python ----------
const pyVariables = mission({
  id: "py-variables", track: "python", level: "Starter", lang: "Python 3",
  cue: "A variable is a labelled box: name = value puts something in, the name alone takes a look.",
  hints: [
    "Read = as “becomes”, not “equals”. The right side is worked out first, then stored under the name on the left.",
    "Multiply with *. The two numbers already have names, so use the names, not the numbers.",
    "Shape: total = tickets * price, then on a new line print(total).",
  ],
  picture: { title: "A variable is a labelled box", flow: true, parts: [["tickets = 3", "write a label, put 3 in the box"], ["tickets * price", "read both boxes and work it out"], ["total = …", "put the answer in a new box"], ["print(total)", "show what the box holds"]] },
  worked: { intro: "A different shop, the same idea. Retype it or copy it, then adapt it to the tickets.", code: "apples = 4\ncost_each = 0.5\ncost = apples * cost_each\nprint(cost)", notes: ["The first two lines fill two boxes.", "Line 3 reads both boxes, multiplies, and stores the answer as cost.", "print(cost) shows 2.0: a decimal times a whole number gives a decimal."] },
  task: codeTask("python", {
    title: "Total the ticket order",
    scenario: "Lantern Cinema is a made-up cinema. Its booking page already knows how many tickets were chosen and the price of one ticket.",
    goal: "Store tickets times price in a variable called total, then print total.",
    given: ["tickets = 3", "price = 4.5"],
    predict: predict("With tickets = 3 and price = 4.5, what does print(tickets * price) show?", "3 lots of 4.5 is 13.5. Python multiplies the two values; it does not glue them together.", [["34.5", "That glues the digits together like text. * multiplies numbers: 3 × 4.5 = 13.5."], ["13.5"], ["12", "That drops the .5. A decimal in the sum keeps the decimal in the answer: 13.5."]]),
    holds: [["total", "The brief asks for a variable called total. Printing the sum directly skips the box."]],
    cases: [{ name: "3 tickets at 4.5", preset: { tickets: 3, price: 4.5 }, expect: ["13.5"] }, { name: "Different order: 2 tickets at 2.25", preset: { tickets: 2, price: 2.25 }, expect: ["4.5"] }],
    why: "Using the names instead of the numbers means the same two lines work for every order, which is why the second test passes too.",
  }),
  fresh: codeTask("python", {
    title: "Split the pizza bill",
    scenario: "Four friends at Moss Lane Pizza, a made-up restaurant, split a bill equally. The app already holds the bill and the number of people.",
    goal: "Store bill divided by people in a variable called share, then print share.",
    given: ["bill = 24", "people = 4"],
    predict: predict("In Python 3, what does print(24 / 4) show?", "The / operator always gives a decimal number in Python 3, even when it divides exactly: 6.0.", [["6.0"], ["6", "Python 3's / always answers with a decimal number, so an exact division still shows 6.0. (// would give 6.)"], ["6.00", "Python shows the shortest form of the decimal, which is 6.0."]]),
    holds: [["share", "The brief asks for a variable called share."]],
    cases: [{ name: "24 between 4", preset: { bill: 24, people: 4 }, expect: ["6.0"] }, { name: "Different bill: 30 between 4", preset: { bill: 30, people: 4 }, expect: ["7.5"] }],
    why: "Money rarely divides exactly, so / keeping the decimal part is what you want here. Whole-number division (//) would have lost 50p on the second bill.",
  }),
});

const pyLists = mission({
  id: "py-lists", track: "python", level: "Starter", lang: "Python 3",
  cue: "Lists count from zero: the first item lives at [0], and the last at [len − 1].",
  hints: [
    "A list keeps things in order. .append(x) adds x to the end and changes the list itself.",
    "The first item is bag[0], not bag[1]. len(bag) tells you how many items there are now.",
    "Shape: bag.append(\"water\"), then print(bag[0]), then print(len(bag)).",
  ],
  picture: { title: "A list is a row of numbered lockers", flow: false, parts: [["locker 0", "the first item"], ["locker 1", "the second item"], ["len(list)", "how many lockers there are"], ["[len − 1]", "the last locker, because counting began at 0"]] },
  worked: { intro: "A shopping list instead of a bag. Retype or copy, then adapt.", code: "basket = [\"milk\", \"rice\"]\nbasket.append(\"tea\")\nprint(basket[0])\nprint(len(basket))", notes: ["append puts \"tea\" at the end: the list is now milk, rice, tea.", "basket[0] is milk, the first item.", "len(basket) is 3."] },
  task: codeTask("python", {
    title: "Build the packing list",
    scenario: "A made-up hiking club keeps each walker's packing list. One walker's bag already holds two things.",
    goal: "Add \"water\" to the end of bag, then print the first item, then print how many items the bag holds.",
    given: ["bag = [\"map\", \"torch\"]"],
    predict: predict("bag = [\"map\", \"torch\"]. What is bag[1]?", "Positions start at 0, so [0] is map and [1] is torch.", [["map", "That would be true if counting started at 1. It starts at 0, so [1] is the second item: torch."], ["an error", "Position 1 exists. With two items the positions are 0 and 1."], ["torch"]]),
    needs: [["append", "Adds to the list with .append", "The list must grow by one item. Use bag.append(...)."]],
    cases: [{ name: "Bag with map and torch", preset: { bag: ["map", "torch"] }, expect: ["map", "3"] }, { name: "Different bag: only a tent", preset: { bag: ["tent"] }, expect: ["tent", "2"] }],
    why: "append changes the list in place, [0] always reaches the first item, and len counts after the change. None of that depends on what was in the bag.",
  }),
  fresh: codeTask("python", {
    title: "Serve the kiosk queue",
    scenario: "At a made-up museum kiosk, visitors wait in a queue held as a list of first names.",
    goal: "Print the last person in the queue (work out the position, do not type a name), then add \"Di\" to the end and print how long the queue is now.",
    given: ["queue = [\"Ana\", \"Bo\", \"Cy\"]"],
    predict: predict("queue has 3 names. What happens with queue[3]?", "Three items sit at positions 0, 1 and 2. There is no position 3, so Python stops with an error.", [["It gives Cy", "Cy is the third name, but it lives at position 2. Position 3 does not exist, so this is an error."], ["It gives Ana", "Ana is at position 0. Position 3 is past the end, so this is an error."], ["An error: there is no position 3"]]),
    needs: [["append", "Adds to the list with .append", "Use queue.append(...) to join the end of the queue."]],
    cases: [{ name: "Ana, Bo, Cy", preset: { queue: ["Ana", "Bo", "Cy"] }, expect: ["Cy", "4"] }, { name: "Different queue: only Zed", preset: { queue: ["Zed"] }, expect: ["Zed", "2"] }],
    why: "The last item is always at len(queue) - 1 (Python also accepts queue[-1]). Working the position out, instead of typing 2, is what makes it right for a queue of any length.",
  }),
});

const pyConditions = mission({
  id: "py-conditions", track: "python", level: "Stretch", lang: "Python 3",
  cue: "First true door wins: if, elif, else are checked top to bottom and the rest are skipped.",
  hints: [
    "Only one branch runs. Python tests each condition from the top and stops at the first true one.",
    "Under 12 is age < 12. Twelve itself is not under 12, so it must fall through to the next test.",
    "Shape: if age < 12: … elif age < 18: … else: … with each print indented by 4 spaces.",
  ],
  picture: { title: "A row of doors, tried in order", flow: true, parts: [["if", "first door: go in if true"], ["elif", "only tried when every door before was false"], ["else", "the last door, always open"], ["after", "exactly one door was used"]] },
  worked: { intro: "Water temperature instead of age. Retype or copy, then adapt.", code: "if temp < 0:\n    print(\"ice\")\nelif temp < 100:\n    print(\"water\")\nelse:\n    print(\"steam\")", notes: ["Each condition line ends with a colon.", "The lines inside are indented by 4 spaces.", "At temp = 0 the first test is false (0 is not below 0), so it prints water."] },
  task: codeTask("python", {
    title: "Price the cinema ticket",
    scenario: "Lantern Cinema has three ticket types. The booking page already holds the visitor's age.",
    goal: "Print child when age is under 12, teen when it is under 18, and adult otherwise.",
    given: ["age = 11"],
    predict: predict("With age = 12, the first test is if age < 12. Which word is printed?", "12 is not less than 12, so the first door stays shut. The next test, under 18, is true: teen.", [["child", "12 < 12 is false: twelve is not under twelve. The next test catches it: teen."], ["teen"], ["adult", "The second test, under 18, is true for 12, so it never reaches else."]]),
    needs: [["if", "Uses if", "Choose between the words with if."], ["elif|else", "Has a branch for the other ages", "Three outcomes need more than one branch: add elif and else."]],
    cases: [{ name: "Age 11", preset: { age: 11 }, expect: ["child"] }, { name: "Age 12 (the boundary)", preset: { age: 12 }, expect: ["teen"] }, { name: "Age 17", preset: { age: 17 }, expect: ["teen"] }, { name: "Age 18 (the boundary)", preset: { age: 18 }, expect: ["adult"] }],
    why: "Because the tests run in order, the second one never sees anyone under 12. The boundaries (12 and 18) are where < and <= give different answers, so they are the ages worth testing.",
  }),
  fresh: codeTask("python", {
    title: "Grade the parcel",
    scenario: "Kestrel Couriers, a made-up firm, sorts parcels by weight in kilograms: up to and including 2 is light, up to and including 10 is medium, anything more is heavy.",
    goal: "Print light, medium or heavy for the parcel's weight.",
    given: ["weight = 2"],
    predict: predict("Someone writes the tests in this order: if weight <= 10 (medium), elif weight <= 2 (light), else heavy. What does weight = 1 print?", "1 is at most 10, so the first door opens and the light test is never reached: medium. Order matters.", [["light", "It should, but the first test (at most 10) is already true for 1, so the light test is never tried: medium."], ["medium"], ["heavy", "1 passes the very first test, at most 10, so it prints medium."]]),
    needs: [["if", "Uses if", "Choose between the words with if."], ["elif|else", "Has a branch for the other weights", "Three outcomes need more than one branch."]],
    cases: [{ name: "Exactly 2 kg", preset: { weight: 2 }, expect: ["light"] }, { name: "2.5 kg", preset: { weight: 2.5 }, expect: ["medium"] }, { name: "Exactly 10 kg", preset: { weight: 10 }, expect: ["medium"] }, { name: "11 kg", preset: { weight: 11 }, expect: ["heavy"] }],
    why: "“Up to and including” means <=, and the narrowest test must come first or a wider one swallows it.",
  }),
});

const pyLoops = mission({
  id: "py-loops", track: "python", level: "Stretch", lang: "Python 3",
  cue: "S.L.A. — Start the total before the loop, Loop over each item, Add inside the loop.",
  hints: [
    "The total must exist before the loop starts, and it starts at 0.",
    "for step in steps: runs the indented lines once for each item, with step holding that item.",
    "Shape: total = 0, then for s in steps: with total += s indented, then print(total) not indented.",
  ],
  picture: { title: "A conveyor belt and a running-total board", flow: true, parts: [["total = 0", "wipe the board before the belt starts"], ["for item in list", "one item arrives per pass"], ["total += item", "add it to the board"], ["after the loop", "the board shows the final total"]] },
  worked: { intro: "Adding up coins instead of steps. Retype or copy, then adapt.", code: "saved = 0\nfor coin in coins:\n    saved += coin\nprint(saved)", notes: ["saved = 0 is outside the loop, so it happens once.", "saved += coin is indented, so it happens once per coin.", "print(saved) is not indented, so it happens once, at the end."] },
  task: codeTask("python", {
    title: "Add up the step counts",
    scenario: "A made-up walking app records the steps taken on each day of a challenge.",
    goal: "Use a for loop to add every day's steps into total, then print total once.",
    given: ["steps = [4000, 6500, 3000]"],
    predict: predict("total starts at 0 and the loop adds each of [4000, 6500, 3000] in turn. What is total straight after the second pass?", "After pass one it is 4000; pass two adds 6500: 10500. The third number has not arrived yet.", [["6500", "That would be replacing the total with each item. Adding keeps the 4000 from the first pass: 10500."], ["13500", "That is the total after all three passes. After only two it is 10500."], ["10500"]]),
    needs: [["for", "Uses a for loop", "Go through the list with for … in …:"]],
    cases: [{ name: "Three days", preset: { steps: [4000, 6500, 3000] }, expect: ["13500"] }, { name: "Different data: no days yet", preset: { steps: [] }, expect: ["0"] }, { name: "Different data: one day", preset: { steps: [10] }, expect: ["10"] }],
    why: "Starting at 0 makes the empty list work, and adding inside the loop keeps a running total. Printing after the loop shows one answer, not one per day.",
  }),
  fresh: codeTask("python", {
    title: "Count the frosty mornings",
    scenario: "A made-up garden club logs each morning's temperature in °C. A frosty morning is one below 0.",
    goal: "Use a for loop to count how many temperatures are below 0, then print the count.",
    given: ["temps = [3, -1, 7, -4, 0]"],
    predict: predict("For [3, -1, 7, -4, 0], someone writes count += temp inside the if instead of count += 1. What is printed?", "That adds the temperatures themselves: −1 + −4 = −5. Counting means adding 1 each time.", [["2", "2 is the right count, but this code adds the temperatures, not 1 per morning: −1 + −4 = −5."], ["-5"], ["5", "The two frosty values are negative, so adding them gives −5."]]),
    needs: [["for", "Uses a for loop", "Go through the list with for … in …:"], ["if", "Tests each temperature with if", "Only some mornings count. Put an if inside the loop."]],
    cases: [{ name: "3, -1, 7, -4, 0", preset: { temps: [3, -1, 7, -4, 0] }, expect: ["2"] }, { name: "Different data: no frost", preset: { temps: [5, 6] }, expect: ["0"] }, { name: "Different data: all frosty", preset: { temps: [-1, -2, -3] }, expect: ["3"] }],
    why: "A count adds 1 per match; a total adds the value. Zero is not below zero, so the last morning does not count.",
  }),
});

// ---------- Java ----------
const javaTypes = mission({
  id: "java-types", track: "java", level: "Starter", lang: "Java",
  cue: "Java asks “what shape?” first: int for whole, double for decimal, String for text, boolean for yes or no.",
  hints: [
    "Every Java variable is declared as type, name, value, semicolon: int boxes = 12;",
    "Text is a String (capital S) in double quotes. A price with a decimal point is a double. true and false are booleans.",
    "Shape: int boxes = 12; double price = 2.5; String item = \"pens\"; boolean inStock = true; System.out.println(boxes * price);",
  ],
  picture: { title: "Four containers, four shapes", flow: false, parts: [["int", "an egg box: whole numbers only"], ["double", "a measuring jug: numbers with a decimal part"], ["String", "a label in \"double quotes\""], ["boolean", "a light switch: true or false"]] },
  worked: { intro: "A zoo instead of a shop. Retype or copy, then adapt.", code: "int cages = 6;\ndouble feedKg = 1.5;\nString keeper = \"Noor\";\nboolean open = true;\nSystem.out.println(cages * feedKg);", notes: ["Each line is type, name, =, value, semicolon.", "int times double gives a double: 9.0.", "System.out.println prints one value on its own line."] },
  task: codeTask("java", {
    title: "Label the stationery stock",
    scenario: "Inkwell is a made-up stationery shop. Its stock program needs four facts about one product.",
    goal: "Declare boxes (the whole number 12), price (2.5), item (the text pens) and inStock (true) with the right types. Then print boxes * price.",
    given: [],
    predict: predict("In Java, int half = 7 / 2; What does half hold?", "Both 7 and 2 are ints, so Java does whole-number division and throws the remainder away: 3.", [["3.5", "An int cannot hold .5, and int divided by int never produces it in the first place: the answer is 3."], ["3"], ["Nothing: it is an error", "It is allowed. Java divides int by int as whole numbers and gives 3."]]),
    declares: [["boxes", "int"], ["price", "double"], ["item", "String"], ["inStock", "boolean"]],
    cases: [{ name: "Prints the stock value", preset: {}, expect: ["30.0"] }],
    why: "The type tells Java what the variable may hold and how to do sums with it. 12 * 2.5 mixes int and double, so the answer is a double and prints as 30.0.",
  }),
  fresh: codeTask("java", {
    title: "Split the minibus fare",
    scenario: "A made-up walking group shares a minibus. The fare and the number of riders are whole numbers, but each share may not be.",
    goal: "Store each rider's exact share in a double called share, then print it. The fare of 45 between 2 riders must print 22.5.",
    given: ["int fare = 45;", "int riders = 2;"],
    predict: predict("double share = fare / riders; with fare 45 and riders 2. What does share hold?", "The division happens first, between two ints, giving 22. Only then is it stored in the double: 22.0. The .5 is already lost.", [["22.5", "The ints are divided first (45 / 2 is 22), and only then is the result stored as a double: 22.0."], ["22.0"], ["It will not compile", "It compiles. An int result fits in a double. It is just the wrong number: 22.0."]]),
    declares: [["share", "double"]],
    cases: [{ name: "45 between 2", preset: { fare: 45, riders: 2 }, expect: ["22.5"] }, { name: "Different fare: 10 between 4", preset: { fare: 10, riders: 4 }, expect: ["2.5"] }],
    why: "At least one side of the division must be a double before dividing, for example by copying fare into a double first or multiplying by 1.0. The type of the box on the left does not change how the sum on the right is done.",
  }),
});

const javaConditions = mission({
  id: "java-conditions", track: "java", level: "Stretch", lang: "Java",
  cue: "&& is a two-key lock (both needed). || is two doors (either will do).",
  hints: [
    "The condition goes in round brackets and each branch in curly brackets.",
    "“At least 12” includes 12, so the test is age >= 12. Both things must be true, so join them with &&.",
    "Shape: if (age >= 12 && hasCard) { System.out.println(\"enter\"); } else { System.out.println(\"wait\"); }",
  ],
  picture: { title: "Two keys or two doors", flow: false, parts: [["a && b", "a lock with two keyholes: true only when both turn"], ["a || b", "two doors side by side: true when either opens"], [">=", "at least: the boundary itself is included"], [">", "more than: the boundary itself is left out"]] },
  worked: { intro: "A theme-park ride instead of a library. Retype or copy, then adapt.", code: "if (height >= 120 && hasTicket) {\n    System.out.println(\"ride\");\n} else {\n    System.out.println(\"sorry\");\n}", notes: ["The condition sits in ( ) and each branch in { }.", "&& needs both sides to be true.", "Exactly 120 passes because >= includes the boundary."] },
  task: codeTask("java", {
    title: "Open the library gate",
    scenario: "Pagewell library's gate lets a visitor in when they are at least 12 years old and have a library card.",
    goal: "Print enter when age is at least 12 and hasCard is true. Otherwise print wait.",
    given: ["int age = 15;", "boolean hasCard = true;"],
    predict: predict("With age = 12 and hasCard = true, what does the test age > 12 && hasCard give?", "12 is not more than 12, so the left side is false, and && needs both: false. “At least 12” needs >=.", [["true", "12 > 12 is false, and && needs both sides true. The whole test is false."], ["false"], ["An error", "It runs. It simply answers false, which would keep a 12-year-old out."]]),
    needs: [["if", "Uses if", "Choose with if (…) { … }."], ["else", "Has an else branch for everyone else", "Everyone who fails the test must see wait. Add else { … }."]],
    cases: [{ name: "15 with a card", preset: { age: 15, hasCard: true }, expect: ["enter"] }, { name: "Exactly 12 with a card", preset: { age: 12, hasCard: true }, expect: ["enter"] }, { name: "11 with a card", preset: { age: 11, hasCard: true }, expect: ["wait"] }, { name: "30 with no card", preset: { age: 30, hasCard: false }, expect: ["wait"] }],
    why: "&& is true only when both halves are, and >= lets the boundary age through. The four tests cover both halves failing separately and the boundary itself.",
  }),
  fresh: codeTask("java", {
    title: "Decide on free delivery",
    scenario: "Tuckbox, the made-up snack shop, delivers free when the basket is worth 50 or more, or when the customer is a member.",
    goal: "Print free when total is at least 50 or member is true. Otherwise print paid.",
    given: ["double total = 50.0;", "boolean member = false;"],
    predict: predict("A member has a basket worth 10. What does total >= 50 || member give?", "The left side is false but the right side is true, and || needs only one: true.", [["false", "|| is true when either side is. The membership alone is enough: true."], ["true"], ["It depends on the order of the two halves", "The order does not change the answer. Either side being true makes || true."]]),
    needs: [["if", "Uses if", "Choose with if (…) { … }."], ["else", "Has an else branch for everyone else", "Add else { … } for baskets that must pay."]],
    cases: [{ name: "Exactly 50, not a member", preset: { total: { d: 50 }, member: false }, expect: ["free"] }, { name: "10, member", preset: { total: { d: 10 }, member: true }, expect: ["free"] }, { name: "49.99, not a member", preset: { total: { d: 49.99 }, member: false }, expect: ["paid"] }],
    why: "|| opens when either condition does. Swapping it for && would make members with small baskets pay, which the second test catches.",
  }),
});

const javaLoops = mission({
  id: "java-loops", track: "java", level: "Stretch", lang: "Java",
  cue: "S.B.S. — Start, Boundary, Step: the three parts of a for header, in that order.",
  hints: [
    "A for header has three parts split by semicolons: where to start, when to keep going, how to move.",
    "Counting down starts at start, keeps going while i >= 1, and moves with i--.",
    "Shape: for (int i = start; i >= 1; i--) { System.out.println(i); } then System.out.println(\"go\"); after the loop.",
  ],
  picture: { title: "A dial with three settings", flow: true, parts: [["Start", "int i = start — where the dial begins"], ["Boundary", "i >= 1 — keep turning while this is true"], ["Step", "i-- — how far each click moves"], ["After", "the line below the } runs once"]] },
  worked: { intro: "Counting up the floors of a lift. Retype or copy, then adapt.", code: "for (int floor = 1; floor <= top; floor++) {\n    System.out.println(floor);\n}\nSystem.out.println(\"doors open\");", notes: ["Start at 1, keep going while floor <= top, add 1 each time.", "With top = 3 it prints 1, 2, 3.", "The last line is outside the { }, so it prints once."] },
  task: codeTask("java", {
    title: "Count down the launch",
    scenario: "A made-up model-rocket club counts down before each launch. The number to start from is already set.",
    goal: "Use a loop to print each number from start down to 1, then print go once.",
    given: ["int start = 3;"],
    predict: predict("for (int i = 0; i <= 3; i++) — how many times does the loop body run?", "i takes the values 0, 1, 2 and 3, which is four passes. <= includes the 3.", [["3", "It would be 3 with i < 3. With <= the values are 0, 1, 2, 3: four passes."], ["4"], ["5", "The values are 0, 1, 2, 3. That is four."]]),
    needs: [["loop", "Uses a loop", "Printing each number by hand only works for one start value. Use for or while."]],
    cases: [{ name: "Start at 3", preset: { start: 3 }, expect: ["3", "2", "1", "go"] }, { name: "Different start: 5", preset: { start: 5 }, expect: ["5", "4", "3", "2", "1", "go"] }],
    why: "The header holds all three decisions in one place: start high, continue while at least 1, step down. Because it reads start, it works for any countdown.",
  }),
  fresh: codeTask("java", {
    title: "Add the even house numbers",
    scenario: "A made-up postal round delivers to the even-numbered side of a street, from number 2 up to and including the last house.",
    goal: "Use a loop to add up every even number from 2 to last, then print the sum once.",
    given: ["int last = 10;"],
    predict: predict("A loop starts at i = 2, continues while i <= 10 and steps with i += 2. How many passes?", "i is 2, 4, 6, 8, 10: five passes. A bigger step means fewer passes.", [["10", "It would be about that with a step of 1. Stepping by 2 gives 2, 4, 6, 8, 10: five."], ["4", "10 is included because of <=, so there are five: 2, 4, 6, 8, 10."], ["5"]]),
    needs: [["loop", "Uses a loop", "Use for or while so it works for any street."]],
    cases: [{ name: "Up to 10", preset: { last: 10 }, expect: ["30"] }, { name: "Different street: up to 7", preset: { last: 7 }, expect: ["12"] }],
    why: "The step does not have to be 1. Starting at 2 and stepping by 2 visits only even numbers, and <= decides whether the last house is included.",
  }),
});

// ---------- HTML ----------
const landmarks = mission({
  id: "html-landmarks", track: "web", level: "Starter", lang: "HTML",
  cue: "H.N.M.F. — Header, Nav, Main, Footer: “Have No Mystery Furniture”.",
  hints: [
    "Each region of a page has its own element. A screen reader lists these regions so people can jump between them.",
    "The links to other pages go inside <nav>, and each link is an <a> with an href. The page's one main heading is an <h1> inside <main>.",
    "Shape: <header>…</header> <nav><a href=\"/\">Home</a> <a href=\"/events\">Events</a></nav> <main><h1>…</h1></main> <footer>…</footer>",
  ],
  picture: { title: "A page is a house with named rooms", flow: false, parts: [["<header>", "the sign above the door"], ["<nav>", "the signposts to other rooms"], ["<main>", "the one room people came for"], ["<footer>", "the small print by the exit"]] },
  worked: { intro: "A bakery page instead of a club page. Retype or copy, then adapt the words.", code: "<header>Moss Lane Bakery</header>\n<nav><a href=\"/\">Home</a> <a href=\"/menu\">Menu</a></nav>\n<main><h1>Fresh today</h1></main>\n<footer>Open 7 to 3</footer>", notes: ["Four regions, each with a meaningful element.", "Links live in nav and each has an href.", "There is exactly one main and one h1."] },
  task: htmlTask({
    title: "Give the club page a skeleton",
    scenario: "Kite Corner, the made-up club, has a page built entirely from <div>s. It looks fine, but a screen reader finds no regions to jump to.",
    goal: "Type the page skeleton: a header, a nav holding two links, a main holding the page's one h1, and a footer.",
    given: ["Site name: Kite Corner", "Links: Home (/) and Events (/events)", "Main heading: Fly with us", "Small print: Meets Sundays"],
    predict: predict("A page is built only from <div>s. What does a screen reader's list of page regions show?", "A <div> has no meaning, so no regions are found. The list is empty and the user must read from the top.", [["Every div, numbered", "A <div> carries no meaning, so it is not listed at all. The list is empty."], ["Nothing: the list is empty"], ["Header, navigation, main and footer, worked out from the layout", "Assistive technology reads the elements, not the look. With only divs there is nothing to find."]]),
    checks: read => {
      const mains = tags(read.all, "main"), h1s = tags(read.all, "h1"), navs = tags(read.all, "nav");
      const links = tags(read.all, "a").filter(a => a.attrs.href && within(a, "nav") && textOf(a));
      return [
        ok("There is one header and one footer", tags(read.all, "header").length === 1 && tags(read.all, "footer").length === 1, "The banner and the small print are both announced as regions.", "Wrap the site name in <header> and the small print in <footer>, once each."),
        ok("The navigation region holds two real links", navs.length === 1 && links.length >= 2, "Both links are inside nav, each with an href and words to read.", navs.length !== 1 ? "Add exactly one <nav>." : "Put two <a href=\"…\">words</a> links inside the nav. A link needs an href to be a link."),
        ok("There is exactly one main region", mains.length === 1, "“Skip to main content” has somewhere to land.", mains.length ? "A page has one main region. Keep a single <main>." : "Add a <main> around the page's real content."),
        ok("The one main heading is an h1 inside main", h1s.length === 1 && within(h1s[0], "main") && says(h1s[0], "fly with us"), "People who jump by headings land on “Fly with us” first.", h1s.length !== 1 ? "Use exactly one <h1> for the page's main heading." : !within(h1s[0], "main") ? "Move the <h1> inside <main>." : "The main heading for this page is “Fly with us”."),
      ];
    },
    why: "Meaningful elements give the page a map for free. The look does not change at all, but the outline above goes from empty to four named regions.",
  }),
  fresh: htmlTask({
    title: "Mark up the recipe card",
    scenario: "Moss Lane Bakery publishes a recipe card: a title, a photo of the finished loaf and three steps that must be done in order.",
    goal: "Type an article holding an h2 title, an img with useful alt text, and the three steps as the right kind of list.",
    given: ["Title: Seeded loaf", "Photo file: loaf.jpg (shows a sliced seeded loaf on a board)", "Steps: Mix the dough. Rest for an hour. Bake until golden."],
    predict: predict("The three steps must be done in order. Which element says so?", "<ol> is an ordered list: it is announced as a numbered list, so the order is part of the meaning.", [["<ul>", "A <ul> is for items in no particular order. Steps in sequence are an <ol>."], ["<p> with line breaks", "That is one paragraph with no list at all, so nobody hears “3 items”. Use <ol>."], ["<ol>"]]),
    checks: read => {
      const article = tags(read.all, "article")[0];
      const img = tags(read.all, "img")[0];
      const alt = img?.attrs.alt?.trim() ?? "";
      const list = tags(read.all, "ol")[0];
      return [
        ok("The card is an article with an h2 title", !!article && tags(read.all, "h2").some(h => within(h, "article") && says(h, "seeded loaf")), "The card stands on its own and has a heading.", article ? "Give the card its title, Seeded loaf, in an <h2> inside the article." : "Wrap the whole card in <article>."),
        ok("The photo has alt text that describes it", !!img && alt.length >= 6 && !/\.(jpe?g|png|gif|webp)$/i.test(alt) && !/^(image|photo|picture)$/i.test(alt), "Someone who cannot see the photo still learns what it shows.", !img ? "Add the photo with <img src=\"loaf.jpg\" alt=\"…\">." : img.attrs.alt === undefined ? "The img has no alt, so a screen reader reads out the file name." : !alt ? "Empty alt is for decoration. This photo carries information, so describe it." : "Describe what the photo shows, not its file name or the word “image”."),
        ok("The steps are an ordered list of three items", !!list && kids(list, "li").length === 3 && within(list, "article"), "Announced as a numbered list of 3 items.", tags(read.all, "ul").length ? "A <ul> says the order does not matter. Steps need <ol>." : "Put the three steps in <ol> with one <li> each, inside the article."),
      ];
    },
    why: "The element carries the meaning: ol says “order matters”, alt says what the picture shows, article says “this stands alone”.",
  }),
});

const htmlForm = mission({
  id: "html-form", track: "web", level: "Stretch", lang: "HTML",
  cue: "A label is a name tag on a string: for=\"x\" ties it to the box with id=\"x\".",
  hints: [
    "Words next to a box are not its name until a <label> is tied to it.",
    "The label's for must match the input's id exactly. The input type email brings up the @ keyboard on a phone.",
    "Shape: <form><label for=\"email\">Email address</label> <input type=\"email\" id=\"email\"> <button>Subscribe</button></form>",
  ],
  picture: { title: "A name tag tied to a box", flow: true, parts: [["<label for=\"email\">", "the name tag"], ["for = id", "the string between them"], ["<input id=\"email\">", "the box that now has a name"], ["<button>", "the handle anyone can press, by mouse, touch or keyboard"]] },
  worked: { intro: "A phone-number form instead of a newsletter. Retype or copy, then adapt.", code: "<form>\n  <label for=\"phone\">Phone number</label>\n  <input type=\"tel\" id=\"phone\">\n  <button>Call me back</button>\n</form>", notes: ["for=\"phone\" and id=\"phone\" match exactly.", "The button is a real <button>, so Enter and Space work.", "Everything sits inside the form."] },
  task: htmlTask({
    title: "Type the newsletter form",
    scenario: "Kite Corner wants a one-field newsletter form that works with a keyboard, a phone and a screen reader.",
    goal: "Type a form holding a label tied to an email input, and a button to submit.",
    given: ["Field name: Email address", "Button words: Subscribe"],
    predict: predict("The words “Email address” sit beside the box as plain text, with no for and id link. Someone taps the words. What happens?", "Plain text is not connected to anything, so nothing happens, and a screen reader announces the box with no name.", [["The box is focused", "That only happens when a <label> is tied to the box. Plain text beside it does nothing."], ["Nothing happens"], ["The form is submitted", "Tapping text never submits a form. Here, nothing happens at all."]]),
    checks: read => {
      const input = tags(read.all, "input")[0];
      const button = tags(read.all, "button").find(b => within(b, "form"));
      return [
        ok("The field and button are inside one form", tags(read.all, "form").length === 1 && !!input && within(input, "form") && !!button, "Pressing Enter in the box submits the form.", "Put the input and a <button> inside a single <form>."),
        ok("The box is announced with its name", !!input && labelOf(read.all, input).toLowerCase().includes("email"), `Announced as “${input ? labelOf(read.all, input) : ""}, edit box”.`, input && labelOf(read.all, input) ? "The label is tied to the box, but this field's name is “Email address”." : tags(read.all, "label").length ? "The label is not tied to the input. Its for must equal the input's id (or wrap the input inside the label)." : "Add a <label> for the box."),
        ok("A phone shows the email keyboard", input?.attrs.type === "email", "type=\"email\" gives the @ keyboard and a basic format check.", "Set the input's type to email."),
        ok("The submit control is a real button with words", !!button && !!textOf(button) && (button.attrs.type ?? "submit") === "submit", "Reachable with Tab, and Enter or Space presses it.", !button ? "A div or a link is not a submit control. Use <button>." : !textOf(button) ? "Give the button words to announce." : "type=\"button\" does not submit the form. Leave the type off, or use submit."),
      ];
    },
    why: "The tie between label and box gives the box a spoken name and a bigger tap target, and native elements bring keyboard behaviour without any script.",
  }),
  fresh: htmlTask({
    title: "Group the feedback choice",
    scenario: "Fernhall Museum asks one question after a visit, “Was your visit good?”, with two answers: Yes and No. Only one may be chosen.",
    goal: "Type a fieldset whose legend is the question, holding two radio inputs that share a name, each with its own label.",
    given: ["Question: Was your visit good?", "Answers: Yes, No"],
    predict: predict("Two radio buttons are given different name values. Can both be selected at once?", "Radios only exclude each other when they share a name. With different names they are two separate questions, so yes, both can be on.", [["No: radios always exclude each other", "They only exclude each other inside a group, and the group is the shared name. Different names means both can be on."], ["Yes: they are no longer one group"], ["Only on a touch screen", "It is the same on every device: different names, different groups."]]),
    checks: read => {
      const set = tags(read.all, "fieldset")[0];
      const radios = tags(read.all, "input").filter(i => i.attrs.type === "radio");
      return [
        ok("The question is the legend of a fieldset", !!set && kids(set, "legend").some(l => says(l, "visit")), "The question is announced along with each answer.", set ? "Put the question in a <legend> as the fieldset's first child." : "Wrap the two answers in a <fieldset>."),
        ok("There are two radio buttons inside the group", radios.length === 2 && radios.every(r => within(r, "fieldset")), "Two answers, both inside the group.", "Add two <input type=\"radio\"> inside the fieldset."),
        ok("Both share one name, so only one can be chosen", radios.length === 2 && !!radios[0].attrs.name && radios[0].attrs.name === radios[1].attrs.name, "Choosing one clears the other.", "Give both radios the same name value."),
        ok("Each answer has its own label", radios.length === 2 && radios.every(r => labelOf(read.all, r)) && labelOf(read.all, radios[0]) !== labelOf(read.all, radios[1]), "Announced as “Yes, radio button” and “No, radio button”.", "Tie a different label to each radio with matching for and id (ids must differ)."),
      ];
    },
    why: "The same name-tag rule applies, with one more layer: the legend names the whole group, and the shared name makes the answers exclude each other.",
  }),
});

// ---------- JavaScript ----------
const jsConditions = mission({
  id: "js-conditions", track: "web", level: "Starter", lang: "JavaScript",
  cue: "=== is a strict doorman: same value and same type, or you do not get in.",
  hints: [
    "The condition goes in ( ) and each branch in { }. Only the first true branch runs.",
    "Under 20 is level < 20. The next test only sees values of 20 or more.",
    "Shape: if (level < 20) { console.log(\"low\"); } else if (level < 80) { console.log(\"ok\"); } else { console.log(\"full\"); }",
  ],
  picture: { title: "A strict doorman checks two things", flow: true, parts: [["value", "is it the same amount or the same letters?"], ["type", "is it the same kind: number, text, true/false?"], ["===", "true only when both match"], ["\"5\" === 5", "false: text is not a number"]] },
  worked: { intro: "A fuel gauge instead of a battery. Retype or copy, then adapt.", code: "if (fuel < 10) {\n  console.log(\"refuel\");\n} else if (fuel < 60) {\n  console.log(\"fine\");\n} else {\n  console.log(\"plenty\");\n}", notes: ["Tests run top to bottom and stop at the first true one.", "At fuel = 10 the first test is false, so it prints fine.", "console.log prints one line."] },
  task: codeTask("js", {
    title: "Label the battery level",
    scenario: "A made-up e-bike app shows a word next to the battery percentage.",
    goal: "Print low when level is under 20, ok when it is under 80, and full otherwise.",
    given: ["const level = 15;"],
    predict: predict("In JavaScript, what is \"5\" === 5 ?", "=== compares type as well as value. One side is text and the other a number, so it is false.", [["true", "The characters look alike, but one is text and one is a number. === needs the type to match too: false."], ["false"], ["An error", "It is a valid comparison. It simply answers false."]]),
    needs: [["if", "Uses if", "Choose between the words with if."], ["elif|else", "Has a branch for the other levels", "Three outcomes need else if and else."]],
    cases: [{ name: "Level 15", preset: { level: 15 }, expect: ["low"] }, { name: "Level 20 (the boundary)", preset: { level: 20 }, expect: ["ok"] }, { name: "Level 79", preset: { level: 79 }, expect: ["ok"] }, { name: "Level 80 (the boundary)", preset: { level: 80 }, expect: ["full"] }],
    why: "Each test only has to rule out what the earlier ones let past, and the boundary values prove that < was the right choice.",
  }),
  fresh: codeTask("js", {
    title: "Write the stock message",
    scenario: "Inkwell's product page shows a message based on how many of an item are left.",
    goal: "Print sold out when stock is exactly 0, last one when it is exactly 1, and in stock otherwise. Use ===.",
    given: ["const stock = 0;"],
    predict: predict("The stock arrives from a form as the text \"0\". What is stock === 0 ?", "\"0\" is text and 0 is a number, so === says false, and the page would wrongly say in stock. Convert the text to a number first.", [["true", "The text \"0\" is not the number 0. === checks type as well: false."], ["false"], ["It depends on the browser", "=== behaves the same in every browser: different types are never equal."]]),
    needs: [["if", "Uses if", "Choose between the messages with if."], ["elif|else", "Has a branch for the other amounts", "Three outcomes need else if and else."]],
    cases: [{ name: "None left", preset: { stock: 0 }, expect: ["sold out"] }, { name: "One left", preset: { stock: 1 }, expect: ["last one"] }, { name: "Seven left", preset: { stock: 7 }, expect: ["in stock"] }],
    why: "Exact matches use ===, which never converts types behind your back. That is why this practice refuses ==.",
  }),
});

const jsLoop = mission({
  id: "js-loop", track: "web", level: "Stretch", lang: "JavaScript",
  cue: "let is a whiteboard (wipe and rewrite). const is an engraved plaque (set once).",
  hints: [
    "The running total changes on every pass, so it must be declared with let, starting at 0.",
    "for (const tip of tips) { … } runs the block once per item. Inside, add the item to the total.",
    "Shape: let total = 0; for (const tip of tips) { total += tip; } console.log(total);",
  ],
  picture: { title: "A whiteboard and a plaque", flow: false, parts: [["let total = 0", "a whiteboard: the number is wiped and rewritten each pass"], ["const tip", "a plaque: a fresh one is made for each item and never altered"], ["total += tip", "rewrite the whiteboard"], ["const total", "would refuse the very first rewrite"]] },
  worked: { intro: "Adding up parcel weights. Retype or copy, then adapt.", code: "let weight = 0;\nfor (const parcel of parcels) {\n  weight += parcel;\n}\nconsole.log(weight);", notes: ["let, because weight changes.", "const parcel, because each parcel is only read.", "console.log is after the }, so it prints once."] },
  task: codeTask("js", {
    title: "Total the tip jar",
    scenario: "A made-up café records each tip in pounds in a list.",
    goal: "Use a loop to add every tip into total, then print total once.",
    given: ["const tips = [2, 5, 1.5];"],
    predict: predict("const total = 0; then total += 2; What happens?", "A const cannot be given a new value, so JavaScript stops with an error. A running total needs let.", [["total becomes 2", "That is what let would do. A const refuses any new value: it is an error."], ["total stays 0 with no warning", "It does not fail silently. JavaScript stops with an error."], ["An error: a const cannot be changed"]]),
    needs: [["loop", "Uses a loop", "Go through the list with for … of, for, or while."]],
    cases: [{ name: "2, 5 and 1.5", preset: { tips: [2, 5, 1.5] }, expect: ["8.5"] }, { name: "Different data: an empty jar", preset: { tips: [] }, expect: ["0"] }, { name: "Different data: one tip", preset: { tips: [4] }, expect: ["4"] }],
    why: "let marks the one thing that changes, and everything else stays const. Starting at 0 makes the empty jar print 0 instead of failing.",
  }),
  fresh: codeTask("js", {
    title: "Find the longest word",
    scenario: "A made-up word game needs the number of letters in the longest word of a round.",
    goal: "Use a loop to find the greatest word length in words, then print that number once.",
    given: ["const words = [\"kite\", \"lantern\", \"sun\"];"],
    predict: predict("For words = [\"kite\", \"lantern\", \"sun\"], what are words.length and words[0].length ?", "The list has 3 words, and the first word, kite, has 4 letters: 3 and 4. length means something different on a list and on a word.", [["3 and 3", "words[0] is kite, which has 4 letters, not 3: 3 and 4."], ["4 and 3", "The other way round. The list holds 3 words; kite has 4 letters."], ["3 and 4"]]),
    needs: [["loop", "Uses a loop", "Go through the list with a loop."], ["if", "Compares with if", "Keep the bigger length each time: that needs an if inside the loop."]],
    cases: [{ name: "kite, lantern, sun", preset: { words: ["kite", "lantern", "sun"] }, expect: ["7"] }, { name: "Different round: hi, hey", preset: { words: ["hi", "hey"] }, expect: ["3"] }, { name: "Different round: a", preset: { words: ["a"] }, expect: ["1"] }],
    why: "The same loop shape now keeps a “best so far” instead of a total: start low, and replace it only when the new value is bigger.",
  }),
});

export const CODE_MISSIONS: TypedMission[] = [pyVariables, pyLists, pyConditions, pyLoops, javaTypes, javaConditions, javaLoops, landmarks, htmlForm, jsConditions, jsLoop];
