import { ExternalLink, Sparkles } from "lucide-react";

const ADSTERRA_SMARTLINK_URL =
  "https://araplhn.org/4/62fc4de1059630b9e05922677f454b89";

interface AdsterraSmartlinkCardProps {
  className?: string;
}

export default function AdsterraSmartlinkCard({
  className = "",
}: AdsterraSmartlinkCardProps) {
  return (
    <div
      className={`rounded-lg border border-[#d5e0d8] bg-gradient-to-br from-[#f2f8f4] to-[#e4efe8] p-4 shadow-xs transition-shadow hover:shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-900">
          <Sparkles className="size-3 text-emerald-700" />
          Recommended
        </span>
        <span className="text-[9px] uppercase tracking-wider text-stone-400">
          Partner Link
        </span>
      </div>

      <p className="font-editorial mt-2 text-lg font-semibold leading-snug text-[#183e32]">
        Discover Trending Offers & Exclusive Deals
      </p>
      <p className="mt-1 text-xs text-stone-600">
        Handpicked top promotions curated for our active readers.
      </p>

      <a
        href={ADSTERRA_SMARTLINK_URL}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[#176f58] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#125946] active:scale-[0.99]"
      >
        <span>Explore Now</span>
        <ExternalLink className="size-3.5" />
      </a>
    </div>
  );
}
