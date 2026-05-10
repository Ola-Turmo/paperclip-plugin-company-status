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
    loopRuns7d: number | null;
    websiteStatus: number | null;
    topBlockers: BlockerInfo[];
    activeAgentList: AgentInfo[];
    computedAt: string;
};
export default function StatusOverviewPage(): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=StatusOverviewPage.d.ts.map