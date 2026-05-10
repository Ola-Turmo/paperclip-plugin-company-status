import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { usePluginData, usePluginAction } from "@paperclipai/plugin-sdk/ui";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
import { MetricCard, StatusBadge, DataTable, TimeseriesChart } from "@paperclipai/plugin-sdk/ui";
import { useState, useCallback } from "react";
function healthColor(score) {
    if (score >= 70)
        return "text-green-500";
    if (score >= 40)
        return "text-yellow-500";
    return "text-red-500";
}
function healthBg(score) {
    if (score >= 70)
        return "bg-green-500/10 border-green-500/20";
    if (score >= 40)
        return "bg-yellow-500/10 border-yellow-500/20";
    return "bg-red-500/10 border-red-500/20";
}
function healthLabel(score) {
    if (score >= 70)
        return "Healthy";
    if (score >= 40)
        return "Warning";
    return "Critical";
}
export default function CompanyStatusPage() {
    const host = useHostContext();
    const companyId = host?.companyId ?? "";
    const { data: snapshot, loading: isLoading, refresh: refetch, } = usePluginData("company-snapshot", { companyId });
    const { data: history, } = usePluginData("snapshot-history", { companyId });
    const performRefresh = usePluginAction("refresh");
    const [isRefreshing, setIsRefreshing] = useState(false);
    const s = snapshot;
    const hist = history ?? [];
    const [selectedTab, setSelectedTab] = useState("overview");
    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true);
        try {
            await performRefresh({ companyId });
            refetch();
        }
        finally {
            setIsRefreshing(false);
        }
    }, [performRefresh, refetch, companyId]);
    if (isLoading) {
        return (_jsxs("div", { className: "p-6 space-y-4", children: [_jsx("div", { className: "h-8 w-48 animate-pulse rounded bg-muted" }), _jsx("div", { className: "grid grid-cols-4 gap-4", children: Array.from({ length: 4 }).map((_, i) => (_jsx("div", { className: "h-24 animate-pulse rounded-lg bg-muted" }, i))) })] }));
    }
    if (!s) {
        return (_jsx("div", { className: "p-6", children: _jsxs("div", { className: "rounded-lg border border-border p-8 text-center text-muted-foreground", children: ["No status data for this company yet.", _jsx("div", { className: "mt-4", children: _jsx("button", { onClick: handleRefresh, className: "inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted", children: "Compute Now" }) })] }) }));
    }
    const chartData = hist
        .slice(0, 20)
        .reverse()
        .map((h) => ({
        timestamp: h.computedAt,
        value: h.healthScore,
        label: h.computedAt,
    }));
    return (_jsxs("div", { className: "p-6 max-w-5xl mx-auto", children: [_jsxs("div", { className: "mb-6 flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold", children: s.companyName }), _jsxs("p", { className: "text-sm text-muted-foreground", children: ["Last computed: ", new Date(s.computedAt).toLocaleString()] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: `text-3xl font-bold ${healthColor(s.healthScore)}`, children: s.healthScore }), _jsx(StatusBadge, { label: healthLabel(s.healthScore), status: s.healthScore >= 70 ? "ok" : s.healthScore >= 40 ? "warning" : "error" }), _jsx("button", { onClick: handleRefresh, disabled: isRefreshing, className: "ml-2 inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50", children: isRefreshing ? "Refreshing…" : "Refresh" })] })] }), s.loopDetected && (_jsxs("div", { className: "mb-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400", children: [_jsx("span", { children: "\u26A0\uFE0F" }), "Loop detected: ", _jsx("strong", { children: s.loopAgentName }), " has ", s.loopRuns7d, " runs in 7 days and was auto-paused."] })), _jsxs("div", { className: "mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4", children: [_jsx(MetricCard, { label: "Health Score", value: s.healthScore, unit: "/100" }), _jsx(MetricCard, { label: "Open Issues", value: s.openCount }), _jsx(MetricCard, { label: "Blocked", value: s.blockedCount }), _jsx(MetricCard, { label: "Active Agents", value: s.activeAgents })] }), chartData.length > 1 && (_jsx("div", { className: "mb-6", children: _jsx(TimeseriesChart, { data: chartData, title: "Health Score History", yLabel: "Score", height: 200 }) })), _jsx("div", { className: "mb-4 flex gap-2 border-b border-border", children: ["overview", "agents", "blockers"].map((tab) => (_jsx("button", { onClick: () => setSelectedTab(tab), className: `px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${selectedTab === tab
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"}`, children: tab }, tab))) }), selectedTab === "overview" && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: `rounded-lg border p-4 ${healthBg(s.healthScore)}`, children: [_jsx("h3", { className: "font-semibold mb-2", children: "Top Blockers" }), s.topBlockers.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No blocked issues \u2014 great work!" })) : (_jsx("div", { className: "space-y-2", children: s.topBlockers.map((b) => (_jsxs("div", { className: "flex items-center gap-3 text-sm", children: [_jsx("span", { className: "text-red-400", children: "\u26D4" }), _jsx("span", { className: "font-mono text-red-300", children: b.issueKey }), _jsx("span", { className: "flex-1 truncate", children: b.title }), _jsxs("span", { className: "text-muted-foreground", children: [b.ageDays, "d"] })] }, b.issueKey))) }))] }), _jsxs("div", { className: "rounded-lg border p-4", children: [_jsx("h3", { className: "font-semibold mb-2", children: "Agent Activity" }), s.activeAgentList.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No agents configured." })) : (_jsx(DataTable, { columns: [
                                    { key: "name", header: "Name" },
                                    { key: "status", header: "Status" },
                                    { key: "lastRunAt", header: "Last Run" },
                                ], rows: s.activeAgentList.map((a, idx) => ({
                                    id: idx,
                                    name: a.name,
                                    status: a.status,
                                    lastRunAt: a.lastRunAt
                                        ? new Date(a.lastRunAt).toLocaleString()
                                        : "Never",
                                })), emptyMessage: "No agent data" }))] })] })), selectedTab === "agents" && (_jsxs("div", { className: "rounded-lg border p-4", children: [_jsx("h3", { className: "font-semibold mb-3", children: "All Agents" }), _jsx(DataTable, { columns: [
                            { key: "name", header: "Name" },
                            { key: "status", header: "Status" },
                            { key: "lastRunAt", header: "Last Run" },
                        ], rows: s.activeAgentList.map((a, idx) => ({
                            id: idx,
                            name: a.name,
                            status: (_jsx("span", { className: `inline-flex rounded px-2 py-0.5 text-xs font-medium ${a.status === "running"
                                    ? "bg-blue-500/10 text-blue-400"
                                    : a.status === "idle"
                                        ? "bg-green-500/10 text-green-400"
                                        : a.status === "paused"
                                            ? "bg-amber-500/10 text-amber-400"
                                            : "bg-muted text-muted-foreground"}`, children: a.status })),
                            lastRunAt: a.lastRunAt
                                ? new Date(a.lastRunAt).toLocaleString()
                                : "Never",
                        })), emptyMessage: "No agents" })] })), selectedTab === "blockers" && (_jsxs("div", { className: "rounded-lg border p-4", children: [_jsx("h3", { className: "font-semibold mb-3", children: "Blocked Issues" }), s.topBlockers.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No blocked issues \u2014 great work!" })) : (_jsx(DataTable, { columns: [
                            { key: "issueKey", header: "Key" },
                            { key: "title", header: "Title" },
                            { key: "ageDays", header: "Age (days)" },
                        ], rows: s.topBlockers.map((b, idx) => ({
                            id: idx,
                            issueKey: b.issueKey,
                            title: b.title,
                            ageDays: b.ageDays,
                        })), emptyMessage: "No blocked issues" }))] }))] }));
}
//# sourceMappingURL=CompanyStatusPage.js.map