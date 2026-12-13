export const LOCALES = ['en', 'zh-tw'] as const;
export type Locale = (typeof LOCALES)[number];

export const DIAGRAMS = {
  architecture: '2026-10-28-gen-dev-workflow-architecture.html',
  orchestration: '2026-10-28-gen-dev-workflow-orchestration.html',
} as const;

export type DiagramId = keyof typeof DIAGRAMS;
export const diagramSrc = (id: DiagramId): string => `/diagrams/${id}.html`;

export const VISUAL_IDS = ['hero', 'planning', 'ratchet', 'execution', 'review', 'guardrails'] as const;
export type VisualId = (typeof VISUAL_IDS)[number];

export const SITE_META = {
  siteId: 'gen-dev-workflow',
  baseUrl: 'https://gen-dev-workflow.web.app',
  repoUrl: 'https://github.com/Yomiamy/gen-dev-workflow',
  issuesUrl: 'https://github.com/Yomiamy/gen-dev-workflow/issues',
  cheatsheetUrl: 'https://github.com/Yomiamy/gen-dev-workflow/blob/main/skills/gen-dev-workflow/references/command-cheatsheet.md',
  sandboxUrl: 'https://github.com/Yomiamy/gen-dev-workflow/blob/main/examples/sandbox/README.md',
  ogImagePath: '/og-card.png',
  faviconPath: '/favicon.png',
} as const;

export const INSTALL = {
  marketplaceCommand: '/plugin marketplace add Yomiamy/gen-dev-workflow',
  installCommand: '/plugin install gen-dev-workflow',
  usageSnippet: `/gen-dev-workflow Build feature X          # Full sequence (0·grill → PR)
/gen-dev-workflow quick Fix Y              # Single pause gate, no worktree
/gen-dev-workflow Develop issue #42        # Skip planning, jump to STAGE 1
/gen-dev-workflow batch A B C              # Isolated worktree & PR per item`,
} as const;

export interface Section {
  id: string;
  visualId: Exclude<VisualId, 'hero'>;
  visualAlt: string;
  title: string;
  lead: string;
  points: readonly string[];
}

export interface Pledge {
  title: string;
  detail: string;
}

export interface SiteLocaleData {
  htmlLang: 'en' | 'zh-Hant-TW';
  ogLocale: 'en_US' | 'zh_TW';
  path: '/' | '/zh-tw/';
  langName: string;
  readmeUrl: string;
  ui: {
    skipToContent: string;
    langSwitch: string;
    github: string;
    diagrams: string;
    architectureDiagram: string;
    orchestrationDiagram: string;
    issues: string;
    cheatsheet: string;
    readme: string;
  };
  seo: { title: string; description: string; ogImageAlt: string };
  hero: {
    title: string;
    lead: string;
    visualAlt: string;
  };
  sections: readonly Section[];
  pledges: { title: string; lead: string; items: readonly Pledge[] };
  install: {
    title: string;
    lead: string;
    addStep: string;
    hooksNote: string;
    usageStep: string;
    depsNote: string;
    diagramsNote: string;
  };
  footer: { tagline: string };
}

