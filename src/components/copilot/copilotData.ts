/* Design tokens sampled from Linfeng's Figma — EMS AI Copilot (node 1272:570) */

export const C = {
  bgDeep: '#141A2A',
  bgPanel: '#1C2337',
  bgCard: '#232C45',
  bgCardHover: '#28334F',
  border: '#323D5C',
  borderSoft: 'rgba(255,255,255,0.07)',
  textHi: '#EDF1F8',
  textMid: '#9BA5BC',
  textLow: '#A8B2C8',
  teal: '#2FD4A7',
  tealDim: 'rgba(47,212,167,0.14)',
  warn: '#E8C35A',
  warnDim: 'rgba(232,195,90,0.14)',
  danger: '#E5484D',
  dangerDim: 'rgba(229,72,77,0.16)',
  info: '#5B8DEF',
  glowOrange: 'rgba(232,140,60,0.10)',
  glowTeal: 'rgba(47,212,167,0.08)',
};

export const FONT = `'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif`;

export const card: React.CSSProperties = {
  background: C.bgCard,
  border: `1px solid ${C.borderSoft}`,
  borderRadius: 12,
  /* two-layer elevation: tight key + wide ambient, felt not seen */
  boxShadow: '0 1px 2px rgba(0,0,0,0.22), 0 6px 16px rgba(0,0,0,0.16)',
};

export interface RiskAlert {
  id: string;
  date: string;
  level: '高' | '中' | '低';
  machine: string;
  task: string;
  issue: string;
  kind: string;
  reporter: string;
  chart?: 'trend' | 'bars';
}

export const ALERTS: RiskAlert[] = [
  {
    id: 'a1',
    date: '2023-12-22',
    level: '高',
    machine: 'NO.933008',
    task: 'PE_96624',
    issue: '機臺 NO.933008：生產任務 PE_96624 出現 5 個飛邊產品',
    kind: '產品質量問題',
    reporter: '李師傅',
    chart: 'bars',
  },
  {
    id: 'a2',
    date: '2023-12-22',
    level: '中',
    machine: 'NO.933010',
    task: 'PE_96631',
    issue: '機臺 NO.933010：成品長度趨勢下降並逼近警告下限，請協助排查風險',
    kind: '成品質量監控',
    reporter: '系統',
    chart: 'trend',
  },
  {
    id: 'a3',
    date: '2023-12-22',
    level: '中',
    machine: 'NO.577469',
    task: 'PP_84350',
    issue: '機臺 NO.577469：生產任務 PP_84350 有 3 件產品出現氣泡黑點',
    kind: '產品質量問題',
    reporter: '張師傅',
  },
  {
    id: 'a4',
    date: '2023-12-22',
    level: '中',
    machine: 'NO.454661',
    task: 'ABS_82230',
    issue: '機臺 NO.454661：生產任務 ABS_82230 中 2 件產品出現油污',
    kind: '產品質量問題',
    reporter: '李師傅',
  },
];

export const STEPS = ['基本信息', '查看周邊', '調參建議', '決策記錄'];

export interface ChatMsg {
  role: 'user' | 'ai';
  text: string;
  params?: { label: string; from: string; to: string }[];
  note?: string;
  actions?: string[];
  steps?: string[];
  /* blast radius of the suggestion — shown as a structured chip, not prose */
  impact?: { batch: string; scope: string };
  /* decision audit-trail card — who decided what, when, on which batch */
  record?: { id: string; operator: string; time: string; batch: string };
}

/* Full showcase screenplay — a multi-round resolution story with analysis
   process, root-cause diagnosis, operator pushback, and human decision */
export const SHOWCASE = {
  userQuestion: '機臺 NO.933008 的飛邊問題怎麼處理？',
  analysisIntro: '收到。正在排查機臺 NO.933008 飛邊問題：',
  analysisSteps: [
    '調取近 2 小時工藝曲線',
    '檢索同模具歷史案例（14 起）',
    '比對 PE 材料工藝窗口',
  ],
  diagnosis: {
    text: '飛邊出現前，射出壓力峰值偏高，鎖模力接近下限。參考同模具的歷史案例，建議您核對以下參數：',
    params: [
      { label: '射出壓力', from: '57 Mpa', to: '52 Mpa' },
      { label: '熔體溫度', from: '237 °C', to: '233 °C' },
      { label: '鎖模力確認', from: '未校驗', to: '重新校驗' },
    ],
    note: '依據：過去 90 天同模具 14 起飛邊案例 · 影響範圍：僅當前任務 PE_96624 · 風險提示：降壓可能增加短射風險，建議首件全檢。',
    impact: { batch: 'PE_96624', scope: '當前任務 · 預計 1,200 件' },
  },
  followUp: {
    user: '降壓會不會造成短射？',
    ai: '有可能。請先核對首件檢查結果。若發現短射，由現場工程師判斷是否恢復原參數。我只能提供建議，無法更改機臺設定。',
    actions: ['採納建議', '繼續追問'],
  },
  acceptUser: '採納建議',
  accepted: {
    text: '已記錄您採納的建議。機臺參數未變更，是否調整由現場工程師確認。',
    record: { id: 'ADJ-20231222-047', operator: '李師傅', time: '2023-12-22 15:24', batch: 'PE_96624' },
    actions: ['撤銷採納', '查看決策記錄'],
  },
};

