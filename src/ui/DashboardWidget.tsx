import { usePluginData } from "@paperclipai/plugin-sdk/ui";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
import { StatusBadge, MetricCard } from "@paperclipai/plugin-sdk/ui";
import type { CompanyHealthSnapshot } from "./StatusOverviewPage.js";

function healthColor(score: number): string {
  if (score >= 70) return "text-green-500";
  if (score >= 40) return "text-yellow-500";
  return "text-red-500";
}

export default function StatusDashboardWidget() {
  const host = useHostContext();
  const companyId = host?.companyId ?? "";

  const { data, loading: isLoading } = usePluginData<CompanyHealthSnapshot>("company-snapshot", { companyId });
  const s = data as CompanyHealthSnapshot | undefined;

  if (isLoading) {
    return (
      <div className="space-y-2">
        <div className="h-6 w-32 animate-pulse rounded bg-muted" />
        <div className="h-16 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  if (!s) {
    return (
      <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
        No status data yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Company Health</h3>
        <div className={`text-xl font-bold ${healthColor(s.healthScore)}`}>{s.healthScore}</div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <MetricCard label="Open" value={s.openCount} />
        <MetricCard label="Blocked" value={s.blockedCount} />
      </div>

      {s.blockedCount > 0 && (
        <div className="text-xs text-yellow-400 flex items-center gap-1">
          <span>⛔</span> {s.blockedCount} blocked — prioritize unblocking
        </div>
      )}

      {s.loopDetected && (
        <div className="text-xs text-red-400 flex items-center gap-1">
          <span>⚠️</span> Loop: {s.loopAgentName} paused
        </div>
      )}

      {s.healthScore >= 70 && s.blockedCount === 0 && !s.loopDetected && (
        <div className="text-xs text-green-400 flex items-center gap-1">
          <span>✓</span> All systems healthy
        </div>
      )}
    </div>
  );
}
