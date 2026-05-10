// src/ui/StatusOverviewPage.tsx
import { usePluginData, usePluginAction } from "@paperclipai/plugin-sdk/ui";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
import { MetricCard, StatusBadge } from "@paperclipai/plugin-sdk/ui";
import { useState, useCallback } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function healthColor(score) {
  if (score >= 70) return "text-green-500";
  if (score >= 40) return "text-yellow-500";
  return "text-red-500";
}
function healthBg(score) {
  if (score >= 70) return "bg-green-500/10 border-green-500/20";
  if (score >= 40) return "bg-yellow-500/10 border-yellow-500/20";
  return "bg-red-500/10 border-red-500/20";
}
function healthEmoji(score) {
  if (score >= 70) return "\u{1F7E2}";
  if (score >= 40) return "\u{1F7E1}";
  return "\u{1F534}";
}
function StatusRow({
  snapshot,
  onClick
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      onClick,
      className: `cursor-pointer rounded-lg border p-4 transition-colors hover:bg-muted/50 ${healthBg(snapshot.healthScore)}`,
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsx("span", { className: "text-lg", children: healthEmoji(snapshot.healthScore) }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("div", { className: "font-semibold", children: [
                snapshot.companyName,
                /* @__PURE__ */ jsxs("span", { className: "ml-2 text-xs text-muted-foreground", children: [
                  "(",
                  snapshot.issuePrefix,
                  ")"
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-0.5 flex items-center gap-3 text-xs text-muted-foreground", children: [
                /* @__PURE__ */ jsxs("span", { children: [
                  "Open: ",
                  snapshot.openCount
                ] }),
                /* @__PURE__ */ jsxs("span", { className: snapshot.blockedCount > 0 ? "text-red-400 font-medium" : "", children: [
                  "Blocked: ",
                  snapshot.blockedCount
                ] }),
                /* @__PURE__ */ jsxs("span", { children: [
                  "Done: ",
                  snapshot.doneCount
                ] }),
                /* @__PURE__ */ jsxs("span", { children: [
                  "Agents: ",
                  snapshot.activeAgents,
                  " active"
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
            snapshot.loopDetected && /* @__PURE__ */ jsx(StatusBadge, { label: `Loop: ${snapshot.loopAgentName}`, status: "error" }),
            /* @__PURE__ */ jsx("div", { className: `text-2xl font-bold ${healthColor(snapshot.healthScore)}`, children: snapshot.healthScore })
          ] })
        ] }),
        snapshot.topBlockers.length > 0 && /* @__PURE__ */ jsx("div", { className: "mt-2 space-y-1 border-t border-border/50 pt-2", children: snapshot.topBlockers.slice(0, 2).map((b) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsx("span", { className: "text-red-400", children: "\u26D4" }),
          /* @__PURE__ */ jsx("span", { className: "font-mono text-red-300", children: b.issueKey }),
          /* @__PURE__ */ jsx("span", { className: "truncate", children: b.title }),
          /* @__PURE__ */ jsxs("span", { className: "ml-auto shrink-0", children: [
            b.ageDays,
            "d"
          ] })
        ] }, b.issueKey)) })
      ]
    }
  );
}
function StatusOverviewPage() {
  const host = useHostContext();
  const companyId = host?.companyId ?? "";
  const companyPrefix = host?.companyPrefix ?? "";
  const {
    data,
    loading: isLoading,
    refresh: refetch
  } = usePluginData("all-snapshots", { companyId });
  const performRefreshAll = usePluginAction("refresh-all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const snapshots = data ?? [];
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
  return /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-5xl p-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-6 flex items-center justify-between", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-2xl font-bold", children: "Cross-Company Health" }),
      /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsx(
        "button",
        {
          onClick: handleRefresh,
          disabled: isRefreshing || isRefreshing,
          className: "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50",
          children: isRefreshing || isRefreshing ? "Refreshing\u2026" : "Refresh All"
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4", children: [
      /* @__PURE__ */ jsx(MetricCard, { label: "Companies", value: totalCompanies }),
      /* @__PURE__ */ jsx(
        MetricCard,
        {
          label: "Healthy",
          value: healthy,
          trend: { direction: healthy === totalCompanies ? "up" : "flat" }
        }
      ),
      /* @__PURE__ */ jsx(MetricCard, { label: "Warning", value: warning }),
      /* @__PURE__ */ jsx(MetricCard, { label: "Critical", value: critical })
    ] }),
    loops > 0 && /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400", children: [
      /* @__PURE__ */ jsx("span", { children: "\u26A0\uFE0F" }),
      loops,
      " agent",
      loops > 1 ? "s" : "",
      " detected in run loops and auto-paused. Review immediately."
    ] }),
    totalBlocked > 0 && /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-400", children: [
      /* @__PURE__ */ jsx("span", { children: "\u26D4" }),
      totalBlocked,
      " blocked issues across all companies. Agents should prioritize unblocking."
    ] }),
    isLoading ? /* @__PURE__ */ jsx("div", { className: "space-y-3", children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ jsx("div", { className: "h-24 animate-pulse rounded-lg bg-muted" }, i)) }) : sorted.length === 0 ? /* @__PURE__ */ jsx("div", { className: "rounded-lg border border-border p-8 text-center text-muted-foreground", children: "No company status data yet. Click Refresh to compute." }) : /* @__PURE__ */ jsx("div", { className: "space-y-3", children: sorted.map((snapshot) => /* @__PURE__ */ jsx(
      StatusRow,
      {
        snapshot,
        onClick: () => {
          const prefix = snapshot.issuePrefix || companyPrefix;
          if (prefix) {
            window.location.href = `/${prefix}/plugins/${PLUGIN_ID}`;
          }
        }
      },
      snapshot.companyId
    )) })
  ] });
}
var PLUGIN_ID = "paperclip.company-status";

