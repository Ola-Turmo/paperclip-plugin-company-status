import type { PluginContext } from "@paperclipai/plugin-sdk";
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
export declare function formatSnapshot(snapshot: CompanyHealthSnapshot): string;
export declare function companyStatusService(ctx: PluginContext): {
    computeForCompany: (companyId: string) => Promise<CompanyHealthSnapshot>;
    saveSnapshot: (snapshot: CompanyHealthSnapshot) => Promise<void>;
    getLatestSnapshot: (companyId: string) => Promise<CompanyHealthSnapshot | null>;
    getSnapshotHistory: (companyId: string) => Promise<CompanyHealthSnapshot[]>;
    computeAndSaveAll: () => Promise<CompanyHealthSnapshot[]>;
    getAllLatestSnapshots: () => Promise<CompanyHealthSnapshot[]>;
    formatSnapshot: typeof formatSnapshot;
};
declare const plugin: import("@paperclipai/plugin-sdk").PaperclipPlugin;
export default plugin;
//# sourceMappingURL=worker.d.ts.map