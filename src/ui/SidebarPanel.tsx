import { usePluginData } from "@paperclipai/plugin-sdk/ui";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
import { StatusBadge } from "@paperclipai/plugin-sdk/ui";
import type { CompanyHealthSnapshot } from "./StatusOverviewPage.js";

function healthColor(score: number): string {
  if (score >= 70) return "text-green-500";
  if (score >= 40) return "text-yellow-500";
  return "text-red-500";
}

export default function StatusSidebarPanel() {
  const host = useHostContext();
  const companyId = host?.companyId ?? "";

  const { data, loading: isLoading } = usePluginData<CompanyHealthSnapshot>("company-snapshot", { companyId });
  const s = data as CompanyHealthSnapshot | undefined;

  if (isLoading) {
    return (
      <div className="space-y-2 px-3 py-2">
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        <div className="h-8 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  if (!s) {
    return (
      <div className="px-3 py-2 text-xs text-muted-foreground">
        No status data yet.
      </div>
    );
  }

  return (
    <div className="space-y-2 px-3 py-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">Health</span>
        <span className={`text-sm font-bold ${healthColor(s.healthScore)}`}>{s.healthScore}</span>
      </div>

      <div className="grid grid-cols-2 gap-1 text-xs">
        <div className="rounded bg-muted px-2 py-1">
          <span className="text-muted-foreground">Open</span>
          <div className="font-semibold">{s.openCount}</div>
        </div>
        <div className="rounded bg-muted px-2 py-1">
          <span className="text-muted-foreground">Blocked</span>
          <div className={`font-semibold ${s.blockedCount > 0 ? "text-red-400" : ""}`}>
            {s.blockedCount}
          </div>
        </div>
      </div>

      {s.loopDetected && (
        <StatusBadge label="Loop Detected" status="error" />
      )}

      {s.blockedCount > 0 && !s.loopDetected && (
        <StatusBadge label={`${s.blockedCount} Blocked`} status="warning" />
      )}

      {s.healthScore >= 70 && s.blockedCount === 0 && !s.loopDetected && (
        <StatusBadge label="Healthy" status="ok" />
      )}
    </div>
  );
}
