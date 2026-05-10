export const PLUGIN_ID = "paperclip.company-status";
export const PLUGIN_VERSION = "1.0.0";
export const JOB_KEYS = {
    computeSnapshots: "compute-snapshots",
};
export const SLOT_IDS = {
    overviewPage: "status-overview-page",
    companyPage: "status-company-page",
    dashboardWidget: "status-dashboard-widget",
    sidebar: "status-sidebar",
    sidebarPanel: "status-sidebar-panel",
};
export const EXPORT_NAMES = {
    overviewPage: "StatusOverviewPage",
    companyPage: "CompanyStatusPage",
    dashboardWidget: "StatusDashboardWidget",
    sidebar: "StatusSidebarItem",
    sidebarPanel: "StatusSidebarPanel",
};
export const DATA_KEYS = {
    companySnapshot: "company-snapshot",
    allSnapshots: "all-snapshots",
    snapshotHistory: "snapshot-history",
};
export const ACTION_KEYS = {
    refresh: "refresh",
    refreshAll: "refresh-all",
    pauseAgent: "pause-agent",
};
export const STATE_KEYS = {
    snapshot: "status-snapshot",
    snapshotHistory: "snapshot-history",
    lastComputeAt: "last-compute-at",
};
export const TOOL_NAMES = {
    companyStatus: "company_status",
};
export const STREAM_CHANNELS = {
    healthUpdates: "health-updates",
};
export const DEFAULT_CONFIG = {
    loopRunThreshold: 100,
    staleDays: 14,
    oldIssueDays: 7,
    computeIntervalMinutes: 5,
    enableAutoPause: true,
    enableWebsiteCheck: false,
};
//# sourceMappingURL=constants.js.map