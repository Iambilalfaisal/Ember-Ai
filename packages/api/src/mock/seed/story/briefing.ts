import type { Briefing } from "../../../domain";
import { daysAgo, today, type SeedContext } from "../people";
import { SOURCE_DATA } from "./sources";

export const STORY_CALL_ID = "call-blue-harbor-live";

/** The research brief for the Blue Harbor call: what a researcher would hand the rep an hour before. */
export function blueHarborBriefing(ctx: SeedContext): Briefing {
  return {
    callId: STORY_CALL_ID,
    dealId: "blue-harbor",
    researchedAt: today(ctx, 6, 40),
    reviewedById: "priya",
    reviewedAt: today(ctx, 9, 5),
    snapshot: {
      goal: "Agree the integration approach with Lena and Tom, and bring Nadia's questions on cost and risk into the open before the proposal.",
      desiredNextStep:
        "A two-week paid integration discovery at the Baltimore pilot site with a start date, and a proposal review with Nadia and Hannah next week.",
      stageNote: "Qualified. Moves to Proposal if the next step is agreed on this call.",
      dealSize: "$120,000 estimated first year",
      attendeeContactIds: ["c-blue-harbor", "c-blue-harbor-2", "c-blue-harbor-3"],
    },
    relationship: [
      {
        id: "rel-1",
        at: daysAgo(ctx, 20),
        kind: "email",
        summary:
          "Sam sent the product overview and two customer stories. Tom replied within the hour and asked for a call.",
        memberId: "sam",
        sourceId: "src-email-overview",
      },
      {
        id: "rel-2",
        at: daysAgo(ctx, 9),
        kind: "call",
        summary:
          "Intro call. Four sites, manual re-keying between the carrier portal and SAP. Tom asked how long integration takes and mentioned another vendor.",
        memberId: "sam",
        sourceId: "src-call-intro",
      },
      {
        id: "rel-3",
        at: daysAgo(ctx, 9),
        kind: "crm_note",
        summary:
          "Qualified. Two people spend half a day on re-keying. Needs a timeline before he involves IT.",
        memberId: "sam",
        sourceId: "src-crm-intro",
      },
      {
        id: "rel-4",
        at: daysAgo(ctx, 4),
        kind: "call",
        summary:
          "Technical discovery with Lena and Tom. Lena wants one integration layer on Azure and asked for an architecture diagram before dates.",
        memberId: "rafael",
        sourceId: "src-call-discovery",
      },
      {
        id: "rel-5",
        at: daysAgo(ctx, 3),
        kind: "email",
        summary: "Tom chased the integration timeline. Still unanswered.",
        memberId: "sam",
        sourceId: "src-email-timeline",
      },
    ],
    painPoints: [
      {
        id: "pain-1",
        pain: "Two people re-key carrier confirmations into SAP by hand, and it peaks in busy weeks.",
        evidence:
          "Tom said it on the intro call and posted about it ten days ago. Staff reviews mention the same manual work.",
        sourceIds: ["src-call-intro", "src-li-tom-peak", "src-rev-wl"],
      },
      {
        id: "pain-2",
        pain: "Carriers now ask for APIs and the current batch-and-EDI setup cannot answer quickly.",
        evidence: "Tom's comment on EDI versus APIs, and three open integration engineer roles.",
        sourceIds: ["src-li-tom-edi", "src-job-integration"],
      },
      {
        id: "pain-3",
        pain: "Retail customers cannot see where a shipment is, and delivery windows have slipped.",
        evidence:
          "A recurring complaint in customer reviews and a trade-press report on missed windows.",
        sourceIds: ["src-rev-vv", "src-news-delays"],
      },
      {
        id: "pain-4",
        pain: "The S/4HANA move limits when anything can touch SAP, and the board wants the connections to survive it.",
        evidence:
          "Nadia's post on the sign-off, two open SAP architect roles, and Lena's note about freeze windows.",
        sourceIds: ["src-li-nadia-erp", "src-job-sap", "src-call-discovery"],
      },
      {
        id: "pain-5",
        pain: "Every new vendor adds data and security risk that finance and IT must answer for.",
        evidence:
          "Nadia calls every vendor a data processor. Lena says no current report means no conversation.",
        sourceIds: ["src-li-nadia-privacy", "src-li-lena-sec"],
      },
    ],
    talkingPoints: [
      "Open with the date plan Tom asked for twice: three phases over six to eight weeks, with the carrier connector first.",
      "Tie the first phase to the Baltimore pilot so Tom can see it running before peak season.",
      "Show how the connector fits Lena's single observable integration layer on Azure, with a named owner for each connection.",
      "Explain that SAP work will be planned around the S/4HANA freeze windows, not against them.",
      "Offer a handover for their new integration engineers: documentation, runbooks and a joint review.",
      "Give Nadia a number and an owner: what the first phase costs, what it should move, and who is accountable.",
    ],
    questions: [
      {
        id: "q-scope",
        text: "Which connection matters most first: carrier portal to SAP, or the customer tracking view?",
        topic: "Scope",
      },
      {
        id: "q-timeline",
        text: "How does the S/4HANA programme timeline limit when we can touch SAP interfaces?",
        topic: "Timeline",
      },
      {
        id: "q-business",
        text: "What does a missed delivery window cost you today, in credits or lost volume?",
        topic: "Business case",
      },
      {
        id: "q-owner",
        text: "After go-live, who owns the integration: your new integration engineers, or us?",
        topic: "Ownership",
      },
      {
        id: "q-security",
        text: "What does your security review need from us, and how long does it take?",
        topic: "Security",
      },
      {
        id: "q-peak",
        text: "From which date should peak season be untouchable?",
        topic: "Peak season",
      },
      {
        id: "q-commercial",
        text: "How are you thinking about contract length and exit terms?",
        topic: "Commercials",
      },
      {
        id: "q-decision",
        text: "Who else must agree before a first phase can start?",
        topic: "Decision process",
      },
    ],
    objections: [
      {
        id: "obj-vendor",
        objection: "Another vendor quoted less.",
        response:
          "Ask what their quote includes. Our price covers the ERP connector, onboarding for every site and a named support lead. Quotes that leave these out are not like for like.",
      },
      {
        id: "obj-peak",
        objection: "Integration will disrupt peak season.",
        response:
          "We run the carrier connector in parallel with the current batch process and switch over site by site, outside peak weeks.",
      },
      {
        id: "obj-inhouse",
        objection: "We are hiring integration engineers and can build this ourselves.",
        response:
          "Agree that they should own it long term. We build the first connector and hand it over with documentation, so their team starts from a working pattern.",
      },
      {
        id: "obj-security",
        objection: "We need current security evidence before going further.",
        response:
          "Share the security overview and offer to complete their questionnaire. Do not claim certifications that are not in the knowledge base.",
      },
    ],
    landmines: [
      {
        topic: "Delivery dates that touch SAP",
        why: "They depend on the S/4HANA freeze windows. Promising a date before Lena confirms them will be held against us.",
      },
      {
        topic: "Discounts or price exceptions",
        why: "Nadia has a rule that every purchase needs an owner and a number. Pricing exceptions need Priya's approval first.",
      },
      {
        topic: "The other vendor",
        why: "Tom mentioned it in confidence. Do not name or criticise them unless he does.",
      },
      {
        topic: "Site count",
        why: "Tom said four sites, then the press release says six. Ask which sites are in scope instead of correcting him.",
      },
      {
        topic: "How autonomous the AI is",
        why: "Nadia only trusts AI where a person can see why it answered. Describe suggestions that a person approves.",
      },
    ],
    caseStudies: [
      {
        documentId: "doc-workorders",
        why: "A comparable carrier removed manual re-entry between two systems. Useful for Tom and Lena.",
      },
      {
        documentId: "doc-roi",
        why: "A number and an owner for Nadia: the return and how it was measured.",
      },
    ],
    trail: [
      {
        at: today(ctx, 6, 40),
        step: "Read our own history",
        detail: "Emails, calls and CRM notes with Blue Harbor",
        count: 6,
      },
      {
        at: today(ctx, 6, 52),
        step: "Scanned LinkedIn",
        detail: "Posts, comments and shares from the four attendees",
        count: 14,
      },
      {
        at: today(ctx, 7, 3),
        step: "Read press and news",
        detail: "Press releases and trade articles",
        count: 5,
      },
      {
        at: today(ctx, 7, 11),
        step: "Checked job postings",
        detail: "Open roles on their careers page",
        count: 22,
      },
      {
        at: today(ctx, 7, 20),
        step: "Compared review sites",
        detail: "Customer and employee reviews",
        count: 2,
      },
      {
        at: today(ctx, 7, 34),
        step: "Matched pain points to evidence",
        detail: "Each pain point needs at least two sources",
        count: 5,
      },
      {
        at: today(ctx, 7, 48),
        step: "Chose case studies",
        detail: "From the knowledge base, by similarity to their situation",
        count: 2,
      },
      {
        at: today(ctx, 9, 5),
        step: "Reviewed by Priya Nair",
        detail: "Checked sources and removed one weak inference",
        count: null,
      },
    ],
    sourceIds: SOURCE_DATA.map((s) => s.id),
  };
}
