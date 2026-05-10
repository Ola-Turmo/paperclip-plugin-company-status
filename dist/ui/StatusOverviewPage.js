import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { usePluginData, usePluginAction } from "@paperclipai/plugin-sdk/ui";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
import { MetricCard, StatusBadge } from "@paperclipai/plugin-sdk/ui";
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
function healthEmoji(score) {
    if (score >= 70)
        return "🟢";
    if (score >= 40)
        return "🟡";
    return "🔴";
}
function StatusRow({ snapshot, onClick, }) {
    return (_jsxs("div", { onClick: onClick, className: `cursor-pointer rounded-lg border p-4 transition-colors hover:bg-muted/50 ${healthBg(snapshot.healthScore)}`, children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "text-lg", children: healthEmoji(snapshot.healthScore) }), _jsxs("div", { children: [_jsxs("div", { className: "font-semibold", children: [snapshot.companyName, _jsxs("span", { className: "ml-2 text-xs text-muted-foreground", children: ["(", snapshot.issuePrefix, ")"] })] }), _jsxs("div", { className: "mt-0.5 flex items-center gap-3 text-xs text-muted-foreground", children: [_jsxs("span", { children: ["Open: ", snapshot.openCount] }), _jsxs("span", { className: snapshot.blockedCount > 0 ? "text-red-400 font-medium" : "", children: ["Blocked: ", snapshot.blockedCount] }), _jsxs("span", { children: ["Done: ", snapshot.doneCount] }), _jsxs("span", { children: ["Agents: ", snapshot.activeAgents, " active"] })] })] })] }), _jsxs("div", { className: "flex items-center gap-4", children: [snapshot.loopDetected && (_jsx(StatusBadge, { label: `Loop: ${snapshot.loopAgentName}`, status: "error" })), _jsx("div", { className: `text-2xl font-bold ${healthColor(snapshot.healthScore)}`, children: snapshot.healthScore })] })] }), snapshot.topBlockers.length > 0 && (_jsx("div", { className: "mt-2 space-y-1 border-t border-border/50 pt-2", children: snapshot.topBlockers.slice(0, 2).map((b) => (_jsxs("div", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [_jsx("span", { className: "text-red-400", children: "\u26D4" }), _jsx("span", { className: "font-mono text-red-300", children: b.issueKey }), _jsx("span", { className: "truncate", children: b.title }), _jsxs("span", { className: "ml-auto shrink-0", children: [b.ageDays, "d"] })] }, b.issueKey))) }))] }));
}
export default function StatusOverviewPage() {
    const host = useHostContext();
    const companyId = host?.companyId ?? "";
    const companyPrefix = host?.companyPrefix ?? "";
    const { data, loading: isLoading, refresh: refetch, } = usePluginData("all-snapshots", { companyId });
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
        }
        finally {
            setIsRefreshing(false);
        }
    }, [performRefreshAll, refetch]);
    return (_jsxs("div", { className: "mx-auto max-w-5xl p-6", children: [_jsxs("div", { className: "mb-6 flex items-center justify-between", children: [_jsx("h1", { className: "text-2xl font-bold", children: "Cross-Company Health" }), _jsx("div", { className: "flex items-center gap-2", children: _jsx("button", { onClick: handleRefresh, disabled: isRefreshing || isRefreshing, className: "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50", children: isRefreshing || isRefreshing ? "Refreshing…" : "Refresh All" }) })] }), _jsxs("div", { className: "mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4", children: [_jsx(MetricCard, { label: "Companies", value: totalCompanies }), _jsx(MetricCard, { label: "Healthy", value: healthy, trend: { direction: healthy === totalCompanies ? "up" : "flat" } }), _jsx(MetricCard, { label: "Warning", value: warning }), _jsx(MetricCard, { label: "Critical", value: critical })] }), loops > 0 && (_jsxs("div", { className: "mb-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400", children: [_jsx("span", { children: "\u26A0\uFE0F" }), loops, " agent", loops > 1 ? "s" : "", " detected in run loops and auto-paused. Review immediately."] })), totalBlocked > 0 && (_jsxs("div", { className: "mb-4 flex items-center gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-400", children: [_jsx("span", { children: "\u26D4" }), totalBlocked, " blocked issues across all companies. Agents should prioritize unblocking."] })), isLoading ? (_jsx("div", { className: "space-y-3", children: Array.from({ length: 5 }).map((_, i) => (_jsx("div", { className: "h-24 animate-pulse rounded-lg bg-muted" }, i))) })) : sorted.length === 0 ? (_jsx("div", { className: "rounded-lg border border-border p-8 text-center text-muted-foreground", children: "No company status data yet. Click Refresh to compute." })) : (_jsx("div", { className: "space-y-3", children: sorted.map((snapshot) => (_jsx(StatusRow, { snapshot: snapshot, onClick: () => {
                        // Navigate to company page
                        const prefix = snapshot.issuePrefix || companyPrefix;
                        if (prefix) {
                            window.location.href = `/${prefix}/plugins/${PLUGIN_ID}`;
                        }
                    } }, snapshot.companyId))) }))] }));
}
const PLUGIN_ID = "paperclip.company-status";
//# sourceMappingURL=StatusOverviewPage.js.map