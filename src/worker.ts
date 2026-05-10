import { definePlugin, runWorker } from "@paperclipai/plugin-sdk";
import type { PluginContext, PluginEvent, PluginJobContext, ToolResult, ToolRunContext } from "@paperclipai/plugin-sdk";
import type { Agent, Company, Issue } from "@paperclipai/shared";
import {
  ACTION_KEYS,
  DATA_KEYS,
  DEFAULT_CONFIG,
  JOB_KEYS,
  PLUGIN_ID,
  STATE_KEYS,
  STREAM_CHANNELS,
  TOOL_NAMES,
} from "./constants.js";

type StatusConfig = {
  loopRunThreshold: number;
  staleDays: number;
  oldIssueDays: number;
  computeIntervalMinutes: number;
  enableAutoPause: boolean;
  enableWebsiteCheck: boolean;
};

type AgentRunCount = {
  agentId: string;
  count: number;
};

export type BlockerInfo = {
  issueKey: string;
  title: string;
  ageDays: number;
};

export type AgentInfo = {
  name: string;
  status: string;
  lastRunAt: string | null;
};

export type CompanyHealthSnapshot = {
  companyId: string;
  companyName: string;
  issuePrefix: string;
  websiteUrl: string | null;
  healthScore: number;
  openCount: number;
  blockedCount: number;
  doneCount: number;
  activeAgents: number;
  staleAgents: number;
  loopDetected: boolean;
  loopAgentName: string | null;
  loopAgentId: string | null;
  loopRuns7d: number | null;
  lastDeployAt: string | null;
  websiteStatus: number | null;
  topBlockers: BlockerInfo[];
  activeAgentList: AgentInfo[];
  computedAt: string;
};

async function getConfig(ctx: PluginContext): Promise<StatusConfig> {
  const cfg = await ctx.config.get();
  return {
    loopRunThreshold: Number(cfg.loopRunThreshold ?? DEFAULT_CONFIG.loopRunThreshold),
    staleDays: Number(cfg.staleDays ?? DEFAULT_CONFIG.staleDays),
    oldIssueDays: Number(cfg.oldIssueDays ?? DEFAULT_CONFIG.oldIssueDays),
    computeIntervalMinutes: Number(cfg.computeIntervalMinutes ?? DEFAULT_CONFIG.computeIntervalMinutes),
    enableAutoPause: Boolean(cfg.enableAutoPause ?? DEFAULT_CONFIG.enableAutoPause),
    enableWebsiteCheck: Boolean(cfg.enableWebsiteCheck ?? DEFAULT_CONFIG.enableWebsiteCheck),
  };
}

async function checkWebsite(url: string): Promise<number> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { method: "HEAD", signal: controller.signal });
    clearTimeout(timeout);
    return res.status;
  } catch {
    return 0;
  }
}

function computeHealthScore(params: {
  blockedCount: number;
  oldOpenCount: number;
  loopDetected: boolean;
  allAgentsStale: boolean;
  websiteOk: boolean;
}): number {
  let score = 100;
  score -= Math.min(params.blockedCount * 10, 50);
  score -= Math.min(params.oldOpenCount * 5, 30);
  if (params.loopDetected) score -= 20;
  if (params.allAgentsStale) score -= 15;
  if (params.websiteOk) score += 10;
  return Math.max(0, Math.min(100, score));
}

export function formatSnapshot(snapshot: CompanyHealthSnapshot): string {
  const topBlockers = snapshot.topBlockers.slice(0, 5);
  const activeAgents = snapshot.activeAgentList.filter(
    (a) => a.status === "idle" || a.status === "running"
  );
  const healthEmoji = snapshot.healthScore >= 70 ? "🟢" : snapshot.healthScore >= 40 ? "🟡" : "🔴";

  const lines = [
    "=== COMPANY STATE SNAPSHOT ===",
    `Company: ${snapshot.companyName} (${snapshot.issuePrefix})`,
    `Health: ${snapshot.healthScore}/100 ${healthEmoji}`,
    "",
    "ACTIVE WORK:",
  ];

  if (activeAgents.length > 0) {
    for (const a of activeAgents) {
      lines.push(`  • ${a.name} — ${a.status} (last run ${a.lastRunAt ? new Date(a.lastRunAt).toLocaleString() : "never"})`);
    }
  } else {
    lines.push("  • No active agents");
  }

  lines.push("", `BLOCKED ISSUES (${snapshot.blockedCount} total):`);
  if (topBlockers.length > 0) {
    for (const b of topBlockers) {
      lines.push(`  • ${b.issueKey} — "${b.title.substring(0, 60)}" — blocked: ${b.ageDays} days`);
    }
  } else {
    lines.push("  • None");
  }

  lines.push("", `OPEN ISSUES (${snapshot.openCount} total):`);
  lines.push(snapshot.openCount > 0 ? "  (see board for details)" : "  None");

  if (snapshot.websiteUrl) {
    lines.push("", `WEBSITE: ${snapshot.websiteUrl} — ${snapshot.websiteStatus ?? "unknown"}`);
  }

  if (snapshot.loopDetected) {
    lines.push(
      "",
      `⚠️ LOOP DETECTED: ${snapshot.loopAgentName} has ${snapshot.loopRuns7d} runs this week. PAUSED.`,
      "RECOMMENDATION: Do NOT create new issues. Focus on unblocking existing work."
    );
  }

  lines.push("===============================", "");
  return lines.join("\n");
}

