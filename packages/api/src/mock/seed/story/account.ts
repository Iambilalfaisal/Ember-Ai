import type { AccountProfile } from "../../../domain";
import { daysAgo, type SeedContext } from "../people";

export function accountProfile(ctx: SeedContext): AccountProfile {
  return {
    dealId: "blue-harbor",
    name: "Blue Harbor Logistics",
    overview:
      "A third-party logistics company that moves retail freight for about 60 customers through regional distribution sites on the US east coast. Growing about 14% a year, moving off an ageing ERP, and under pressure from retail customers to show where every shipment is.",
    industry: "Third-party logistics, retail freight",
    size: "1,150 employees, 4 distribution sites (2 more announced)",
    hq: "Baltimore, Maryland, USA",
    founded: 2009,
    revenueBand: "$180M to $250M a year",
    funding: [
      {
        round: "Series C",
        amount: "$42M",
        date: daysAgo(ctx, 980),
        investors: "Larkspur Growth Partners",
      },
      {
        round: "Series B",
        amount: "$18M",
        date: daysAgo(ctx, 2600),
        investors: "Tidewater Ventures",
      },
    ],
    techStack: [
      { area: "ERP", tools: "SAP ECC 6.0, moving to S/4HANA" },
      { area: "Cloud", tools: "Microsoft Azure" },
      { area: "Data", tools: "Snowflake (pilot), Power BI" },
      {
        area: "Carrier connections",
        tools: "In-house carrier portal (2016), nightly batch files, EDI",
      },
      { area: "Integration", tools: "Point-to-point scripts, being retired" },
    ],
    news: [
      {
        title: "Two new regional hubs announced",
        date: daysAgo(ctx, 38),
        summary: "Columbus and Raleigh open by Q3, taking the network from four sites to six.",
        sourceId: "src-pr-hubs",
      },
      {
        title: "Shippers push back on missed delivery windows",
        date: daysAgo(ctx, 24),
        summary:
          "Trade press reports slipping delivery-window accuracy. Blue Harbor says it is investing in carrier visibility.",
        sourceId: "src-news-delays",
      },
      {
        title: "$42M Series C",
        date: daysAgo(ctx, 980),
        summary:
          "Funds regional capacity and the technology that connects carriers, customers and the warehouse floor.",
        sourceId: "src-pr-seriesc",
      },
    ],
    hiring: [
      {
        roles: "Data engineering and analytics",
        count: 12,
        signal:
          "Building an internal data team. They intend to own their data, so avoid pitching a black box.",
        sourceId: "src-job-data",
      },
      {
        roles: "Integration engineers",
        count: 3,
        signal:
          "They expect to run integrations themselves after go-live. Handover and documentation matter.",
        sourceId: "src-job-integration",
      },
      {
        roles: "SAP architects",
        count: 2,
        signal:
          "The S/4HANA programme is funded and moving. Our timeline must not collide with it.",
        sourceId: "src-job-sap",
      },
    ],
    competitors: [
      {
        name: "Keelhaul Freight",
        note: "Larger rival with a customer tracking portal that retailers praise.",
      },
      { name: "OrbitLane Logistics", note: "Wins on price. Weaker on service." },
      {
        name: "Tidegate Carriers",
        note: "Regional rival expanding into the same cities as the new hubs.",
      },
    ],
    reviews: [
      {
        site: "VendorVoice",
        rating: "4.1 of 5, 86 reviews",
        theme: "Good service and rates. Customers cannot see where a shipment is without calling.",
        sourceId: "src-rev-vv",
      },
      {
        site: "WorkLedger",
        rating: "3.8 of 5, 54 reviews",
        theme:
          "Operations staff describe manual data entry between systems and long peak-season weeks.",
        sourceId: "src-rev-wl",
      },
    ],
  };
}
