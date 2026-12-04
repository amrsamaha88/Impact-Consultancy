import { Badge } from "@/components/ui/badge";
import { timeAgo } from "@/lib/utils";
import type { MarketData } from "@prisma/client";

export function MarketTile({ m }: { m: MarketData }) {
  const value = m.value != null ? Number(m.value) : null;
  const changePct = m.changePct != null ? Number(m.changePct) : null;
  const up = changePct != null && changePct > 0;
  const down = changePct != null && changePct < 0;

  return (
    <div className="rounded-lg border border-border bg-paper-raised p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-text-secondary">{m.label}</span>
        <Badge tone={m.mode === "LIVE" ? "opportunity" : m.mode === "DELAYED" ? "gold" : "neutral"}>
          {m.mode}
        </Badge>
      </div>
      <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text-primary">
        {value != null ? value.toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}
        {m.unit ? <span className="ml-1 text-sm font-normal text-text-muted">{m.unit}</span> : null}
      </p>
      {changePct != null ? (
        <p
          className={`mt-1 text-sm font-medium tabular-nums ${
            up ? "text-opp-600" : down ? "text-risk-600" : "text-text-muted"
          }`}
        >
          {up ? "▲" : down ? "▼" : "•"} {Math.abs(changePct).toFixed(2)}%
        </p>
      ) : null}
      <p className="mt-2 text-xs text-text-muted">Last updated {timeAgo(m.asOf)}</p>
    </div>
  );
}
