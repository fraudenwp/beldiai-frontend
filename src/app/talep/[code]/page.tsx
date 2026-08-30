import { RequestTracking } from "src/views/request-tracking";

type PageProps = {
  params: Promise<{ code: string }>;
};

// `params` resolves to a Promise in this Next.js version, so the route can't
// stay a single-line pass-through -- this is the smallest shape that reads
// it. Everything past that (normalizing the code, fetching, loading/error/
// success states) lives in RequestTracking.
export default async function Page({ params }: PageProps) {
  const { code } = await params;
  return <RequestTracking trackingCode={code} />;
}
