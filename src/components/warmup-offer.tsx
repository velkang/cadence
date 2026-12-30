import type { WarmupItem } from "@/lib/warmups";
import { IconActivity, IconArrowRight } from "./icons";

export function warmupSummary(warmups: WarmupItem[]): string {
  const seconds = warmups.reduce((total, w) => total + w.seconds, 0);
  const minutes = Math.max(1, Math.round(seconds / 60));
  return `${warmups.length} ${warmups.length === 1 ? "move" : "moves"}, about ${minutes} min`;
}

export function WarmupOffer({ warmups, onStart }: { warmups: WarmupItem[]; onStart: () => void }) {
  return (
    <button
      type="button"
      onClick={onStart}
      data-warmup-offer
      className="press flex min-h-14 w-full items-center gap-3 border border-hairline bg-card px-5 py-3 text-left text-ink hover:bg-hairline/10"
    >
      <IconActivity size={16} className="shrink-0 text-ink-2" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">Warm up first (optional)</span>
        <span className="block text-[13px] text-ink-2">{warmupSummary(warmups)}</span>
      </span>
      <IconArrowRight size={14} className="shrink-0 text-ink-2" />
    </button>
  );
}