async function fetchAllIssues(
  ctx: PluginContext,
  companyId: string,
  status: Issue["status"]
): Promise<Issue[]> {
  const all: Issue[] = [];
  let offset = 0;
  const limit = 500;
  while (true) {
    const page = await ctx.issues.list({ companyId, status, limit, offset });
    all.push(...page);
    if (page.length < limit) break;
    offset += limit;
  }
  return all;
}

async function fetchAllAgents(ctx: PluginContext, companyId: string): Promise<Agent[]> {
  const all: Agent[] = [];
  let offset = 0;
  const limit = 500;
  while (true) {
    const page = await ctx.agents.list({ companyId, limit, offset });
    all.push(...page);
    if (page.length < limit) break;
    offset += limit;
  }
  return all;
}

export function companyStatusService(ctx: PluginContext) {
  async function computeForCompany(companyId: string): Promise<CompanyHealthSnapshot> {
    const config = await getConfig(ctx);
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - config.staleDays * 24 * 60 * 60 * 1000);
    const oldIssueThreshold = new Date(now.getTime() - config.oldIssueDays * 24 * 60 * 60 * 1000);

    const company = await ctx.companies.get(companyId);
    if (!company) {
      throw new Error(`Company not found: ${companyId}`);
    }

    // Fetch issues by status for efficiency
    const [backlogIssues, todoIssues, inProgressIssues, inReviewIssues, blockedIssues, doneIssues] =
      await Promise.all([
        fetchAllIssues(ctx, companyId, "backlog"),
        fetchAllIssues(ctx, companyId, "todo"),
        fetchAllIssues(ctx, companyId, "in_progress"),
        fetchAllIssues(ctx, companyId, "in_review"),
        fetchAllIssues(ctx, companyId, "blocked"),
        fetchAllIssues(ctx, companyId, "done"),
      ]);

    const openCount = backlogIssues.length + todoIssues.length + inProgressIssues.length + inReviewIssues.length;
    const blockedCount = blockedIssues.length;
    const doneCount = doneIssues.length;
    const oldOpenCount = backlogIssues.filter((i) => new Date(i.createdAt) < oldIssueThreshold).length;

    const topBlockers = blockedIssues
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map((b) => ({
        issueKey: b.identifier ?? `${company.issuePrefix}-${b.issueNumber ?? "?"}`,
        title: b.title,
        ageDays: Math.floor((now.getTime() - new Date(b.createdAt).getTime()) / (1000 * 60 * 60 * 24)),
      }));

    // Agents
    const agentRows = await fetchAllAgents(ctx, companyId);

    let activeAgents = 0;
    let staleAgents = 0;
    const activeAgentList: AgentInfo[] = [];

    for (const agent of agentRows) {
      const lastRun = agent.lastHeartbeatAt ? new Date(agent.lastHeartbeatAt) : null;
      const isStale = !lastRun || lastRun < fourteenDaysAgo;
      if (isStale) staleAgents++;
      else activeAgents++;

      activeAgentList.push({
        name: agent.name,
        status: agent.status,
        lastRunAt: agent.lastHeartbeatAt ? agent.lastHeartbeatAt.toISOString() : null,
      });
    }

    // Heartbeat runs (last 7 days) via database query
    let runRows: AgentRunCount[] = [];
    try {
      const rows = await ctx.db.query<{
        agent_id: string;
        count: string;
      }>(
        `SELECT agent_id, COUNT(*)::text as count FROM heartbeat_runs WHERE company_id = $1 AND started_at >= $2 GROUP BY agent_id`,
        [companyId, sevenDaysAgo.toISOString()]
      );
      runRows = rows.map((r) => ({ agentId: r.agent_id, count: Number(r.count) }));
    } catch (err) {
      ctx.logger.warn("Failed to query heartbeat_runs", { error: String(err), companyId });
    }

    let loopDetected = false;
    let loopAgentName: string | null = null;
    let loopAgentId: string | null = null;
    let loopRuns7d: number | null = null;

    for (const row of runRows) {
      if (row.count > config.loopRunThreshold) {
        const agent = agentRows.find((a) => a.id === row.agentId);
        if (agent && agent.status !== "paused") {
          loopDetected = true;
          loopAgentName = agent.name;
          loopAgentId = agent.id;
          loopRuns7d = row.count;

          if (config.enableAutoPause) {
            await autoPauseLoopAgent(companyId, agent.id, agent.name, row.count);
          }
        }
      }
    }

    // Website check
    let websiteStatus: number | null = null;
    let websiteUrl: string | null = null;
    if (config.enableWebsiteCheck) {
      // Try to derive from company config or use a placeholder
      websiteUrl = null;
    }

    const healthScore = computeHealthScore({
      blockedCount,
      oldOpenCount,
      loopDetected,
      allAgentsStale: agentRows.length > 0 && staleAgents === agentRows.length,
      websiteOk: websiteStatus === 200,
    });

    return {
      companyId,
      companyName: company.name,
      issuePrefix: company.issuePrefix,
      websiteUrl,
      healthScore,
      openCount,
      blockedCount,
      doneCount,
      activeAgents,
      staleAgents,
      loopDetected,
      loopAgentName,
      loopAgentId,
      loopRuns7d,
      lastDeployAt: null,
      websiteStatus,
      topBlockers,
      activeAgentList,
      computedAt: now.toISOString(),
    };
  }

  async function autoPauseLoopAgent(companyId: string, agentId: string, agentName: string, runCount: number) {
    try {
      await ctx.agents.pause(agentId, companyId);
      ctx.logger.info(`Auto-paused agent ${agentName} (${agentId}) due to loop detection`, { runCount });

      await ctx.issues.create({
        companyId,
        title: `[AUTO] Agent ${agentName} paused — ${runCount} runs in 7 days exceeds loop threshold`,
        description: `The agent ${agentName} was automatically paused after detecting ${runCount} heartbeat runs in the last 7 days. This indicates a likely run loop.\n\nAction required:\n1. Review the agent's recent runs for error patterns\n2. Check if the agent is stuck on a recurring blocked issue\n3. Fix the root cause before resuming the agent`,
        priority: "high",
        status: "backlog",
      });

      await ctx.activity.log({
        companyId,
        entityType: "agent",
        entityId: agentId,
        message: `Company Status plugin auto-paused agent "${agentName}" after ${runCount} runs in 7 days`,
        metadata: { plugin: PLUGIN_ID, reason: "loop_detected", runCount },
      });
    } catch (err) {
      ctx.logger.error(`Failed to auto-pause agent ${agentId}`, { error: String(err) });
    }
  }

  async function saveSnapshot(snapshot: CompanyHealthSnapshot) {
    await ctx.state.set(
      { scopeKind: "company" as const, scopeId: snapshot.companyId, stateKey: STATE_KEYS.snapshot },
      snapshot as unknown as Record<string, unknown>
    );

    // Append to history (keep last 30)
    const historyKey = { scopeKind: "company" as const, scopeId: snapshot.companyId, stateKey: STATE_KEYS.snapshotHistory };
    const existing = (await ctx.state.get(historyKey)) as unknown as CompanyHealthSnapshot[] | null;
    const history = existing ?? [];
    history.unshift(snapshot);
    if (history.length > 30) history.length = 30;
    await ctx.state.set(historyKey, history as unknown as Record<string, unknown>);
  }

  async function getLatestSnapshot(companyId: string): Promise<CompanyHealthSnapshot | null> {
    const raw = await ctx.state.get({ scopeKind: "company" as const, scopeId: companyId, stateKey: STATE_KEYS.snapshot });
    return raw ? (raw as unknown as CompanyHealthSnapshot) : null;
  }

  async function getSnapshotHistory(companyId: string): Promise<CompanyHealthSnapshot[]> {
    const raw = await ctx.state.get({ scopeKind: "company" as const, scopeId: companyId, stateKey: STATE_KEYS.snapshotHistory });
    return raw ? (raw as unknown as CompanyHealthSnapshot[]) : [];
  }

  async function computeAndSaveAll(): Promise<CompanyHealthSnapshot[]> {
    const companies = await ctx.companies.list({ limit: 500, offset: 0 });
    const results: CompanyHealthSnapshot[] = [];

    for (const company of companies) {
      try {
        const snapshot = await computeForCompany(company.id);
        await saveSnapshot(snapshot);
        results.push(snapshot);
      } catch (err) {
        ctx.logger.error(`Failed to compute status for company ${company.id}`, { error: String(err) });
      }
    }

    await ctx.state.set(
      { scopeKind: "instance" as const, stateKey: STATE_KEYS.lastComputeAt },
      new Date().toISOString()
    );

    // Emit real-time update stream
    ctx.streams.emit(STREAM_CHANNELS.healthUpdates, { snapshots: results });

    await ctx.metrics.write("company_status.compute_all", results.length, {});
    return results;
  }

  async function getAllLatestSnapshots(): Promise<CompanyHealthSnapshot[]> {
    const companies = await ctx.companies.list({ limit: 500, offset: 0 });
    const results: CompanyHealthSnapshot[] = [];
    for (const company of companies) {
      const snap = await getLatestSnapshot(company.id);
      if (snap) results.push(snap);
    }
    return results;
  }

  return {
    computeForCompany,
    saveSnapshot,
    getLatestSnapshot,
    getSnapshotHistory,
    computeAndSaveAll,
    getAllLatestSnapshots,
    formatSnapshot,
  };
}

