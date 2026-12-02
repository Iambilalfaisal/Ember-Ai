import { TicketScreen } from "@/features/tasks";

export default async function Page({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  return <TicketScreen ticketKey={decodeURIComponent(key)} />;
}
