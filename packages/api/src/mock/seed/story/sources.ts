import type { Source } from "../../../domain";
import { daysAgo, type SeedContext } from "../people";

// Everything the research looked at. Each fact in the briefing points at one of these by id.
// All of it is invented: the people, the company, the posts and the outlets.

type S = Omit<Source, "date"> & { daysAgo: number };

export const SOURCE_DATA: S[] = [
  // The decision maker, Nadia Okoro (CFO)
  {
    id: "src-li-nadia-erp",
    kind: "linkedin_post",
    title: "Post: our ERP migration plan is signed off",
    publisher: "LinkedIn · Nadia Okoro",
    daysAgo: 6,
    excerpt:
      "After two years of patching a system built for a smaller company, our board signed off the move off legacy ERP this week. The hard part is not SAP. It is every carrier and customer system that talks to it today.",
  },
  {
    id: "src-li-nadia-ai",
    kind: "linkedin_comment",
    title: "Comment on a post about AI in customer support",
    publisher: "LinkedIn · Nadia Okoro",
    daysAgo: 12,
    excerpt:
      "I would only trust it where a person can see why it said what it said. Cost per ticket is a poor measure if the answer is wrong.",
  },
  {
    id: "src-li-nadia-privacy",
    kind: "linkedin_share",
    title: "Shared article: new data privacy rules for shippers",
    publisher: "LinkedIn · Nadia Okoro",
    daysAgo: 21,
    excerpt:
      'Shared with the note: "Every vendor we add is a data processor we answer for. Worth reading before your next procurement round."',
  },
  {
    id: "src-li-nadia-budget",
    kind: "linkedin_post",
    title: "Post: what we learned from last year's tooling spend",
    publisher: "LinkedIn · Nadia Okoro",
    daysAgo: 41,
    excerpt:
      "We bought three tools last year that overlapped. This year every purchase needs a named owner and a number it will move.",
  },
  // The day-to-day lead, Tom Reyes
  {
    id: "src-li-tom-peak",
    kind: "linkedin_post",
    title: "Post: peak season is a systems problem, not a people problem",
    publisher: "LinkedIn · Tom Reyes",
    daysAgo: 10,
    excerpt:
      "Two of my best people spent the week re-keying carrier confirmations into SAP. We do not have a staffing problem. We have two systems that do not talk.",
  },
  {
    id: "src-li-tom-edi",
    kind: "linkedin_comment",
    title: "Comment on a post comparing EDI and APIs",
    publisher: "LinkedIn · Tom Reyes",
    daysAgo: 18,
    excerpt: "EDI got us here. Our carriers are asking for APIs now and we cannot say yes quickly.",
  },
  {
    id: "src-li-tom-dock",
    kind: "linkedin_share",
    title: "Shared article: dock scheduling in regional hubs",
    publisher: "LinkedIn · Tom Reyes",
    daysAgo: 33,
    excerpt: "Shared without comment.",
  },
  // The CTO, Lena Hoff
  {
    id: "src-li-lena-azure",
    kind: "linkedin_post",
    title: "Post: moving our integration layer to Azure",
    publisher: "LinkedIn · Lena Hoff",
    daysAgo: 9,
    excerpt:
      "We are retiring the point-to-point scripts. One integration layer on Azure, observable, with a named owner for each connection.",
  },
  {
    id: "src-li-lena-sec",
    kind: "linkedin_comment",
    title: "Comment on a post about vendor security reviews",
    publisher: "LinkedIn · Lena Hoff",
    daysAgo: 15,
    excerpt:
      "If a vendor cannot show a current report, the conversation is over. I do not read marketing pages.",
  },
  // Procurement, Hannah Brandt
  {
    id: "src-li-hannah-consol",
    kind: "linkedin_share",
    title: "Shared article: vendor consolidation checklists",
    publisher: "LinkedIn · Hannah Brandt",
    daysAgo: 14,
    excerpt: 'Shared with the note: "Three-year commitments need an exit clause. Always."',
  },
  // The company
  {
    id: "src-pr-seriesc",
    kind: "press_release",
    title: "Blue Harbor Logistics raises $42M Series C",
    publisher: "Blue Harbor newsroom",
    daysAgo: 980,
    excerpt:
      "Led by Larkspur Growth Partners. Funds will go to regional distribution capacity and the technology that connects carriers, customers and the warehouse floor.",
  },
  {
    id: "src-pr-hubs",
    kind: "press_release",
    title: "Blue Harbor announces two new regional hubs",
    publisher: "Blue Harbor newsroom",
    daysAgo: 38,
    excerpt:
      "Two new hubs, in Columbus and Raleigh, open by the third quarter, taking the network from four sites to six.",
  },
  {
    id: "src-news-delays",
    kind: "news",
    title: "Shippers push back on missed delivery windows",
    publisher: "Freight Ledger",
    daysAgo: 24,
    excerpt:
      "Several retail customers told Freight Ledger that delivery-window accuracy at mid-size carriers slipped this spring. Blue Harbor said it is investing in carrier visibility.",
  },
  {
    id: "src-fil-annual",
    kind: "filing",
    title: "Annual company summary",
    publisher: "Blue Harbor investor pack",
    daysAgo: 210,
    excerpt:
      "Revenue grew 14% to the low two hundred millions. 1,150 employees. Four distribution sites. SAP ECC 6.0 remains the system of record.",
  },
  {
    id: "src-web-tech",
    kind: "website",
    title: "Careers page: how we build",
    publisher: "Blue Harbor website",
    daysAgo: 7,
    excerpt:
      "Our stack: SAP ECC moving to S/4HANA, Azure, Snowflake, Power BI, and an in-house carrier portal. We value engineers who document.",
  },
  {
    id: "src-job-data",
    kind: "job_posting",
    title: "12 open data engineering roles",
    publisher: "Blue Harbor careers",
    daysAgo: 4,
    excerpt:
      "Twelve open roles across data engineering and analytics, most mentioning Snowflake, Azure Data Factory and building an internal data platform.",
  },
  {
    id: "src-job-integration",
    kind: "job_posting",
    title: "3 open integration engineer roles",
    publisher: "Blue Harbor careers",
    daysAgo: 11,
    excerpt:
      "Integration engineers to own carrier and partner connections. Requires experience with SAP interfaces and REST APIs.",
  },
  {
    id: "src-job-sap",
    kind: "job_posting",
    title: "2 open SAP architect roles",
    publisher: "Blue Harbor careers",
    daysAgo: 19,
    excerpt:
      "SAP architects for the S/4HANA programme. Experience of carrier and logistics processes preferred.",
  },
  {
    id: "src-rev-vv",
    kind: "review",
    title: "Customer reviews, 4.1 of 5 over 86 reviews",
    publisher: "VendorVoice",
    daysAgo: 16,
    excerpt:
      "Praised for service and rates. Recurring complaint: customers cannot see where a shipment is without calling.",
  },
  {
    id: "src-rev-wl",
    kind: "review",
    title: "Employee reviews, 3.8 of 5 over 54 reviews",
    publisher: "WorkLedger",
    daysAgo: 20,
    excerpt:
      "Operations staff mention a lot of manual data entry between systems and long peak-season weeks.",
  },
  // Our own history with them
  {
    id: "src-crm-intro",
    kind: "crm_note",
    title: "CRM note after the intro call",
    publisher: "Nova Works CRM · Sam Okafor",
    daysAgo: 9,
    excerpt:
      "Tom runs four sites. Two people spend half a day on re-keying. He has seen another vendor but has not committed. Needs a timeline before he involves IT.",
  },
  {
    id: "src-call-intro",
    kind: "call",
    title: "Intro call transcript",
    publisher: "Nova Works · Sam Okafor",
    daysAgo: 9,
    excerpt:
      'Tom: "Manual. Two people spend half their day on it. I also need to know how long integration takes before I take this to my IT lead."',
  },
  {
    id: "src-email-overview",
    kind: "email",
    title: "Email: product overview sent to Tom",
    publisher: "Nova Works · Sam Okafor",
    daysAgo: 20,
    excerpt:
      "Sent the overview and two customer stories. Tom replied within the hour and asked for a call.",
  },
  {
    id: "src-call-discovery",
    kind: "call",
    title: "Technical discovery call notes",
    publisher: "Nova Works · Rafael Costa",
    daysAgo: 4,
    excerpt:
      "Lena and Tom described a carrier portal built in 2016 that writes to SAP through nightly batch files. Lena wants one integration layer on Azure.",
  },
  {
    id: "src-email-timeline",
    kind: "email",
    title: "Email: Tom asks for the integration timeline",
    publisher: "Tom Reyes to Sam Okafor",
    daysAgo: 3,
    excerpt: "Any update on that timeline? Lena is asking for it before our next call.",
  },
];

export function sourceRows(ctx: SeedContext): Source[] {
  return SOURCE_DATA.map(({ daysAgo: n, ...rest }) => ({ ...rest, date: daysAgo(ctx, n) }));
}
