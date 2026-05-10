export declare const PLUGIN_ID = "paperclip.company-status";
export declare const PLUGIN_VERSION = "1.0.0";
export declare const JOB_KEYS: {
    readonly computeSnapshots: "compute-snapshots";
};
export declare const SLOT_IDS: {
    readonly overviewPage: "status-overview-page";
    readonly companyPage: "status-company-page";
    readonly dashboardWidget: "status-dashboard-widget";
    readonly sidebar: "status-sidebar";
    readonly sidebarPanel: "status-sidebar-panel";
};
export declare const EXPORT_NAMES: {
    readonly overviewPage: "StatusOverviewPage";
    readonly companyPage: "CompanyStatusPage";
    readonly dashboardWidget: "StatusDashboardWidget";
    readonly sidebar: "StatusSidebarItem";
    readonly sidebarPanel: "StatusSidebarPanel";
};
export declare const DATA_KEYS: {
    readonly companySnapshot: "company-snapshot";
    readonly allSnapshots: "all-snapshots";
    readonly snapshotHistory: "snapshot-history";
};
export declare const ACTION_KEYS: {
    readonly refresh: "refresh";
    readonly refreshAll: "refresh-all";
    readonly pauseAgent: "pause-agent";
};
export declare const STATE_KEYS: {
    readonly snapshot: "status-snapshot";
    readonly snapshotHistory: "snapshot-history";
    readonly lastComputeAt: "last-compute-at";
};
export declare const TOOL_NAMES: {
    readonly companyStatus: "company_status";
};
export declare const STREAM_CHANNELS: {
    readonly healthUpdates: "health-updates";
};
export declare const DEFAULT_CONFIG: {
    readonly loopRunThreshold: 100;
    readonly staleDays: 14;
    readonly oldIssueDays: 7;
    readonly computeIntervalMinutes: 5;
    readonly enableAutoPause: true;
    readonly enableWebsiteCheck: false;
};
//# sourceMappingURL=constants.d.ts.map