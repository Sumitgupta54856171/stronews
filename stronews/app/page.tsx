import type { Metadata } from "next";
import AdsterraSocialBar from "@/components/ads/adsterra-social-bar";
import HilltopDesktopVideoAd from "@/components/ads/hilltop-desktop-video-ad";
import NewsDashboard from "@/components/news/news-dashboard";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <HilltopDesktopVideoAd />
      <AdsterraSocialBar />
      <NewsDashboard />
    </>
  );
}
