export interface SiteConfig {
  language: string
  siteTitle: string
  siteDescription: string
}

export interface NavLink {
  label: string
  targetId: string
}

export interface NavigationConfig {
  brandMark: string
  links: NavLink[]
  /** the project rail on the left: its accessible name and the phone chip's word */
  quickNavLabel: string
  quickNavWord: string
}

export interface HeroConfig {
  wordmarkText: string
  eyebrow: string
  titleLine1: string
  titleLine2: string
  /** a phrase in the headline marked with a drawn vermilion line */
  titleMark?: string
  paragraphs: string[]
  /* scannable credentials under the lead line: label + value */
  /* shown under the hero exhibit; `open` marks the availability row */
  resumeLabel?: string
  ctaText: string
  ctaTargetId: string
  chatLinkLabel: string
  /* the one work lit in the foyer */
  exhibit: {
    no: string; title: string; kind: string; year: string; caption: string; image: string; imageAlt: string; logo?: string
    /** Scroll-driven board: a real capture of all four zones (pano), the app's
     * own frame with the canvas cut out (chrome), and the overview map at five
     * camera positions along the pan. When set, the board pans as you scroll. */
    board?: { pano: string; chrome: string; maps: string[] }
  }
}

export interface PhilosophyConfig {
  eyebrow: string
  title: string
  body: string
  rollingWords: string[]
  avatarPath: string
}

export interface ProjectMeta {
  label: string
  value: string
}

export interface DesignDecision {
  title: string
  rationale: string
}

export interface ProjectSection {
  label: string
  /* action-title lead — the "so-what" stated up front, consulting style.
     Rendered as a weighted lead line above the supporting paragraphs. */
  statement?: string
  paragraphs: string[]
  tone?: 'reflection'
}

export interface ProjectData {
  id: string
  title: string
  location: string
  year: string
  image: string
  subtitle: string
  meta: ProjectMeta[]
  sections: ProjectSection[]
  decisions?: DesignDecision[]
  /* optional outbound link — used by the personal open-source project */
  link?: { label: string; href: string }
  /* what kind of product it is, in two or three words (工业 AI, Hiring AI);
     set beside the case number on the home exhibits. Ownership lives in the
     facts column, not here. */
  domain?: string
}

export interface GalleryConfig {
  sectionLabel: string
  title: string
  lede: string
  /* AI products shown as editorial exhibits after the one live demo */
  exhibitIds: string[]
  exhibitDemoLabel: string
  exhibitReadLabel: string
  exhibitRoleLabel: string
  exhibitKindLabel: string
  archiveLabel: string
  archiveTitle: string
  /* the stamp on every project: own work vs. work done for an employer */
  projects: ProjectData[]
}

export interface MediumItem {
  cn: string
  en: string
  description: string
}

export interface MediumsConfig {
  sectionLabel: string
  items: MediumItem[]
}

export interface JobItem {
  period: string
  company: string
  role: string
  location: string
  summary: string
  logoPath: string
}

export interface ClientItem {
  name: string
  industry: string
}

export interface ExperienceConfig {
  title: string
  jobs: JobItem[]
  clientsTitle: string
  clients: ClientItem[]
  resumeLabel: string
  resumePath: string
}

export interface FooterEntry {
  text: string
  href?: string
  icon?: 'wechat' | 'pin' | 'school' | 'globe' | 'badge'
}

export interface FooterColumn {
  heading: string
  entries: FooterEntry[]
}

export interface FooterConfig {
  visionText: string
  /* label on the primary mail button in the coda */
  brandName: string
  columns: FooterColumn[]
  copyright: string
  videoPath: string
}

export interface ProjectDetailConfig {
  backLabel: string
  demoLabel: string
  recruitingDemoLabel: string
  briefingDemoLabel: string
  dramaDemoLabel: string
  icustomerDemoLabel: string
  playLabel: string
  collapseLabel: string
  decisionsLabel: string
  nextLabel: string
}

export interface WorksIndexConfig {
  /* 作品索引浮层 —— 全局快速导航 */
  indexLabel: string
  indexAriaLabel: string
  closeLabel: string
  currentLabel: string
  browseGalleryLabel: string
  /* 索引两层分组 —— 前三个旗舰 AI 案例 / 其余企业系统案例 */
  featuredLabel: string
  moreLabel: string
  /* 第三层分组 —— 独立完成的个人项目 */
  personalLabel: string
  /* 详情页章节导航 */
  chaptersLabel: string
  overviewLabel: string
  demoEntryLabel: string
  progressEntryLabel: string
  decisionsEntryLabel: string
  nextEntryLabel: string
}

export interface CopilotShowcaseConfig {
  title: string
  caption: string
  scenes: string[]
  ctaLabel: string
  skipLabel: string
}

/* 「方法」区块 —— how I design agents. Every principle is a real design
   decision from a shipped case; the section reads them from galleryConfig
   by project id + decision title, so the wording lives in one place. */
export type AttentionRole = 'scout' | 'strategist' | 'critic' | 'wright' | 'copilot'
/** One SYMPŌ moment: five agents are working and a single decision reaches
 * the user. The other agents are shown silent; routine output is a quiet line. */
export interface AttentionConfig {
  project: string
  stage: string
  directionLabel: string
  direction: string
  /** the one agent that speaks */
  speaker: AttentionRole
  silent: string
  focus: { label: string; text: string; actions: string[] }
  /** low-priority output, shown quietly under the decision */
  quiet: string
  caption: string
}

export interface AgentMethodConfig {
  title: string
  intro: string
  /* Home page: a short distillation and a link to the standalone page */
  teaser: string[]
  teaserCta: string
  /** The rules, stated generally, before any example */
  principles: { title: string; body: string }[]
  scenarioTitle: string
  scenarioIntro: string
  attention: AttentionConfig
  sympoLine: string
  sympoCta: string
}


/* The home page's account of how I take an idea to a product: one SYMPŌ
   example passes four stages on a stack of vellum sheets, over the shared
   project context. Layout and motion live in WorkflowStack. */
export interface WorkflowConfig {
  title: string
  lede: string
  /** The four stages on the ruler under the stage, in order. */
  stages: { title: string; line: string }[]
  /** Stage 1: loose thoughts. `struck` ones fall to the model's question. */
  fragments: { text: string; struck?: boolean }[]
  /** The one question that reframes the thoughts, and who asks it. */
  askedBy: string
  question: string
  problem: string
  /** Stage 2: the brief, traced onto a sheet. The problem line moves into
   * the row marked `problem`; the row marked `accept` returns at the end. */
  sheetTitle: string
  sheetProject: string
  rows: { label: string; value: string; problem?: boolean; accept?: boolean }[]
  /** Stage 3: one task per model. `reads` indexes `context`. */
  tasks: { model: string; role: string; task: string; depth: string; reads: number[] }[]
  depthLabel: string
  readsLabel: string
  /** The foundation under every stage. */
  contextLabel: string
  contextWhere: string
  context: string[]
  /** Stage 4: the task sent back, the note on it, and what the redo adds. */
  reworkTask: number
  reviewNote: string
  reworkLine: string
  /** The acceptance criteria, each pointed at the delivered screen (the
   * SYMPŌ decision panel, sympoConfig.ledeImage / ledeNotes). */
  criteria: string[]
  productCaption: string
  /** Read by screen readers in place of the animated stage. */
  aria: string
}

export interface SympoConfig {
  projectId: string
  title: string
  tagline: string
  lede: string[]
  facts: { label: string; value: string }[]
  /** The three facts under the intro on the home page */
  /** Under the intro: an icon, a bold lead, then a quiet continuation in
   * the same line (Solo. Research, interaction…). */
  /** The record as a row of readings: a label, the reading (a figure with
   * its unit, or a short term such as Hybrid), one line on what it means.
   * Every figure must match the milestones below. */
  keyFacts: { label: string; value: string; unit?: string; text: string }[]
  /** Progress drawn as a dimension line. `gap` labels the span to the next
   * point; `now` marks the current state (live dot, open-ended line). */
  milestonesLabel: string
  milestones: { date: string; title: string; notes?: string[]; gap?: string; now?: boolean }[]
  demoHref: string
  demoLabel: string
  demoNote: string
  sourceHref: string
  sourceLabel: string
  siteHref?: string
  siteLabel?: string
  caseLabel: string
  boardImage: string
  boardAlt: string
  boardCaption: string
  /** The captured board the home page plays on scroll (public/embeds/sympo),
   * and what it shows, for screen readers. */
  walkEmbed: string
  walkAlt: string
  /** A real screen beside the origin story. Notes mark regions of the print,
   * with top and height as percentages of the image height. */
  ledeImage: string
  ledeAlt: string
  ledeCaption: string
  ledeNotes: { top: number; height: number; label: string }[]
  crewLabel: string
  crewTitle: string
  crew: { name: string; job: string; line: string }[]
  /** How Copilot orchestrates the four subagents. Drawn as a diagram until the
   * real interface exists: set orchImage (a path under public/) and orchAlt to
   * show a screenshot or recording of it instead. */
  orchTitle: string
  orchHub: { label: string; name: string; body: string }
  orchRoles: { name: string; scope: string }[]
  orchScopeLabel: string
  orchHandoff: string
  orchHandoffTag: string
  orchOut: { label: string; name: string; body: string }
  orchImage?: string
  orchAlt?: string
  rulesLabel: string
  rulesTitle: string
  rules: string[]
  logLabel: string
  logTitle: string
  log: { date: string; title: string; body: string }[]
  systemLabel: string
  systemTitle: string
  systemBody: string
  systemStats: { value: string; label: string }[]
}

export interface InterludeConfig {
  kicker: string
  lineA: string
  lineB: string
}

export interface ChatSuggestion {
  label: string
  prompt: string
}

export interface ChatConfig {
  entryLabel: string
  /* the phone's bottom edge is narrow: a two-word form of the entry */
  entryLabelShort: string
  panelTitle: string
  /* mono eyebrow above the panel title */
  panelKicker: string
  greeting: string
  placeholder: string
  suggestions: ChatSuggestion[]
  leadTitle: string
  leadBody: string
  errorText: string
  retryLabel: string
  thinkingText: string
  disclaimer: string
  privacyTitle: string
  privacyTriggerLabel: string
  privacySummary: string
  privacyDetails: string[]
  privacyPolicyLabel: string
  privacyPolicyUrl: string
  caseCtaLabel: string
  resumeTitle: string
  resumeSubtitle: string
  resumeCtaLabel: string
  actionFallbackText: string
  suggestionsLabel: string
  followupsLabel: string
  sourceLabel: string
  attachmentLabel: string
  sendLabel: string
  copyLabel: string
}

export const siteConfig: SiteConfig = {
  language: "zh-CN",
  siteTitle: "华临风 HUA LINFENG｜BCG 资深数字专家，AI Agent 产品设计与交付",
  siteDescription:
    "华临风作品集。BCG 资深数字专家、前凯捷高级数字产品经理，8 年企业级产品与体验设计经验。打造能解决企业真实业务问题的智能体工作流。常驻上海。",
}

