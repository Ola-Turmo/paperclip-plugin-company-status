import { usePluginData, usePluginAction } from "@paperclipai/plugin-sdk/ui";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
import { MetricCard, StatusBadge, DataTable, TimeseriesChart } from "@paperclipai/plugin-sdk/ui";
import { useState, useCallback } from "react";
import type { CompanyHealthSnapshot, BlockerInfo, AgentInfo } from "./StatusOverviewPage.js";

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

function healthLabel(score: number): string {
  if (score >= 70) return "Healthy";
  if (score >= 40) return "Warning";
  return "Critical";
}

export default function CompanyStatusPage() {
  const host = useHostContext();
  const companyId = host?.companyId ?? "";

  const {
    data: snapshot,
    loading: isLoading,
    refresh: refetch,
  } = usePluginData<CompanyHealthSnapshot>("company-snapshot", { companyId });

  const {
    data: history,
  } = usePluginData<CompanyHealthSnapshot[]>("snapshot-history", { companyId });

  const performRefresh = usePluginAction("refresh");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const s = snapshot as CompanyHealthSnapshot | undefined;
  const hist = (history as CompanyHealthSnapshot[] | undefined) ?? [];

  const [selectedTab, setSelectedTab] = useState<"overview" | "agents" | "blockers">("overview");

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await performRefresh({ companyId });
      refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [performRefresh, refetch, companyId]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (!s) {
    return (
      <div className="p-6">
        <div className="rounded-lg border border-border p-8 text-center text-muted-foreground">
          No status data for this company yet.
          <div className="mt-4">
            <button
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Compute Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  const chartData = hist
    .slice(0, 20)
    .reverse()
    .map((h) => ({
      timestamp: h.computedAt,
      value: h.healthScore,
      label: h.computedAt,
    }));

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{s.companyName}</h1>
          <p className="text-sm text-muted-foreground">
            Last computed: {new Date(s.computedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`text-3xl font-bold ${healthColor(s.healthScore)}`}>
            {s.healthScore}
          </div>
          <StatusBadge label={healthLabel(s.healthScore)} status={s.healthScore >= 70 ? "ok" : s.healthScore >= 40 ? "warning" : "error"} />
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="ml-2 inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            {isRefreshing ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {s.loopDetected && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          <span>⚠️</span>
          Loop detected: <strong>{s.loopAgentName}</strong> has {s.loopRuns7d} runs in 7 days and was auto-paused.
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <MetricCard label="Health Score" value={s.healthScore} unit="/100" />
        <MetricCard label="Open Issues" value={s.openCount} />
        <MetricCard label="Blocked" value={s.blockedCount} />
        <MetricCard label="Active Agents" value={s.activeAgents} />
      </div>

      {chartData.length > 1 && (
        <div className="mb-6">
          <TimeseriesChart
            data={chartData}
            title="Health Score History"
            yLabel="Score"
            height={200}
          />
        </div>
      )}

      <div className="mb-4 flex gap-2 border-b border-border">
        {(["overview", "agents", "blockers"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedTab(tab)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
              selectedTab === tab
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {selectedTab === "overview" && (
        <div className="space-y-4">
          <div className={`rounded-lg border p-4 ${healthBg(s.healthScore)}`}>
            <h3 className="font-semibold mb-2">Top Blockers</h3>
            {s.topBlockers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No blocked issues — great work!</p>
            ) : (
              <div className="space-y-2">
                {s.topBlockers.map((b: BlockerInfo) => (
                  <div key={b.issueKey} className="flex items-center gap-3 text-sm">
                    <span className="text-red-400">⛔</span>
                    <span className="font-mono text-red-300">{b.issueKey}</span>
                    <span className="flex-1 truncate">{b.title}</span>
                    <span className="text-muted-foreground">{b.ageDays}d</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border p-4">
            <h3 className="font-semibold mb-2">Agent Activity</h3>
            {s.activeAgentList.length === 0 ? (
              <p className="text-sm text-muted-foreground">No agents configured.</p>
            ) : (
              <DataTable
                columns={[
                  { key: "name", header: "Name" },
                  { key: "status", header: "Status" },
                  { key: "lastRunAt", header: "Last Run" },
                ]}
                rows={s.activeAgentList.map((a: AgentInfo, idx: number) => ({
                  id: idx,
                  name: a.name,
                  status: a.status,
                  lastRunAt: a.lastRunAt
                    ? new Date(a.lastRunAt).toLocaleString()
                    : "Never",
                }))}
                emptyMessage="No agent data"
              />
            )}
          </div>
        </div>
      )}

      {selectedTab === "agents" && (
        <div className="rounded-lg border p-4">
          <h3 className="font-semibold mb-3">All Agents</h3>
          <DataTable
            columns={[
              { key: "name", header: "Name" },
              { key: "status", header: "Status" },
              { key: "lastRunAt", header: "Last Run" },
            ]}
            rows={s.activeAgentList.map((a: AgentInfo, idx: number) => ({
              id: idx,
              name: a.name,
              status: (
                <span
                  className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                    a.status === "running"
                      ? "bg-blue-500/10 text-blue-400"
                      : a.status === "idle"
                      ? "bg-green-500/10 text-green-400"
                      : a.status === "paused"
                      ? "bg-amber-500/10 text-amber-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {a.status}
                </span>
              ),
              lastRunAt: a.lastRunAt
                ? new Date(a.lastRunAt).toLocaleString()
                : "Never",
            }))}
            emptyMessage="No agents"
          />
        </div>
      )}

      {selectedTab === "blockers" && (
        <div className="rounded-lg border p-4">
          <h3 className="font-semibold mb-3">Blocked Issues</h3>
          {s.topBlockers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No blocked issues — great work!</p>
          ) : (
            <DataTable
              columns={[
                { key: "issueKey", header: "Key" },
                { key: "title", header: "Title" },
                { key: "ageDays", header: "Age (days)" },
              ]}
              rows={s.topBlockers.map((b: BlockerInfo, idx: number) => ({
                id: idx,
                issueKey: b.issueKey,
                title: b.title,
                ageDays: b.ageDays,
              }))}
              emptyMessage="No blocked issues"
            />
          )}
        </div>
      )}
    </div>
  );
}