const plugin = definePlugin({
  async setup(ctx) {
    const svc = companyStatusService(ctx);

    ctx.logger.info("Company Status plugin setup complete", { version: PLUGIN_ID });

    // Scheduled job: recompute all snapshots
    ctx.jobs.register(JOB_KEYS.computeSnapshots, async (job: PluginJobContext) => {
      ctx.logger.info("Running scheduled snapshot computation", { runId: job.runId });
      await svc.computeAndSaveAll();
    });

    // Listen for run finished events to detect loops in near-real-time
    ctx.events.on("agent.run.finished", async (event: PluginEvent) => {
      const companyId = event.companyId;
      if (!companyId) return;

      try {
        const snapshot = await svc.computeForCompany(companyId);
        await svc.saveSnapshot(snapshot);
        ctx.streams.emit(STREAM_CHANNELS.healthUpdates, { snapshot });
      } catch (err) {
        ctx.logger.warn("Failed to recompute snapshot after run finished", { error: String(err) });
      }
    });

    // Data handlers for UI
    ctx.data.register(DATA_KEYS.companySnapshot, async (params) => {
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      if (!companyId) throw new Error("companyId is required");
      let snapshot = await svc.getLatestSnapshot(companyId);
      if (!snapshot) {
        snapshot = await svc.computeForCompany(companyId);
        await svc.saveSnapshot(snapshot);
      }
      return snapshot;
    });

    ctx.data.register(DATA_KEYS.allSnapshots, async () => {
      const snapshots = await svc.getAllLatestSnapshots();
      if (snapshots.length === 0) {
        // First load: compute all
        return await svc.computeAndSaveAll();
      }
      return snapshots;
    });

    ctx.data.register(DATA_KEYS.snapshotHistory, async (params) => {
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      if (!companyId) throw new Error("companyId is required");
      return await svc.getSnapshotHistory(companyId);
    });

    // Actions
    ctx.actions.register(ACTION_KEYS.refresh, async (params) => {
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      if (!companyId) throw new Error("companyId is required");
      const snapshot = await svc.computeForCompany(companyId);
      await svc.saveSnapshot(snapshot);
      return { snapshot };
    });

    ctx.actions.register(ACTION_KEYS.refreshAll, async () => {
      const snapshots = await svc.computeAndSaveAll();
      return { snapshots };
    });

    ctx.actions.register(ACTION_KEYS.pauseAgent, async (params) => {
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      const agentId = typeof params.agentId === "string" ? params.agentId : "";
      if (!companyId || !agentId) throw new Error("companyId and agentId are required");
      await ctx.agents.pause(agentId, companyId);
      return { ok: true };
    });

    // Agent tool: company_status
    ctx.tools.register(
      TOOL_NAMES.companyStatus,
      {
        displayName: "Company Status",
        description:
          "Returns the current health status, active agents, blocked issues, and recent activity for a company.",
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
      async (params: unknown, _runCtx: ToolRunContext): Promise<ToolResult> => {
        const companyId = typeof (params as Record<string, unknown>).companyId === "string"
          ? (params as Record<string, unknown>).companyId as string
          : _runCtx.companyId;
        let snapshot = await svc.getLatestSnapshot(companyId);
        if (!snapshot) {
          snapshot = await svc.computeForCompany(companyId);
          await svc.saveSnapshot(snapshot);
        }
        return {
          content: svc.formatSnapshot(snapshot),
          data: snapshot,
        };
      }
    );

    // Compute immediately on startup
    try {
      await svc.computeAndSaveAll();
    } catch (err) {
      ctx.logger.warn("Initial snapshot computation failed", { error: String(err) });
    }
  },

  async onHealth() {
    return { status: "ok", message: "Company Status plugin is healthy" };
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