export const navigationConfig: NavigationConfig = {
  brandMark: "华临风",
  quickNavLabel: "项目导航",
  quickNavWord: "作品",
  links: [
    { label: "作品", targetId: "gallery" },
    { label: "产品哲学", targetId: "method" },
    { label: "关于", targetId: "about" },
    { label: "联系", targetId: "footer" },
  ],
}

export const heroConfig: HeroConfig = {
  wordmarkText: "华临风 HUA LINFENG",
  eyebrow: "",
  titleLine1: "打造能解决企业真实业务问题的",
  titleLine2: "智能体工作流。",
  titleMark: "智能体工作流",
  paragraphs: ["BCG 资深数字专家"],
  resumeLabel: "下载简历",
  ctaText: "查看作品",
  ctaTargetId: "gallery",
  chatLinkLabel: "向我的 AI 分身提问",
  exhibit: {
    no: "No. 01",
    title: "SYMPŌ",
    kind: "独立产品",
    year: "2026",
    caption: "SYMPŌ 画板按收集、探索、原型与快照四个阶段分区，AI 角色的草稿与用户的决策均保留在画板上。",
    logo: "images/logos/sympo-mark.svg",
    image: "images/cases/sympo-board.jpg",
    imageAlt: "SYMPŌ 画板：左侧呈现收集到的证据，右侧展示 AI 拆解出的候选方向",
    board: {
      pano: "images/cases/board/sympo-pano.webp",
      chrome: "images/cases/board/sympo-chrome.webp",
      maps: ["images/cases/board/sympo-map-0.webp", "images/cases/board/sympo-map-1.webp", "images/cases/board/sympo-map-2.webp", "images/cases/board/sympo-map-3.webp", "images/cases/board/sympo-map-4.webp"],
    },
  },
}

export const philosophyConfig: PhilosophyConfig = {
  eyebrow: "PHILOSOPHY",
  title: "注意力编排",
  body: "我的设计训练始于 CCA 工业设计，现任 BCG 资深数字专家。八年来，我关注的始终是同一个问题：用户需要怎样的体验。进入 AI 时代，核心没有改变，人与 AI 的边界则需要界定得更清晰：AI 提供建议，人做决定。理想的人机协作，应让用户专注自身目标，而不必把精力耗在应付系统上。",
  rollingWords: ["EMPATHY", "CLARITY", "RHYTHM", "SYSTEM", "DELIGHT"],
  avatarPath: "/images/avatar.jpg",
}

/* 「来路」区块 —— 不是一次转身，而是十年汇聚：四段经历收敛为今天的方向 */
export interface PathConfig {
  eyebrow: string
  title: string
  intro: string
  /** org: the organization's own Latin name, written the same in both languages */
  stages: { discipline: string; org: string; period: string; gained: string }[]
  nowLabel: string
  statements: string[]
}

export const pathConfig: PathConfig = {
  eyebrow: "来路",
  title: "职业路径",
  intro:
    "转向 AI 产品是多年积累的结果。工业设计训练让我养成了一个习惯：尽早做出原型，放到真实场景里验证。此后我先后从事服务设计、数字产品管理和 BCG 的企业项目，业务对象几经变化，这个习惯一直延续至今。",
  stages: [
    { discipline: "工业设计", org: "CCA", period: "2013 — 2017", gained: "以原型推进设计，在真实场景中验证" },
    { discipline: "用户体验与服务设计", org: "CBi ChinaBridge", period: "2019 — 2020", gained: "从单个产品拓展到完整服务流程与多方角色" },
    { discipline: "数字产品设计与管理", org: "Capgemini", period: "2020 — 2022", gained: "在业务、技术与组织之间协同推进" },
    { discipline: "企业 AI 体验与工作流设计", org: "BCG", period: "2022 — 至今", gained: "界定 AI 与人的分工边界" },
  ],
  nowLabel: "现在",
  statements: [
    "在 BCG，我直面企业 AI 落地中最棘手的问题：一线员工是否愿意用，管理层是否认可业务价值，IT 与数据底座能否支撑，以及哪些工作交给 AI、哪些必须由人把关。",
    "我的工作重点是界定人机分工：用户如何理解模型输出，哪些节点必须人工确认，出错时如何纠正。模型能力迭代很快，我习惯先做出原型，观察人与模型的实际协作，再不断校准边界。",
  ],
}

