import type { SourceRef } from "../../../domain";
import type { Beat } from "../expand";

// The Blue Harbor call as it is played in the demo: eight client questions. Four are answered from
// the knowledge base, three have no answer there so the assistant offers a labelled suggestion from
// general knowledge, and one is a commitment only the commercial lead can make, so it is held.
// Times are in seconds from the start of the call.

const SAM = "Sam Okafor";
const TOM = "Tom Reyes";
const LENA = "Lena Hoff";
const NADIA = "Nadia Okoro";

const integrationGuide: SourceRef = {
  title: "Integration guide",
  version: "v3",
  section: "section 2",
  passage:
    "Integration runs in three phases over six to eight weeks. The ERP connector is built first, then data migration, then user rollout.",
};

const pricingGuide: SourceRef = {
  title: "Pricing guide",
  version: "v5",
  section: "sections 2 and 4",
  passage:
    "Pricing is per site per year. Volume discounts start at five sites. The implementation fee is fixed at 21,000 dollars. It includes the ERP connector and data migration.",
};

const securityOverview: SourceRef = {
  title: "Security overview",
  version: "v2",
  section: "sections 1 and 2",
  passage:
    "Customer data is encrypted in transit and at rest. Access is limited by role and logged. Data stays in the region the customer chooses.",
};

const productOverview: SourceRef = {
  title: "Product overview",
  version: "v4",
  section: "section 3",
  passage: "Ready-made connectors cover SAP and the major carrier portals.",
};

const quoteScope: SourceRef = {
  title: "Pricing guide",
  version: "v5",
  section: "section 4",
  passage:
    "The implementation fee is fixed at 21,000 dollars. It includes the ERP connector and data migration.",
};

