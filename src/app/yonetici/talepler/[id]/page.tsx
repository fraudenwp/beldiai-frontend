import { AdminRequestDetail } from "src/views/request-detail";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminRequestDetail requestId={id} />;
}
