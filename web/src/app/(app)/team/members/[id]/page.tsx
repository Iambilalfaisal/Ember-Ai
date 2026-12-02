import { MemberScreen } from "@/features/team-view";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MemberScreen memberId={id} />;
}
