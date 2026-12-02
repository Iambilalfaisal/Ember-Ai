import type { PersonProfile } from "../../../domain";
import { daysAgo, type SeedContext } from "../people";

// Four people at Blue Harbor. Nadia decides, Tom runs the day-to-day, Lena owns the technology and
// Hannah runs procurement. The first two have full profiles; the other two are shorter.

export function personProfiles(ctx: SeedContext): PersonProfile[] {
  return [
    {
      contactId: "c-blue-harbor-3",
      name: "Nadia Okoro",
      title: "Chief Financial Officer",
      tenure: "3 years 4 months at Blue Harbor",
      summary:
        "Finance leader who also owns the ERP programme. Signs off spend, wants a named owner and a number for every purchase, and reads vendor risk closely.",
      careers: [
        {
          title: "Chief Financial Officer",
          company: "Blue Harbor Logistics",
          years: "2023 to now",
          note: "Joined just before the Series C closed.",
        },
        {
          title: "VP Finance",
          company: "Cobalt Freight Group",
          years: "2018 to 2023",
          note: "Led a finance systems consolidation after an acquisition.",
        },
        {
          title: "Finance Director",
          company: "Redwater Supply",
          years: "2013 to 2018",
          note: "Ran planning for a 900-person distributor.",
        },
        {
          title: "Senior Analyst",
          company: "Hartline Partners",
          years: "2009 to 2013",
          note: "Corporate finance advisory.",
        },
      ],
      education: ["MBA, Chesapeake School of Business", "BSc Accounting, Northfield University"],
      activity: [
        {
          date: daysAgo(ctx, 6),
          kind: "post",
          summary:
            "Announced the board sign-off to move off legacy ERP. Said the hard part is every carrier and customer system that talks to it.",
          sourceId: "src-li-nadia-erp",
        },
        {
          date: daysAgo(ctx, 12),
          kind: "comment",
          summary:
            "Commented on a post about AI in customer support: only trust it where a person can see why it said what it said.",
          sourceId: "src-li-nadia-ai",
        },
        {
          date: daysAgo(ctx, 21),
          kind: "share",
          summary:
            "Shared an article on new data privacy rules for shippers: every vendor is a data processor she answers for.",
          sourceId: "src-li-nadia-privacy",
        },
        {
          date: daysAgo(ctx, 41),
          kind: "post",
          summary:
            "Wrote about overlapping tool purchases last year. Every purchase now needs a named owner and a number it will move.",
          sourceId: "src-li-nadia-budget",
        },
      ],
      cares: [
        {
          topic: "A visible, auditable process",
          evidence: "She would only trust AI where a person can see why it answered as it did.",
          sourceIds: ["src-li-nadia-ai"],
        },
        {
          topic: "Vendor and data risk",
          evidence: "Shared privacy-rules article and called every vendor a data processor.",
          sourceIds: ["src-li-nadia-privacy"],
        },
        {
          topic: "Cost with a named owner",
          evidence: "New rule: every purchase needs an owner and a number it will move.",
          sourceIds: ["src-li-nadia-budget"],
        },
        {
          topic: "Making the ERP move succeed",
          evidence:
            "Announced sign-off and named the carrier and customer connections as the hard part.",
          sourceIds: ["src-li-nadia-erp"],
        },
      ],
      style: {
        summary:
          "Measured and numerate. Prefers short written follow-ups with figures, and decides after seeing the risks laid out.",
        evidence: [
          {
            text: "Posts are short and open with a conclusion, then one reason.",
            sourceId: "src-li-nadia-erp",
          },
          {
            text: 'Comments qualify claims ("only where…", "a poor measure if…").',
            sourceId: "src-li-nadia-ai",
          },
          {
            text: "Tom said she reads every contract page before it reaches legal.",
            sourceId: "src-call-discovery",
          },
        ],
      },
    },
    {
      contactId: "c-blue-harbor",
      name: "Tom Reyes",
      title: "Director of Operations",
      tenure: "6 years 2 months at Blue Harbor",
      summary:
        "Runs all four distribution sites and feels the manual re-keying every day. Our champion: he wants the integration done and does not want peak season disrupted.",
      careers: [
        {
          title: "Director of Operations",
          company: "Blue Harbor Logistics",
          years: "2020 to now",
          note: "Promoted from regional manager.",
        },
        {
          title: "Regional Operations Manager",
          company: "Blue Harbor Logistics",
          years: "2018 to 2020",
          note: "Opened the Baltimore site.",
        },
        {
          title: "Warehouse Manager",
          company: "Redwater Supply",
          years: "2012 to 2018",
          note: "Introduced barcode scanning across two sites.",
        },
      ],
      education: ["BSc Industrial Engineering, Northfield University"],
      activity: [
        {
          date: daysAgo(ctx, 10),
          kind: "post",
          summary:
            "Wrote that peak season is a systems problem, not a people problem: two of his best people re-keyed carrier confirmations all week.",
          sourceId: "src-li-tom-peak",
        },
        {
          date: daysAgo(ctx, 18),
          kind: "comment",
          summary:
            "Commented on EDI versus APIs: carriers are asking for APIs and Blue Harbor cannot say yes quickly.",
          sourceId: "src-li-tom-edi",
        },
        {
          date: daysAgo(ctx, 33),
          kind: "share",
          summary: "Shared an article on dock scheduling in regional hubs, without comment.",
          sourceId: "src-li-tom-dock",
        },
      ],
      cares: [
        {
          topic: "Ending manual re-entry",
          evidence: "Two people spend half a day on it, and he posted about it.",
          sourceIds: ["src-li-tom-peak", "src-call-intro"],
        },
        {
          topic: "Offering carriers APIs",
          evidence: "Said carriers now ask for APIs and he cannot respond quickly.",
          sourceIds: ["src-li-tom-edi"],
        },
        {
          topic: "Protecting peak season",
          evidence: "Peak weeks are when the re-keying hurts most.",
          sourceIds: ["src-li-tom-peak"],
        },
      ],
      style: {
        summary:
          "Direct and practical. Wants a date, a named person and the next step. Dislikes slide decks.",
        evidence: [
          {
            text: "Asked on the first call how long integration takes before anything else.",
            sourceId: "src-call-intro",
          },
          {
            text: "Replied to our overview email within the hour.",
            sourceId: "src-email-overview",
          },
          {
            text: "Chased the timeline by email when it was late.",
            sourceId: "src-email-timeline",
          },
        ],
      },
    },
    {
      contactId: "c-blue-harbor-2",
      name: "Lena Hoff",
      title: "Chief Technology Officer",
      tenure: "2 years 1 month at Blue Harbor",
      summary:
        "Owns the technology roadmap and is consolidating integrations onto Azure. Will block anything that cannot show a current security report.",
      careers: [
        {
          title: "Chief Technology Officer",
          company: "Blue Harbor Logistics",
          years: "2024 to now",
          note: "Hired to lead the S/4HANA programme.",
        },
        {
          title: "Head of Platform",
          company: "Straitline Systems",
          years: "2019 to 2024",
          note: "Moved a payments platform to the cloud.",
        },
      ],
      education: ["MSc Computer Science, Lakeshore Institute of Technology"],
      activity: [
        {
          date: daysAgo(ctx, 9),
          kind: "post",
          summary:
            "Announced retiring point-to-point scripts for one observable integration layer on Azure.",
          sourceId: "src-li-lena-azure",
        },
        {
          date: daysAgo(ctx, 15),
          kind: "comment",
          summary:
            "Said a vendor without a current security report is out. She does not read marketing pages.",
          sourceId: "src-li-lena-sec",
        },
      ],
      cares: [
        {
          topic: "One observable integration layer",
          evidence: "Her post names it as the goal for this year.",
          sourceIds: ["src-li-lena-azure"],
        },
        {
          topic: "Evidence over claims on security",
          evidence: "Wants a current report, not marketing.",
          sourceIds: ["src-li-lena-sec"],
        },
      ],
      style: {
        summary:
          "Technical and sceptical. Prefers architecture diagrams and written answers to pitches.",
        evidence: [
          {
            text: "Asked for a diagram, not slides, on the discovery call.",
            sourceId: "src-call-discovery",
          },
        ],
      },
    },
    {
      contactId: "c-blue-harbor-4",
      name: "Hannah Brandt",
      title: "Procurement Manager",
      tenure: "4 years at Blue Harbor",
      summary:
        "Runs vendor selection and contract terms. Insists on exit clauses for multi-year commitments.",
      careers: [
        {
          title: "Procurement Manager",
          company: "Blue Harbor Logistics",
          years: "2022 to now",
          note: "Built the vendor scorecard.",
        },
        {
          title: "Category Buyer",
          company: "Redwater Supply",
          years: "2016 to 2022",
          note: "Managed IT and facilities spend.",
        },
      ],
      education: ["BA Business Administration, Northfield University"],
      activity: [
        {
          date: daysAgo(ctx, 14),
          kind: "share",
          summary:
            "Shared a vendor consolidation checklist: three-year commitments need an exit clause, always.",
          sourceId: "src-li-hannah-consol",
        },
      ],
      cares: [
        {
          topic: "Exit clauses and consolidation",
          evidence: "Said three-year commitments always need an exit clause.",
          sourceIds: ["src-li-hannah-consol"],
        },
      ],
      style: {
        summary:
          "Formal and process-driven. Expects questions in writing and responds to a checklist.",
        evidence: [
          {
            text: "Posts and shares checklists rather than opinions.",
            sourceId: "src-li-hannah-consol",
          },
        ],
      },
    },
  ];
}
