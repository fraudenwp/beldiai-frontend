import { StaffRequestDetail } from "src/views/request-detail";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StaffRequestDetail requestId={id} />;
}
