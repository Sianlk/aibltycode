// Original transfer problems for Review Today: the same idea as a mission, moved to
// new made-up data and context. Fixed choices only; nothing here is stored as an answer.
import { MISSIONS, type Check, type Slot } from "./practiceMissions";
import { TOPN_TRANSFER } from "./practiceTopNMission";
import { WINDOW_TRANSFER, type TypedTransfer } from "./practiceWindowMission";

// [value, label, misconception]. The one option with no misconception is the right one.
type Choice = [string, string, string?];
type Question = { id: string; label: string; name: string; good: string; choices: Choice[] };
export type TransferVariant = { id: string; missionId: string; title: string; scenario: string; goal: string; questions: Question[]; slots: Slot[]; why: string };

const variant = (v: Omit<TransferVariant, "slots">): TransferVariant => ({ ...v, slots: v.questions.map(q => ({ id: q.id, label: q.label, options: q.choices.map(([value, label]) => ({ value, label })) })) });

export const TRANSFERS: TransferVariant[] = [
  variant({
    id: "t-web-search", missionId: "web-signup", title: "Repair the bakery search bar",
    scenario: "Moss Lane Bakery, a made-up shop, has a header with a logo that links to the home page, a search box and a “Go” control. It fails keyboard and screen-reader users.",
    goal: "Choose what gives each part a name and makes it usable without a mouse.",
    questions: [
      { id: "name", label: "How the search box gets its name", name: "The search box is announced by name", good: "A label tied to the field is read out and stays visible while typing.", choices: [["placeholder", "placeholder text only", "Placeholder text vanishes when typing starts and is not a dependable name."], ["label", "a <label> pointing at the field"], ["bold", "bold text next to it", "Text nearby is only decoration. Nothing connects it to the field."]] },
      { id: "logo", label: "alt for the logo that links home", name: "The logo link says where it goes", good: "This picture is the only content of a link, so its alt is the link's name.", choices: [["empty", 'alt=""', "Empty alt is for decoration. Here it would leave a link with no name at all."], ["file", 'alt="logo-final.png"', "A file name is read aloud but tells nobody where the link goes."], ["home", 'alt="Moss Lane Bakery home"']] },
      { id: "go", label: "Element for “Go”", name: "The keyboard can start the search", good: "A button takes focus and responds to Enter and Space.", choices: [["button", "button"], ["span", "span with a click handler", "A span cannot be reached with Tab and ignores Enter."], ["img", "an image of the word Go", "A picture is not a control. It has no keyboard behaviour."]] },
    ],
    why: "The rule is the same as the sign-up form, with one twist: a picture that does a job needs words, while a picture that only decorates needs none.",
  }),
  variant({
    id: "t-web-late", missionId: "web-basket", title: "Count the late buses",
    scenario: "A made-up bus tracker has a list of delays in minutes, such as [2, 9, 0, 12]. A function should count how many buses were more than 5 minutes late, but the count is wrong.",
    goal: "Fill the three gaps so the function returns 2 for that list and 0 for an empty list.",
    questions: [
      { id: "start", label: "Starting value of count", name: "The count starts from nothing", good: "No buses checked yet means a count of 0.", choices: [["one", "1", "Starting at 1 reports one late bus even for an empty list."], ["zero", "0"], ["first", "delays[0]", "That starts the count at a number of minutes, not a number of buses."]] },
      { id: "stop", label: "Loop continues while i … delays.length", name: "The loop stops at the last bus", good: "The last position is length − 1, so the loop runs while i is less than the length.", choices: [["lte", "<=", "This reads one position past the end, where there is no value."], ["lt", "<"]] },
      { id: "step", label: "What happens for a late bus", name: "Each late bus adds one", good: "Counting means adding 1 each time the test is true.", choices: [["sum", "count += delays[i]", "This adds up minutes. The question asks how many buses, not how long."], ["set", "count = 1", "This replaces the count each time, so it can never go above 1."], ["inc", "count += 1"]] },
    ],
    why: "Start, boundary and step still decide the result. The new part is telling a count (add one) apart from a total (add the value).",
  }),
  variant({
    id: "t-erd-clubs", missionId: "erd-library", title: "Model the school clubs",
    scenario: "Brookfield School, which is made up, tracks Students and Clubs. A student can join several clubs and a club has many students. Each joining is recorded as a Membership with a start date.",
    goal: "Decide how the three tables connect.",
    questions: [
      { id: "student", label: "Student → Membership", name: "One student can hold many memberships", good: "Each membership row belongs to exactly one student.", choices: [["one-one", "Exactly one each", "That would stop a student joining a second club."], ["one-many", "One student has many memberships"], ["many-one", "Many students share one membership", "A membership records one student joining one club."]] },
      { id: "keys", label: "Table that stores student_id and club_id", name: "The linking keys sit in the middle table", good: "Membership carries both keys, plus the start date.", choices: [["membership", "Membership"], ["student", "Student", "A student row would need a growing list of clubs, which one column cannot hold."], ["club", "Club", "A club row would need a growing list of students, which one column cannot hold."]] },
      { id: "date", label: "Where the start date belongs", name: "The start date describes the joining", good: "The date is a fact about one student in one club.", choices: [["student", "Student", "A student has a different start date in each club."], ["club", "Club", "A club has a different start date for each student."], ["membership", "Membership"]] },
    ],
    why: "Any many-to-many link gets a middle table, and facts about the pairing itself live there too.",
  }),
  variant({
    id: "t-erd-gym", missionId: "erd-normalise", title: "Split the gym booking sheet",
    scenario: "Kestrel Gym, a made-up business, keeps bookings in one wide sheet. Each row repeats the member's phone number and the class's instructor.",
    goal: "Move each column to the table whose key it depends on: Member, Class or Booking.",
    questions: [
      { id: "phone", label: "member_phone", name: "The phone number is stored once", good: "A new number becomes a one-row edit.", choices: [["booking", "Booking", "The number would be retyped on every booking and could disagree with itself."], ["member", "Member"], ["class", "Class", "A class has many members, each with their own phone."]] },
      { id: "instructor", label: "instructor_name", name: "The instructor is stored with the class", good: "Changing the instructor changes one class row.", choices: [["class", "Class"], ["member", "Member", "The instructor does not depend on who booked."], ["booking", "Booking", "Every booking of the class would repeat the same name."]] },
      { id: "attended", label: "attended (yes or no)", name: "Attendance depends on one member in one class", good: "Booking is the only table that knows both.", choices: [["member", "Member", "A member attends some classes and misses others."], ["class", "Class", "A class is attended by some members and missed by others."], ["booking", "Booking"]] },
    ],
    why: "Ask what a value depends on. If it needs two things to make sense, it belongs to the table that joins them.",
  }),
  variant({
    id: "t-ops-kiosk", missionId: "ops-change-window", title: "Upgrade the museum kiosk",
    scenario: "Fernhall Museum, which is made up, runs its ticket kiosk on a practice virtual machine. Tonight the kiosk software gets an approved upgrade during a half-hour window.",
    goal: "Choose what happens first, what happens straight after the upgrade, and what to do if the check fails.",
    questions: [
      { id: "first", label: "First action in the window", name: "There is a way back before anything changes", good: "A snapshot taken first can undo the upgrade.", choices: [["upgrade", "Start the upgrade to save time", "With no recovery point, a bad upgrade cannot be undone."], ["announce", "Announce that the upgrade is finished", "Nothing has been done or checked yet."], ["snapshot", "Take a snapshot of the kiosk machine"]] },
      { id: "after", label: "Straight after the upgrade", name: "The upgrade is proven before the window closes", good: "A test sale shows the kiosk still does its job.", choices: [["test", "Run a test ticket sale and check the service"], ["delete", "Delete the snapshot to free space", "The snapshot is the only way back, and nothing has been checked yet."], ["close", "Close the window", "Installed is not the same as working."]] },
      { id: "fail", label: "If the test sale fails", name: "A failed check triggers the recovery path", good: "Rolling back returns the kiosk to a known good state for opening time.", choices: [["again", "Install the upgrade a second time on top", "Repeating a failed change adds risk and uses up the window."], ["rollback", "Roll back to the snapshot"], ["leave", "Leave it and look tomorrow", "The kiosk would be broken when the museum opens."]] },
    ],
    why: "Save, change, verify, and retreat only if needed. The order holds for any system, not just the two practice servers.",
  }),
  variant({
    id: "t-ops-handbook", missionId: "ops-team-folder", title: "Share the staff handbook",
    scenario: "On a practice Linux server, /srv/handbook must be editable by the three people in the editors group, readable by every member of staff, and changeable by nobody else. Priya, an editor, owns it.",
    goal: "Choose the group and permissions, and say who the third digit applies to.",
    questions: [
      { id: "group", label: "Group for the folder", name: "The editing group is the editors", good: "Only the three editors are matched by the group rule.", choices: [["staff", "staff", "Then the group digit would hand editing rights to everyone."], ["editors", "editors"], ["root", "root", "No editor is in root, so they would all be treated as outsiders."]] },
      { id: "mode", label: "Permissions (owner, group, others)", name: "Editors can change it and everyone else can only read", good: "7 and 7 give the owner and editors full use; 5 lets others list and open only.", choices: [["770", "770", "The last 0 locks out the rest of the staff, who need to read it."], ["777", "777", "The last 7 lets anyone change or delete the handbook."], ["775", "775"]] },
      { id: "others", label: "The third digit applies to", name: "“Others” means everyone not matched earlier", good: "Anyone who is neither the owner nor in the group falls through to the third digit.", choices: [["everyone", "everyone who is not the owner and not in the group"], ["admins", "administrators only", "Administrators are not controlled by these digits."], ["group", "members of the group", "The group is covered by the second digit."]] },
    ],
    why: "Least privilege does not always mean “no access”. It means exactly the access the brief asks for, which here is read-only for others.",
  }),
  variant({
    id: "t-access-sandbox", missionId: "access-rbac", title: "Scope a sandbox developer",
    scenario: "Pinecrest is a made-up company with a practice Azure subscription. Sol, a developer, must create and change resources in the resource group rg-dev-sandbox for a three-month project. Sol must not give access to others or touch anything else.",
    goal: "Pick Sol's role and scope, and decide what happens when the project ends.",
    questions: [
      { id: "role", label: "Role for Sol", name: "Sol can change resources but not hand out access", good: "Contributor can create and change resources and cannot assign roles.", choices: [["reader", "Reader", "Reader can only view. Sol could not do the work."], ["contributor", "Contributor"], ["owner", "Owner", "Owner can also give access to other people, which the brief rules out."]] },
      { id: "scope", label: "Scope for Sol", name: "Nothing outside the sandbox is affected", good: "The role reaches everything in rg-dev-sandbox and nothing beyond it.", choices: [["sandbox", "Resource group rg-dev-sandbox"], ["subscription", "Whole subscription", "Every resource group would inherit the role, including ones Sol must not touch."], ["one", "One virtual machine in the sandbox", "Sol needs to create new resources in the group, not manage a single one."]] },
      { id: "end", label: "When the project ends", name: "Access ends with the need for it", good: "Removing the assignment stops it becoming a stale entry.", choices: [["keep", "Leave it in case Sol needs it again", "Unused access is exactly what an access review has to clean up later."], ["raise", "Raise it to Owner as a thank-you", "More power with less need is the opposite of least privilege."], ["remove", "Remove the role assignment"]] },
    ],
    why: "Least privilege fits the job: here the right role is stronger than Reader because the work needs it, but the scope and the end date stay tight.",
  }),
  variant({
    id: "t-access-library", missionId: "access-signin-triage", title: "Triage the library desk alerts",
    scenario: "At Ospreyfield Library, a made-up organisation, two alerts arrive. adm-kai: successful sign-ins from two cities 500 miles apart within 20 minutes. adm-lou: one mistyped password, then a normal sign-in with the second step from Lou's usual laptop at 08:55.",
    goal: "Choose a lane for each alert and the containment for the serious one.",
    questions: [
      { id: "kai", label: "Lane for adm-kai", name: "The impossible journey is handled first", good: "One person cannot be in both places, so someone else may be signed in.", choices: [["close", "Close with a note", "Two successful sign-ins that far apart cannot both be Kai."], ["first", "Investigate first"]] },
      { id: "lou", label: "Lane for adm-lou", name: "An ordinary typo is closed with a note", good: "Usual device, usual time, second step passed. A note records why it was closed.", choices: [["first", "Investigate first", "This pattern is a normal mistyped password and would pull attention from the real alert."], ["close", "Close with a note"]] },
      { id: "contain", label: "Containment for adm-kai", name: "Access is removed and the evidence kept", good: "Sessions end and the old password stops working, while the history stays for review.", choices: [["mute", "Turn off the alert rule so it stops firing", "That hides the warning and leaves the access in place."], ["revoke", "End active sessions and reset the password"], ["delete", "Delete the account and its history", "Deleting destroys the record needed to see what was done."]] },
    ],
    why: "Priority still follows impact, and containment still removes access while keeping evidence, whatever the alert looks like.",
  }),
];

