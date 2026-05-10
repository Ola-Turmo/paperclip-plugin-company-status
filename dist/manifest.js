import { DEFAULT_CONFIG, EXPORT_NAMES, JOB_KEYS, PLUGIN_ID, PLUGIN_VERSION, SLOT_IDS, TOOL_NAMES, } from "./constants.js";
const manifest = {
    id: PLUGIN_ID,
    apiVersion: 1,
    version: PLUGIN_VERSION,
    displayName: "Company Status",
    description: "Real-time company health monitoring with automated loop detection, agent auto-pause, website health checks, and rich status dashboards.",
    author: "Paperclip Community",
    categories: ["ui", "automation"],
    capabilities: [
        "companies.read",
        "issues.read",
        "issues.create",
        "agents.read",
        "agents.pause",
        "agents.resume",
        "events.subscribe",
        "jobs.schedule",
        "plugin.state.read",
        "plugin.state.write",
        "database.namespace.read",
        "http.outbound",
        "metrics.write",
        "activity.log.write",
        "agent.tools.register",
        "ui.page.register",
        "ui.dashboardWidget.register",
        "ui.sidebar.register",
        "ui.action.register",
    ],
    entrypoints: {
        worker: "./dist/worker.js",
        ui: "./dist/ui",
    },
    instanceConfigSchema: {
        type: "object",
        properties: {
            loopRunThreshold: {
                type: "number",
                title: "Loop Detection Threshold",
                description: "Number of runs in 7 days that triggers auto-pause",
                default: DEFAULT_CONFIG.loopRunThreshold,
                minimum: 10,
                maximum: 1000,
            },
            staleDays: {
                type: "number",
                title: "Stale Agent Threshold (days)",
                description: "Days without heartbeat before an agent is considered stale",
                default: DEFAULT_CONFIG.staleDays,
                minimum: 1,
                maximum: 90,
            },
            oldIssueDays: {
                type: "number",
                title: "Old Issue Threshold (days)",
                description: "Days before an open issue starts affecting health score",
                default: DEFAULT_CONFIG.oldIssueDays,
                minimum: 1,
                maximum: 90,
            },
            computeIntervalMinutes: {
                type: "number",
                title: "Compute Interval (minutes)",
                description: "How often to recompute company health snapshots",
                default: DEFAULT_CONFIG.computeIntervalMinutes,
                minimum: 1,
                maximum: 60,
            },
            enableAutoPause: {
                type: "boolean",
                title: "Enable Auto-Pause",
                description: "Automatically pause agents detected in run loops",
                default: DEFAULT_CONFIG.enableAutoPause,
            },
            enableWebsiteCheck: {
                type: "boolean",
                title: "Enable Website Health Check",
                description: "Ping company websites for HTTP status",
                default: DEFAULT_CONFIG.enableWebsiteCheck,
            },
        },
    },
    jobs: [
        {
            jobKey: JOB_KEYS.computeSnapshots,
            displayName: "Compute Company Snapshots",
            description: "Recomputes health snapshots for all companies",
            schedule: "*/5 * * * *",
        },
    ],
    tools: [
        {
            name: TOOL_NAMES.companyStatus,
            displayName: "Company Status",
            description: "Returns the current health status, active agents, blocked issues, and recent activity for a company.",
            parametersSchema: {
                type: "object",
                properties: {
                    companyId: {
                        type: "string",
                        description: "UUID of the company to check (optional — defaults to current company)",
                    },
                },
            },
        },
    ],
    ui: {
        slots: [
            {
                type: "page",
                id: SLOT_IDS.overviewPage,
                displayName: "Company Status Overview",
                exportName: EXPORT_NAMES.overviewPage,
                routePath: "/status",
            },
            {
                type: "page",
                id: SLOT_IDS.companyPage,
                displayName: "Company Health",
                exportName: EXPORT_NAMES.companyPage,
            },
            {
                type: "dashboardWidget",
                id: SLOT_IDS.dashboardWidget,
                displayName: "Company Health",
                exportName: EXPORT_NAMES.dashboardWidget,
            },
            {
                type: "sidebar",
                id: SLOT_IDS.sidebar,
                displayName: "Status",
                exportName: EXPORT_NAMES.sidebar,
            },
            {
                type: "sidebarPanel",
                id: SLOT_IDS.sidebarPanel,
                displayName: "Health Summary",
                exportName: EXPORT_NAMES.sidebarPanel,
            },
        ],
    },
};
export default manifest;
//# sourceMappingURL=manifest.js.map