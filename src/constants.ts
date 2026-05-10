export const PLUGIN_ID = "paperclip.company-status";
export const PLUGIN_VERSION = "1.0.0";

export const JOB_KEYS = {
  computeSnapshots: "compute-snapshots",
} as const;

export const SLOT_IDS = {
  overviewPage: "status-overview-page",
  companyPage: "status-company-page",
  dashboardWidget: "status-dashboard-widget",
  sidebar: "status-sidebar",
  sidebarPanel: "status-sidebar-panel",
} as const;

export const EXPORT_NAMES = {
  overviewPage: "StatusOverviewPage",
  companyPage: "CompanyStatusPage",
  dashboardWidget: "StatusDashboardWidget",
  sidebar: "StatusSidebarItem",
  sidebarPanel: "StatusSidebarPanel",
} as const;

export const DATA_KEYS = {
  companySnapshot: "company-snapshot",
  allSnapshots: "all-snapshots",
  snapshotHistory: "snapshot-history",
} as const;

export const ACTION_KEYS = {
  refresh: "refresh",
  refreshAll: "refresh-all",
  pauseAgent: "pause-agent",
} as const;

export const STATE_KEYS = {
  snapshot: "status-snapshot",
  snapshotHistory: "snapshot-history",
  lastComputeAt: "last-compute-at",
} as const;

export const TOOL_NAMES = {
  companyStatus: "company_status",
} as const;

export const STREAM_CHANNELS = {
  healthUpdates: "health-updates",
} as const;

export const DEFAULT_CONFIG = {
  loopRunThreshold: 100,
  staleDays: 14,
  oldIssueDays: 7,
  computeIntervalMinutes: 5,
  enableAutoPause: true,
  enableWebsiteCheck: false,
} as const;
