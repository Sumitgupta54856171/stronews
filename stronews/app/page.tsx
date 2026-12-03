import type { Metadata } from "next";
import { connection } from "next/server";
import Script from "next/script";
import NewsDashboard from "@/components/news/news-dashboard";
import { getPublicFeed } from "@/lib/news/server";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  await connection();
  const { data } = await getPublicFeed();
  return (
    <>
      <NewsDashboard initialFeed={data} />
      <Script
        src="https://ss.mrmnd.com/interstitial.js"
        strategy="afterInteractive"
        async
        data-mndintid="3f7181c0-a988-4a44-a195-7e77e450aace"
      />
    </>
  );
}