// src/ui/CompanyStatusPage.tsx
import { usePluginData as usePluginData2, usePluginAction as usePluginAction2 } from "@paperclipai/plugin-sdk/ui";
import { useHostContext as useHostContext2 } from "@paperclipai/plugin-sdk/ui";
import { MetricCard as MetricCard2, StatusBadge as StatusBadge2, DataTable as DataTable2, TimeseriesChart } from "@paperclipai/plugin-sdk/ui";
import { useState as useState2, useCallback as useCallback2 } from "react";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function healthColor2(score) {
  if (score >= 70) return "text-green-500";
  if (score >= 40) return "text-yellow-500";
  return "text-red-500";
}
function healthBg2(score) {
  if (score >= 70) return "bg-green-500/10 border-green-500/20";
  if (score >= 40) return "bg-yellow-500/10 border-yellow-500/20";
  return "bg-red-500/10 border-red-500/20";
}
function healthLabel(score) {
  if (score >= 70) return "Healthy";
  if (score >= 40) return "Warning";
  return "Critical";
}
function CompanyStatusPage() {
  const host = useHostContext2();
  const companyId = host?.companyId ?? "";
  const {
    data: snapshot,
    loading: isLoading,
    refresh: refetch
  } = usePluginData2("company-snapshot", { companyId });
  const {
    data: history
  } = usePluginData2("snapshot-history", { companyId });
  const performRefresh = usePluginAction2("refresh");
  const [isRefreshing, setIsRefreshing] = useState2(false);
  const s = snapshot;
  const hist = history ?? [];
  const [selectedTab, setSelectedTab] = useState2("overview");
  const handleRefresh = useCallback2(async () => {
    setIsRefreshing(true);
    try {
      await performRefresh({ companyId });
      refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [performRefresh, refetch, companyId]);
  if (isLoading) {
    return /* @__PURE__ */ jsxs2("div", { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ jsx2("div", { className: "h-8 w-48 animate-pulse rounded bg-muted" }),
      /* @__PURE__ */ jsx2("div", { className: "grid grid-cols-4 gap-4", children: Array.from({ length: 4 }).map((_, i) => /* @__PURE__ */ jsx2("div", { className: "h-24 animate-pulse rounded-lg bg-muted" }, i)) })
    ] });
  }
  if (!s) {
    return /* @__PURE__ */ jsx2("div", { className: "p-6", children: /* @__PURE__ */ jsxs2("div", { className: "rounded-lg border border-border p-8 text-center text-muted-foreground", children: [
      "No status data for this company yet.",
      /* @__PURE__ */ jsx2("div", { className: "mt-4", children: /* @__PURE__ */ jsx2(
        "button",
        {
          onClick: handleRefresh,
          className: "inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted",
          children: "Compute Now"
        }
      ) })
    ] }) });
  }
  const chartData = hist.slice(0, 20).reverse().map((h) => ({
    timestamp: h.computedAt,
    value: h.healthScore,
    label: h.computedAt
  }));
  return /* @__PURE__ */ jsxs2("div", { className: "p-6 max-w-5xl mx-auto", children: [
    /* @__PURE__ */ jsxs2("div", { className: "mb-6 flex items-center justify-between", children: [
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx2("h1", { className: "text-2xl font-bold", children: s.companyName }),
        /* @__PURE__ */ jsxs2("p", { className: "text-sm text-muted-foreground", children: [
          "Last computed: ",
          new Date(s.computedAt).toLocaleString()
        ] })
      ] }),
      /* @__PURE__ */ jsxs2("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsx2("div", { className: `text-3xl font-bold ${healthColor2(s.healthScore)}`, children: s.healthScore }),
        /* @__PURE__ */ jsx2(StatusBadge2, { label: healthLabel(s.healthScore), status: s.healthScore >= 70 ? "ok" : s.healthScore >= 40 ? "warning" : "error" }),
        /* @__PURE__ */ jsx2(
          "button",
          {
            onClick: handleRefresh,
            disabled: isRefreshing,
            className: "ml-2 inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50",
            children: isRefreshing ? "Refreshing\u2026" : "Refresh"
          }
        )
      ] })
    ] }),
    s.loopDetected && /* @__PURE__ */ jsxs2("div", { className: "mb-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400", children: [
      /* @__PURE__ */ jsx2("span", { children: "\u26A0\uFE0F" }),
      "Loop detected: ",
      /* @__PURE__ */ jsx2("strong", { children: s.loopAgentName }),
      " has ",
      s.loopRuns7d,
      " runs in 7 days and was auto-paused."
    ] }),
    /* @__PURE__ */ jsxs2("div", { className: "mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4", children: [
      /* @__PURE__ */ jsx2(MetricCard2, { label: "Health Score", value: s.healthScore, unit: "/100" }),
      /* @__PURE__ */ jsx2(MetricCard2, { label: "Open Issues", value: s.openCount }),
      /* @__PURE__ */ jsx2(MetricCard2, { label: "Blocked", value: s.blockedCount }),
      /* @__PURE__ */ jsx2(MetricCard2, { label: "Active Agents", value: s.activeAgents })
    ] }),
    chartData.length > 1 && /* @__PURE__ */ jsx2("div", { className: "mb-6", children: /* @__PURE__ */ jsx2(
      TimeseriesChart,
      {
        data: chartData,
        title: "Health Score History",
        yLabel: "Score",
        height: 200
      }
    ) }),
    /* @__PURE__ */ jsx2("div", { className: "mb-4 flex gap-2 border-b border-border", children: ["overview", "agents", "blockers"].map((tab) => /* @__PURE__ */ jsx2(
      "button",
      {
        onClick: () => setSelectedTab(tab),
        className: `px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${selectedTab === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`,
        children: tab
      },
      tab
    )) }),
    selectedTab === "overview" && /* @__PURE__ */ jsxs2("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxs2("div", { className: `rounded-lg border p-4 ${healthBg2(s.healthScore)}`, children: [
        /* @__PURE__ */ jsx2("h3", { className: "font-semibold mb-2", children: "Top Blockers" }),
        s.topBlockers.length === 0 ? /* @__PURE__ */ jsx2("p", { className: "text-sm text-muted-foreground", children: "No blocked issues \u2014 great work!" }) : /* @__PURE__ */ jsx2("div", { className: "space-y-2", children: s.topBlockers.map((b) => /* @__PURE__ */ jsxs2("div", { className: "flex items-center gap-3 text-sm", children: [
          /* @__PURE__ */ jsx2("span", { className: "text-red-400", children: "\u26D4" }),
          /* @__PURE__ */ jsx2("span", { className: "font-mono text-red-300", children: b.issueKey }),
          /* @__PURE__ */ jsx2("span", { className: "flex-1 truncate", children: b.title }),
          /* @__PURE__ */ jsxs2("span", { className: "text-muted-foreground", children: [
            b.ageDays,
            "d"
          ] })
        ] }, b.issueKey)) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { className: "rounded-lg border p-4", children: [
        /* @__PURE__ */ jsx2("h3", { className: "font-semibold mb-2", children: "Agent Activity" }),
        s.activeAgentList.length === 0 ? /* @__PURE__ */ jsx2("p", { className: "text-sm text-muted-foreground", children: "No agents configured." }) : /* @__PURE__ */ jsx2(
          DataTable2,
          {
            columns: [
              { key: "name", header: "Name" },
              { key: "status", header: "Status" },
              { key: "lastRunAt", header: "Last Run" }
            ],
            rows: s.activeAgentList.map((a, idx) => ({
              id: idx,
              name: a.name,
              status: a.status,
              lastRunAt: a.lastRunAt ? new Date(a.lastRunAt).toLocaleString() : "Never"
            })),
            emptyMessage: "No agent data"
          }
        )
      ] })
    ] }),
    selectedTab === "agents" && /* @__PURE__ */ jsxs2("div", { className: "rounded-lg border p-4", children: [
      /* @__PURE__ */ jsx2("h3", { className: "font-semibold mb-3", children: "All Agents" }),
      /* @__PURE__ */ jsx2(
        DataTable2,
        {
          columns: [
            { key: "name", header: "Name" },
            { key: "status", header: "Status" },
            { key: "lastRunAt", header: "Last Run" }
          ],
          rows: s.activeAgentList.map((a, idx) => ({
            id: idx,
            name: a.name,
            status: /* @__PURE__ */ jsx2(
              "span",
              {
                className: `inline-flex rounded px-2 py-0.5 text-xs font-medium ${a.status === "running" ? "bg-blue-500/10 text-blue-400" : a.status === "idle" ? "bg-green-500/10 text-green-400" : a.status === "paused" ? "bg-amber-500/10 text-amber-400" : "bg-muted text-muted-foreground"}`,
                children: a.status
              }
            ),
            lastRunAt: a.lastRunAt ? new Date(a.lastRunAt).toLocaleString() : "Never"
          })),
          emptyMessage: "No agents"
        }
      )
    ] }),
    selectedTab === "blockers" && /* @__PURE__ */ jsxs2("div", { className: "rounded-lg border p-4", children: [
      /* @__PURE__ */ jsx2("h3", { className: "font-semibold mb-3", children: "Blocked Issues" }),
      s.topBlockers.length === 0 ? /* @__PURE__ */ jsx2("p", { className: "text-sm text-muted-foreground", children: "No blocked issues \u2014 great work!" }) : /* @__PURE__ */ jsx2(
        DataTable2,
        {
          columns: [
            { key: "issueKey", header: "Key" },
            { key: "title", header: "Title" },
            { key: "ageDays", header: "Age (days)" }
          ],
          rows: s.topBlockers.map((b, idx) => ({
            id: idx,
            issueKey: b.issueKey,
            title: b.title,
            ageDays: b.ageDays
          })),
          emptyMessage: "No blocked issues"
        }
      )
    ] })
  ] });
}