export const galleryConfig: GalleryConfig = {
  sectionLabel: "",
  title: "代表作",
  lede: "",
  exhibitIds: ["manufacturing-copilot", "briefing-agent", "recruiting-platform"],
  exhibitDemoLabel: "体验 demo",
  exhibitReadLabel: "阅读案例",
  exhibitRoleLabel: "角色",
  exhibitKindLabel: "类型",
  archiveLabel: "更多项目",
  archiveTitle: "企业系统与数字产品",
  projects: [
    {
      id: "sympo",
      title: "SYMPŌ",
      location: "上海",
      year: "2026",
      image: "images/cases/sympo-board.jpg",
      subtitle: "面向前期产品决策的多 Agent 空间画布。通过版本留痕与细粒度回退，解决 AI 改稿直接覆盖、关键决策被长对话淹没的痛点。",
      meta: [
        { label: "角色", value: "独立设计与开发" },
        { label: "客户", value: "独立产品" },
        { label: "领域", value: "多 Agent 空间画布" },
        { label: "周期", value: "2026 年至今" },
        { label: "成果", value: "官网、macOS 桌面应用、浏览器 demo，以及包含 49 个组件的设计系统" },
      ],
      link: { label: "体验 demo", href: "https://sympo-demo.pages.dev/" },
      sections: [
        {
          label: "项目缘起",
          statement: "用 AI 推演复杂问题时，对话越长，脉络越容易散乱。",
          paragraphs: [
            "聊天窗口只能线性向下滚动。敲定的结论、否决的方案以及当时的依据，很快就被淹没在几百条消息里；换一个新对话，AI 又会把否决过的建议重新提一遍。",
            "我需要的是一块可视化画板：证据集中呈现，多个方向并列对比，哪个方向被否决、为什么否决，一眼就能查到。SYMPŌ 就是这样一块面向个人工作者的画板，由不同角色的 AI 分工配合。",
          ],
        },
        {
          label: "四个 AI 角色",
          statement: "四个角色各司其职，每次发言前先读取当前阶段的简报。",
          paragraphs: [
            "Scout 负责核查证据，Strategist 负责拆解方向，Wright 负责制作原型，Critic 负责对照来源审查。发言前，每个角色都会收到一份当前阶段的简报：项目处于哪个阶段、哪些结论已确认、哪些事项待定，以及各项证据的可靠程度。",
            "四个角色由 Copilot 统一编排。Copilot 会根据当前请求判断需要哪些角色，每次最多指派两个，并分别明确任务；每个子 Agent 只接收与自身职责相关的上下文。进入规划模式或用户要求复核时，子 Agent 的草稿会交由 Critic 对照画板来源审查，最后由 Copilot 整合为一条统一答复。",
            "项目阶段无需手动切换，而是根据画板内容自动判断：尚未有经人确认的判断时为「收集」；已有判断但未选定方向时为「探索」；选定方向后进入「原型」；原型冻结后进入「快照」。每个阶段由谁主导、谁应保持静默，我都写成了明确的阶段约定，任何越界的 AI 行为都按缺陷处理。",
          ],
        },
        {
          label: "AI 行为规范",
          statement: "AI 生成的一切内容，默认为草稿。",
          paragraphs: [
            "AI 生成的卡片，只有经用户确认采纳后才生效。对已采纳的内容，AI 只能提出修改建议，不能直接改动或删除。",
            "被否决的方向不会删除。测试未通过时，结果与原因直接记录在卡片上并留在画板中，方便日后回溯；同时写入记忆，避免 AI 反复推荐同一方案。",
            "AI 的观点只能标为「提议」，不能标为「实测事实」。一手证据始终由人获取：AI 可以协助准备访谈提纲、落地页与测试方案，但测试本身由人执行。",
            "每个提问都支持用户自由填写，AI 给出的选项仅供参考。",
          ],
        },
        {
          label: "本地与云端",
          statement: "轻任务走本地，重任务上云端，并设每日调用预算。",
          paragraphs: [
            "本地部署的是运行在 Mac mini 上的 Qwen3.5 9B。日常对话、追问和打标签这类轻任务，它足以胜任；但面对拆解方向、综合判断和来源核查这类重任务，小模型明显力不从心。",
            "因此在 Auto 模式下，重任务优先调用云端 API，轻任务留在本地执行。云端设有每日额度，最后四分之一专门预留给重任务，或用于重写未通过检查的本地草稿。云端不可用时（如额度耗尽或密钥失效），系统会如实提示，不会用内置规则冒充模型回复。",
          ],
        },
        {
          label: "Critic 的审查机制",
          statement: "Critic 先独立判断，只在与 Strategist 意见不同时提出异议。",
          paragraphs: [
            "当新证据出现、既有决策可能需要重估时，Critic 会先独立阅读画板并得出结论，再查看 Strategist 的判断。两者一致时保持静默，意见相左时才提出反对；且每条反对意见都必须指向具体卡片，并附上可执行的核查方式，否则不予展示。",
            "Critic 配有独立的评测集：一组画板中，一半刻意设置了错误解读（例如凭一条论坛帖子推翻既有决策），另一半为正确解读，用来检验它能否准确识别误判，同时避免误伤正确结论。评测集中包含两块中文画板。",
          ],
        },
        {
          label: "取舍",
          statement: "我决定暂不做 24 小时常驻后台的 Agent。",
          paragraphs: [
            "我系统研究过常驻后台 Agent 的设计方案，包括事件收件箱、定时器、长期记忆和待批准暂停机制。但 SYMPŌ 是用户在场时才协同工作的工具，阶段规则本身就是为了防止 AI 越过人提前行动。后台常驻不仅带来成本和隐私顾虑，也容易让用户失去掌控感。",
            "最终我只吸收了其中的分工思路，而这些机制在 SYMPŌ 中大多已有对应：草稿机制相当于「暂停待批」，回到应用时的简报相当于「发件箱」。唯一值得引入的定时功能，是到期提醒复查测试结果。若将来确有必须在应用关闭时执行的任务，再另行评估。",
          ],
        },
        {
          label: "设计系统",
          statement: "49 个组件，统一由一份 tokens.json 驱动。",
          paragraphs: [
            "颜色、字号与间距全部出自同一份 tokens.json，所有正文配色均通过 WCAG AA 对比度标准。项目内配置了自动化脚本，定期校验应用与设计系统是否同步，以及语义色之间的区分度。",
            "产品官网直接用应用自身的卡片、连线与配色组件搭建，未采用静态截图：A 至 D 专用于标记方向，绿与红只表达支持与反对；被放弃的想法覆以半透明蒙层，内容依然可见，放弃原因标注在上方。",
          ],
        },
        {
          label: "当前进展",
          tone: "reflection",
          paragraphs: [
            "SYMPŌ 官网与 macOS 首版已于 2026 年 11 月底上线，Windows 版本已完成适配，目前有 10 家一人公司参与内测。在线 demo 可直接体验：画板中预置了一个 AI 剪辑 Agent 的既有决策，加入一条新的内测反馈后，四个 AI 角色会重新核查该决策，最终由用户决定维持原方案还是重新选择。",
          ],
        },
      ],
      decisions: [
        { title: "AI 产出默认为草稿", rationale: "AI 生成的卡片经用户确认采纳后才生效；对已采纳的内容，AI 只能提出修改建议，不可直接改动。" },
        { title: "否决的方向留在画板上", rationale: "测试未通过时，将结果与原因记录在卡片上便于回溯，同时写入记忆，避免 AI 重复推荐同一方案。" },
        { title: "Critic 先独立判断", rationale: "先通读画板并得出结论，再对照 Strategist 的意见；一致时保持静默，提出反对时必须指向具体卡片并给出可执行的核查方式。" },
        { title: "暂不做 24 小时常驻 Agent", rationale: "SYMPŌ 只在用户在场时工作。后台常驻会带来成本与隐私顾虑，也容易削弱掌控感，待确有刚需时再评估。" },
        { title: "轻任务本地跑，重任务上云端", rationale: "本地 9B 模型处理对话与打标签，方向拆解与综合判断交给云端；设置每日调用预算，并预留四分之一给重任务。" },
      ],
    },
    {
      id: "mod-work",
      title: "MOD WORK",
      domain: "3D 模组创作工具",
      location: "上海",
      year: "2026",
      image: "images/cases/mod-work.webp",
      subtitle: "照片里的肩膀看起来更宽，模型就该跟着改吗？我让创作者先核对 AI 在参考照上标出的关键点，再逐项确认体型建议，把选中的调整带入 3D 草稿。",
      meta: [
        { label: "角色", value: "独立设计与开发" },
        { label: "客户", value: "独立产品" },
        { label: "平台", value: "Windows" },
        { label: "领域", value: "3D 模组创作工具" },
      ],
      sections: [
        {
          label: "参考照片",
          statement: "先弄清照片能告诉我们什么。",
          paragraphs: [
            "同一个人，站姿、衣服和拍摄角度一变，肩膀看起来就可能宽一圈。创作者先核对人物和赛季，再用同一赛季的多张全身照作参考。",
            "AI 可以预标身体关键点。位置不准时，创作者可以删除错点、手动补标。系统按视角分别呈现照片里看得到的比例，不把它们当成真实三维尺寸。",
          ],
        },
        {
          label: "逐项校正",
          statement: "把照片带来的差异和整套体型目标分开。",
          paragraphs: [
            "创作者已经调好肩膀，只想参考照片修正胯部。如果直接套用整套体型，原来精修过的肩膀也会跟着变。",
            "我把建议拆成两种。「照片修正」只叠加照片带来的差值，「整体目标」按目标值替换勾选的部位。手动调过的部位默认不勾选。测量结果需要复查时，全部建议都留给创作者逐项确认。",
          ],
        },
        {
          label: "草稿保护",
          statement: "在带入草稿的那一刻，再检查一次。",
          paragraphs: [
            "如果勾选后又手动改了其中一个部位，系统会暂停整批操作，保留手动修改，提示重新核对。未选中的部位不受影响。",
            "确认后，创作者先在 3D 预览里检查效果，还可以撤销。界面明确提示改动已带入草稿，尚未写入游戏。",
          ],
        },
        {
          label: "护具校验",
          statement: "换个姿势，还能找到穿模点吗？",
          paragraphs: [
            "体型变了，护具的贴合也要重新检查。我让标记跟随当前姿势下的模型顶点，创作者可以直接在 3D 视图中找到需要复查的位置。",
            "如果检测结果已经过期，或无法确认问题来自哪件护具，工具就暂停定位，避免把人带到错误的位置。",
          ],
        },
        {
          label: "验证范围",
          statement: "手动调回零，也是一项需要保护的选择。",
          paragraphs: [
            "如果创作者主动把肩部参数调回零，系统仍会把它视为手动修改。只有创作者重新勾选，照片建议才会影响这个部位。",
            "九项照片建议测试和四项护具定位测试均通过。测试用模拟数据检查计算和交互规则，未评估照片识别精度或游戏内表现。",
          ],
        },
      ],
    },
    {
      id: "manufacturing-copilot",
      domain: "工业 AI",
      title: "智造 Copilot",
      location: "上海",
      year: "2024",
      image: "images/cases/copilot-ui.jpg",
      subtitle: "面向智能制造车间的生产排产与工艺调参 Copilot。通过聚合现场上下文与可人工复核的建议流程，解决一线判断高度依赖资深经验、信息分散的痛点。",
      meta: [
        { label: "角色", value: "参与问题定义、现场调研、试点场景筛选与 AI 辅助工作流设计" },
        { label: "客户", value: "某头部 EMS 制造商" },
        { label: "领域", value: "企业 AI，智能制造" },
        { label: "周期", value: "3 个月" },
        { label: "成果", value: "PoC 通过客户验证，正式立项进入 MVP" },
      ],
      sections: [
        {
          label: "项目背景",
          statement: "客户最初抛出的问题是「生成式 AI 能改善哪些生产场景」，命题过于宽泛，无法直接进入设计。",
          paragraphs: [
            "客户是一家全球头部 EMS 制造商。2024 年初，随着产品品类、生产设备与工艺流程日益复杂，过去高度依赖资深技师经验的生产管理方式难以为继。客户希望寻找生成式 AI 的切入点，但初始命题过于宽泛：尚未明确服务哪些岗位、解决什么具体任务、依赖哪些数据，以及 AI 应承担什么职责。",
            "作为 UX Lead，我首先与团队一起，将「以技术为中心」的提问转化为「以任务为中心」的排查：具体哪类岗位在执行哪项任务时，因信息或判断缺口导致效率偏低，以及是否适合用 AI 解决。",
          ],
        },
        {
          label: "研究发现",
          statement: "数周的现场调研表明，核心瓶颈在于一线决策者难以拿到完整的判断上下文。",
          paragraphs: [
            "现场调研持续数周，覆盖一线操作员、工程师、生产管理与设备维修四类岗位，共归纳出四项核心发现。",
            "数据与知识分散：生产数据、设备参数、工艺文档与历史经验散落在不同系统与文档中，缺少围绕具体任务组织的上下文。",
            "经验高度依赖个人：关键判断掌握在少数资深员工手中，难以沉淀和复用。",
            "异常处理链条过长：一次现场异常往往需要操作员、工程师、维修人员与管理者接力排查，信息在流转中不断损耗。",
            "工具学习门槛受限：一线人员没有精力适应复杂软件，新工具必须嵌入现有作业流程，不能额外增加操作负担。",
          ],
        },
        {
          label: "场景筛选",
          statement: "我们围绕四个维度评估候选场景，最终选定生产排产与工艺调参作为首批试点。",
          paragraphs: [
            "评估框架分为「价值」与「可行性」两组。价值层面，任务价值考察是否高频、低效且依赖经验，业务价值考察能否减少停机与返工、能否跨产线复用；可行性层面，数据成熟度考察数据是否可获取、可用且能关联到具体工况，技术与风险可行性考察误判后果是否可控、输出能否人工复核。最终优先级由业务、技术与项目团队共同确认。",
            "评估最终收敛出两个互补的试点：生产排产验证「方案推荐型 Copilot」，面向多约束资源协调任务，由 AI 汇总上下文、识别冲突、生成候选方案并说明取舍；工艺调参验证「知识辅助型 Copilot」，面向经验密集型工艺任务，由 AI 检索相似历史案例，给出参数区间与依据。前者侧重产线级资源调度，后者聚焦机台级工艺优化，共同验证 Copilot 向更多生产场景扩展的可行性。",
            "第一阶段明确不做自动停线和设备直控。PoC 阶段的核心验证目标，是确认 AI 能否提供可信、可复核且能融入现有作业流的建议。",
          ],
        },
        {
          label: "工作流设计",
          statement: "AI 负责汇总信息并提出候选方案，人负责核实现场并批准执行。",
          paragraphs: [
            "以设备故障诊断为例。传统流程下，一次异常要依次经历描述现象、联系工程师、翻查设备资料、检索历史案例、核对工况、推测原因和确定维修动作。重构后的 Copilot 工作流将其拆分为明确的两端：AI 聚合设备与任务上下文，检索文档和历史案例，列出候选原因、排查顺序及依据来源；一线人员核实现场情况，判断建议是否适用，决定是否执行维修或调参，并对最终生产结果负责。",
            "对话只是入口。界面必须同时呈现任务上下文、来源引用、风险提示、影响范围、人工确认节点与决策留痕；每一次采纳或否决连同理由回填知识库，逐步沉淀为组织可复用的经验。缺少这些支撑，产品就只是通用问答框，无法承担真实生产任务。",
          ],
        },
        {
          label: "项目成果",
          statement: "PoC 旨在验证一线是否认可这种人机分工以及流程能否跑通；实际业务绩效不在本次验证范围内。",
          paragraphs: [
            "验证形成三项结论：一线人员理解并认可「AI 给建议、人来做决定」的协作方式；核心工作流在贴近真实的生产任务中具备可行性；规模化推广的前置条件逐一明确，包括数据质量、上下文完整度、系统集成、权限治理与持续评测。",
            "交付物包括覆盖五类优先场景的产品蓝图（智能新模调参、智能量产调参、智能生产调度、设备故障诊断与生产智能应用中心），以及一份基于业务访谈与场景假设的潜在价值测算。该测算仅用于机会排序，属于前置预估，不可等同于上线后的实际绩效。",
            "PoC 顺利通过客户验证，项目正式立项并进入 MVP 阶段。",
          ],
        },
        {
          label: "项目复盘",
          tone: "reflection",
          paragraphs: [
            "这个项目让我明确了企业 AI 落地的四个关键问题：AI 能否拿到完成任务所需的完整上下文；用户能否看懂并核验 AI 的依据；哪些决策必须由人把关；系统如何把每次使用沉淀为组织可复用的知识。",
          ],
        },
      ],
      decisions: [
        { title: "对话与现场数据同屏", rationale: "采用左侧工作台、右侧 Agent 的双栏布局：对话每推进一步，机台数据、工艺曲线与任务状态同步联动，每条建议都对应现场依据。" },
        { title: "预警先给结论，再附依据", rationale: "每张预警卡片结论先行，紧跟关键指标与趋势图，卡片高度与信息层级保持一致，方便一线人员快速判断处理优先级。" },
        { title: "操作按钮嵌入对话流", rationale: "每步建议的快捷操作直接放在对话流中，无需在多级菜单里查找，适应车间现场快节奏的操作环境。" },
        { title: "任务进度常驻界面", rationale: "任务状态与进度始终清晰可见，让操作员随时掌握 AI 执行到哪一步、还剩几步。调研显示，缺乏掌控感是一线抵触 AI 的主要原因。" },
        { title: "所有建议均可低成本否决", rationale: "每条建议默认处于待确认状态，否决无需额外负担。建议可解释、可追溯、可随时否决，是获得一线信任的前提。" },
      ],
    },
    {
      id: "briefing-agent",
      domain: "生成式工作流",
      title: "DeckBuddy",
      location: "上海",
      year: "2026",
      image: "images/cases/deckbuddy.jpg",
      subtitle: "面向咨询团队的演示稿生成工具。通过前置需求澄清与按角色分级的 AI 介入，解决需求界定不清、演示稿反复返工的痛点。",
      meta: [
        { label: "角色", value: "发起人，Product Lead" },
        { label: "客户", value: "头部咨询公司，内部产品" },
        { label: "领域", value: "AI 工作流，演示稿制作" },
        { label: "成果", value: "获内部投资立项" },
      ],
      sections: [
        {
          label: "项目缘起",
          statement: "演示稿反复返工，根源往往在于前期需求没有界定清楚。",
          paragraphs: [
            "这一判断来自我对内部设计制作团队的访谈。咨询团队提需求时经常表述模糊：究竟是微调格式、视觉美化，还是整页重构，设计师只能自行揣测，导致反复修改，甚至引发投诉。",
            "访谈同时反映出，演示稿制作中最耗费精力的环节，集中在需求简报、版式调整、图表重绘与终稿质检等重复性工作。",
          ],
        },
        {
          label: "发起与立项",
          statement: "我发起了这个项目，并争取到公司内部投资立项。",
          paragraphs: [
            "基于访谈洞察，我提出了 DeckBuddy 的产品方案：正式制作前，先由 AI 协助把需求问清，再生成一份可继续编辑的初稿。我主导完成了产品概念、服务模式与概念验证（PoC）路线图，并借此获得内部投资立项。",
          ],
        },
        {
          label: "按角色分配 AI 的介入深度",
          statement: "同一个工具服务三类角色，AI 的介入深度因角色诉求而异。",
          paragraphs: [
            "三类用户的核心诉求并不相同。Associate 需要把方向已定的演示稿快速打磨到可交付水准；Consultant 需要把业务洞察整理成结构清晰的单页，兼顾模板选用、数据可视化与页间逻辑衔接；PL 与 Principal 更关注整体叙事和切入点是否足以说服客户。",
            "AI 首先介入需求简报环节：用户导入已有思路和素材后，AI 主动追问缺失的关键信息（例如受众是谁、支撑什么论点、数据来源在哪里），整理成双方确认的结构化简报。简报确认后，AI 按「结论先行」组织叙事，生成符合企业模板规范、可继续编辑的初稿。在此基础上，面向 Associate，AI 承担版式与措辞的基础打磨；面向 Consultant，AI 推荐单页版式与图表形式，并梳理多页逻辑；面向 PL 与 Principal，AI 提供清晰的叙事骨架，便于推敲核心论点与切入角度。",
          ],
        },
        {
          label: "人工确认节点",
          statement: "四道人工确认节点直接落在界面中。",
          paragraphs: [
            "核心论点由顾问敲定；高价值页面显式标注「需人工确认」；版式方案由人从 AI 提供的选项中择定；终稿由设计师完成质检。这些把关节点直接嵌入界面流程，让每一步确认都有迹可循。",
          ],
        },
        {
          label: "项目为何停止",
          tone: "reflection",
          paragraphs: [
            "DeckBuddy 后来停止了推进。随着通用大模型能力快速迭代，需求澄清、叙事组织和初稿生成都已能直接胜任，专门维护一款垂直 Agent 不再具备足够的独立价值。",
            "这段经历让我沉淀出一个判断：垂直 Agent 的立足点在于它与通用模型之间的能力差；一旦差距收窄，垂直工具就很难单独成立。不过，项目中梳理出的人机分工清单依然有效，成为我后续设计 AI 产品的起点。",
          ],
        },
      ],
      decisions: [
        { title: "入口先明确角色", rationale: "Associate、Consultant、PL 与 Principal 对应三种不同诉求。入口处的角色选择直接决定 AI 的介入深度：基础打磨、结构化呈现或叙事骨架。" },
        { title: "先澄清需求，再动手生成", rationale: "返工的根源在于前期沟通不清，因此 AI 第一步先追问补齐需求简报，再生成初稿。" },
        { title: "版式方案由人拍板", rationale: "AI 给出 A / B 两套版式方案并说明适用理由，由用户决定采用哪一套。" },
      ],
    },
    {
      id: "recruiting-platform",
      domain: "招聘 AI",
      title: "跨境开发者招聘平台",
      location: "上海",
      year: "2024",
      image: "images/cases/recruiting-platform.jpg",
      subtitle: "面向海外雇主与中国技术人才的跨境 AI 招聘平台。通过雇主端可解释匹配与求职者端透明进度追踪，解决筛选信任难与投递无回音的双边痛点。",
      meta: [
        { label: "角色", value: "负责雇主端可解释匹配设计，参与双边匹配体验" },
        { label: "客户", value: "一家头部机构投资的初创公司" },
        { label: "领域", value: "双边平台，AI 匹配" },
        { label: "成果", value: "双边核心体验从 0 到 1 设计并上线" },
      ],
      sections: [
        {
          label: "项目背景",
          statement: "海外雇主难以高效找到合适人选，求职者投出的简历也常石沉大海。",
          paragraphs: [
            "这个平台旨在提升海外技术岗招聘的匹配效率：海外雇主触达中国技术人才门槛高、筛选耗时长，求职者投出简历后也常常杳无音信。",
          ],
        },
        {
          label: "核心痛点",
          statement: "双边平台两端高度依存，任何一端体验失衡，另一端供给都会迅速流失。",
          paragraphs: [
            "雇主与求职者两端的体验必须同时跑通。任何一端缺乏信任或反馈，另一端的活跃度与供给就会随之下降。",
          ],
        },
        {
          label: "主要用户",
          statement: "雇主与求职者的核心顾虑截然不同，需要分别破题。",
          paragraphs: [
            "海外招聘团队筛选成本高，对中国候选人缺少天然信任基础，需要附带清晰判断依据的精准推荐；中国技术人才投递海外岗位时，经常面临无回音、不清楚自身差距与改进方向的困境，需要透明的进度追踪与针对性建议。设计必须同时赢得两端的信任。",
          ],
        },
        {
          label: "设计理念",
          statement: "对雇主讲清推荐依据，对求职者透明展示申请进度。",
          paragraphs: [
            "雇主端围绕「可解释匹配」展开：每位候选人都附带匹配分与六维构成依据，雇主可随时展开档案或一键否决，否决理由会实时调整后续推荐的维度权重；招聘漏斗（已邀请 / 待回复 / 不合适）全程可见。求职者端重点消除等待焦虑：Skill Map 竞争力雷达帮助求职者看清相对位置，AI 助手自动投递并追踪每份申请的状态，职业 Agent 通过对话协助明确投递方向。",
            "匹配分只代表 AI 的把握程度，不替代最终决定；雇主的每一次采纳与否决，都会反馈并校准下一轮推荐。",
          ],
        },
        {
          label: "项目成果",
          statement: "双边核心体验从 0 到 1 完成设计并上线。",
          paragraphs: [
            "平台已正式上线。雇主可逐项查看每条推荐的判断依据，求职者也能实时掌握每份申请的进展。",
          ],
        },
        {
          label: "项目复盘",
          tone: "reflection",
          paragraphs: [
            "这个项目让我收获两点认识。其一，双边产品的平衡并不意味着平均用力：雇主与求职者的诉求各异，设计要让每一端都切实感到平台在解决自己的核心难题。其二，系统反馈必须肉眼可见：雇主只有亲眼看到自己的否决确实改变了后续推荐，才会持续信任 AI。",
          ],
        },
      ],
      decisions: [
        { title: "匹配分仅表示 AI 的把握程度", rationale: "总分由硬技能、软技能、经验、时区重叠、英语与薪酬匹配六个维度实时加权得出，档案中的维度条即对应构成依据，并在分数旁明确提示「仅供参考，非最终结论」（Confidence, not a decision）。" },
        { title: "否决理由实时校准推荐权重", rationale: "点击「不合适」（Not a Fit）时需选择理由，每项理由对应调高相关维度权重（如薪资偏高上调薪酬匹配权重、资历不足上调经验权重、时区不合上调时区重叠权重），并对相似候选人在该维度同步降权。全池总分随即重算，界面同步提示系统已据此调整偏好。" },
        { title: "关键决策事实前置", rationale: "时区重叠、签证要求与到岗时间直接呈现在卡片与档案首层，免签证项标绿提示。跨境招聘中许多否决都卡在这些硬性条件上，前置展示可为双方省去无效沟通。" },
        { title: "筛选时无需频繁返回列表", rationale: "在档案抽屉内支持 ← / → 键连续切换下一位候选人、Esc 关闭，顺序严格同步当前榜单。筛选属于高频连续操作，减少跳回列表的中断能明显提升效率。" },
        { title: "支持两位候选人并排对比", rationale: "对比视图将两位候选人并排呈现，用双向对比条（旋风图）直观标出各维度差距与领先方，贴合招聘中横向权衡的真实决策习惯。" },
        { title: "视图密度由用户自主切换", rationale: "提供列表与卡片双视图：快速初筛时用紧凑列表，深入评估时切到完整卡片，由用户按当前筛选阶段自主选择。" },
      ],
    },
    {
      id: "ux-metrics",
      title: "体验指标体系",
      location: "上海",
      year: "2023",
      image: "images/cases/ux-metrics.jpg",
      subtitle: "面向某全球数字科技企业研究院的体验度量框架。通过双层指标体系与商业价值传导链，解决各业务线口径不一、体验投入难以横向评估的痛点。",
      meta: [
        { label: "角色", value: "高级体验策略顾问" },
        { label: "客户", value: "某全球数字科技企业，研究院" },
        { label: "领域", value: "体验策略，度量体系" },
        { label: "成果", value: "战略提案，未落地" },
      ],
      sections: [
        {
          label: "项目背景",
          statement: "各业务团队对「好体验」缺乏统一标准，管理层难以横向比较。",
          paragraphs: [
            "2023 年，某全球数字科技企业旗下研究院希望为一款处于战略转型期的核心产品，建立兼顾业务目标与用户体验的衡量体系。当时各业务团队对体验优劣缺少共识，指标定义、数据来源与评估方式各自为政，管理层无法横向比较体验表现，产品团队也缺乏统一依据来定位问题与验证改版成效。",
          ],
        },
        {
          label: "项目性质",
          statement: "该项目止步于战略提案阶段，未进入实施落地。",
          paragraphs: [
            "这是一项为期 4 周的阶段性战略咨询交付。我作为高级体验策略顾问，负责利益相关方访谈、研究洞察提炼、体验指标框架搭建与试点方案设计。项目最终因客户预算调整止步于提案阶段，未进入后续实施与数据追踪。",
          ],
        },
        {
          label: "核心挑战",
          statement: "这套度量体系需要同时兼顾四项要求：可比性、长期性、统一性与差异性。",
          paragraphs: [
            "搭建这套体系必须同时破解四个难题。可比性：体验收益与投入成本须换算至统一尺度，权衡才有据可依；长期性：A/B 测试与调研往往只反映短期波动，而体验恶化引发的用户流失会在数月内悄然显现；统一性：同一套框架既要覆盖全业务与全人群，又不能因指标过于庞杂而难以监测落地；差异性：流失一名高价值用户与流失一名低活跃用户，对业务造成的代价截然不同。",
          ],
        },
        {
          label: "设计理念",
          statement: "采用双层指标结构，并通过传导链将体验表现与商业价值关联起来。",
          paragraphs: [
            "方案采用双层 UX 度量框架：通用指标确保跨业务可比，场景化指标保留各业务的自身特性。两层之间由一条传导链串联：产品维度指标作为自变量，影响短期体验满意度，进而预测长期体验满意度，最终折算为商业价值；量化关系选用广义线性模型，以保证结果可解释。",
            "构建框架前，我们先开展了桌面研究与专家访谈：拆解国内外对标产品的核心场景、指标体系、埋点方案、商业模式与内部决策流程，沉淀出覆盖业务、体验满意度与产品维度的指标池，并划分为「结果指标」与「核心驱动指标」两级。体系还明确写入多条不可突破的体验底线，不随短期商业目标让步。",
          ],
        },
        {
          label: "项目成果",
          statement: "4 周内交付了完整指标框架与试点看板示意；此后因客户预算调整未继续推进，框架未经线上真实数据验证。",
          paragraphs: [
            "团队在 4 周内交付了完整的双层指标框架、对标产品指标池分析、核心洞察报告，以及商业价值与产品维度的示意看板。项目止步于提案阶段，模型参数未经真实业务数据验证。",
          ],
        },
        {
          label: "项目复盘",
          tone: "reflection",
          paragraphs: [
            "这个项目让我站到更高视角审视体验设计：关注点从「如何把体验做好」，延伸到「如何向组织证明体验值得投入」。指标体系的价值，在于把体验转译成管理层能够评估、比较和决策的共同语言。方案虽未落地，但此后每做一个设计决策，我都会先审视它的成本与收益能否放在同一套标准下衡量。",
          ],
        },
      ],
      decisions: [
        { title: "统一换算单位", rationale: "体验与商业的底层指标可以很多，但模型的最终输出必须收敛到统一单位（如货币价值）。只有换算到同一尺度，体验投入与收入之间的权衡才有依据。" },
        { title: "用短期指标预测长期流失", rationale: "体验恶化导致的流失往往持续 3–6 个月，等长期指标下滑时通常为时已晚。模型通过短期行为波动预测长期流失风险，把预警提前到仍可干预的窗口期。" },
        { title: "一套体系覆盖所有业务", rationale: "各团队自建口径会导致无法横向对比、难以向管理层汇报。统一框架覆盖全业务与全人群，并将指标池分为「结果指标」与「核心驱动指标」两层，把复杂度控制在可落地的范围内。" },
        { title: "不同人群采用不同权重", rationale: "流失一名高价值用户与流失一名低活跃用户，业务代价相差悬殊。价值模型按人群设定差异化权重，避免一刀切造成结果失真。" },
        { title: "体验底线写入体系", rationale: "指标体系同时明确了不可突破的体验底线：首页无弹窗、统一的浏览界面、克制的营销推送。这些底线写入制度规范，不依赖各版本团队临时把握。" },
      ],
    },
    {
      id: "dg-portal",
      title: "数据治理门户",
      location: "上海",
      year: "2022",
      image: "images/cases/dg-portal.jpg",
      subtitle: "面向欧莱雅全公司员工的企业级数据治理门户。通过整合 56 个数据源与分层学习路径，解决数据口径不一、员工查数核数耗时长的痛点。",
      meta: [
        { label: "角色", value: "产品与体验设计" },
        { label: "客户", value: "L'ORÉAL 欧莱雅" },
        { label: "领域", value: "数据平台，数据治理" },
        { label: "成果", value: "数据处理时间最高 -50%" },
      ],
      sections: [
        {
          label: "背景与挑战",
          statement: "企业数据散落在 56 个来源中，员工大量精力耗在找数与核对上。",
          paragraphs: [
            "欧莱雅的企业数据原本分散在 56 个来源、20 余套口径不一的数据集中，员工每月不得不花费大量时间收集、清洗与核对。项目目标非常清晰：以共享域数据集（SDDS）为底座，让全公司员工真正把数据用起来。",
          ],
        },
        {
          label: "设计与用户",
          statement: "将分层培训体系直接嵌入门户学习中心。",
          paragraphs: [
            "我将目标用户细分为普通业务用户、进阶用户与数据专家三类，为每类人群定制差异化学习路径，并将培训内容直接融入平台的学习中心（Learning Center）。",
          ],
        },
        {
          label: "项目成果",
          statement: "门户上线后，每人每月数据处理时间从 8 小时降至 4 小时。",
          paragraphs: [
            "最终交付的统一门户承载 18 个数据域，涵盖 Learning Center、Data Catalog 与 Data Quality 三项核心能力。上线后，员工每人每月的数据处理时间从 8 小时降至 4 小时，最高节省 50%。",
          ],
        },
        {
          label: "项目复盘",
          tone: "reflection",
          paragraphs: [
            "这个项目让我意识到，数据平台落地的关键难点往往在于用户：系统上线只是起点，员工是否愿意用、能否熟练用，才真正决定项目成效。此后做企业产品，我始终把用户引导与功能设计放在同等重要的位置。",
          ],
        },
      ],
    },
    {
      id: "icustomer",
      title: "医药代表 CRM",
      location: "上海",
      year: "2021",
      image: "images/cases/icustomer.jpg",
      subtitle: "面向阿斯利康外勤医药代表的移动 CRM 平台。以代表日常拜访动线重组客户管理与审批功能，解决原有 PC 系统外出无法使用的痛点。",
      meta: [
        { label: "角色", value: "UX/UI 设计师" },
        { label: "客户", value: "AstraZeneca 阿斯利康" },
        { label: "领域", value: "移动 CRM，医药数字化" },
        { label: "成果", value: "统一 14 类用户的移动业务平台" },
      ],
      sections: [
        {
          label: "背景与挑战",
          statement: "医药代表大部分时间在外拜访，原有系统却只能在电脑上使用。",
          paragraphs: [
            "2021 年，阿斯利康上海找到我们，希望为医药代表打造一款移动 CRM。当时的系统建在 PC 端 Salesforce 架构上：外出拜访时查不了客户、日程不明、审批进度不透明，而代表的主要工作场景恰恰都在办公室之外。",
          ],
        },
        {
          label: "设计与用户",
          statement: "围绕医药代表一天的工作动线，按各时段实际需求组织功能。",
          paragraphs: [
            "我们对旧系统做了完整走查，归纳出四个主要痛点，随后为 5 个核心业务部、14 类用户梳理了完整的用户旅程与功能流程，并与利益相关方反复验证迭代。最终方案围绕代表的一天展开：个人主页聚合 KPI 与高频操作，客户管理支持置顶与潜力分级，待办审批进度双向透明，并针对高流动团队配套了帮助中心。",
          ],
        },
        {
          label: "项目成果",
          statement: "上线后，代表的核心工作可在手机端直接完成。",
          paragraphs: [
            "阿斯利康由此拥有了首个统一的移动业务平台。",
          ],
        },
        {
          label: "项目复盘",
          tone: "reflection",
          paragraphs: [
            "走查旧系统时我发现，它最大的症结在于：医药代表外出拜访、最需要查询信息的时候，恰恰用不了系统。此后做产品规划，我都会先摸清用户真实的一天如何度过，再界定功能范围。",
          ],
        },
      ],
    },
    {
      id: "bk-ostore",
      title: "门店销售系统",
      location: "上海",
      year: "2022",
      image: "images/cases/bk-ostore.jpg",
      subtitle: "面向海康威视海外门店一线销售的零售业务系统。将原以运营管控为中心的 SAP 流程按报价、下单、支付与发货重构，解决销售端断点多、返工频繁的痛点。",
      meta: [
        { label: "角色", value: "产品与体验设计" },
        { label: "客户", value: "HIKVISION 海康威视" },
        { label: "领域", value: "企业系统重设计，零售数字化" },
        { label: "成果", value: "端到端销售流程重构" },
      ],
      sections: [
        {
          label: "背景与挑战",
          statement: "原有系统按后台管控逻辑搭建，一线销售日常频繁遭遇流程断点与返工。",
          paragraphs: [
            "这套门店系统服务于波罗的海三国的本地团队，却沿用了以运营管控为主的 SAP 使用方式。系统重心放在运营审核、流程管控和后台数据维护上，页面与节点按内部职能划分；而销售在到店前、与客户沟通以及成交后，面对的是一条连续的业务线。报价、下单、支付与发货环环相扣，必要的信息和操作却分散在不同模块，销售不得不在系统规则、客户提问和现场节奏之间来回切换。",
            "一线员工觉得难用，不只是因为步骤繁琐。任何信息缺失、状态不同步或审批滞后，都会卡住后续推进，销售需要反复核对、补填和催办，客户也无从知晓下一步进展。为了完成一笔订单，销售不得不先适应后台式的界面与流程语言，系统反而加重了日常沟通与返工成本。",
          ],
        },
        {
          label: "设计与用户",
          statement: "将 SAP 与 WMS 的复杂规则留在后台，前台围绕报价、下单、支付与发货的销售动线重构。",
          paragraphs: [
            "设计的切入点，是将 SAP 与 WMS 的底层规则与数据能力留在后台，为波罗的海三国的销售团队打造清晰顺手的前端作业体验。我们从差距分析入手，重新梳理前台销售场景、中台数据能力与后端系统的边界，再沿报价、下单、支付与发货的业务主线，绘制贴合销售节奏的端到端旅程与信息架构。每页仅保留当前步骤必需的信息，关键内容一屏可读。",
          ],
        },
        {
          label: "项目成果",
          statement: "重构后的流程围绕一线销售成单运转。",
          paragraphs: [
            "销售端到端流程完成重构，一线日常作业中的断点与返工随之减少。",
          ],
        },
        {
          label: "项目复盘",
          tone: "reflection",
          paragraphs: [
            "重构企业老系统，难点往往在于扭转各方的认知：系统究竟是首先为了后台管控，还是为了帮一线把业务做成。此后接手企业产品，我都会先厘清系统的首要服务对象。",
          ],
        },
      ],
    },
  ],
}