export const SITE_DATA: Record<Locale, SiteLocaleData> = {
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    path: '/',
    langName: 'EN',
    readmeUrl: `${SITE_META.repoUrl}/blob/main/README.md`,
    ui: {
      skipToContent: 'Skip to main content',
      langSwitch: 'Language',
      github: 'GitHub',
      diagrams: 'Interactive Diagrams',
      architectureDiagram: 'Architecture Diagram',
      orchestrationDiagram: 'Orchestration Diagram',
      issues: 'Issues',
      cheatsheet: 'Command Cheatsheet',
      readme: 'Full guide in the README',
    },
    seo: {
      title: 'gen-dev-workflow — a ratchet-enforced dev workflow orchestrator for Claude Code',
      description:
        'A Claude Code plugin that drives planner, implementer, verifier, reviewer and publisher from requirement grilling to pull request — enforced by a state-machine ratchet and five plugin hooks.',
      ogImageAlt: 'gen-dev-workflow pipeline from STAGE 0 grill through STAGE 4 pull request with ratchet state machine and plugin hooks',
    },
    hero: {
      title: 'Orchestrate the whole lifecycle, enforced by code — not wishful prompts.',
      lead: 'gen-dev-workflow is a Claude Code plugin that coordinates eight specialized agents from requirement grilling to pull request. Every pause gate is locked by a shell state machine, and every boundary is guarded by five auto-mounted hooks.',
      visualAlt: 'Terminal preview showing /gen-dev-workflow advancing through stages 0·grill to 4 with pause gates locked by wf-state.sh',
    },
    sections: [
      {
        id: 'planning',
        visualId: 'planning',
        visualAlt: 'STAGE 0 grill decision tree feeding planner and plan-verifier adversarial READY/REVISE loop',
        title: 'Grill the requirement before writing a line of code',
        lead: 'Bad specs compound across every stage. STAGE 0·grill walks a five-criterion decision tree before planner runs, then an independent Opus plan-verifier adversarially audits the plan.',
        points: [
          'Five criteria with yes-default framing — problem, triggers, success, boundaries, and a mandatory codebase coverage check',
          'Dual-track parallel research synthesizes the feature spec before splitting tasks into an implementation plan',
          'Independent plan-verifier outputs a strict READY or REVISE contract (up to two revisions before escalating to you)',
          'The confirmed plan path is bound in state for worktree copy and later STAGE 3 rework hash checks',
        ],
        },
      {
        id: 'ratchet',
        visualId: 'ratchet',
        visualAlt: 'wf-state.sh ratchet state machine rejecting unconfirmed advances across isolated git worktrees',
        title: 'A ratchet state machine and isolated worktrees',
        lead: 'Pause gates do not rely on LLM self-discipline. wf-state.sh owns every state file atomically, rejects unapproved stage advances, and isolates each workflow inside its own git worktree.',
        points: [
          'Eighteen hard-coded legal transitions (including post-PR done to STAGE 5 review reply and STAGE 6 cleanup)',
          'Ratchet confirmation: stage-done locks awaiting_confirmation, and advance fails without explicit approval',
          'Three orthogonal pause levels (strict, balanced, autonomous) plus quick, jump and batch entry modes',
          'STAGE 1 creates the GitHub issue, assigns @me, sets Project status, and moves the entire run into a dedicated worktree',
        ],
      },
      {
        id: 'execution',
        visualId: 'execution',
        visualAlt: 'STAGE 2 dispatch brake, per-task model tiering, hierarchical verifier verdict and dev-log cross-check',
        title: 'Tiered delegation with proof-backed acceptance',
        lead: 'Not every task deserves the same model — or a subagent at all. Implementer routes each task by complexity, while a read-only Opus verifier checks both the code and the side-channel execution log.',
        points: [
          'Dispatch Brake handles single-file microtasks (20 lines or fewer, no public API change) directly in place',
          'Non-overlapping independent tasks run in parallel with explicit write-path ownership and fail-fast short-circuiting',
          'Hierarchical verifier contract separates PASS, FAIL: CODE (fix code) and FAIL: INFRA (retry once, then ask human)',
          'wf-dev-log.sh records subagent Bash runs so verifier cross-checks every self-reported test claim against a canary-verified log',
        ],
      },
      {
        id: 'review',
        visualId: 'review',
        visualAlt: 'STAGE 3 three-value review verdict, MISSING COVERAGE contract and plan_sha256 rework gate leading to STAGE 4 PR',
        title: 'Cross-model review, bounded rework and clean publishing',
        lead: 'The model that wrote the code never reviews it. STAGE 3 produces a structured three-value verdict, caps rework loops, and requires updating the plan before bouncing back to implementation.',
        points: [
          'Three-value verdict (PASS, CONCERNS, FAIL) lets acceptable caveats ship transparently instead of faking a clean pass',
          'Feature-driven review lenses plus a MISSING COVERAGE contract so absent or timed-out lenses are surfaced in the PR',
          'Rework plan gate snapshots plan_sha256 on entering STAGE 3 — returning to STAGE 2 requires a real plan edit and a reason',
          'From the third rework onward, the workflow always stops for a human call regardless of pause_level',
        ],
      },
      {
        id: 'guardrails',
        visualId: 'guardrails',
        visualAlt: 'Five auto-mounted plugin hooks and the three-tier percentage Token Budget Gate bar',
        title: 'Five plugin hooks and proactive context cruising',
        lead: 'Rules that live outside the execution layer are wishlists. Installing the plugin mounts five hooks automatically, paired with a three-tier Token Budget Gate that degrades gracefully before context blows up.',
        points: [
          'PreToolUse fail-closed guards block skipping STAGE 5 state, missing delegate worktree paths, and cross-worktree Edit/Write',
          'PreToolUse Bash guard denies destructive rm or main force-push and asks before reset/clean, staying fail-open as an escape hatch',
          'PostToolUse and PostToolUseFailure hooks audit delegate writes and append subagent Bash traces atomically',
          'Three-tier context cruising (under 40% Normal, 40–60% Cruising load reduction, over 60% forced checkpoint with scoped WIP handoff)',
        ],
      },
    ],
    pledges: {
      title: 'Built for real engineering, not wishful prompts',
      lead: 'Every guardrail exists because an LLM actually broke the rule without it.',
      items: [
        {
          title: 'Enforced in code',
          detail: 'State transitions, pause ratchets, plan hashes and hook blocks run as deterministic shell and Python checks verified by eleven automated test suites.',
        },
        {
          title: 'Never self-reviewed',
          detail: 'Even quick mode keeps an independent Opus reviewer in the loop. Implementation, verification and review stay strictly separated.',
        },
        {
          title: 'State stays in your repo',
          detail: 'Scripts live in the plugin; workflow state and worktrees live inside your repository. Branches are never deleted automatically — even on cleanup or abort.',
        },
      ],
    },
    install: {
      title: 'Get started',
      lead: 'Install as a Claude Code plugin — hooks mount automatically via hooks.json with zero manual settings edits.',
      addStep: '1. Add the marketplace and install the plugin',
      hooksNote: 'Hooks are mounted automatically on install through hooks/hooks.json. No manual settings.json configuration is required.',
      usageStep: '2. Trigger a workflow in Claude Code',
      depsNote: 'Requires jq, python3, perl, git, and gh CLI (for STAGE 1 & 4). Optional gemini-mcp-tool enables MCP delegation and falls back gracefully when absent.',
      diagramsNote: 'Want the full visual map? Open the interactive architecture and orchestration diagrams directly in your browser:',
    },
    footer: {
      tagline: 'gen-dev-workflow — a ratchet-enforced dev workflow orchestrator for Claude Code.',
    },
  },
  'zh-tw': {
    htmlLang: 'zh-Hant-TW',
    ogLocale: 'zh_TW',
    path: '/zh-tw/',
    langName: '中文',
    readmeUrl: `${SITE_META.repoUrl}/blob/main/README.zh-TW.md`,
    ui: {
      skipToContent: '跳至主要內容',
      langSwitch: '語言',
      github: 'GitHub',
      diagrams: '互動式架構圖',
      architectureDiagram: '全域架構圖',
      orchestrationDiagram: '編排泳道圖',
      issues: '回報問題',
      cheatsheet: '指令速查表',
      readme: '完整說明見 README',
    },
    seo: {
      title: 'gen-dev-workflow — 狀態機棘輪強制把關的 Claude Code 開發流程編排器',
      description:
        '以 Claude Code plugin 形式發布的端到端開發流程編排器：從需求盤問到建立 PR，自動驅動八個專職 agent，以 wf-state.sh 棘輪狀態機與五支 plugin hook 強制守住所有邊界。',
      ogImageAlt: 'gen-dev-workflow 流程總覽：從 STAGE 0 需求盤問到 STAGE 4 PR 發布，搭配狀態機棘輪與五支 plugin hook',
    },
    hero: {
      title: '用程式守住整條開發流程，而不是期待提示詞被自律遵守。',
      lead: 'gen-dev-workflow 是專為 Claude Code 打造的開發流程編排器，從需求盤問一路協調八個專職 agent 直到建立 PR。每個暫停點由 shell 狀態機棘輪鎖定，每道邊界由五支自動掛載的 plugin hook 強制把關。',
      visualAlt: '終端畫面示範 /gen-dev-workflow 依序推進 STAGE 0·grill 到 STAGE 4，並由 wf-state.sh 鎖定暫停點',
    },
    sections: [
      {
        id: 'planning',
        visualId: 'planning',
        visualAlt: 'STAGE 0 需求盤問決策樹銜接 planner 與 plan-verifier 的 READY/REVISE 對抗初審',
        title: '動手寫第一行碼前，先把需求盤問清楚',
        lead: '早期的規格偏差會在後續每個階段被放大。STAGE 0·grill 先以五項判準收斂需求，再由獨立 Opus 角色 plan-verifier 對抗初審實作計畫。',
        points: [
          '五項判準搭配預設同意問法與分隔線：問題定義、觸發場景、成功標準、範圍邊界，以及短路時也必跑的既有覆蓋實查',
          'STAGE 0a 雙線並行調查專案脈絡與相似代碼，收斂為功能規格後才進 STAGE 0b 拆分實作任務',
          '獨立 plan-verifier 輸出嚴格二值契約 READY 或 REVISE（最多兩次修訂，未過即交由人類裁決）',
          '確認後的計畫路徑直接綁定於 state 檔，作為 STAGE 1 搬運與 STAGE 3 雜湊檢查的唯一依據',
        ],
      },
      {
        id: 'ratchet',
        visualId: 'ratchet',
        visualAlt: 'wf-state.sh 棘輪狀態機拒絕未確認推進，並將各流程隔離於獨立 git worktree',
        title: '棘輪狀態機，加上每個流程獨立的 worktree',
        lead: '暫停確認點絕不靠 LLM 自律。wf-state.sh 原子化管理狀態檔、直接拒絕未經確認的階段推進，並從 STAGE 1 起將整條流程隔離進專屬 git worktree。',
        points: [
          '寫死十八條合法轉移路徑（含 PR 發布完成後從 done 重入 STAGE 5 回覆 review 與 STAGE 6 清理）',
          '強制暫停棘輪：stage-done 鎖上 awaiting_confirmation，未經使用者確認的 advance 直接失敗退出',
          '三級暫停粒度（strict、balanced、autonomous）正交於 quick 快速通道、jump 跳段與 batch 批次佇列',
          'STAGE 1 自動建立 Issue、指派 @me、更新 GitHub Project 狀態，並切換進獨立 worktree 達成零鎖並行',
        ],
      },
      {
        id: 'execution',
        visualId: 'execution',
        visualAlt: 'STAGE 2 派發煞車、逐任務模型分級、階層式 verifier 三態裁決與 dev-log 側錄對照',
        title: '逐任務模型分級，搭配側錄證據驗收',
        lead: '不是每個任務都需要最強模型，更不是每次小改都值得派發 subagent。implementer 依複雜度分流，再由唯讀 Opus verifier 同時核對代碼與系統側錄軌跡。',
        points: [
          '派發煞車（Dispatch Brake）：單檔二十行以內且不動公共 API 的微任務強制原地修改與跑測，省下多餘來回',
          '寫入路徑不重疊的獨立任務可並行實作，搭配共享資源單一 owner 與失敗短路契約',
          '階層式三態驗收清楚區分 PASS、FAIL: CODE（打回修碼）與 FAIL: INFRA（同級重試一次，未定則求助人類）',
          'wf-dev-log.sh 側錄 subagent 的 Bash 執行紀錄，verifier 先驗 canary 再逐條對照每筆自行執行的測試宣稱',
        ],
      },
      {
        id: 'review',
        visualId: 'review',
        visualAlt: 'STAGE 3 三值審查裁決、MISSING COVERAGE 契約與 plan_sha256 退回閘門銜接 STAGE 4 PR',
        title: '跨源交叉審查、有界退回與乾淨發布',
        lead: '永遠不讓產出代碼的同源模型自己審自己。STAGE 3 導入三值裁決、退回上限與計畫更新閘門，讓審查結果透明且可稽核。',
        points: [
          '三值裁決（PASS、CONCERNS、FAIL）：可接受但需留案的事項走 CONCERNS 直接帶進 PR，不必假裝完美通過',
          '特徵驅動審查 lens 加上 MISSING COVERAGE 契約，任何逾時或缺席的視角都必須明列於審查報告與 PR',
          '退回計畫更新閘門：進入 STAGE 3 即快照 plan_sha256，退回 STAGE 2 必須先實質修訂計畫並附上退回理由',
          '第三次退回起不論 pause_level 一律停下問人，避免模型在修正迴圈裡無止盡打轉',
        ],
      },
      {
        id: 'guardrails',
        visualId: 'guardrails',
        visualAlt: '五支自動掛載的 plugin hook 與三段視窗占比 Token Budget Gate 巡航條',
        title: '五支 plugin hook 與主動巡航 context 控管',
        lead: '不在執行層的規則終究只是願望清單。安裝 plugin 即自動掛載五支 hook，並結合三段式 Token Budget Gate，在 context 爆炸前主動降載與無縫交接。',
        points: [
          'PreToolUse fail-closed 守衛：攔截跳過 STAGE 5 狀態、缺工作目錄的委派，以及跨出綁定 worktree 的 Edit/Write',
          'PreToolUse Bash 護欄：攔截毀滅性 rm 與 main force-push、reset/clean 前先問，刻意 fail-open 保留自救通道',
          'PostToolUse 與 PostToolUseFailure 稽核委派越界寫入，並以原子寫入側錄 subagent Bash 軌跡',
          '三段視窗占比巡航（低於 40% 正常、40–60% 主動降載與 lens 收斂、超過 60% 強制 checkpoint 並寫 WIP 交接）',
        ],
      },
    ],
    pledges: {
      title: '為真實工程打造，不靠口頭約束',
      lead: '每一條護欄都不是憑空想像，而是為了解決真實發生過的模型失控案例。',
      items: [
        {
          title: '以程式碼強制執行',
          detail: '狀態轉移、暫停棘輪、計畫雜湊與 hook 阻斷全由確定性 Shell 與 Python 腳本執行，並由十一個自動化測試套件把關。',
        },
        {
          title: '絕不讓同源模型自審',
          detail: '即使是砍掉所有儀式的 quick 快速通道，仍保留獨立 Opus reviewer 交叉審查——實作、驗收與審查職責徹底分離。',
        },
        {
          title: '狀態留在你的專案裡',
          detail: '腳本跟隨 plugin 更新，workflow 狀態檔與 worktree 則留在你的 repo 內；無論清理或中止，本地 branch 一律保留不自動刪除。',
        },
      ],
    },
    install: {
      title: '開始使用',
      lead: '以 Claude Code plugin 形式安裝，五支 hook 會經由 hooks.json 自動掛載，不需手動修改 settings。',
      addStep: '1. 加入 marketplace 並安裝 plugin',
      hooksNote: '安裝後五支 hook 會由 hooks/hooks.json 自動掛載，完全不需要手動編輯 settings.json。',
      usageStep: '2. 在 Claude Code 中啟動流程',
      depsNote: '需要 jq、python3、perl、git 與 gh CLI（STAGE 1／4 用）；選配 gemini-mcp-tool 可啟用 MCP 委派，未安裝時自動退回主對話執行。',
      diagramsNote: '想直接看完整的節點與泳道關係？可在瀏覽器開啟互動式架構圖：',
    },
    footer: {
      tagline: 'gen-dev-workflow — 狀態機棘輪強制把關的 Claude Code 開發流程編排器。',
    },
  },
};