export const variantFor = (missionId: string) => TRANSFERS.find(item => item.missionId === missionId);
// Typed transfers are written as a query against new made-up rows instead of chosen from options.
// A mission's typed problems are stages in this order. A later stage is offered only once the one before it
// has been applied (an unaided first-try pass), so it uses the existing "applied" count and needs no new saved state.
export const TYPED_TRANSFERS: TypedTransfer[] = [WINDOW_TRANSFER, TOPN_TRANSFER];
export const typedStages = (missionId: string) => TYPED_TRANSFERS.filter(item => item.missionId === missionId);
export const typedStage = (missionId: string, applied = 0) => Math.max(0, Math.min(Number.isInteger(applied) ? applied : 0, typedStages(missionId).length - 1));
export const typedTransferFor = (missionId: string, applied = 0): TypedTransfer | undefined => typedStages(missionId)[typedStage(missionId, applied)];
// Every typed mission carries its own fresh problem.
export const hasTransfer = (missionId: string) => !!variantFor(missionId) || !!typedTransferFor(missionId) || MISSIONS.some(mission => mission.id === missionId && mission.kind === "typed");

export function evaluateVariant(item: TransferVariant, answers: Record<string, string>): Check[] {
  if (item.questions.some(q => !q.choices.some(([value]) => value === answers[q.id]))) return [];
  return item.questions.map(q => {
    const chosen = q.choices.find(([value]) => value === answers[q.id])!;
    return { name: q.name, pass: chosen[2] === undefined, detail: chosen[2] ?? q.good };
  });
}