export const mediumsConfig: MediumsConfig = {
  sectionLabel: "领域",
  items: [
    {
      cn: "体验策略",
      en: "STRATEGY",
      description:
        "用户与市场研究、旅程地图、服务蓝图与价值主张设计。把模糊的商业机会转化为团队看得懂、能拍板的方案。",
    },
    {
      cn: "企业 AI",
      en: "ENTERPRISE AI",
      description:
        "场景筛选、人机协作流程与 PoC 到 MVP 路线图。推动 AI 真正融入企业的日常作业。",
    },
    {
      cn: "叙事沟通",
      en: "STORYTELLING",
      description:
        "高管汇报叙事、工作坊引导与复杂系统可视化。把复杂议题梳理清晰，支撑跨团队共识与决策。",
    },
    {
      cn: "服务设计",
      en: "SERVICE DESIGN",
      description:
        "端到端服务概念设计与跨部门协同。从机会洞察到 PoC 验证，推动方案落进真实业务。",
    },
  ],
}

export const experienceConfig: ExperienceConfig = {
  title: "履历",
  jobs: [
    {
      period: "2022 — 至今",
      company: "BCG 波士顿咨询",
      role: "资深数字专家",
      location: "上海",
      summary:
        "为大型企业提供 AI 与数字化转型咨询，客户多为世界 500 强，覆盖制造、金融与保险等行业。近两年专注企业 AI 工作流体验设计与 AI 创意工作流搭建，负责从机会识别到可验证 PoC 的体验策略与产品设计。",
      logoPath: "images/logos/bcg.svg",
    },
    {
      period: "2020 — 2022",
      company: "Capgemini 凯捷咨询",
      role: "高级数字产品经理 II",
      location: "上海",
      summary:
        "负责四个跨市场企业数字产品从需求发现到交付的全流程，覆盖地产、汽车、零售与医药行业。入职 18 个月获得晋升，期间曾主持公司年会。",
      logoPath: "images/logos/capgemini.svg",
    },
    {
      period: "2019 — 2020",
      company: "CBi ChinaBridge",
      role: "UX 与服务设计策略师",
      location: "上海",
      summary:
        "运用用户研究、旅程地图与服务蓝图协助客户拓展 B2B 新业务；主持跨部门共创工作坊，推动方案从概念走向原型验证。",
      logoPath: "images/logos/cbi.png",
    },
    {
      period: "2016 夏",
      company: "frog Design",
      role: "设计实习生",
      location: "美国",
      summary:
        "本科三年级暑期实习，参与产品与体验设计项目。",
      logoPath: "images/logos/frog.svg",
    },
  ],
  clientsTitle: "服务过的客户",
  clients: [
    { name: "蚂蚁集团", industry: "金融科技" },
    { name: "阿斯利康", industry: "医药健康" },
    { name: "宜家家居", industry: "消费零售" },
    { name: "欧莱雅", industry: "美妆个护" },
    { name: "宝马", industry: "汽车出行" },
    { name: "海康威视", industry: "智能物联" },
    { name: "华为", industry: "通信科技" },
    { name: "某全球头部电子制造企业", industry: "电子制造" },
  ],
  resumeLabel: "下载完整简历",
  resumePath: "resume-linfeng-hua.pdf",
}

