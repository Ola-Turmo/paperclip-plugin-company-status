import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { usePluginData } from "@paperclipai/plugin-sdk/ui";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
import { StatusBadge } from "@paperclipai/plugin-sdk/ui";
function healthColor(score) {
    if (score >= 70)
        return "text-green-500";
    if (score >= 40)
        return "text-yellow-500";
    return "text-red-500";
}
export default function StatusSidebarPanel() {
    const host = useHostContext();
    const companyId = host?.companyId ?? "";
    const { data, loading: isLoading } = usePluginData("company-snapshot", { companyId });
    const s = data;
    if (isLoading) {
        return (_jsxs("div", { className: "space-y-2 px-3 py-2", children: [_jsx("div", { className: "h-4 w-24 animate-pulse rounded bg-muted" }), _jsx("div", { className: "h-8 animate-pulse rounded bg-muted" })] }));
    }
    if (!s) {
        return (_jsx("div", { className: "px-3 py-2 text-xs text-muted-foreground", children: "No status data yet." }));
    }
    return (_jsxs("div", { className: "space-y-2 px-3 py-2", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-xs font-medium text-muted-foreground", children: "Health" }), _jsx("span", { className: `text-sm font-bold ${healthColor(s.healthScore)}`, children: s.healthScore })] }), _jsxs("div", { className: "grid grid-cols-2 gap-1 text-xs", children: [_jsxs("div", { className: "rounded bg-muted px-2 py-1", children: [_jsx("span", { className: "text-muted-foreground", children: "Open" }), _jsx("div", { className: "font-semibold", children: s.openCount })] }), _jsxs("div", { className: "rounded bg-muted px-2 py-1", children: [_jsx("span", { className: "text-muted-foreground", children: "Blocked" }), _jsx("div", { className: `font-semibold ${s.blockedCount > 0 ? "text-red-400" : ""}`, children: s.blockedCount })] })] }), s.loopDetected && (_jsx(StatusBadge, { label: "Loop Detected", status: "error" })), s.blockedCount > 0 && !s.loopDetected && (_jsx(StatusBadge, { label: `${s.blockedCount} Blocked`, status: "warning" })), s.healthScore >= 70 && s.blockedCount === 0 && !s.loopDetected && (_jsx(StatusBadge, { label: "Healthy", status: "ok" }))] }));
}
//# sourceMappingURL=SidebarPanel.js.map