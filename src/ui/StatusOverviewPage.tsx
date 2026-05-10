import { usePluginData, usePluginAction } from "@paperclipai/plugin-sdk/ui";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
import { MetricCard, StatusBadge, DataTable } from "@paperclipai/plugin-sdk/ui";
import { useState, useCallback } from "react";

export type BlockerInfo = {
  issueKey: string;
  title: string;
  ageDays: number;
};

export type AgentInfo = {
  name: string;
  status: string;
  lastRunAt: string | null;
};

export type CompanyHealthSnapshot = {
  companyId: string;
  companyName: string;
  issuePrefix: string;
  websiteUrl: string | null;
  healthScore: number;
  openCount: number;
  blockedCount: number;
  doneCount: number;
  activeAgents: number;
  staleAgents: number;
  loopDetected: boolean;
  loopAgentName: string | null;
  loopRuns7d: number | null;
  websiteStatus: number | null;
  topBlockers: BlockerInfo[];
  activeAgentList: AgentInfo[];
  computedAt: string;
};

function healthColor(score: number): string {
  if (score >= 70) return "text-green-500";
  if (score >= 40) return "text-yellow-500";
  return "text-red-500";
}

function healthBg(score: number): string {
  if (score >= 70) return "bg-green-500/10 border-green-500/20";
  if (score >= 40) return "bg-yellow-500/10 border-yellow-500/20";
  return "bg-red-500/10 border-red-500/20";
}

function healthEmoji(score: number): string {
  if (score >= 70) return "🟢";
  if (score >= 40) return "🟡";
  return "🔴";
}

function StatusRow({
  snapshot,
  onClick,
}: {
  snapshot: CompanyHealthSnapshot;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-lg border p-4 transition-colors hover:bg-muted/50 ${healthBg(snapshot.healthScore)}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-lg">{healthEmoji(snapshot.healthScore)}</span>
          <div>
            <div className="font-semibold">
              {snapshot.companyName}
              <span className="ml-2 text-xs text-muted-foreground">({snapshot.issuePrefix})</span>
            </div>
            <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
              <span>Open: {snapshot.openCount}</span>
              <span className={snapshot.blockedCount > 0 ? "text-red-400 font-medium" : ""}>
                Blocked: {snapshot.blockedCount}
              </span>
              <span>Done: {snapshot.doneCount}</span>
              <span>Agents: {snapshot.activeAgents} active</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {snapshot.loopDetected && (
            <StatusBadge label={`Loop: ${snapshot.loopAgentName}`} status="error" />
          )}
          <div className={`text-2xl font-bold ${healthColor(snapshot.healthScore)}`}>
            {snapshot.healthScore}
          </div>
        </div>
      </div>
      {snapshot.topBlockers.length > 0 && (
        <div className="mt-2 space-y-1 border-t border-border/50 pt-2">
          {snapshot.topBlockers.slice(0, 2).map((b) => (
            <div key={b.issueKey} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="text-red-400">⛔</span>
              <span className="font-mono text-red-300">{b.issueKey}</span>
              <span className="truncate">{b.title}</span>
              <span className="ml-auto shrink-0">{b.ageDays}d</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function StatusOverviewPage() {
  const host = useHostContext();
  const companyId = host?.companyId ?? "";
  const companyPrefix = host?.companyPrefix ?? "";

  const {
    data,
    loading: isLoading,
    refresh: refetch,
  } = usePluginData<CompanyHealthSnapshot[]>("all-snapshots", { companyId });

  const performRefreshAll = usePluginAction("refresh-all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const snapshots: CompanyHealthSnapshot[] = data ?? [];
  const sorted = [...snapshots].sort((a, b) => a.healthScore - b.healthScore);

  const totalCompanies = snapshots.length;
  const healthy = snapshots.filter((s) => s.healthScore >= 70).length;
  const warning = snapshots.filter((s) => s.healthScore >= 40 && s.healthScore < 70).length;
  const critical = snapshots.filter((s) => s.healthScore < 40).length;
  const totalBlocked = snapshots.reduce((sum, s) => sum + s.blockedCount, 0);
  const loops = snapshots.filter((s) => s.loopDetected).length;

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await performRefreshAll({});
      refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [performRefreshAll, refetch]);

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Cross-Company Health</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing || isRefreshing}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            {isRefreshing || isRefreshing ? "Refreshing…" : "Refresh All"}
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <MetricCard label="Companies" value={totalCompanies} />
        <MetricCard
          label="Healthy"
          value={healthy}
          trend={{ direction: healthy === totalCompanies ? "up" : "flat" }}
        />
        <MetricCard label="Warning" value={warning} />
        <MetricCard label="Critical" value={critical} />
      </div>

      {loops > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          <span>⚠️</span>
          {loops} agent{loops > 1 ? "s" : ""} detected in run loops and auto-paused. Review immediately.
        </div>
      )}

      {totalBlocked > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-400">
          <span>⛔</span>
          {totalBlocked} blocked issues across all companies. Agents should prioritize unblocking.
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="rounded-lg border border-border p-8 text-center text-muted-foreground">
          No company status data yet. Click Refresh to compute.
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((snapshot) => (
            <StatusRow
              key={snapshot.companyId}
              snapshot={snapshot}
              onClick={() => {
                // Navigate to company page
                const prefix = snapshot.issuePrefix || companyPrefix;
                if (prefix) {
                  window.location.href = `/${prefix}/plugins/${PLUGIN_ID}`;
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const PLUGIN_ID = "paperclip.company-status";