/* 「关于」独立页 —— 开场是一张点阵世界地图：四座城市、三段跨太平洋的航线，
 * 旁边一只机械滚动的年份。滚动即行走，年份随航线一起滚动。
 * 城市 id 对应 src/data/journeyMap.ts（由 scripts/generate-journey-map.mjs 生成）。 */
export interface JourneyCity {
  id: string
  name: string
  latin: string
  year: number
  caption: string
  coords: string
}

export interface AboutEduItem {
  period: string
  school: string
  detail: string
}

export interface AboutConfig {
  backLabel: string
  heroTitle: string
  scrollHint: string
  cities: JourneyCity[]
  presentLabel: string
  clusterLabel: string
  bioTitle: string
  /* The first sentence, set as the positioning line under the name. */
  bioLead: string
  bioParagraphs: string[]
  portraitAlt: string
  eduLabel: string
  eduItems: AboutEduItem[]
  contactCtaLabel: string
  contactCtaHref: string
  teaserLabel: string
  teaserTitle: string
  teaserLine: string
  teaserCta: string
}

export const aboutConfig: AboutConfig = {
  backLabel: "返回",
  heroTitle: "南京、罗利、旧金山、上海",
  scrollHint: "向下滚动",
  cities: [
    {
      id: "nanjing",
      name: "南京",
      latin: "NANJING",
      year: 1994,
      caption: "出生于南京，在此生活至 17 岁。",
      coords: "32.06°N 118.80°E",
    },
    {
      id: "raleigh",
      name: "罗利",
      latin: "RALEIGH",
      year: 2011,
      caption: "17 岁赴美就读高中。",
      coords: "35.78°N 78.64°W",
    },
    {
      id: "sanfrancisco",
      name: "旧金山",
      latin: "SAN FRANCISCO",
      year: 2013,
      caption: "就读于 CCA 工业设计专业，辅修人机交互。",
      coords: "37.77°N 122.42°W",
    },
    {
      id: "shanghai",
      name: "上海",
      latin: "SHANGHAI",
      year: 2018,
      caption: "2018 年回国，此后一直在上海工作。",
      coords: "31.23°N 121.47°E",
    },
  ],
  presentLabel: "至今",
  clusterLabel: "南京与上海，相距约 300 公里",
  bioTitle: "华临风",
  bioLead: "我专注于数字产品与 AI\u00A0应用的设计、构建和交付。",
  bioParagraphs: [
    "17 岁赴美求学，在加州艺术学院主修工业设计，辅修人机交互。2018 年回国后，先后从事服务设计、数字产品管理和企业数字化咨询，于 2022 年加入 BCG。",
    "我的工作横跨业务、设计与技术。从理解复杂的业务问题，到产品定义、技术验证和实际交付，我始终关注如何将想法转化为真正可用的产品。",
    "工作之外，我持续探索 AI 的应用边界。自 2024 年起，我开始研究本地模型与 AI 工作流，独立设计与开发了多智能体决策画板 SYMPŌ 和 3D 模组创作工具 MOD WORK。SYMPŌ 已上线并开放内测。",
    "我尤其关注人与 AI 的协作关系：如何让 AI 帮助人更好地理解问题、形成判断和采取行动，同时保留人对最终决策的掌控权。",
  ],
  portraitAlt: "华临风",
  eduLabel: "教育",
  eduItems: [
    {
      period: "2013 — 2017",
      school: "CCA 加州艺术学院",
      detail: "工业设计学士，辅修人机交互",
    },
  ],
  contactCtaLabel: "联系我",
  contactCtaHref: "mailto:hualinfeng2020@gmail.com",
  teaserLabel: "经历",
  teaserTitle: "经历",
  teaserLine: "我在南京长大，17 岁赴美求学，2018 年回到上海工作。",
  teaserCta: "查看完整经历",
}

