import type { TeamMember } from "../../../domain";

// The six people on Nova Works's account team. Priya, Sam and Jules already existed in the demo;
// Rafael, Mei and Owen join them so a call can turn into design, delivery and engineering work.

export const NEW_USERS = [
  { id: "rafael", name: "Rafael Costa", initials: "RC", role: "rep" },
  { id: "mei", name: "Mei Lin Tan", initials: "MT", role: "rep" },
  { id: "owen", name: "Owen Blake", initials: "OB", role: "rep" },
] as const;

export const TEAM: Omit<TeamMember, "name" | "initials">[] = [
  {
    userId: "priya",
    jobTitle: "Sales Lead",
    workloadPct: 70,
    availability: "In the office. Reviews proposals on Thursdays.",
    skills: ["Deal strategy", "Pricing approvals", "Executive buyers"],
  },
  {
    userId: "sam",
    jobTitle: "Account Manager",
    workloadPct: 85,
    availability: "Two calls today. Free after 4 pm.",
    skills: ["Logistics accounts", "Discovery", "Proposals"],
  },
  {
    userId: "jules",
    jobTitle: "Sales Executive",
    workloadPct: 60,
    availability: "Available.",
    skills: ["Inbound leads", "Order forms", "Revival campaigns"],
  },
  {
    userId: "rafael",
    jobTitle: "Solutions Architect",
    workloadPct: 90,
    availability: "Joins the Blue Harbor call. Fully booked this week.",
    skills: ["SAP integration", "Azure", "Architecture reviews", "Security questionnaires"],
  },
  {
    userId: "mei",
    jobTitle: "Project Manager",
    workloadPct: 75,
    availability: "Available for new delivery plans from Monday.",
    skills: ["Delivery planning", "Cutover plans", "Client onboarding"],
  },
  {
    userId: "owen",
    jobTitle: "Software Engineer",
    workloadPct: 65,
    availability: "Available.",
    skills: ["Connectors", "Node and Python", "Batch pipelines"],
  },
];
