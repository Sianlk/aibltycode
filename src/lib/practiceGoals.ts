// Starter goal maps. Area names are the headings published on the official pages
// linked below (checked 19 December 2026). No exam questions are reproduced here.
export type GoalArea = { name: string; missions: string[] };
export type GoalMap = { id: string; title: string; body: string; url: string; linkText: string; checked: string; groups: { name: string; areas: GoalArea[] }[] };

const none = (names: string[]): GoalArea[] => names.map(name => ({ name, missions: [] }));

export const GOAL_MAPS: GoalMap[] = [
  {
    id: "az-900", title: "Microsoft Azure Fundamentals (AZ-900)", body: "Microsoft",
    url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900", linkText: "Official Microsoft AZ-900 study guide", checked: "2026-12-19",
    groups: [
      { name: "Describe cloud concepts (25–30%)", areas: none(["Describe cloud computing", "Describe the benefits of using cloud services", "Describe cloud service types"]) },
      { name: "Describe Azure architecture and services (35–40%)", areas: [...none(["Describe the core architectural components of Azure", "Describe Azure compute and networking services", "Describe Azure storage services"]), { name: "Describe Azure identity, access, and security", missions: ["access-rbac"] }] },
      { name: "Describe Azure management and governance (30–35%)", areas: none(["Describe cost management in Azure", "Describe features and tools in Azure for governance and compliance", "Describe features and tools for managing and deploying Azure resources", "Describe monitoring tools in Azure"]) },
    ],
  },
  {
    id: "psm-1", title: "Professional Scrum Master I (PSM I)", body: "Scrum.org",
    url: "https://www.scrum.org/assessments/professional-scrum-master-i-certification", linkText: "Official Scrum.org PSM I assessment page", checked: "2026-12-19",
    groups: [
      { name: "Understanding and Applying the Scrum Framework", areas: none(["Empiricism", "Scrum Values", "Scrum Team", "Events", "Artifacts", "Done"]) },
      { name: "Developing People and Teams", areas: none(["Self-Managing Teams", "Facilitation", "Coaching"]) },
      { name: "Managing Products with Agility", areas: none(["Forecasting & Release Planning", "Product Value", "Product Backlog Management", "Stakeholders & Customers"]) },
    ],
  },
];

export const goalAreas = (map: GoalMap) => map.groups.flatMap(group => group.areas);
