# Paperclip Company Status Plugin

Real-time company health monitoring for [Paperclip](https://paperclipai.com) — automated loop detection, agent auto-pause, website health checks, and rich status dashboards.

## Features

- **Cross-Company Health Overview** — Page showing all companies sorted by health score
- **Per-Company Status Page** — Detailed health, agent activity, blocker issues, and history chart
- **Dashboard Widget** — At-a-glance health badge on the main dashboard
- **Sidebar Integration** — Navigation link + mini health panel in the company sidebar
- **Loop Detection & Auto-Pause** — Automatically detects agents with excessive runs and pauses them
- **Agent Context Tool** — Agents can query company status via the `company_status` tool
- **Scheduled Snapshots** — Recomputes every 5 minutes (configurable)
- **Real-Time Updates** — Near-instant updates via event-driven recomputation

## Installation

### From npm (recommended)

```bash
npm install @paperclipai/plugin-company-status
```

Then in Paperclip Board → Plugin Manager → Install, use:

```
@paperclipai/plugin-company-status
```

### From source (development)

```bash
git clone https://github.com/ola-turmo/paperclip-plugin-company-status.git
cd paperclip-plugin-company-status
npm install
npm run build
```

Then install via local path in Plugin Manager.

## Capabilities Required

| Capability | Purpose |
|-----------|---------|
| `companies.read` | List companies and read metadata |
| `issues.read` | Count issues by status |
| `issues.create` | Create auto-pause alert issues |
| `agents.read` | List agents and check heartbeat status |
| `agents.pause` | Auto-pause loop agents |
| `events.subscribe` | Listen to `agent.run.finished` |
| `jobs.schedule` | Run periodic snapshot computation |
| `plugin.state.read` / `plugin.state.write` | Cache snapshots |
| `database.namespace.read` | Query `heartbeat_runs` for loop detection |
| `http.outbound` | Website health checks |
| `metrics.write` | Health metrics |
| `activity.log.write` | Audit log entries |
| `agent.tools.register` | Register `company_status` agent tool |
| `ui.page.register` | Status pages |
| `ui.dashboardWidget.register` | Dashboard widget |
| `ui.sidebar.register` / `ui.sidebarPanel.register` | Sidebar integration |

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `loopRunThreshold` | `100` | Runs in 7 days that triggers auto-pause |
| `staleDays` | `14` | Days without heartbeat before agent is stale |
| `oldIssueDays` | `7` | Days before open issue affects health score |
| `computeIntervalMinutes` | `5` | Snapshot recompute interval |
| `enableAutoPause` | `true` | Automatically pause loop agents |
| `enableWebsiteCheck` | `false` | Ping company websites for HTTP status |

## UI Surfaces

### Pages
- **Cross-Company Overview** (`/status`) — Sortable health cards for all companies
- **Company Detail** (`/:company/plugins/paperclip.company-status`) — Deep dive with tabs, history chart, agent table

### Widgets
- **Dashboard Widget** — Health score, open/blocked counts, loop alerts
- **Sidebar Panel** — Compact health summary with color-coded badges

### Agent Tool
- **`company_status`** — Agents can query their company's health snapshot

## Architecture

```
Worker
├── Scheduled Job (every 5 min): computeAndSaveAll()
├── Event Listener (agent.run.finished): recompute per company
├── Data API: company-snapshot, all-snapshots, snapshot-history
├── Actions: refresh, refresh-all, pause-agent
└── Agent Tool: company_status

State Storage
├── company-scoped: latest snapshot + 30-point history
└── instance-scoped: last compute timestamp

UI
├── StatusOverviewPage ← all-snapshots
├── CompanyStatusPage ← company-snapshot + snapshot-history
├── DashboardWidget ← company-snapshot
├── SidebarItem ← navigation
└── SidebarPanel ← company-snapshot
```

## Health Score Algorithm

```
Base: 100
- blocked issues × 10 (max 50)
- old open issues × 5 (max 30)
- loop detected: -20
- all agents stale: -15
- website returns 200: +10
```

Score clamped to 0–100. Visual thresholds:
- 🟢 **Healthy** ≥ 70
- 🟡 **Warning** 40–69
- 🔴 **Critical** < 40

## Core Bridge (Optional)

For **agent context injection** into adapter prompts, a minimal core patch is needed since the plugin SDK does not yet support pre-run context middleware. Add to your Paperclip core:

```ts
// In heartbeat.ts before adapter invocation:
const snapshot = await pluginCtx.data.call("paperclip.company-status", "company-snapshot", { companyId });
extraContext._paperclipCompanyStateSnapshot = formatSnapshot(snapshot);
```

This is documented for completeness; the plugin functions fully without it.

## License

MIT