export const footerConfig: FooterConfig = {
  visionText:
    "欢迎探讨 AI\u00A0Agent 产品机会，或交流企业 AI 落地合作。",
  brandName: "HUA LINFENG",
  columns: [
    {
      heading: "联系",
      entries: [
        {
          text: "hualinfeng2020@gmail.com",
          href: "mailto:hualinfeng2020@gmail.com",
        },
        { text: "微信：bananash1208", href: "", icon: "wechat" },
        { text: "+86 180 5196 0860", href: "tel:+8618051960860" },
      ],
    },
    {
      heading: "认证",
      entries: [
        { text: "NVIDIA GenAI LLMs", href: "", icon: "badge" },
        { text: "Azure AI Fundamentals", href: "", icon: "badge" },
        { text: "BCG GenAI Fluency", href: "", icon: "badge" },
      ],
    },
    {
      heading: "驻地与教育",
      entries: [
        { text: "中国上海", icon: "pin" },
        { text: "CCA 工业设计学士，辅修人机交互", icon: "school" },
      ],
    },
  ],
  copyright: "© 2026 华临风 HUA LINFENG",
  videoPath: "",
}

export const projectDetailConfig: ProjectDetailConfig = {
  backLabel: "← 返回",
  demoLabel: "点击预警卡片，或输入问题",
  recruitingDemoLabel: "打开候选人档案，或与 AI 招聘助手对话",
  briefingDemoLabel: "选择角色并澄清需求，再由 AI 生成初稿",
  dramaDemoLabel: "从一句话到一支短剧，五道门由你放行",
  icustomerDemoLabel: "搜索客户、查看档案并新建拜访",
  playLabel: "体验 demo",
  collapseLabel: "退出演示",
  decisionsLabel: "设计决策",
  nextLabel: "下一项目",
}

export const worksIndexConfig: WorksIndexConfig = {
  indexLabel: "作品索引",
  indexAriaLabel: "作品索引 — 选择任意案例，直接打开",
  closeLabel: "关闭",
  currentLabel: "正在阅读",
  browseGalleryLabel: "返回首页浏览全部作品",
  featuredLabel: "公司项目：AI 产品",
  moreLabel: "公司项目：企业系统与平台",
  personalLabel: "独立项目",
  chaptersLabel: "章节",
  overviewLabel: "概览",
  demoEntryLabel: "现场 demo",
  progressEntryLabel: "进展与架构",
  decisionsEntryLabel: "设计决策",
  nextEntryLabel: "下一项目",
}

export const copilotShowcaseConfig: CopilotShowcaseConfig = {
  title: "智造 Copilot 演示",
  caption: "从一个宽泛命题出发，落地为车间里一条可核验、也可否决的调参建议。",
  scenes: [
    "客户最初的问题很宽泛：生成式 AI 能改善哪些生产场景？",
    "经四个维度筛选试点，锁定最依赖资深经验的工艺调参。",
    "调取工艺曲线，检索历史相似案例，比对工艺窗口。",
    "每条建议均附带依据：历史命中率、影响范围与风险提示。",
    "一线人员可继续追问，AI 给出可核对的判断依据。",
    "由人决定采纳或否决，每次决策连同理由回填知识库。",
  ],
  ctaLabel: "查看完整案例",
  skipLabel: "跳过演示",
}

export const agentMethodConfig: AgentMethodConfig = {
  title: "注意力编排",
  teaser: [
    "用户的注意力是有限的设计资源。",
    "设计 AI 产品，还要界定 AI 何时介入、何时展开、何时保持静默。"
  ],
  teaserCta: "查看设计原则",
  intro: "用户的注意力是有限的设计资源。设计应当以尽可能低的认知负荷，换取清晰、顺畅且高效的使用体验。",
  principles: [
    {
      "title": "克制",
      "body": "界面上的每个元素都应有明确作用。无助于当前目标的内容，主动删减、合并或弱化。"
    },
    {
      "title": "注意力层级",
      "body": "每个交互状态原则上只确立一个主焦点，其余信息围绕主焦点组织，避免争夺视觉权重。"
    },
    {
      "title": "渐进式披露",
      "body": "顺应用户当前的目标与任务进度，分阶段呈现信息与功能，避免一次摊开全部选项。"
    },
    {
      "title": "注意力转移",
      "body": "当任务推进到下一阶段时，借助构图、层级、状态变化与克制的动效，自然引导视线过渡。"
    },
    {
      "title": "上下文连续性",
      "body": "简洁不能以牺牲关键上下文为代价，不割裂信息关联，也不增加无谓的跳转成本。"
    }
  ],
  scenarioTitle: "在 AI 产品中",
  scenarioIntro: "传统软件被动响应人的操作，AI Agent 则会主动推理、表达并采取行动。因此设计 AI 产品，还要界定 AI 何时介入、何时展开、何时保持静默。",
  attention: {
    "project": "AI 剪辑 Agent",
    "stage": "原型阶段",
    "directionLabel": "当前方向",
    "direction": "自动粗剪，并标出关键瞬间",
    "speaker": "critic",
    "silent": "其余 4 个 Agent 保持静默",
    "focus": {
      "label": "Critic 提出反对",
      "text": "受访的 5 位创作者中，有 4 位在粗剪后仍会逐段回看素材，标注关键瞬间未必能省下时间。",
      "actions": [
        "用 3 段素材验证",
        "维持当前方向"
      ]
    },
    "quiet": "新增 5 份访谈记录，已存为草稿。",
    "caption": "五个 Agent 协同运转，用户只需处理眼前这一项判断。"
  },
  sympoLine: "这些原则直接写入了 SYMPŌ 的阶段约定：AI 产出默认为草稿，Critic 只在意见相左时发言，任何越界行为都按缺陷处理。",
  sympoCta: "阅读 SYMPŌ 案例",
}

