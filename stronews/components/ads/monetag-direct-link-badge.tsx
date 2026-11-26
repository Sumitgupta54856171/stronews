import { ExternalLink, Flame } from "lucide-react";

const MONETAG_DIRECT_LINK = "https://uplcm.com/4/12240743";

interface MonetagDirectLinkBadgeProps {
  className?: string;
}

export default function MonetagDirectLinkBadge({
  className = "",
}: MonetagDirectLinkBadgeProps) {
  return (
    <div
      className={`flex items-center justify-between rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 px-3.5 py-2.5 shadow-xs transition hover:border-amber-300 ${className}`}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-6 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs">
          <Flame className="size-3.5" />
        </span>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className="text-xs font-semibold text-stone-900">
            Featured Pick:
          </span>
          <span className="text-[11px] text-stone-600">
            Exclusive deals, special offers & verified smart recommendations.
          </span>
        </div>
      </div>
      <a
        href={MONETAG_DIRECT_LINK}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="inline-flex shrink-0 items-center gap-1 rounded bg-stone-900 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-stone-800 active:scale-95"
      >
        <span>View Offer</span>
        <ExternalLink className="size-3" />
      </a>
    </div>
  );
}