// src/ui/DashboardWidget.tsx
import { usePluginData as usePluginData3 } from "@paperclipai/plugin-sdk/ui";
import { useHostContext as useHostContext3 } from "@paperclipai/plugin-sdk/ui";
import { MetricCard as MetricCard3 } from "@paperclipai/plugin-sdk/ui";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
function healthColor3(score) {
  if (score >= 70) return "text-green-500";
  if (score >= 40) return "text-yellow-500";
  return "text-red-500";
}
function StatusDashboardWidget() {
  const host = useHostContext3();
  const companyId = host?.companyId ?? "";
  const { data, loading: isLoading } = usePluginData3("company-snapshot", { companyId });
  const s = data;
  if (isLoading) {
    return /* @__PURE__ */ jsxs3("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsx3("div", { className: "h-6 w-32 animate-pulse rounded bg-muted" }),
      /* @__PURE__ */ jsx3("div", { className: "h-16 animate-pulse rounded bg-muted" })
    ] });
  }
  if (!s) {
    return /* @__PURE__ */ jsx3("div", { className: "rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground", children: "No status data yet." });
  }
  return /* @__PURE__ */ jsxs3("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxs3("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsx3("h3", { className: "font-semibold text-sm", children: "Company Health" }),
      /* @__PURE__ */ jsx3("div", { className: `text-xl font-bold ${healthColor3(s.healthScore)}`, children: s.healthScore })
    ] }),
    /* @__PURE__ */ jsxs3("div", { className: "grid grid-cols-2 gap-2", children: [
      /* @__PURE__ */ jsx3(MetricCard3, { label: "Open", value: s.openCount }),
      /* @__PURE__ */ jsx3(MetricCard3, { label: "Blocked", value: s.blockedCount })
    ] }),
    s.blockedCount > 0 && /* @__PURE__ */ jsxs3("div", { className: "text-xs text-yellow-400 flex items-center gap-1", children: [
      /* @__PURE__ */ jsx3("span", { children: "\u26D4" }),
      " ",
      s.blockedCount,
      " blocked \u2014 prioritize unblocking"
    ] }),
    s.loopDetected && /* @__PURE__ */ jsxs3("div", { className: "text-xs text-red-400 flex items-center gap-1", children: [
      /* @__PURE__ */ jsx3("span", { children: "\u26A0\uFE0F" }),
      " Loop: ",
      s.loopAgentName,
      " paused"
    ] }),
    s.healthScore >= 70 && s.blockedCount === 0 && !s.loopDetected && /* @__PURE__ */ jsxs3("div", { className: "text-xs text-green-400 flex items-center gap-1", children: [
      /* @__PURE__ */ jsx3("span", { children: "\u2713" }),
      " All systems healthy"
    ] })
  ] });
}

