import type { Metadata } from "next";
import { connection } from "next/server";
import NewsDashboard from "@/components/news/news-dashboard";
import { getPublicFeed } from "@/lib/news/server";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  await connection();
  const { data } = await getPublicFeed();
  return <NewsDashboard initialFeed={data} />;
}
