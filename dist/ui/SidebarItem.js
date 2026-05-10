import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useHostContext } from "@paperclipai/plugin-sdk/ui";
export default function StatusSidebarItem() {
    const host = useHostContext();
    const companyPrefix = host?.companyPrefix ?? "";
    const href = companyPrefix ? `/${companyPrefix}/plugins/paperclip.company-status` : `/plugins/paperclip.company-status`;
    return (_jsxs("a", { href: href, className: "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", children: [_jsx("span", { className: "text-base", children: "\uD83D\uDCCA" }), "Status"] }));
}
//# sourceMappingURL=SidebarItem.js.map