/* Scripted resolution flows — grounded in the case study's design principles:
   渐进式信息收集 · 建议可解释可验证 · 人工保留最终决策权 */
export const FLOWS: Record<string, ChatMsg[]> = {
  a1: [
    { role: 'user', text: '機臺 NO.933008 的飛邊問題怎麼處理？' },
    {
      role: 'ai',
      ...SHOWCASE.diagnosis,
      text: '已調取 NO.933008 近 2 小時的工藝曲線。' + SHOWCASE.diagnosis.text,
      actions: ['採納建議', '否決建議', SHOWCASE.followUp.user],
    },
  ],
  a2: [
    { role: 'user', text: 'NO.933010 成品長度逼近下限，幫我排查。' },
    {
      role: 'ai',
      text: '成品長度在 40 分鐘內持續偏移 0.12 mm，模具溫度同期出現波動。建議先核對模溫：',
      params: [
        { label: '模具溫度', from: '50 °C', to: '52 °C' },
        { label: '冷卻時間', from: '12 s', to: '13 s' },
      ],
      note: '依據：SPC 監控模型 v2.3 · 影響範圍：當前批次 · 若 2 個週期後仍偏移，建議停機檢查熱流道。',
      impact: { batch: 'PE_96631', scope: '當前批次 · 預計 860 件' },
      actions: ['採納建議', '否決建議', '繼續追問'],
    },
  ],
  generic_plan: [
    { role: 'user', text: '幫我生成 PE_96624 的調參方案' },
    {
      role: 'ai',
      text: '好的。基於材料 PE 的推薦工藝窗口與該機臺歷史穩定區間，生成候選方案 A（穩健）：',
      params: [
        { label: '射出壓力', from: '57 Mpa', to: '54 Mpa' },
        { label: '熔體溫度', from: '237 °C', to: '235 °C' },
        { label: '射出速度', from: '45 mm/s', to: '42 mm/s' },
      ],
      note: '採納只會留下決策記錄，不會更改機臺設定。',
      impact: { batch: 'PE_96624', scope: '全任務 · 預計 1,200 件' },
      actions: ['採納建議', '否決建議', '再給一版激進方案'],
    },
  ],
  generic_alerts: [
    { role: 'user', text: '目前有哪些高風險預警？' },
    {
      role: 'ai',
      text: '當前高風險預警 1 條：機臺 NO.933008 生產任務 PE_96624 出現 5 個飛邊產品（上報人：李師傅）。另有中風險 5 條、低風險 12 條。建議優先處理高風險項，需要我給出處理方案嗎？',
      actions: ['處理高風險預警', '查看全部預警'],
    },
  ],
  accepted: [
    {
      role: 'ai',
      ...SHOWCASE.accepted,
    },
  ],
  withdraw: [
    {
      role: 'ai',
      text: '已撤銷採納並保留原決策記錄。機臺參數未變更。',
    },
  ],
  /* 否決路径 — AI 只有建議權；一线的否决连同理由回流，校准後續建議 */
  rejecting: [
    {
      role: 'ai',
      text: '理解，參數保持原值，不做任何變更。方便留一句否決的理由嗎？會連同這張調參單一起歸檔，幫助系統校準後續的建議。',
      actions: ['幅度太大', '時機不合適', '與現場經驗不符'],
    },
  ],
  rejected: [
    {
      role: 'ai',
      text: '已記錄您的否決與理由，原參數不變。該條建議標記「已否決」並回填知識庫——同模具、同材料的類似場景，系統會降低此類調整的推薦權重。AI 只有建議權，決定永遠在您手上。',
      record: { id: 'REJ-20231222-048', operator: '李師傅', time: '2023-12-22 15:26', batch: 'PE_96624' },
      actions: ['重新生成一版', '查看決策記錄'],
    },
  ],
  fallback: [
    {
      role: 'ai',
      text: '我可以協助排查預警、生成調參方案或解釋參數影響。試試點擊任意預警消息的「去解決」，或問我：目前有哪些高風險預警？',
    },
  ],
};

/* 否决理由 chips — 点选即归档为训练信号 */
export const REJECT_REASON_CHIPS = ['幅度太大', '時機不合適', '與現場經驗不符'];

export const SUGGESTIONS = [
  '目前有哪些高風險預警？',
  '幫我生成 PE_96624 的調參方案',
  '飛邊問題一般怎麼調？',
];