export const workflowConfig: WorkflowConfig = {
  title: "从模糊构想到产品上线",
  lede: "先用追问逼近真问题，再通过结构化拆解写成需求，最后将任务分派给合适的模型。方案取舍与最终验收由我把关。",
  stages: [
    { title: "问题定义", line: "借助 ChatGPT 反复追问、检验假设，从零散念头中提炼出真正要解决的问题。" },
    { title: "结构化", line: "运用咨询积累的分析框架拆解问题，整理出产品需求、执行指令与验收标准。" },
    { title: "任务分配", line: "按任务复杂度与风险匹配模型及推理深度，每项任务只读取必要的上下文。" },
    { title: "验证与交付", line: "关键判断交由多个模型独立评估、交叉核对，未达标准的任务退回重做。" },
  ],
  fragments: [
    { text: "做一个更聪明的聊天机器人？", struck: true },
    { text: "换一个能力更强的模型？", struck: true },
    { text: "在笔记软件里接个 AI？", struck: true },
    { text: "聊了一下午，结论落在哪儿了" },
    { text: "否决过的方案又被重提一遍" },
    { text: "事实证据和主观观点混在一处" },
    { text: "新证据进来，旧判断还成立吗" },
  ],
  askedBy: "ChatGPT",
  question: "瓶颈在模型能力，还是思考过程没有沉淀下来？",
  problem: "对话一长，敲定的结论和否决的理由就被淹没了。",
  sheetTitle: "需求说明",
  sheetProject: "SYMPŌ",
  rows: [
    { label: "用户", value: "借助 AI 推演前期产品决策的一人公司" },
    { label: "问题", value: "结论与否决理由被长对话淹没", problem: true },
    { label: "需求", value: "证据、判断与方向并列在一块画板上" },
    { label: "验收", value: "否决的方向保留理由；出现新证据时提示重评", accept: true },
  ],
  tasks: [
    { model: "ChatGPT", role: "需求澄清", task: "界定哪些决策只能由人拍板", depth: "高", reads: [0, 2] },
    { model: "Claude Code", role: "设计与前端", task: "画板、卡片与决策面板", depth: "中", reads: [1] },
    { model: "Codex", role: "后端与系统逻辑", task: "本地与云端模型的任务路由", depth: "高", reads: [2, 3] },
    { model: "Gemini", role: "创意探索", task: "四个 AI 角色的命名方案", depth: "低", reads: [0] },
  ],
  depthLabel: "推理",
  readsLabel: "读取",
  contextLabel: "项目上下文",
  contextWhere: "GitHub / Notion",
  context: ["项目背景", "设计规范", "关键决策", "执行进展"],
  reworkTask: 2,
  reviewNote: "云端不可用时怎么办？",
  reworkLine: "补充：云端不可用时如实提示",
  criteria: ["否决的方向保留理由", "出现新证据时提示重评"],
  productCaption: "SYMPŌ macOS 桌面端",
  aria: "以 SYMPŌ 为例：七条零散念头经 ChatGPT 追问，三条关于工具和模型的假设被划掉，剩下的指向真问题：对话一长，敲定的结论和否决的理由就被淹没了。问题被整理为需求说明，包含用户、问题、需求与验收标准，再拆分为四项任务，分别交给 ChatGPT、Claude Code、Codex 与 Gemini，按不同推理深度仅读取所需项目上下文。验收时，Codex 的任务因缺少云端不可用时的处理被退回，补充后通过。最终交付 SYMPŌ 决策面板，两条验收标准均在界面中落地并由我验收。",
}

export const sympoConfig: SympoConfig = {
  projectId: "sympo",
  title: "SYMPŌ",
  tagline: "面向前期产品决策的多 Agent 空间画布。通过版本留痕与细粒度回退，解决 AI 改稿直接覆盖、关键决策被长对话淹没的痛点。",
  keyFacts: [
    { label: "产品建设", value: "0–1", text: "独立完成产品定义与交付" },
    { label: "技术架构", value: "Hybrid", text: "本地与云端模型协同" },
    { label: "协作机制", value: "Multi-Agent", text: "多角色参与分析与决策" },
    { label: "产品验证", value: "10", unit: "家", text: "一人公司参与内测" },
  ],
  milestonesLabel: "进展",
  milestones: [
    { date: "2026.11.27", title: "官网上线", notes: ["sympoai.com"] },
    { date: "2026.11.28", title: "macOS 首版上线", notes: ["桌面端 MVP"] },
    { date: "2026.12", title: "Windows 版本适配" },
    { date: "当前", title: "内测中", notes: ["10 家一人公司参与内测"], now: true },
  ],
  lede: [
    "这个项目源于我自己的使用痛点：用 AI 推演复杂问题时，对话越长，脉络越容易散乱。聊天窗口只能线性向下滚动，敲定的结论与否决的方案很快被淹没，换一个窗口，AI 又会把旧建议重新提一遍。",
    "SYMPŌ 把推演过程摊开在一块画板上，证据、判断与候选方向并列呈现。四个子 Agent 由 Copilot 统一编排，分别负责核查证据、拆解方向、制作原型与对照来源审查。被否决的方向连同理由一并留存；新证据出现时，系统会提示是否需要重评既有决策。",
  ],
  facts: [
    { label: "角色", value: "独立设计与开发" },
    { label: "架构", value: "Superagent 架构：一个编排者统筹调度四个专职子 Agent" },
    { label: "模型", value: "同时接入云端模型与本地模型，按任务路由分配" },
    { label: "平台", value: "适配 macOS 与 Windows 桌面端，并针对多终端设计交互" },
    { label: "开发", value: "设计与前端由 Claude Code 完成，后端与系统逻辑由 Codex 完成，关键代码由我亲自审查" },
  ],
  siteHref: "https://sympoai.com",
  siteLabel: "官网",
  demoHref: "https://sympo-demo.pages.dev/",
  demoLabel: "体验 demo",
  demoNote: "",
  sourceHref: "https://github.com/hlf2010-art/Vellum",
  sourceLabel: "GitHub",
  caseLabel: "阅读完整案例",
  ledeImage: "images/cases/sympo-decision.jpg",
  ledeAlt: "SYMPŌ 决策面板：已选定的方向 B 及其理由与来源、被搁置的方向 A 和 C 及各自理由，以及决策后新增的一条证据",
  ledeCaption: "SYMPŌ 决策面板，截自公开 demo",
  ledeNotes: [
    { top: 57, height: 17, label: "被搁置的方向连同理由一并留存" },
    { top: 77, height: 17, label: "决策后新增的证据，可据此重新评估" },
  ],
  boardImage: "images/cases/sympo-board.jpg",
  boardAlt: "SYMPŌ 画板：证据、判断和候选方向按阶段排列",
  boardCaption: "SYMPŌ 画板按阶段分为收集、探索、原型与快照四个区域。",
  walkEmbed: "embeds/sympo/board.zh.html",
  walkAlt: "SYMPŌ 真实界面：方向 B 已选定，新加入的内测证据对其构成反驳，Strategist 与 Critic 对照来源复核后给出结论，用户打开决策面板，在维持 B 与重新选择之间做出判断。",
  crewLabel: "四个 AI 角色",
  crewTitle: "四个角色各司其职，每次发言前先读取当前阶段的简报。",
  crew: [
    { name: "Scout", job: "核查证据", line: "“这两条差评，其实是同一个人发的。”" },
    { name: "Strategist", job: "拆解方向", line: "“如果方向 B 成立，十份粗剪里剪辑师能留下九份。”" },
    { name: "Wright", job: "制作原型", line: "“方向 B 的原型做好了，要采纳吗？”" },
    { name: "Critic", job: "对照来源审查", line: "“目前没有证据表明剪辑师需要一键成片。”" },
  ],
  orchTitle: "Copilot 统一编排，每个子 Agent 只读取与职责相关的上下文。",
  orchHub: { label: "编排者", name: "Copilot", body: "根据请求判断需要哪些角色，每次最多指派两个并分别明确任务。用户点名特定角色时，仅由该角色响应。每个子 Agent 发言前都会先读一份当前阶段的简报。" },
  orchRoles: [
    { name: "Scout", scope: "证据卡片、相关文档与已接入的外部资料" },
    { name: "Strategist", scope: "判断、方向与已采纳的方案" },
    { name: "Wright", scope: "已采纳的方向与待制作的对象" },
    { name: "Critic", scope: "所选卡片及其来源、已观察到的证据" },
  ],
  orchScopeLabel: "可见上下文",
  orchHandoffTag: "复核流转草稿",
  orchHandoff: "草稿复核：进入规划模式或用户要求审查时，子 Agent 生成的草稿会交由 Critic 对照画板来源核查。",
  orchOut: { label: "汇总", name: "统一答复", body: "Copilot 整合各子 Agent 的结论，输出一条完整答复。" },
  rulesLabel: "AI 行为规范",
  rulesTitle: "这些规则均写入阶段约定，任何越界的 AI 行为都按缺陷处理。",
  rules: [
    "AI 生成的内容默认为草稿，经用户确认采纳后才生效。",
    "对已采纳的内容，AI 只能提出修改建议，不能直接修改或删除。",
    "被否决的方向不删除，结果与原因记在卡片上，便于日后回溯。",
    "AI 的观点只能标为「提议」，一手实测证据由人获取。",
    "每个提问都支持用户自由填写，AI 选项仅供参考。",
  ],
  logLabel: "决策记录",
  logTitle: "几个关键决策",
  log: [
    {
      date: "边界",
      title: "暂不做 24 小时常驻 Agent",
      body: "我系统研究过常驻后台 Agent 的架构实践。但 SYMPŌ 是用户在场时才协同工作的工具，后台常驻不仅带来成本与隐私顾虑，也容易削弱掌控感。最终我只吸收了其中的角色分工思路；若将来确有必须在应用关闭时执行的任务，再另行评估。",
    },
    {
      date: "路由",
      title: "轻任务本地跑，重任务上云端",
      body: "本地 9B 模型足以胜任对话与打标签，但面对拆解方向和综合判断明显吃力。Auto 模式下，重任务优先走云端，并设每日调用额度，将最后四分之一专留给重任务。云端不可用时会如实提示，不以规则冒充模型回答。",
    },
    {
      date: "Critic",
      title: "先独立判断，再对照他人",
      body: "Critic 先独立阅读画板并得出结论，再查看 Strategist 的判断；意见一致时保持静默，提出反对时必须指向具体卡片并给出可执行的核查方式。Critic 配有独立评测集，其中一半画板刻意设置了错误解读。",
    },
  ],
  systemLabel: "设计系统",
  systemTitle: "49 个组件，一份 tokens.json",
  systemBody: "颜色、字号与间距统一出自一份 tokens.json，所有正文配色均通过 WCAG AA 对比度标准。自动化脚本定期校验应用与设计系统的一致性。官网直接采用应用自身的卡片与连线组件搭建，未放静态截图。",
  systemStats: [
    { value: "49", label: "个组件" },
    { value: "AA", label: "正文对比度" },
  ],
}