// src/ui/SidebarItem.tsx
import { useHostContext as useHostContext4 } from "@paperclipai/plugin-sdk/ui";
import { jsx as jsx4, jsxs as jsxs4 } from "react/jsx-runtime";
function StatusSidebarItem() {
  const host = useHostContext4();
  const companyPrefix = host?.companyPrefix ?? "";
  const href = companyPrefix ? `/${companyPrefix}/plugins/paperclip.company-status` : `/plugins/paperclip.company-status`;
  return /* @__PURE__ */ jsxs4(
    "a",
    {
      href,
      className: "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
      children: [
        /* @__PURE__ */ jsx4("span", { className: "text-base", children: "\u{1F4CA}" }),
        "Status"
      ]
    }
  );
}

// src/ui/SidebarPanel.tsx
import { usePluginData as usePluginData4 } from "@paperclipai/plugin-sdk/ui";
import { useHostContext as useHostContext5 } from "@paperclipai/plugin-sdk/ui";
import { StatusBadge as StatusBadge4 } from "@paperclipai/plugin-sdk/ui";
import { jsx as jsx5, jsxs as jsxs5 } from "react/jsx-runtime";
function healthColor4(score) {
  if (score >= 70) return "text-green-500";
  if (score >= 40) return "text-yellow-500";
  return "text-red-500";
}
function StatusSidebarPanel() {
  const host = useHostContext5();
  const companyId = host?.companyId ?? "";
  const { data, loading: isLoading } = usePluginData4("company-snapshot", { companyId });
  const s = data;
  if (isLoading) {
    return /* @__PURE__ */ jsxs5("div", { className: "space-y-2 px-3 py-2", children: [
      /* @__PURE__ */ jsx5("div", { className: "h-4 w-24 animate-pulse rounded bg-muted" }),
      /* @__PURE__ */ jsx5("div", { className: "h-8 animate-pulse rounded bg-muted" })
    ] });
  }
  if (!s) {
    return /* @__PURE__ */ jsx5("div", { className: "px-3 py-2 text-xs text-muted-foreground", children: "No status data yet." });
  }
  return /* @__PURE__ */ jsxs5("div", { className: "space-y-2 px-3 py-2", children: [
    /* @__PURE__ */ jsxs5("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsx5("span", { className: "text-xs font-medium text-muted-foreground", children: "Health" }),
      /* @__PURE__ */ jsx5("span", { className: `text-sm font-bold ${healthColor4(s.healthScore)}`, children: s.healthScore })
    ] }),
    /* @__PURE__ */ jsxs5("div", { className: "grid grid-cols-2 gap-1 text-xs", children: [
      /* @__PURE__ */ jsxs5("div", { className: "rounded bg-muted px-2 py-1", children: [
        /* @__PURE__ */ jsx5("span", { className: "text-muted-foreground", children: "Open" }),
        /* @__PURE__ */ jsx5("div", { className: "font-semibold", children: s.openCount })
      ] }),
      /* @__PURE__ */ jsxs5("div", { className: "rounded bg-muted px-2 py-1", children: [
        /* @__PURE__ */ jsx5("span", { className: "text-muted-foreground", children: "Blocked" }),
        /* @__PURE__ */ jsx5("div", { className: `font-semibold ${s.blockedCount > 0 ? "text-red-400" : ""}`, children: s.blockedCount })
      ] })
    ] }),
    s.loopDetected && /* @__PURE__ */ jsx5(StatusBadge4, { label: "Loop Detected", status: "error" }),
    s.blockedCount > 0 && !s.loopDetected && /* @__PURE__ */ jsx5(StatusBadge4, { label: `${s.blockedCount} Blocked`, status: "warning" }),
    s.healthScore >= 70 && s.blockedCount === 0 && !s.loopDetected && /* @__PURE__ */ jsx5(StatusBadge4, { label: "Healthy", status: "ok" })
  ] });
}
export {
  CompanyStatusPage,
  StatusDashboardWidget,
  StatusOverviewPage,
  StatusSidebarItem,
  StatusSidebarPanel
};
//# sourceMappingURL=index.js.map
