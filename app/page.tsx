import GuestRsvp from "@/components/GuestRsvp";

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ invitation?: string | string[] }>;
}) {
  return <HomeContent searchParams={searchParams} />;
}

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<{ invitation?: string | string[] }>;
}) {
  const params = await searchParams;
  const token = typeof params.invitation === "string" ? params.invitation : null;
  return <GuestRsvp token={token} />;
}
