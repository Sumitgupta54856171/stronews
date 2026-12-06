import type { Metadata } from "next";
import { connection } from "next/server";
import Script from "next/script";
import OnclickaFloatingBanner from "@/components/ads/onclicka-floating-banner";
import NewsDashboard from "@/components/news/news-dashboard";
import { getPublicFeed } from "@/lib/news/server";
import { getApprovedNativeBannerProviders } from "@/lib/news/native-ad-rotation";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  await connection();
  const { data } = await getPublicFeed();
  return (
    <>
      <NewsDashboard initialFeed={data} nativeBannerProviders={getApprovedNativeBannerProviders()} />
      <OnclickaFloatingBanner />
      <Script
        src="https://5gvci.com/act/files/tag.min.js?z=12428219"
        strategy="afterInteractive"
        data-cfasync="false"
        async
      />
      <Script
        src="https://ss.mrmnd.com/interstitial.js"
        strategy="afterInteractive"
        async
        data-mndintid="3f7181c0-a988-4a44-a195-7e77e450aace"
      />
    </>
  );
}