export const interludeConfig: InterludeConfig = {
  kicker: "AI 产品的共同原则",
  lineA: "AI 起草，",
  lineB: "人定稿。",
}

export const chatConfig: ChatConfig = {
  entryLabel: "与 AI 临风对话",
  entryLabelShort: "AI 临风",
  panelTitle: "问 AI 临风",
  panelKicker: "AI 分身",
  greeting:
    "您好，我是华临风的 AI 分身，可以回答关于他的项目经历、方法与作品的问题。站内资料未涉及的内容我会如实说明，不作推测。",
  placeholder: "请输入您的问题",
  suggestions: [
    { label: "他最擅长什么样的项目？", prompt: "他最擅长什么样的项目？" },
    { label: "「智造 Copilot」是怎么落地的？", prompt: "详细讲讲「智造 Copilot」这个项目是怎么落地的？" },
    { label: "SYMPŌ 是怎么做出来的？", prompt: "讲讲 SYMPŌ：他为什么做、怎么设计 AI 角色的分工？" },
  ],
  leadTitle: "想直接联系他本人？",
  leadBody: "如需沟通招聘或合作，可通过下方公开方式直接联系他本人。",
  errorText: "网络连接不稳定，请重试。",
  retryLabel: "重试",
  thinkingText: "正在查阅资料…",
  disclaimer: "仅基于站内真实资料作答，请勿输入敏感信息。",
  privacyTitle: "消息与隐私",
  privacyTriggerLabel: "隐私协议",
  privacySummary: "仅在本页临时保存，对话发送至 DeepSeek",
  privacyDetails: [
    "对话记录仅暂存于当前页面内存，不会写入数据库、Cookie 或浏览器本地存储，刷新或关闭页面后即消失。",
    "每次提问会将最近 12 条对话发送至 DeepSeek API，用于生成本轮回复。",
    "本站不会使用对话内容训练模型。DeepSeek 的公开政策允许其为改进服务或训练技术处理输入，但未为本网站的 API 请求约定固定保留期限，因此本站不能承诺上游会在具体多少天后删除。",
  ],
  privacyPolicyLabel: "查看 DeepSeek 隐私政策",
  privacyPolicyUrl: "https://cdn.deepseek.com/policies/zh-CN/deepseek-privacy-policy.html",
  caseCtaLabel: "查看完整案例",
  resumeTitle: "华临风　完整简历",
  resumeSubtitle: "PDF，英文版",
  resumeCtaLabel: "下载",
  actionFallbackText: "相关入口见下方。",
  suggestionsLabel: "可以先从这些问题问起",
  followupsLabel: "接着可以问",
  sourceLabel: "依据",
  attachmentLabel: "附件",
  sendLabel: "提问",
  copyLabel: "复制",
}

export function getProjectById(id: string): ProjectData | undefined {
  return galleryConfig.projects.find((p) => p.id === id)
}


/* Taken off the site for now (2026-11-30). Kept here so the case can come
   back by moving it into galleryConfig.projects and restoring its route. */
export const archivedProjects = [
    {
      id: "ai-short-drama",
      title: "剧创 AI",
      location: "上海",
      year: "2026",
      image: "images/cases/ai-short-drama.jpg",
      subtitle: "一句话进去，出来一部能播的短剧。每一步 AI 先起草，我点头才往下走。",
      meta: [
        { label: "角色", value: "独立设计 & 全栈开发" },
        { label: "客户", value: "个人项目" },
        { label: "领域", value: "AI 内容生产，创意工作流" },
        { label: "周期", value: "MVP 已闭环，持续迭代" },
        { label: "成果", value: "从一句话到可播放短剧的完整闭环" },
      ],
      sections: [
        {
          label: "项目背景",
          statement: "企业项目里，我一直在画人和 AI 的分工。这次想自己动手，做一个能跑起来的东西。",
          paragraphs: [
            "AI 短剧是我长期关注的内容形态：生成式模型让「一个人做一部剧」第一次变得可以想象，但市面上的工具大多停留在单次生成——输入提示词，得到一段视频，然后呢？真正的短剧生产是一个连续过程：故事、角色、分镜、镜头、时间线、导出，每一步都建立在上一步的结果之上。",
            "咨询项目的交付通常止步于方案与 PoC，边界画在文档和原型里。这个个人项目是我的自证：「AI 起草，人定稿」这套方法论，能不能由一个人端到端地做成真实产品——从一句话的故事想法，到一支可播放的 60 秒短剧。",
          ],
        },
        {
          label: "核心命题",
          statement: "让 AI 生成画面不难，难的是把生成的东西放进一条管得住的流水线。",
          paragraphs: [
            "AI 生成天然不确定：同一个提示词，每次结果都不同。而生产要求确定：版本不可变、修改可比较、失败可恢复、每次变更可审计。矛盾就在这里——把不确定的模型，直接接进需要确定性的生产过程，得到的不是生产力，是混乱。",
            "所以产品的骨架不是生成模型，而是围绕模型建立的生产秩序：Brief、方案、角色、分镜、时间线、导出，全部是不可变的版本实体；任务机制保证不重复执行、不丢失、可恢复；每一次批准、否决与回滚都留痕。模型可以随时更换，秩序不变。",
          ],
        },
        {
          label: "工作流设计",
          statement: "流水线有五道关，每道 AI 先起草，我批了才往下走。",
          paragraphs: [
            "闭环从一句话开始：故事想法写入不可变的 Brief 版本，AI 生成三幕八镜的导演方案，人确认假设后批准（G1）；AI 生成角色候选，人锁定形象（G2）；分镜与动态 Storyboard 逐镜确认（G3）；多轨 Timeline 合成 Preview，整片 QC 后批准（G4）；权利确认与积分预留通过，才允许导出正式 MP4（G5）。",
            "规则只有一条：未批准的候选，不能进入正式 Timeline。修改同样受控——Revision 先做影响分析，再生成不可变的新版本；版本之间可比较、可批准、可回滚。流水线的速度由人控制，而不是由模型控制。",
          ],
        },
        {
          label: "信任设计",
          statement: "AI 的每一个建议，默认都是草稿。",
          paragraphs: [
            "Brief 页里的 AI 能力——优化名称、重构故事、代写约束、推荐视觉风格——全部只进入浏览器里的可撤销草稿，人工保存新版本后才写入项目事实源。AI 永远不能直接改写现实。",
            "失败必须诚实：外部模型不可用时明确报错，不用本地规则伪装成 AI 的输出；Lip Sync 失败时保留原视频并显式记录降级原因，不生成伪成功结果。叙事定位则被锁进每一次生成的合同里——系统禁止模型根据主角性别自动套用「战神」「赘婿」「大女主」这类模板，一旦违规，任务直接失败并返回真实诊断。",
          ],
        },
        {
          label: "工程即体验",
          statement: "失败要报出来，任务断了要能接着跑。这些工程上的事，直接决定你敢不敢信它。",
          paragraphs: [
            "一次视频生成可能要十分钟。用户敢不敢把这段时间交给系统，取决于系统的每个承诺是否被兑现：任务中心把「已用时」与「参考预估」分开展示——一个是每秒更新的真实计时，一个是明确标注的猜想；进度通过 SSE 持续推送，断线可续传；取消与失败时，实体状态和积分预留安全恢复。",
            "进程重启后任务自动恢复，同一份输入产出同一份结果的确定性 Mock 让全链路可测试。这些用户看不见的工程决定，最终都变成用户看得见的信任。",
          ],
        },
        {
          label: "项目成果",
          statement: "MVP 跑通了，从一句话到一部能播的短剧。现在是本地单用户，还在改。",
          paragraphs: [
            "交付物是一个可运行的本地工作台：不配任何外部密钥，确定性 Mock 也能走通完整闭环，输出真实可播放的 H.264/AAC MP4；配置火山方舟密钥后，即可切换 Seedream 图像与 Seedance 视频的真实模型。Workflow v2 在此之上扩展了 Story Bible、多角色视觉圣经、动态 Storyboard、六轨 Timeline 与多平台导出矩阵；界面提供标准、专注、影院三种视觉密度。",
            "它的边界同样被如实记录：本地单用户，音频类 Provider 仍是确定性 Mock，权利预检仅用于演示——说清没做什么，和说清做了什么一样重要。",
          ],
        },
        {
          label: "项目复盘",
          tone: "reflection",
          paragraphs: [
            "这个项目是我方法论的完整自证。在企业项目里，我定义 AI 与人的边界；在这个项目里，我把每一条边界亲手写成了代码。最大的体会是：「AI 起草，人定稿」不是一句设计口号，而是一套可以被工程化的秩序——草稿与事实分离、批准门、版本不可变、失败要诚实。设计判断一旦变成系统约束，就再也不依赖任何人的自觉。",
          ],
        },
      ],
      decisions: [
        { title: "草稿与事实分离", rationale: "AI 的建议只进可撤销的草稿层，人工保存才成为项目事实。命名、故事重构、约束代写皆是如此——AI 永远不能直接改写现实，这是整条生产线的第一原则。" },
        { title: "批准门，而不是自动流", rationale: "G1–G5 五道门：方案、角色、分镜、成片、导出。未批准的候选不能进入正式 Timeline——流水线的速度由人控制，而不是由模型的生成速度控制。" },
        { title: "失败要诚实", rationale: "模型不可用时明确失败，不用本地规则伪装成 AI 的输出；Lip Sync 失败保留原视频并记录显式降级。假的成功比失败更伤信任。" },
        { title: "模板是模型的捷径，是产品的陷阱", rationale: "叙事定位作为独立合同锁进每一次生成，禁止模型按主角性别自动套「战神」「赘婿」「大女主」模板。类型化的捷径一旦放行，产品的世界观就交给了训练数据的平均值。" },
        { title: "先分析影响，再允许修改", rationale: "Revision 先做影响分析，再生成不可变的新版本；版本可比较、可批准、可回滚。修改的冲动，不该以破坏已批准的成果为代价。" },
        { title: "计时与预估分开", rationale: "任务中心把「已用时」（每秒更新的真实计时）与「参考预估」（明确标注的猜想）分开展示。把猜想说成承诺，是进度设计里最隐蔽的谎言。" },
      ],
    },
] satisfies GalleryConfig["projects"]
