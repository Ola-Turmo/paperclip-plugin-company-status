import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { usePluginData } from "@paperclipai/plugin-sdk/ui";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
import { MetricCard } from "@paperclipai/plugin-sdk/ui";
function healthColor(score) {
    if (score >= 70)
        return "text-green-500";
    if (score >= 40)
        return "text-yellow-500";
    return "text-red-500";
}
export default function StatusDashboardWidget() {
    const host = useHostContext();
    const companyId = host?.companyId ?? "";
    const { data, loading: isLoading } = usePluginData("company-snapshot", { companyId });
    const s = data;
    if (isLoading) {
        return (_jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "h-6 w-32 animate-pulse rounded bg-muted" }), _jsx("div", { className: "h-16 animate-pulse rounded bg-muted" })] }));
    }
    if (!s) {
        return (_jsx("div", { className: "rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground", children: "No status data yet." }));
    }
    return (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "font-semibold text-sm", children: "Company Health" }), _jsx("div", { className: `text-xl font-bold ${healthColor(s.healthScore)}`, children: s.healthScore })] }), _jsxs("div", { className: "grid grid-cols-2 gap-2", children: [_jsx(MetricCard, { label: "Open", value: s.openCount }), _jsx(MetricCard, { label: "Blocked", value: s.blockedCount })] }), s.blockedCount > 0 && (_jsxs("div", { className: "text-xs text-yellow-400 flex items-center gap-1", children: [_jsx("span", { children: "\u26D4" }), " ", s.blockedCount, " blocked \u2014 prioritize unblocking"] })), s.loopDetected && (_jsxs("div", { className: "text-xs text-red-400 flex items-center gap-1", children: [_jsx("span", { children: "\u26A0\uFE0F" }), " Loop: ", s.loopAgentName, " paused"] })), s.healthScore >= 70 && s.blockedCount === 0 && !s.loopDetected && (_jsxs("div", { className: "text-xs text-green-400 flex items-center gap-1", children: [_jsx("span", { children: "\u2713" }), " All systems healthy"] }))] }));
}
//# sourceMappingURL=DashboardWidget.js.map