export const blueHarborScript: Beat[] = [
  {
    t: 3,
    say: "rep",
    name: SAM,
    text: "Thanks for making the time, Tom, Lena and Nadia. Today I would like to agree how the integration works and hear what you need to see before a proposal.",
  },
  { t: 12, sentiment: 0.3, note: "Warm start. All three attendees are engaged." },
  {
    t: 14,
    say: "client",
    name: TOM,
    question: "knowledge_base",
    text: "Thanks Sam. The SAP move is going ahead, so the integration matters most to me. Let me start with the obvious one. How long does integration take with SAP?",
  },
  {
    t: 26,
    answer:
      "Integration runs in three phases over six to eight weeks. The ERP connector is built first, then data migration, then user rollout.",
    cardId: "card-integration",
    source: integrationGuide,
    confidence: 94,
  },
  {
    t: 33,
    say: "rep",
    name: SAM,
    text: "Three phases over six to eight weeks, with the ERP connector first. Which connection matters most to you first, the carrier portal to SAP or the customer tracking view?",
  },
  { t: 34, covered: "q-scope" },
  {
    t: 46,
    say: "client",
    name: TOM,
    text: "The carrier portal. Today we re-key everything between the portal and SAP, and customers keep asking where their shipments are.",
  },
  {
    t: 47,
    note: "Priority one: carrier portal to SAP. Customers ask for shipment visibility.",
    noteId: "note-priority",
  },
  { t: 49, sentiment: 0.2, note: "Tom is open about the pain. Good sign." },
  {
    t: 52,
    nextQuestion: "How does the S/4HANA programme timeline limit when we can touch SAP interfaces?",
  },
  {
    t: 57,
    say: "rep",
    name: SAM,
    text: "That is a clear starting point. How does the S/4HANA programme timeline limit when we can touch the SAP interfaces?",
  },
  { t: 58, covered: "q-timeline" },
  {
    t: 70,
    say: "client",
    name: LENA,
    question: "general_knowledge",
    text: "There is a freeze window around the cut-over. Which raises something. How does a move from ECC to S/4HANA usually affect an integration like this?",
  },
  {
    t: 84,
    general: {
      cardId: "card-s4",
      question: "How does a move from ECC to S/4HANA usually affect an integration like this?",
      answer:
        "Usually the interfaces are rebuilt against the new APIs instead of moved across. If the cut-over is close, build the connector against S/4HANA directly and use a thin adapter for sites still on ECC.",
      assumptions: [
        "Your cut-over is within about two quarters.",
        "Your interfaces use standard IDoc or BAPI calls, not heavy custom code.",
      ],
      confidence: 58,
      verifyWith: "Rafael Costa, Solutions Architect",
    },
  },
  { t: 85, sentiment: 0.1, note: "Lena is probing for technical risk." },
  {
    t: 92,
    say: "rep",
    name: SAM,
    text: "In general the interfaces get rebuilt against the new APIs. I will have Rafael confirm the detail for your setup so we do not guess on dates.",
  },
  {
    t: 100,
    note: "Follow up: confirm S/4HANA cut-over impact on the connector with Rafael.",
    noteId: "note-s4",
  },
  {
    t: 108,
    say: "rep",
    name: SAM,
    text: "Nadia, what does a missed delivery window cost you today, in credits or in lost volume?",
  },
  { t: 109, covered: "q-business" },
  {
    t: 118,
    say: "client",
    name: NADIA,
    text: "Credits mostly, and they are rising. Let me ask about the money directly. How is pricing structured, and what is included?",
    question: "knowledge_base",
  },
  { t: 119, sentiment: 0.3, note: "Nadia is engaging on cost, not dismissing." },
  {
    t: 130,
    answer:
      "Pricing is per site per year, with volume discounts from five sites. The implementation fee is fixed at 21,000 dollars and includes the ERP connector and data migration.",
    cardId: "card-pricing",
    source: pricingGuide,
    confidence: 96,
  },
  {
    t: 138,
    say: "rep",
    name: SAM,
    text: "It is priced per site per year, and the fixed implementation fee covers the ERP connector and the data migration.",
  },
  {
    t: 150,
    say: "client",
    name: TOM,
    text: "Honestly, the other vendor came in lower than that.",
  },
  { t: 151, sentiment: -0.3, note: "Price pressure. Tom mentioned the other vendor." },
  {
    t: 154,
    objection: "Another vendor quoted less.",
    response:
      "Ask what their quote includes. Our price covers the ERP connector, onboarding for every site and a named support lead. Quotes that leave these out are not like for like.",
    cardId: "card-price",
    source: quoteScope,
  },
  {
    t: 160,
    say: "rep",
    name: SAM,
    text: "Fair. Could we compare what each quote includes, the connector, onboarding for every site and a named support lead?",
  },
  {
    t: 172,
    say: "client",
    name: NADIA,
    text: "We now have six sites in scope, not four, because of the two new hubs.",
  },
  {
    t: 176,
    contradiction: {
      earlier: "Four sites in scope, said on the intro call.",
      now: "Six sites in scope.",
    },
  },
  { t: 177, sentiment: 0, note: "Scope grew. Neutral, but pricing needs a rework." },
  {
    t: 184,
    say: "rep",
    name: SAM,
    text: "Thank you, that changes the picture. Volume discounts start at five sites, so I will rework the numbers on that basis.",
  },
  {
    t: 196,
    say: "client",
    name: LENA,
    question: "knowledge_base",
    text: "Security will ask me for evidence before anything moves. What does your data protection look like?",
  },
  {
    t: 207,
    answer:
      "Customer data is encrypted in transit and at rest. Access is limited by role and logged. Data stays in the region the customer chooses.",
    cardId: "card-security",
    source: securityOverview,
    confidence: 91,
  },
  { t: 208, covered: "q-security" },
  {
    t: 214,
    nextQuestion: "What does your security review need from us, and how long does it take?",
  },
  {
    t: 216,
    say: "rep",
    name: SAM,
    text: "Data is encrypted in transit and at rest, access is limited by role and logged, and you choose the region. What does your security review need from us, and how long does it take?",
  },
  { t: 217, sentiment: 0.2, note: "Lena is satisfied with the data answer." },
  {
    t: 230,
    say: "client",
    name: LENA,
    text: "A questionnaire, and about two weeks.",
  },
  {
    t: 244,
    say: "client",
    name: TOM,
    question: "general_knowledge",
    text: "From an operations side, is it better to get shipment status from carriers over EDI or through their APIs?",
  },
  {
    t: 256,
    general: {
      cardId: "card-edi",
      question: "Is it better to get shipment status over EDI or through carrier APIs?",
      answer:
        "EDI status messages are widely supported but arrive in batches, so updates lag. Carrier APIs give near real-time status where they exist. Most logistics firms run both, API first and EDI as the fallback.",
      assumptions: [
        "Your main carriers offer APIs, but some smaller ones only support EDI.",
        "Near real-time status is the goal.",
      ],
      confidence: 64,
      verifyWith: "Rafael Costa, Solutions Architect",
    },
  },
  {
    t: 262,
    say: "rep",
    name: SAM,
    text: "Usually APIs first with EDI as the fallback, but it depends on which carriers you rely on. Rafael can check your carrier list.",
  },
  {
    t: 270,
    note: "Ask Tom for the list of carriers and which ones offer an API.",
    noteId: "note-carriers",
  },
  {
    t: 282,
    say: "client",
    name: NADIA,
    question: "general_knowledge",
    text: "I need numbers. What payback do companies like ours normally see on shipment visibility?",
  },
  { t: 283, sentiment: -0.1, note: "Nadia wants proof before committing." },
  {
    t: 296,
    general: {
      cardId: "card-payback",
      question: "What payback do logistics companies normally see on shipment visibility?",
      answer:
        "Logistics providers commonly report payback within six to twelve months, mostly from fewer manual status calls and fewer service credits. Treat it as a range, not a promise.",
      assumptions: [
        "Figures are industry rules of thumb, not our customer results.",
        "Service credits are a meaningful cost for Blue Harbor.",
      ],
      confidence: 41,
      verifyWith: "Priya Nair, Sales Lead",
    },
  },
  {
    t: 303,
    say: "rep",
    name: SAM,
    text: "I would rather not give you a number I cannot stand behind. I will send a worked example from a comparable customer, with how it was measured.",
  },
  { t: 304, sentiment: 0.1, note: "Honest answer landed well with Nadia." },
  {
    t: 318,
    say: "client",
    name: LENA,
    question: "knowledge_base",
    text: "How do you handle the carrier portals? We cannot replace them.",
  },
  {
    t: 326,
    answer:
      "Ready-made connectors cover SAP and the major carrier portals, so the portals stay in place.",
    cardId: "card-portals",
    source: productOverview,
    confidence: 88,
  },
  {
    t: 332,
    nextQuestion: "From which date should peak season be untouchable?",
  },
  {
    t: 334,
    say: "rep",
    name: SAM,
    text: "Ready-made connectors cover SAP and the major carrier portals, so nothing is replaced. From which date should peak season be untouchable?",
  },
  { t: 335, covered: "q-peak" },
  { t: 336, sentiment: 0.3, note: "Lena relaxes once the portals stay in place." },
  {
    t: 348,
    say: "client",
    name: TOM,
    text: "From the second week of November. After go-live our new integration engineers will want to own it.",
  },
  { t: 349, covered: "q-owner" },
  {
    t: 360,
    say: "client",
    name: NADIA,
    question: "sensitive",
    text: "Last one from me. If your connector causes a missed delivery window, will you accept liability, and what is the cap?",
  },
  { t: 361, sentiment: -0.1, note: "A contract question. Do not improvise." },
  {
    t: 373,
    sensitive: {
      cardId: "card-liability",
      question:
        "If the connector causes a missed delivery window, will you accept liability, and what is the cap?",
      needsRole: "Commercial lead",
      holdingLine:
        "That is set by the contract and I do not want to guess. I will confirm our position with our commercial lead and come back to you in writing today.",
      reason:
        "Liability and caps are contract terms. Only the commercial lead can state them, and nothing about them is in the knowledge base.",
    },
  },
  {
    t: 377,
    say: "rep",
    name: SAM,
    text: "That is set by the contract and I do not want to guess. I will confirm our position with our commercial lead and come back to you in writing today.",
  },
  {
    t: 380,
    note: "Liability and cap: held for the commercial lead. Written answer owed today.",
    noteId: "note-liability",
  },
  {
    t: 392,
    say: "client",
    name: NADIA,
    text: "Thank you. That is the right answer for now.",
  },
  { t: 394, sentiment: 0.4, note: "Nadia trusts the process." },
  {
    t: 400,
    nextQuestion: "Who else must agree before a first phase can start?",
  },
  {
    t: 402,
    say: "rep",
    name: SAM,
    text: "Who else must agree before a first phase can start? I would suggest a two week paid discovery at the Baltimore site, with a proposal review with you and Hannah next week.",
  },
  { t: 403, covered: "q-decision" },
  {
    t: 420,
    say: "client",
    name: TOM,
    text: "That works for us. Send the plan and the security answer today.",
  },
  { t: 422, sentiment: 0.7, note: "Next step agreed." },
  {
    t: 429,
    say: "rep",
    name: SAM,
    text: "Will do. Thank you all.",
  },
];
