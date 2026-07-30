import { useEffect, useRef, useState } from 'react';
import {
  Check, CheckCheck, Download, FileText, FileDown, Lock, Mic, Paperclip, RefreshCw, SendHorizonal, Sparkles, Table2, X,
} from 'lucide-react';
import { MiniSlide, BrixWindowBar, BRIX_BAR_CSS } from './BriefingBoard';
import StageFrame from '../StageFrame';
import { B, FONT, DECISION, GEN_STEPS, HITL, PERSONAS, INTERACTIVE_OUTLINES, BRIX_BODY_H } from './briefingData';
import type { Persona, BriefQuestion } from './briefingData';
import { downloadPptx } from './makePptx';

/**
 * Interactive DeckBuddy — Claude-artifacts style split pane:
 *   LEFT  · live workbench — the deliverable grows here: Brief card fills in
 *           as the user answers, outline rows stream in page by page, the
 *           flagship page's layout is chosen and stamped, export renders a
 *           real PPTX that lands in the visitor's downloads.
 *   RIGHT · agent pane — document status + the interview that drives the
 *           workbench: the AI asks one question at a time, acknowledges each
 *           answer, and narrates its drafting steps while the outline streams.
 * Four personas ride the same pipeline at four depths of ask.
 */

const EASE_EXPO = 'cubic-bezier(0.22, 1, 0.36, 1)';

const SH_CARD = '0 1px 2px rgba(0,0,0,0.22), 0 5px 14px rgba(0,0,0,0.18)';

const TOTAL_PAGES = 18;

const fmtTime = (t: number) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

type VoiceRecognitionEvent = {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: { isFinal: boolean; 0: { transcript: string } };
  };
};

type VoiceRecognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: VoiceRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
};

type VoiceRecognitionConstructor = new () => VoiceRecognition;

type VoiceWindow = Window & typeof globalThis & {
  SpeechRecognition?: VoiceRecognitionConstructor;
  webkitSpeechRecognition?: VoiceRecognitionConstructor;
};

/* ---------- chat bubble ---------- */

function Bubble({
  role, time, children,
}: {
  role: 'user' | 'ai';
  time?: string;
  children: React.ReactNode;
}) {
  const isUser = role === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', animation: `brix-in 0.45s ${EASE_EXPO} both` }}>
      <div
        style={{
          maxWidth: '92%',
          background: isUser ? B.accentDim : B.bgCard,
          border: `1px solid ${isUser ? B.accent + '44' : B.borderSoft}`,
          borderLeft: isUser ? undefined : `2px solid ${B.accent}66`,
          borderRadius: isUser ? '8px 8px 3px 8px' : '8px 8px 8px 3px',
          padding: '7px 12px 7px',
          fontSize: 12.5, color: B.textHi, fontFamily: FONT, lineHeight: 1.5,
          boxShadow: SH_CARD,
        }}
      >
        <div style={{
          fontFamily: `'Cormorant Garamond', serif`,
          fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', marginBottom: 3,
          color: isUser ? B.textLow : B.accent,
          display: 'flex', alignItems: 'baseline', gap: 6,
        }}>
          <span>{isUser ? '我的输入' : '顾问批注'}</span>
          {time && <span style={{ fontFamily: FONT, fontSize: 8.5, fontWeight: 400, color: B.textLow, letterSpacing: '0.06em' }}>{time}</span>}
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- AI typing indicator ---------- */

function Typing() {
  return (
    <div style={{ display: 'flex', animation: `brix-in 0.3s ${EASE_EXPO} both` }}>
      <div
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: B.bgCard, border: `1px solid ${B.borderSoft}`,
          borderLeft: `2px solid ${B.accent}66`, borderRadius: '8px 8px 8px 3px',
          padding: '10px 14px', boxShadow: SH_CARD,
        }}
      >
        {[0, 1, 2].map((d) => (
          <span
            key={d}
            style={{
              width: 5, height: 5, borderRadius: 3, background: B.accent,
              animation: `brix-typing 1.05s ${0.16 * d}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------- task status helpers ---------- */

function taskText(
  stage: number, missing: number, allAnswered: boolean, stamped: boolean,
  exporting: string, exported: boolean, persona: Persona,
) {
  if (stage === 0) return allAnswered ? 'Brief 已集齐 · 可以动笔' : `澄清 Brief · 还差 ${missing} 个确认`;
  if (stage === 1) return 'AI 正在起草初稿…';
  if (stage === 2) return stamped ? '关键页版式已确认' : '初稿已生成 · 等待人工确认';
  if (exporting === 'running') return persona.fileName ? '正在渲染导出文件…' : '正在同步至共享盘…';
  if (exporting === 'done' && !exported) return '文件已就绪 · 待保存';
  return exported ? persona.exportDone : '可以导出交付';
}

/* ---------- per-persona deck content for the real export ---------- */

function deckFor(persona: Persona, outline: { no: string; title: string; note: string; src: string; flagship?: boolean }[], chosen: 'A' | 'B' | null) {
  const docTitle = {
    associate: 'PL 框架页面 · 精修稿',
    consultant: '客户进展汇报 · 初稿',
    pl: '项目推进简报 · 审阅稿',
    partner: '签单叙事 · 终版',
  }[persona.id];
  const slides = [
    {
      title: docTitle,
      subtitle: `「${persona.request}」`,
      bullets: [],
      footer: 'DeckBuddy 生成 · 模板 v3 · 全部页面可继续编辑',
    },
    ...outline.map((r) => ({
      title: r.title,
      bullets: [r.note, `素材来源：${r.src}`, r.flagship ? '高价值页面 · 已经人工确认' : 'AI 生成 · 待复核'],
    })),
    {
      title: '决策页 · 版式确认留痕',
      bullets: [
        `已选版式：${chosen === 'B' ? `B · ${DECISION.optionB}` : `A · ${DECISION.optionA}`}`,
        DECISION.checked,
        `本页素材：${DECISION.sources.join('、')}`,
      ],
    },
  ];
  return { docTitle, slides };
}

type DeckPreviewLayout =
  | 'summary' | 'context' | 'decision' | 'quote' | 'insights' | 'impact'
  | 'routes' | 'comparison' | 'waterfall' | 'risk' | 'scope' | 'investment'
  | 'timeline' | 'milestones' | 'governance' | 'open-items' | 'actions' | 'appendix';

type DeckPreviewPage = {
  title: string;
  label: string;
  layout: DeckPreviewLayout;
};

/* Every page is intentionally a different slide archetype. The miniatures are
   not decorative repeats: together they make the deck's argument legible at a glance. */
const DECK_PREVIEW_PAGES: DeckPreviewPage[] = [
  { title: '执行摘要', label: '结论先行', layout: 'summary' },
  { title: '项目背景与问题', label: '问题界定', layout: 'context' },
  { title: '推荐路径与代价', label: '关键决策', layout: 'decision' },
  { title: '市场与客户洞察', label: '客户之声', layout: 'quote' },
  { title: '关键发现', label: '洞察归纳', layout: 'insights' },
  { title: '机会与影响', label: '价值空间', layout: 'impact' },
  { title: '方案路径', label: '选择路径', layout: 'routes' },
  { title: '路径比较', label: '方案权衡', layout: 'comparison' },
  { title: '收益测算', label: '价值测算', layout: 'waterfall' },
  { title: '风险与对策', label: '风险管理', layout: 'risk' },
  { title: '实施范围', label: '工作边界', layout: 'scope' },
  { title: '资源投入', label: '投入结构', layout: 'investment' },
  { title: '推进节奏', label: '推进计划', layout: 'timeline' },
  { title: '关键里程碑', label: '阶段门槛', layout: 'milestones' },
  { title: '治理机制', label: '协作机制', layout: 'governance' },
  { title: '待决事项', label: '需要拍板', layout: 'open-items' },
  { title: '行动清单', label: '责任到人', layout: 'actions' },
  { title: '附录与来源', label: '证据追溯', layout: 'appendix' },
];

function DeckPreviewVisual({ layout }: { layout: DeckPreviewLayout }) {
  const ink = '#24322B';
  const muted = '#B8C5BB';
  const pale = '#E6ECE5';
  const green = '#147B58';
  const mint = '#BFE7D2';
  const line = { height: 2, borderRadius: 2, background: muted };

  switch (layout) {
    case 'summary':
      return <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 4, marginTop: 5 }}>
        <div style={{ padding: 4, background: '#E5F2E9', borderLeft: `2px solid ${green}` }}>
          <span style={{ display: 'block', width: '88%', ...line, background: ink }} />
          <span style={{ display: 'block', width: '72%', marginTop: 3, ...line }} />
          <span style={{ display: 'block', width: '92%', marginTop: 2, ...line }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {[['72%', green], ['46%', '#78B496'], ['88%', '#9EADA4']].map(([width, color], index) => <span key={index} style={{ width, height: 6, background: color }} />)}
        </div>
      </div>;
    case 'context':
      return <div style={{ display: 'flex', alignItems: 'stretch', gap: 5, marginTop: 5 }}>
        <div style={{ width: 20, display: 'grid', placeItems: 'center', color: green, border: `1px solid ${green}`, fontSize: 15, fontWeight: 600 }}>?</div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly' }}>
          {[72, 91, 60, 83].map((width, index) => <span key={index} style={{ width: `${width}%`, ...line, background: index === 1 ? green : muted }} />)}
        </div>
      </div>;
    case 'decision':
      return <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.72fr', gap: 4, marginTop: 5 }}>
        <div style={{ padding: 4, background: green, color: '#FFFFFF' }}>
          <span style={{ display: 'block', fontSize: 5.5, fontWeight: 700 }}>推荐 A</span>
          <span style={{ display: 'block', width: '84%', height: 2, marginTop: 3, background: '#D9F3E5' }} />
          <span style={{ display: 'block', width: '59%', height: 2, marginTop: 2, background: '#D9F3E5' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {[['代价', '#E8D5B2'], ['风险', '#E5B7AE'], ['回报', mint]].map(([text, color]) => <span key={text} style={{ padding: '2px 3px', background: color, color: ink, fontSize: 4.5 }}>{text}</span>)}
        </div>
      </div>;
    case 'quote':
      return <div style={{ display: 'flex', gap: 4, marginTop: 4, padding: 4, background: '#E7F0E9' }}>
        <span style={{ color: green, fontSize: 19, lineHeight: 0.8, fontFamily: 'Georgia, serif' }}>“</span>
        <div style={{ flex: 1, paddingTop: 2 }}>
          {[94, 78, 86].map((width, index) => <span key={index} style={{ display: 'block', width: `${width}%`, marginBottom: 3, ...line, background: index === 2 ? green : '#6E8274' }} />)}
          <span style={{ display: 'block', width: '42%', marginTop: 4, borderTop: `1px solid ${green}` }} />
        </div>
      </div>;
    case 'insights':
      return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, marginTop: 5 }}>
        {[0, 1, 2, 3].map((index) => <div key={index} style={{ minHeight: 12, padding: 3, background: index === 0 ? '#D7EDDF' : pale, borderTop: index === 0 ? `2px solid ${green}` : undefined }}>
          <span style={{ display: 'block', width: `${48 + index * 10}%`, ...line, background: index === 0 ? green : muted }} />
          <span style={{ display: 'block', width: '78%', marginTop: 3, ...line }} />
        </div>)}
      </div>;
    case 'impact':
      return <div style={{ position: 'relative', height: 31, marginTop: 5, borderLeft: `1px solid ${muted}`, borderBottom: `1px solid ${muted}` }}>
        <svg viewBox="0 0 100 42" preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d="M2 35 L23 29 L43 31 L67 17 L98 5 L98 42 L2 42 Z" fill="#C7E8D4" opacity="0.7" />
          <path d="M2 35 L23 29 L43 31 L67 17 L98 5" fill="none" stroke={green} strokeWidth="3" />
        </svg>
        <span style={{ position: 'absolute', right: 1, top: 0, color: green, fontSize: 5, fontWeight: 700 }}>+24%</span>
      </div>;
    case 'routes':
      return <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginTop: 6 }}>
        <span style={{ width: 10, height: 10, borderRadius: 9, background: ink }} />
        <span style={{ flex: 1, height: 1, background: muted }} />
        {[0, 1, 2].map((index) => <span key={index} style={{ width: 14, height: index === 1 ? 20 : 13, paddingTop: 3, textAlign: 'center', background: index === 1 ? green : pale, color: index === 1 ? '#FFFFFF' : ink, fontSize: 5 }}> {String.fromCharCode(65 + index)} </span>)}
      </div>;
    case 'comparison':
      return <div style={{ display: 'grid', gridTemplateColumns: '0.65fr 1fr 1fr 1fr', gap: 1, marginTop: 5 }}>
        {[['', 'A', 'B', 'C'], ['回报', '●', '●●', '●●●'], ['风险', '●●', '●', '●●●'], ['速度', '●●', '●●●', '●']].flatMap((row, r) => row.map((cell, c) => <span key={`${r}-${c}`} style={{ display: 'grid', minHeight: 7, placeItems: 'center', color: c === 2 ? green : ink, background: r === 0 || c === 2 ? '#DFF0E5' : pale, fontSize: r === 0 ? 5 : 4.5, fontWeight: r === 0 ? 700 : 400 }}>{cell}</span>))}
      </div>;
    case 'waterfall':
      return <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 32, marginTop: 4, paddingBottom: 2, borderBottom: `1px solid ${muted}` }}>
        {[17, 26, 19, 34, 25, 40].map((height, index) => <span key={index} style={{ flex: 1, height, background: index === 3 || index === 5 ? green : index === 2 ? '#D79A8D' : '#93A69A' }} />)}
      </div>;
    case 'risk':
      return <div style={{ display: 'grid', gridTemplateColumns: '10px repeat(3, 1fr)', gap: 2, marginTop: 4 }}>
        {['', '低', '中', '高', '高', '', '', '●', '中', '', '●', '', '低', '●', '', ''].map((cell, index) => <span key={index} style={{ display: 'grid', minHeight: 8, placeItems: 'center', color: cell === '●' ? '#FFFFFF' : ink, background: cell === '●' ? (index === 7 ? '#D39B50' : '#C96A61') : index % 4 === 0 ? 'transparent' : pale, fontSize: 4.5 }}>{cell}</span>)}
      </div>;
    case 'scope':
      return <div style={{ display: 'grid', placeItems: 'center', height: 37, marginTop: 3 }}>
        <span style={{ display: 'grid', width: 34, height: 34, placeItems: 'center', border: `1px solid ${muted}`, borderRadius: '50%' }}>
          <span style={{ display: 'grid', width: 22, height: 22, placeItems: 'center', border: `2px solid ${green}`, borderRadius: '50%', color: green, fontSize: 5 }}>本期</span>
        </span>
      </div>;
    case 'investment':
      return <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
        <span style={{ width: 31, height: 31, borderRadius: '50%', background: 'conic-gradient(#147B58 0 45%, #7FB89B 45% 70%, #D6DDD6 70% 100%)', position: 'relative' }}>
          <span style={{ position: 'absolute', inset: 8, borderRadius: '50%', background: '#F7F8F4' }} />
        </span>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[['人力', green], ['技术', '#7FB89B'], ['外部', '#AAB7AE']].map(([text, color]) => <span key={text} style={{ display: 'flex', alignItems: 'center', gap: 3, color: ink, fontSize: 4.5 }}><i style={{ width: 4, height: 4, background: color }} />{text}</span>)}
        </div>
      </div>;
    case 'timeline':
      return <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', margin: '15px 4px 0', borderTop: `2px solid ${green}` }}>
        {[['Q3', 0], ['Q4', 1], ['Q1', 0], ['Q2', 1]].map(([text, emphasis], index) => <span key={index} style={{ position: 'relative', top: -5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, color: emphasis ? green : ink, fontSize: 4.5 }}><i style={{ width: emphasis ? 7 : 5, height: emphasis ? 7 : 5, borderRadius: '50%', background: emphasis ? green : '#8FA497' }} />{text}</span>)}
      </div>;
    case 'milestones':
      return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 3, marginTop: 5 }}>
        {[['01', '对齐'], ['02', '试点'], ['03', '评审'], ['04', '推广']].map(([no, text], index) => <span key={no} style={{ padding: '4px 2px', color: index === 2 ? '#FFFFFF' : ink, background: index === 2 ? green : pale, textAlign: 'center', fontSize: 4.5 }}><b style={{ display: 'block', fontSize: 6 }}>{no}</b>{text}</span>)}
      </div>;
    case 'governance':
      return <div style={{ display: 'grid', gridTemplateRows: '12px 6px 12px', justifyItems: 'center', marginTop: 4 }}>
        <span style={{ width: '42%', background: green, color: '#FFFFFF', textAlign: 'center', fontSize: 4.5, paddingTop: 3 }}>指导委员会</span>
        <span style={{ width: 1, height: 6, background: muted }} />
        <span style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 3, width: '100%' }}>{['项目组', '业务方', 'PMO'].map((text) => <i key={text} style={{ background: pale, color: ink, fontSize: 4.5, fontStyle: 'normal', textAlign: 'center', paddingTop: 3 }}>{text}</i>)}</span>
      </div>;
    case 'open-items':
      return <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 4 }}>
        {[['投入', '#D79A50'], ['范围', '#D79A50'], ['节奏', green]].map(([text, color], index) => <span key={text} style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 3px', background: index === 2 ? '#E4F1E8' : pale, color: ink, fontSize: 4.5 }}><i style={{ width: 5, height: 5, borderRadius: '50%', background: color }} />{text}<b style={{ marginLeft: 'auto', fontSize: 4, color }}>{index === 2 ? '已定' : '待定'}</b></span>)}
      </div>;
    case 'actions':
      return <div style={{ display: 'grid', gridTemplateColumns: '10px 1fr 18px', gap: 2, marginTop: 4 }}>
        {[['✓', '访谈排期', 'W31'], ['✓', '试点方案', 'W32'], ['□', '客户确认', 'W33'], ['□', '启动会', 'W34']].flatMap((row, r) => row.map((cell, c) => <span key={`${r}-${c}`} style={{ minHeight: 7, color: c === 0 ? green : ink, background: c === 2 ? '#E0ECE3' : r === 2 ? '#EAF2EC' : 'transparent', fontSize: 4.5, textAlign: c === 2 ? 'center' : 'left' }}>{cell}</span>))}
      </div>;
    case 'appendix':
      return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, marginTop: 4 }}>
        {['访谈纪要', '市场数据', '专家访谈', '项目周报'].map((text, index) => <span key={text} style={{ minHeight: 13, padding: 3, border: `1px solid ${index === 0 ? green : muted}`, color: ink, fontSize: 4.5 }}><b style={{ display: 'block', color: index === 0 ? green : '#65756B', fontSize: 5 }}>DOC</b>{text}</span>)}
      </div>;
  }
}

function DeckPageThumbnail({ page, slide, selected, onSelect }: { page: number; slide: DeckPreviewPage; selected: boolean; onSelect: () => void }) {
  const { title, label, layout } = slide;
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`查看第 ${page} 页：${title}`}
      onClick={onSelect}
      className="brix-page-thumb"
      style={{
        minWidth: 0, padding: 4, textAlign: 'left', borderRadius: 7,
        border: `1px solid ${selected ? B.accent : B.borderSoft}`,
        background: selected ? B.accentDim : 'rgba(0,0,0,0.18)',
        cursor: 'pointer', transition: `border-color 0.25s ${EASE_EXPO}, background-color 0.25s ${EASE_EXPO}`,
      }}
    >
      <div style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden', borderRadius: 4, padding: 5, background: '#F7F8F4' }}>
        <span style={{ display: 'block', width: '74%', overflow: 'hidden', color: '#1A1D1A', fontFamily: FONT, fontSize: 5.5, fontWeight: 700, lineHeight: 1.25, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
          {title}
        </span>
        <span style={{ display: 'block', width: '31%', height: 1.5, marginTop: 3, background: '#147B58' }} />
        <DeckPreviewVisual layout={layout} />
        <span style={{ position: 'absolute', right: 4, bottom: 3, color: '#7B847C', fontFamily: `'SFMono-Regular', 'Menlo', 'Consolas', monospace`, fontSize: 5 }}>{String(page).padStart(2, '0')}</span>
      </div>
      <span style={{ display: 'block', padding: '3px 2px 1px', overflow: 'hidden', color: selected ? B.accent : B.textLow, fontFamily: `'SFMono-Regular', 'Menlo', 'Consolas', monospace`, fontSize: 8, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
        {String(page).padStart(2, '0')} · {title}
      </span>
      <span style={{ display: 'block', padding: '0 2px 1px', overflow: 'hidden', color: selected ? B.textMid : '#65756B', fontFamily: FONT, fontSize: 6.5, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
        {label}
      </span>
    </button>
  );
}

/* ---------- main ---------- */

export default function BriefingInteractive() {
  const [persona, setPersona] = useState<Persona>(PERSONAS[1]); // Consultant — the fullest path
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [visibleQ, setVisibleQ] = useState(0);      // question cards asked so far
  const [bridgeShown, setBridgeShown] = useState(0); // acknowledgement bubbles so far
  const [introShown, setIntroShown] = useState(false);
  const [typing, setTyping] = useState(false);
  const [stage, setStage] = useState(0); // 0 brief · 1 outline · 2 decision · 3 export
  const [genStep, setGenStep] = useState(0);   // narrated drafting steps
  const [rowsShown, setRowsShown] = useState(0); // outline rows streamed into the bench
  const [genPages, setGenPages] = useState(0);   // page counter while drafting
  const [chosen, setChosen] = useState<'A' | 'B' | null>(null);
  const [stamped, setStamped] = useState(false);
  const [exporting, setExporting] = useState<'idle' | 'running' | 'done'>('idle');
  const [exportPages, setExportPages] = useState(0);
  const [exported, setExported] = useState(false);
  const [fileKb, setFileKb] = useState<number | null>(null);
  const [previewPage, setPreviewPage] = useState(1);
  const [composerText, setComposerText] = useState('');
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [submittedMessages, setSubmittedMessages] = useState<{ id: number; text: string; files: string[] }[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const wbScrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<VoiceRecognition | null>(null);
  const timers = useRef<number[]>([]);
  /* message-clock anchor — lazy initializer keeps render pure */
  const [t0, setT0] = useState(() => Date.now());

  useEffect(() => () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    recognitionRef.current?.abort();
  }, []);

  /* keep both panes pinned to their newest artifact / message */
  useEffect(() => {
    chatScrollRef.current?.scrollTo({ top: 99999, behavior: 'smooth' });
  }, [answers, visibleQ, bridgeShown, introShown, typing, stage, genStep, stamped, exporting, exported, submittedMessages]);
  useEffect(() => {
    wbScrollRef.current?.scrollTo({ top: 99999, behavior: 'smooth' });
  }, [stage, rowsShown, stamped, exporting]);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  /* opening beat: typing → intro line → typing → first question.
     every step lands via a timer, so effects never set state synchronously */
  const kickOff = () => {
    later(() => setTyping(true), 60);
    later(() => { setIntroShown(true); }, 750);
    later(() => { setIntroShown(true); setTyping(true); }, 760);
    later(() => { setVisibleQ(1); setTyping(false); }, 1450);
  };

  const switchPersona = (p: Persona) => {
    timers.current.forEach((t) => window.clearTimeout(t)); // cancel in-flight stage transitions
    timers.current = [];
    setPersona(p);
    setAnswers({});
    setVisibleQ(0);
    setBridgeShown(0);
    setIntroShown(false);
    setTyping(false);
    setStage(0);
    setGenStep(0);
    setRowsShown(0);
    setGenPages(0);
    setChosen(null);
    setStamped(false);
    setExporting('idle');
    setExportPages(0);
    setExported(false);
    setFileKb(null);
    setPreviewPage(1);
    setComposerText('');
    setPendingFiles([]);
    setSubmittedMessages([]);
    recognitionRef.current?.abort();
    setIsListening(false);
    setVoiceNotice('');
    later(() => setT0(Date.now()), 0); // re-anchor the message clock off-render
    kickOff();
  };

  useEffect(kickOff, []);

  const answeredCount = persona.questions.filter((q) => answers[q.id]).length;
  const allAnswered = answeredCount === persona.questions.length;
  const missing = persona.questions.length - answeredCount;

  const pick = (q: BriefQuestion, option: string) => {
    if (stage !== 0) return;
    const isRePick = Boolean(answers[q.id]);
    setAnswers((a) => ({ ...a, [q.id]: option }));
    if (isRePick) return; // editing an earlier answer doesn't restart the interview
    const k = persona.questions.findIndex((x) => x.id === q.id);
    later(() => setTyping(true), 320);
    later(() => { setBridgeShown(k + 1); }, 950);
    if (k + 1 < persona.questions.length) {
      later(() => { setVisibleQ(k + 2); setTyping(false); }, 1650);
    } else {
      later(() => { setTyping(false); }, 1250);
    }
  };

  const outline = INTERACTIVE_OUTLINES[persona.id];
  const flagNo = outline.find((r) => r.flagship)?.no ?? '03';

  const startGeneration = () => {
    if (!allAnswered || stage > 0) return;
    setStage(1);
    setGenStep(0);
    setRowsShown(0);
    setGenPages(0);
    setPreviewPage(1);
    /* page counter sweeps 0 → 18 while the steps narrate */
    for (let i = 1; i <= TOTAL_PAGES; i++) later(() => setGenPages(i), 120 + i * 88);
    /* narrated steps + streaming outline rows keep roughly in sync */
    GEN_STEPS.forEach((_, i) => later(() => setGenStep(i + 1), 620 + i * 640));
    outline.forEach((_, i) => later(() => setRowsShown(i + 1), 520 + i * 470));
    later(() => setStage(2), 520 + outline.length * 470 + 420);
  };

  const confirmLayout = () => {
    if (!chosen) return;
    setStamped(true);
    setPreviewPage(Number(flagNo));
    later(() => setStage(3), 700);
  };

  const runExport = () => {
    if (exporting !== 'idle') return;
    setExporting('running');
    setExportPages(0);
    if (!persona.fileName) {
      /* associate — the deliverable syncs to the shared drive, no file */
      later(() => { setExporting('done'); setExported(true); }, 1500);
      return;
    }
    for (let i = 1; i <= TOTAL_PAGES; i++) later(() => setExportPages(i), 90 + i * 74);
    later(() => setExporting('done'), 90 + TOTAL_PAGES * 74 + 260);
  };

  const saveFile = () => {
    const { docTitle, slides } = deckFor(persona, outline, chosen);
    const kb = downloadPptx(persona.fileName!, docTitle, slides);
    setFileKb(kb);
    setExported(true);
  };

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    setPendingFiles((current) => [...current, ...Array.from(files)]);
  };

  const sendComposer = () => {
    const text = composerText.trim();
    if (!text && pendingFiles.length === 0) return;
    setSubmittedMessages((messages) => [
      ...messages,
      { id: Date.now(), text, files: pendingFiles.map((file) => file.name) },
    ]);
    setComposerText('');
    setPendingFiles([]);
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const Recognition = (window as VoiceWindow).SpeechRecognition ?? (window as VoiceWindow).webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceNotice('当前浏览器不支持语音输入');
      return;
    }

    const recognition = new Recognition();
    recognition.lang = 'zh-CN';
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = Array.from({ length: event.results.length - event.resultIndex }, (_, index) => (
        event.results[event.resultIndex + index][0].transcript
      )).join('');
      if (transcript) {
        setComposerText((current) => `${current}${current ? ' ' : ''}${transcript}`);
      }
      setVoiceNotice('语音已转为文字，可继续编辑');
    };
    recognition.onerror = (event) => {
      setVoiceNotice(event.error === 'not-allowed' ? '请允许浏览器使用麦克风' : '语音识别未完成，请重试');
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setVoiceNotice('正在聆听…再次点击可停止');
    setIsListening(true);
    recognition.start();
  };

  /* progress bar + page counter in the document header */
  const progressPct =
    stage === 0 ? (answeredCount / persona.questions.length) * 14
    : stage === 1 ? 14 + (genPages / TOTAL_PAGES) * 56
    : stage === 2 ? (stamped ? 82 : 70)
    : exporting === 'done' || exported ? 100
    : exporting === 'running' ? 82 + (exportPages / TOTAL_PAGES) * 16
    : 86;
  const pagesText =
    stage === 0 ? `0 / ${TOTAL_PAGES} 页`
    : stage === 1 ? `${genPages} / ${TOTAL_PAGES} 页 · 起草中`
    : stage === 2 ? `${TOTAL_PAGES} / ${TOTAL_PAGES} 页 · 待确认`
    : `${TOTAL_PAGES} / ${TOTAL_PAGES} 页 · 全稿`;

  /* message clock — each bubble stamped one minute apart, anchored at mount */
  let msgSeq = 0;
  const nextTime = () => fmtTime(t0 + (msgSeq++) * 60000);

  return (
    <StageFrame fullWidth>
    <div
      style={{
        fontFamily: FONT,
        background: `radial-gradient(120% 90% at 10% 0%, ${B.glowGreen}, transparent 55%), linear-gradient(160deg, ${B.bgDeep}, #090F0C)`,
        border: `1px solid ${B.borderSoft}`,
        borderRadius: 18,
        overflow: 'hidden',
        contain: 'layout style',
        boxShadow: '0 4px 12px rgba(0,0,0,0.32), 0 28px 72px rgba(0,0,0,0.42)',
      }}
    >
      {/* window bar + persona switch — shared chrome with the poster */}
      <BrixWindowBar persona={persona} onSwitch={switchPersona} />

      <div className="brix-split" style={{ display: 'flex', height: BRIX_BODY_H }}>
        {/* ===== left: live workbench — the deck grows here ===== */}
        <div
          ref={wbScrollRef}
          className="brix-wb"
          data-lenis-prevent
          style={{
            flex: '1 1 55%', minWidth: 0, padding: 18,
            display: 'flex', flexDirection: 'column', gap: 12,
            overflowY: 'auto',
          }}
        >
          {/* ---- brief card — fills in as the conversation answers ---- */}
          <div
            style={{
              background: B.bgCard,
              border: `1px solid ${allAnswered ? B.accent + '55' : B.borderSoft}`,
              borderRadius: 12, padding: '14px 16px',
              display: 'flex', flexDirection: 'column', gap: 10,
              boxShadow: SH_CARD,
              transition: `border-color 0.35s ${EASE_EXPO}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <FileText size={13} color={B.accent} />
              <span style={{ fontSize: 12.5, color: B.textHi, fontWeight: 600 }}>Brief · {persona.label}</span>
              <span style={{ fontSize: 10, color: B.textLow }}>对话里的每个确认，实时落到这张卡</span>
              <span
                style={{
                  marginLeft: 'auto', fontSize: 9.5, padding: '2px 9px', borderRadius: 6, whiteSpace: 'nowrap',
                  color: stage > 0 ? '#FFFFFF' : allAnswered ? B.accent : B.textLow,
                  background: stage > 0 ? B.green : allAnswered ? B.accentDim : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${stage > 0 ? B.green : allAnswered ? B.accent + '55' : B.borderSoft}`,
                  transition: `all 0.35s ${EASE_EXPO}`,
                }}
              >
                {stage > 0 ? '已动笔' : allAnswered ? '已集齐' : `澄清中 ${answeredCount}/${persona.questions.length}`}
              </span>
            </div>
            <div style={{ fontSize: 12, color: B.textMid, lineHeight: 1.7, borderLeft: `2px solid ${B.accent}66`, paddingLeft: 10 }}>
              「{persona.request}」
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {persona.questions.map((q) => {
                const picked = answers[q.id];
                return (
                  <div key={q.id} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        width: 15, height: 15, borderRadius: 8, flexShrink: 0,
                        background: picked ? B.accentDim : 'transparent',
                        border: `1px solid ${picked ? B.accent + '66' : B.border}`,
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        transition: `all 0.3s ${EASE_EXPO}`,
                      }}
                    >
                      {picked && <Check size={9} color={B.accent} />}
                    </span>
                    <span style={{ fontSize: 11, color: picked ? B.textMid : B.textLow, transition: `color 0.3s ${EASE_EXPO}` }}>{q.q}</span>
                    {picked && (
                      <span
                        style={{
                          marginLeft: 'auto', fontSize: 10, fontFamily: FONT, color: B.accent,
                          background: 'rgba(0,0,0,0.25)', border: `1px solid ${B.accent}33`,
                          borderRadius: 6, padding: '3px 9px', whiteSpace: 'nowrap',
                          animation: `brix-in 0.4s ${EASE_EXPO} both`,
                        }}
                      >
                        {picked}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <button
              onClick={startGeneration}
              disabled={!allAnswered || stage > 0}
              className="brix-press"
              style={{
                alignSelf: 'flex-start',
                display: 'inline-flex', alignItems: 'center', gap: 6,
                fontSize: 11.5, fontFamily: FONT, fontWeight: 600,
                color: stage > 0 ? B.accent : allAnswered ? '#FFFFFF' : B.textLow,
                background: stage > 0 ? 'transparent' : allAnswered ? B.green : 'rgba(255,255,255,0.07)',
                border: `1px solid ${stage > 0 ? B.accent + '66' : 'transparent'}`,
                borderRadius: 10, padding: '7px 16px',
                cursor: allAnswered && stage === 0 ? 'pointer' : 'default',
                transition: `all 0.3s ${EASE_EXPO}`,
                whiteSpace: 'nowrap',
              }}
            >
              {stage > 0 ? (<><Check size={12} /> {persona.confirmCta}</>) : allAnswered ? persona.confirmCta : `还差 ${missing} 个确认 · ${persona.confirmCta}`}
            </button>
          </div>

          {/* ---- outline card — rows stream in once the AI starts drafting ---- */}
          {stage >= 1 && (
            <div
              style={{
                background: B.bgCard, border: `1px solid ${B.borderSoft}`, borderRadius: 12,
                padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8,
                boxShadow: SH_CARD,
                animation: `brix-in 0.5s ${EASE_EXPO} both`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: B.textHi, fontWeight: 600 }}>{persona.outlineTitle}</span>
                <span style={{ fontSize: 10.5, color: B.textMid }}>{persona.outlineNote}</span>
                {stage === 1 && (
                  <span style={{ marginLeft: 'auto', fontSize: 9.5, color: B.accent, fontFamily: `'SFMono-Regular', 'Menlo', 'Consolas', monospace`, whiteSpace: 'nowrap' }}>
                    {genPages} / {TOTAL_PAGES} 页
                  </span>
                )}
              </div>
              {outline.slice(0, rowsShown).map((r) => (
                <div
                  key={r.no}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 12px', borderRadius: 10,
                    background: r.flagship ? B.bgCardHover : 'rgba(0,0,0,0.2)',
                    border: `1px solid ${r.flagship ? B.accent + '44' : B.borderSoft}`,
                    boxShadow: r.flagship ? `inset 2px 0 0 ${B.accent}99` : 'none',
                    animation: `brix-row-in 0.5s ${EASE_EXPO} both`,
                  }}
                >
                  <span style={{ fontSize: 15, color: B.accent, fontFamily: `'Cormorant Garamond', serif`, fontWeight: 500, minWidth: 24 }}>
                    {r.no}
                  </span>
                  <span style={{ fontSize: 12.5, color: B.textHi, fontWeight: 500 }}>{r.title}</span>
                  <span
                    className="brix-type-chip"
                    style={{
                      fontSize: 9.5, padding: '2px 8px', borderRadius: 6, whiteSpace: 'nowrap',
                      color: B.info, background: 'rgba(127,168,224,0.12)', border: '1px solid rgba(127,168,224,0.3)',
                    }}
                  >
                    {r.type}
                  </span>
                  {r.flagship && (
                    <span
                      style={{
                        fontSize: 9.5, padding: '2px 8px', borderRadius: 6, whiteSpace: 'nowrap',
                        color: B.accent, background: B.accentDim, border: `1px solid ${B.accent}66`,
                        animation: 'brix-pulse 1.2s ease-in-out infinite',
                      }}
                    >
                      {DECISION.badge}
                    </span>
                  )}
                  <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                    <span className="brix-note" style={{ fontSize: 10, color: B.textLow, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.note}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0,
                        fontSize: 9, color: B.accent, background: B.accentDim, border: `1px solid ${B.accent}33`,
                        borderRadius: 6, padding: '2px 7px', whiteSpace: 'nowrap',
                      }}
                    >
                      <FileText size={9} /> {r.src}
                    </span>
                  </span>
                </div>
              ))}
              {/* shimmer for rows still being drafted */}
              {stage === 1 && rowsShown < outline.length && (
                <div
                  style={{
                    height: 38, borderRadius: 10,
                    background: `linear-gradient(90deg, rgba(255,255,255,0.04), rgba(92,198,147,0.09), rgba(255,255,255,0.04))`,
                    backgroundSize: '200% 100%',
                    animation: 'brix-shimmer 1.4s linear infinite',
                    border: `1px solid ${B.borderSoft}`,
                  }}
                />
              )}
            </div>
          )}

          {/* ---- flagship page — the human's call ---- */}
          {stage >= 2 && (
            <div
              style={{
                background: B.bgCard,
                border: `1px solid ${stamped ? B.green + '66' : B.accent + '55'}`,
                borderRadius: 12, padding: '14px 16px',
                boxShadow: SH_CARD,
                animation: `brix-in 0.5s ${EASE_EXPO} both`,
                transition: `border-color 0.4s ${EASE_EXPO}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: B.textHi, fontWeight: 600 }}>第 {flagNo} 页 · 决策页</span>
                <span style={{ fontSize: 10.5, color: B.textMid }}>{persona.decisionLine}</span>
                <span
                  style={{
                    marginLeft: 'auto', fontSize: 9, padding: '2px 8px', borderRadius: 6, whiteSpace: 'nowrap',
                    color: B.info, background: 'rgba(127,168,224,0.1)', border: '1px solid rgba(127,168,224,0.28)',
                  }}
                >
                  {HITL.aiNote}
                </span>
              </div>

              <div className="brix-options" style={{ display: 'flex', gap: 10, alignItems: 'stretch' }}>
                {(['A', 'B'] as const).map((key) => {
                  const active = chosen === key;
                  return (
                    <button
                      key={key}
                      onClick={() => { if (!stamped) setChosen(key); }}
                      className="brix-press brix-opt"
                      style={{
                        flex: 1, position: 'relative', textAlign: 'left',
                        border: `1.5px solid ${active ? B.accent : B.borderSoft}`,
                        background: active ? B.accentDim : 'rgba(0,0,0,0.2)',
                        borderRadius: 10, padding: 6, cursor: stamped ? 'default' : 'pointer',
                        transition: `border-color 0.3s ${EASE_EXPO}, background-color 0.3s ${EASE_EXPO}`,
                      }}
                    >
                      <div className="brix-opt-zoom" style={{ transition: `transform 0.45s ${EASE_EXPO}` }}>
                        <MiniSlide variant={key} dimmed={chosen !== null && !active} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                        <span
                          style={{
                            width: 11, height: 11, borderRadius: 6, flexShrink: 0,
                            border: `1.5px solid ${active ? B.accent : B.textLow}`,
                            background: active ? B.accent : 'transparent',
                            transition: `border-color 0.25s ${EASE_EXPO}, background-color 0.25s ${EASE_EXPO}`,
                          }}
                        />
                        <span style={{ fontSize: 10, color: active ? B.textHi : B.textMid }}>
                          {key} · {key === 'A' ? DECISION.optionA : DECISION.optionB}
                        </span>
                        <span style={{ marginLeft: 'auto', fontSize: 8.5, color: B.textLow, whiteSpace: 'nowrap' }}>4:3 · v3</span>
                      </div>
                      <div className="brix-reason" style={{ fontSize: 9, color: B.textLow, lineHeight: 1.55, marginTop: 4, paddingLeft: 17 }}>
                        {key === 'A' ? DECISION.reasonA : DECISION.reasonB}
                      </div>
                      {active && stamped && (
                        <span
                          style={{
                            position: 'absolute', top: -8, right: 10,
                            fontSize: 9, fontWeight: 600, color: '#FFFFFF', background: B.green,
                            borderRadius: 6, padding: '2px 8px',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.32), 0 5px 14px rgba(0,0,0,0.3)',
                          }}
                        >
                          当前版式
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="brix-confirm-row" style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                {stamped ? (
                  <span
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      fontSize: 10.5, fontWeight: 600, color: B.accent,
                      border: `1.5px solid ${B.accent}`, borderRadius: 8, padding: '6px 12px',
                      transform: 'rotate(-4deg)', whiteSpace: 'nowrap',
                      animation: `brix-stamp-in 0.4s ${EASE_EXPO} both`,
                    }}
                  >
                    <Check size={12} /> {DECISION.stamped}
                  </span>
                ) : (
                  <button
                    onClick={confirmLayout}
                    disabled={!chosen}
                    className="brix-press"
                    style={{
                      fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', fontFamily: FONT,
                      color: chosen ? '#FFFFFF' : B.textLow,
                      background: chosen ? B.green : 'rgba(255,255,255,0.07)',
                      border: 'none', borderRadius: 10, padding: '8px 18px',
                      cursor: chosen ? 'pointer' : 'default',
                      transition: `color 0.25s ${EASE_EXPO}, background-color 0.25s ${EASE_EXPO}`,
                    }}
                  >
                    {chosen ? '确认并应用' : '选择版式后继续'}
                  </button>
                )}

                {/* source trail + citation check */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginLeft: 'auto' }}>
                  <span style={{ fontSize: 9, color: B.textLow, letterSpacing: '0.1em' }}>本页素材来源</span>
                  {DECISION.sources.map((s, i) => {
                    const SrcIcon = [FileText, Table2, Mic][i];
                    return (
                      <span
                        key={s}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          fontSize: 9, color: B.accent, background: B.accentDim, border: `1px solid ${B.accent}33`,
                          borderRadius: 6, padding: '2px 7px', whiteSpace: 'nowrap',
                        }}
                      >
                        <SrcIcon size={9} /> {s}
                      </span>
                    );
                  })}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 9, color: B.textMid, whiteSpace: 'nowrap' }}>
                    <Check size={10} color={B.accent} /> {DECISION.checked}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ---- full-deck review — inspect every page before export ---- */}
          {stage >= 3 && (
            <div
              style={{
                display: 'flex', flexDirection: 'column', gap: 10,
                background: 'rgba(0,0,0,0.2)', border: `1px solid ${B.borderSoft}`,
                borderRadius: 12, padding: '12px 14px', boxShadow: SH_CARD,
                animation: `brix-in 0.5s ${EASE_EXPO} both`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: B.textHi, fontWeight: 600 }}>全稿预览 · {TOTAL_PAGES} 页</span>
                <span style={{ fontSize: 10, color: B.textLow }}>导出前逐页审阅，点击缩略图查看当前页</span>
                <span style={{ marginLeft: 'auto', fontSize: 9.5, color: B.accent, whiteSpace: 'nowrap' }}>
                  当前 · 第 {String(previewPage).padStart(2, '0')} 页 · {DECK_PREVIEW_PAGES[previewPage - 1].title}
                </span>
              </div>
              <div className="brix-page-preview-grid" role="list" aria-label="演示文稿全部页面预览" style={{ display: 'grid', gap: 7 }}>
                {DECK_PREVIEW_PAGES.map((slide, index) => (
                  <DeckPageThumbnail
                    key={slide.title}
                    page={index + 1}
                    slide={slide}
                    selected={previewPage === index + 1}
                    onSelect={() => setPreviewPage(index + 1)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ---- export card — unlocked only by a human stamp ---- */}
          {stage >= 2 && (
            <div
              style={{
                display: 'flex', flexDirection: 'column', gap: 10,
                background: stage >= 3 ? B.accentDim : 'rgba(0,0,0,0.2)',
                border: `1px solid ${stage >= 3 ? B.accent + '55' : B.borderSoft}`,
                borderRadius: 12, padding: '12px 16px',
                boxShadow: SH_CARD,
                animation: `brix-in 0.5s ${EASE_EXPO} both`,
                transition: `background-color 0.35s ${EASE_EXPO}, border-color 0.35s ${EASE_EXPO}`,
              }}
            >
              {stage < 3 ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 11, color: B.textLow }}>
                  <Lock size={11} /> {HITL.exportLocked}
                </span>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, color: B.textHi }}>
                      {exported ? persona.exportDone
                        : exporting === 'running' ? (persona.fileName ? `正在渲染 · 第 ${exportPages} / ${TOTAL_PAGES} 页` : '正在同步至项目共享盘…')
                        : exporting === 'done' ? '渲染完成——文件已就绪'
                        : persona.exportLine}
                    </span>
                    {exporting === 'idle' && (
                      <button
                        onClick={runExport}
                        className="brix-press"
                        style={{
                          marginLeft: 'auto',
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', fontFamily: FONT,
                          color: '#FFFFFF', background: B.green,
                          border: 'none', borderRadius: 10, padding: '8px 18px', cursor: 'pointer',
                        }}
                      >
                        {persona.exportCta} <Download size={13} />
                      </button>
                    )}
                  </div>

                  {/* render progress */}
                  {exporting === 'running' && persona.fileName && (
                    <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${(exportPages / TOTAL_PAGES) * 100}%`, height: 4, borderRadius: 2,
                          background: `linear-gradient(90deg, ${B.green}, ${B.accent})`,
                          transition: 'width 0.12s linear',
                        }}
                      />
                    </div>
                  )}
                  {exporting === 'running' && !persona.fileName && (
                    <div
                      style={{
                        height: 4, borderRadius: 2,
                        background: `linear-gradient(90deg, ${B.green}, ${B.accent}, ${B.green})`,
                        backgroundSize: '200% 100%',
                        animation: 'brix-shimmer 1.1s linear infinite',
                      }}
                    />
                  )}

                  {/* the finished file — a real download, not a toast */}
                  {exporting === 'done' && persona.fileName && (
                    <div
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
                        background: 'rgba(0,0,0,0.25)', border: `1px solid ${B.borderSoft}`,
                        borderRadius: 10, padding: '8px 12px',
                        animation: `brix-in 0.4s ${EASE_EXPO} both`,
                      }}
                    >
                      <span
                        style={{
                          width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                          background: B.accentDim, border: `1px solid ${B.accent}44`,
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        <FileDown size={14} color={B.accent} />
                      </span>
                      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                        <span style={{ fontSize: 11.5, color: B.textHi, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {persona.fileName}
                        </span>
                        <span style={{ fontSize: 9, color: B.textLow }}>
                          {exported
                            ? `已保存到本地 · ${fileKb ?? '—'} KB · 18 页均可继续编辑`
                            : 'PPTX · 模板 v3 · 全部页面可继续编辑'}
                        </span>
                      </span>
                      <button
                        onClick={saveFile}
                        className="brix-press"
                        style={{
                          marginLeft: 'auto',
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', fontFamily: FONT,
                          color: exported ? B.accent : '#FFFFFF',
                          background: exported ? 'transparent' : B.green,
                          border: `1px solid ${exported ? B.accent + '66' : 'transparent'}`,
                          borderRadius: 9, padding: '7px 14px', cursor: 'pointer',
                          transition: `all 0.25s ${EASE_EXPO}`,
                        }}
                      >
                        {exported ? (<><RefreshCw size={12} /> 再次下载</>) : (<><Download size={12} /> 保存到本地</>)}
                      </button>
                    </div>
                  )}

                  {exported && !persona.fileName && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, color: B.accent }}>
                      <CheckCheck size={13} /> {persona.exportDone}
                    </span>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* ===== right: agent pane — status + the interview that drives it ===== */}
        <div
          className="brix-agent"
          style={{
            flex: '0 0 380px', minWidth: 0,
            borderLeft: `1px solid ${B.borderSoft}`,
            background: 'rgba(0,0,0,0.18)',
            display: 'flex', flexDirection: 'column',
          }}
        >
          {/* document header — a deck's identity, not a stepper */}
          <div style={{ padding: '13px 16px 12px', borderBottom: `1px solid ${B.borderSoft}`, background: 'rgba(0,0,0,0.14)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                  background: B.accentDim, border: `1px solid ${B.accent}44`,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <FileText size={12} color={B.accent} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, color: B.textHi, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {({ associate: 'PL 框架页面 · 精修稿', consultant: '客户进展汇报 · 初稿', pl: '项目推进简报 · 审阅稿', partner: '签单叙事 · 双版本对照' } as Record<Persona['id'], string>)[persona.id]}
                </div>
                <div style={{ fontSize: 10, color: B.textLow, marginTop: 2 }}>
                  {taskText(stage, missing, allAnswered, stamped, exporting, exported, persona)}
                </div>
              </div>
              <span
                style={{
                  marginLeft: 'auto', flexShrink: 0,
                  fontSize: 9, color: B.info, whiteSpace: 'nowrap',
                  background: 'rgba(127,168,224,0.1)', border: '1px solid rgba(127,168,224,0.28)',
                  borderRadius: 6, padding: '2px 8px',
                }}
              >
                模板 v3
              </span>
              {(() => {
                const st =
                  stage === 0 ? { t: '澄清中', c: B.textLow, bg: 'rgba(255,255,255,0.06)', pulse: false }
                  : stage === 1 ? { t: '起草中…', c: B.accent, bg: B.accentDim, pulse: true }
                  : stage === 2 ? { t: '待人工确认', c: B.info, bg: 'rgba(127,168,224,0.12)', pulse: true }
                  : exporting === 'running' ? { t: '导出中…', c: B.accent, bg: B.accentDim, pulse: true }
                  : exported ? { t: persona.fileName ? '已导出' : '已同步', c: '#FFFFFF', bg: B.green, pulse: false }
                  : { t: '可导出', c: B.accent, bg: B.accentDim, pulse: false };
                return (
                  <span
                    style={{
                      flexShrink: 0, fontSize: 9.5, fontWeight: 600, whiteSpace: 'nowrap',
                      color: st.c, background: st.bg, borderRadius: 6, padding: '3px 9px',
                      animation: st.pulse ? 'brix-pulse 1.2s ease-in-out infinite' : 'none',
                      transition: `all 0.4s ${EASE_EXPO}`,
                    }}
                  >
                    {st.t}
                  </span>
                );
              })()}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 11 }}>
              <div style={{ flex: 1, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: 3, borderRadius: 2,
                    background: `linear-gradient(90deg, ${B.green}, ${B.accent})`,
                    transition: `width 0.5s ${EASE_EXPO}`,
                  }}
                />
              </div>
              <span style={{ fontSize: 9, color: B.textLow, fontFamily: `'SFMono-Regular', 'Menlo', 'Consolas', monospace`, whiteSpace: 'nowrap' }}>
                {pagesText}
              </span>
            </div>
          </div>

          {/* conversation — one question at a time, every answer acknowledged */}
          <div
            ref={chatScrollRef}
            className="brix-agent-scroll"
            data-lenis-prevent
            style={{
              flex: 1, minHeight: 0, overflowY: 'auto',
              display: 'flex', flexDirection: 'column', gap: 8,
              padding: '12px 14px 8px',
            }}
          >
            <Bubble role="user" time={nextTime()}>{persona.request}</Bubble>
            {introShown && <Bubble role="ai" time={nextTime()}>{persona.askIntro}</Bubble>}

            {persona.questions.slice(0, visibleQ).map((q, qi) => {
              const picked = answers[q.id];
              const isCurrent = qi === visibleQ - 1 && !picked;
              return (
                <div key={q.id} style={{ display: 'contents' }}>
                  <div
                    style={{
                      background: B.bgCard, border: `1px solid ${picked ? B.accent + '44' : B.borderSoft}`,
                      borderRadius: 12, padding: '10px 13px', boxShadow: SH_CARD,
                      display: 'flex', flexDirection: 'column', gap: 7,
                      animation: `brix-in 0.5s ${EASE_EXPO} both`,
                      transition: `border-color 0.3s ${EASE_EXPO}`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 10, color: B.accent, fontFamily: `'Cormorant Garamond', serif`, fontWeight: 600, minWidth: 20 }}>
                        Q{qi + 1}
                      </span>
                      <span style={{ fontSize: 12.5, color: B.textHi }}>{q.q}</span>
                      {picked && (
                        <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 9.5, color: B.accent, whiteSpace: 'nowrap' }}>
                          <Check size={10} /> 已确认
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {q.options.map((o) => {
                        const sel = picked === o;
                        return (
                          <button
                            key={o}
                            onClick={() => pick(q, o)}
                            className="brix-press"
                            style={{
                              fontSize: 11, fontFamily: FONT, fontWeight: sel ? 600 : 400,
                              color: sel ? '#0B1210' : B.textMid,
                              background: sel ? B.accent : 'rgba(0,0,0,0.22)',
                              border: `1px solid ${sel ? B.accent : B.border}`,
                              borderRadius: 6, padding: '5px 13px',
                              cursor: stage === 0 ? 'pointer' : 'default',
                              letterSpacing: '0.03em',
                              opacity: isCurrent || picked ? 1 : 0.55,
                              transition: `color 0.22s ${EASE_EXPO}, background-color 0.22s ${EASE_EXPO}, border-color 0.22s ${EASE_EXPO}, opacity 0.3s ${EASE_EXPO}`,
                            }}
                          >
                            {o}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* the user's answer echoes in the stream, then the AI acknowledges */}
                  {picked && <Bubble role="user" time={nextTime()}>{picked}</Bubble>}
                  {bridgeShown > qi && persona.bridges[qi] && (
                    <Bubble role="ai" time={nextTime()}>{persona.bridges[qi]}</Bubble>
                  )}
                </div>
              );
            })}

            {typing && <Typing />}

            {/* brief assembled — the go cue */}
            {allAnswered && bridgeShown >= persona.questions.length && !typing && stage === 0 && (
              <Bubble role="ai" time={nextTime()}>
                Brief 已集齐——{persona.questions.length} 个关键确认全部到位，每一处都已落到 Brief 卡。
                <div style={{ marginTop: 8 }}>
                  <button
                    onClick={startGeneration}
                    className="brix-press"
                    style={{
                      fontSize: 11.5, fontFamily: FONT, fontWeight: 600,
                      color: '#FFFFFF', background: B.green, border: 'none',
                      borderRadius: 9, padding: '7px 16px', cursor: 'pointer',
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                    }}
                  >
                    <Sparkles size={12} /> {persona.confirmCta}
                  </button>
                </div>
              </Bubble>
            )}

            {/* drafting — narrated as a checklist, synced with the streaming bench */}
            {stage >= 1 && (
              <Bubble role="ai" time={nextTime()}>
                开始起草——每一步都会落在左侧工作台：
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 7 }}>
                  {GEN_STEPS.map((s, i) => {
                    const done = genStep > i;
                    const active = stage === 1 && genStep === i;
                    if (stage === 1 && genStep < i) return null;
                    return (
                      <span
                        key={s}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 7,
                          fontSize: 11, color: done ? B.textMid : B.textHi,
                          animation: `brix-in 0.4s ${EASE_EXPO} both`,
                        }}
                      >
                        {done ? (
                          <Check size={11} color={B.accent} style={{ flexShrink: 0 }} />
                        ) : (
                          <span
                            style={{
                              width: 11, height: 11, borderRadius: 6, flexShrink: 0,
                              border: `1.5px solid ${B.accent}`, borderTopColor: 'transparent',
                              animation: 'brix-spin 0.8s linear infinite',
                              boxSizing: 'border-box',
                            }}
                          />
                        )}
                        <span style={{ opacity: active || done ? 1 : 0.6 }}>{s}</span>
                      </span>
                    );
                  })}
                </div>
              </Bubble>
            )}

            {/* draft ready → decision needed */}
            {stage >= 2 && !stamped && (
              <Bubble role="ai" time={nextTime()}>
                初稿已生成——共 {TOTAL_PAGES} 页，关键页都已落在工作台上。第 {flagNo} 页是高价值页，版式由你定：两版方案都附了推荐理由。
              </Bubble>
            )}
            {stamped && (
              <Bubble role="ai" time={nextTime()}>
                版式已应用，并盖章「{DECISION.stamped}」。{persona.exportLine}——导出已解锁。
              </Bubble>
            )}
            {exported && (
              <Bubble role="ai" time={nextTime()}>
                {persona.fileName
                  ? `${persona.fileName} 已保存到你的下载目录——用 PowerPoint 或 WPS 打开，每一页都能继续改。换一个角色（右上），可以体验同一管线的另一种交付深度。`
                  : `${persona.exportDone}。换一个角色（右上），可以体验同一管线的另一种交付深度。`}
              </Bubble>
            )}
            {submittedMessages.map((message) => (
              <div key={message.id} style={{ display: 'contents' }}>
                <Bubble role="user" time={nextTime()}>
                  {message.text && <div>{message.text}</div>}
                  {message.files.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: message.text ? 7 : 0 }}>
                      {message.files.map((file) => (
                        <span
                          key={file}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5, maxWidth: '100%',
                            padding: '3px 7px', borderRadius: 5, color: B.textHi,
                            background: 'rgba(0,0,0,0.18)', border: `1px solid ${B.accent}55`,
                            fontSize: 10.5,
                          }}
                        >
                          <FileText size={10} color={B.accent} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </Bubble>
                {message.files.length > 0 && (
                  <Bubble role="ai" time={nextTime()}>
                    已收到补充素材，会作为当前 Brief 的参考来源。
                  </Bubble>
                )}
              </div>
            ))}
          </div>

          {/* input stays available throughout the guided flow for added context and source files */}
          <div style={{
            padding: '9px 12px 10px', borderTop: `1px solid ${B.borderSoft}`,
            background: 'rgba(0,0,0,0.16)',
          }}>
            {pendingFiles.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 7 }}>
                {pendingFiles.map((file, index) => (
                  <span
                    key={`${file.name}-${index}`}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5, maxWidth: '100%',
                      padding: '3px 6px 3px 8px', borderRadius: 5, color: B.textMid,
                      background: B.accentDim, border: `1px solid ${B.accent}44`, fontSize: 10,
                    }}
                  >
                    <FileText size={10} color={B.accent} />
                    <span style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                    <button
                      type="button"
                      aria-label={`移除 ${file.name}`}
                      onClick={() => setPendingFiles((files) => files.filter((_, fileIndex) => fileIndex !== index))}
                      style={{ display: 'inline-flex', padding: 0, border: 0, background: 'transparent', color: B.textMid, cursor: 'pointer' }}
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {voiceNotice && (
              <div style={{ marginBottom: 6, fontSize: 9.5, color: isListening ? B.accent : B.textLow }}>
                {voiceNotice}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 8px', borderRadius: 8, border: `1px solid ${B.accent}55`, background: 'rgba(0,0,0,0.24)' }}>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md"
                onChange={(event) => {
                  addFiles(event.target.files);
                  event.target.value = '';
                }}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                aria-label="上传素材文件"
                title="上传素材文件"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  width: 27, height: 27, border: 0, borderRadius: 6, color: B.accent,
                  background: B.accentDim, cursor: 'pointer',
                }}
              >
                <Paperclip size={14} />
              </button>
              <button
                type="button"
                aria-label={isListening ? '停止语音输入' : '开始语音输入'}
                title={isListening ? '停止语音输入' : '语音输入'}
                onClick={toggleVoiceInput}
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  width: 27, height: 27, border: 0, borderRadius: 6,
                  color: isListening ? '#FFFFFF' : B.accent,
                  background: isListening ? B.green : B.accentDim,
                  cursor: 'pointer',
                  animation: isListening ? 'brix-pulse 1.2s ease-in-out infinite' : 'none',
                }}
              >
                <Mic size={14} />
              </button>
              <input
                value={composerText}
                onChange={(event) => setComposerText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    sendComposer();
                  }
                }}
                placeholder="补充说明，或上传素材…"
                aria-label="补充说明或上传素材"
                style={{
                  minWidth: 0, flex: 1, border: 0, outline: 'none', background: 'transparent',
                  color: B.textHi, fontFamily: FONT, fontSize: 11.5,
                }}
              />
              <button
                type="button"
                onClick={sendComposer}
                disabled={!composerText.trim() && pendingFiles.length === 0}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0,
                  padding: '6px 9px', border: 0, borderRadius: 6, color: '#FFFFFF',
                  background: B.green, fontFamily: FONT, fontSize: 10.5, fontWeight: 600,
                  cursor: composerText.trim() || pendingFiles.length > 0 ? 'pointer' : 'default',
                  opacity: composerText.trim() || pendingFiles.length > 0 ? 1 : 0.45,
                }}
              >
                发送 <SendHorizonal size={11} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes brix-in {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes brix-row-in {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes brix-stamp-in {
          from { opacity: 0; transform: rotate(-4deg) scale(1.4); }
          to { opacity: 1; transform: rotate(-4deg) scale(1); }
        }
        @keyframes brix-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes brix-typing {
          0%, 100% { opacity: 0.25; transform: translateY(0); }
          40% { opacity: 1; transform: translateY(-3px); }
        }
        @keyframes brix-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes brix-shimmer {
          from { background-position: 200% 0; }
          to { background-position: -200% 0; }
        }
        .brix-press {
          transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .brix-press:active {
          transform: scale(0.96);
          transition-duration: 0.07s;
        }
        /* hover zoom on layout candidates — inspect before you commit */
        .brix-opt:not(:disabled):hover .brix-opt-zoom { transform: scale(1.025); }
        .brix-page-preview-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); }
        .brix-page-thumb:hover { border-color: ${B.accent}99 !important; }
        /* no overscroll-behavior:contain — inner panes scroll while they can,
           then hand the gesture back to the page instead of trapping it */
        .brix-wb, .brix-agent-scroll { -webkit-overflow-scrolling: touch; }
        ${BRIX_BAR_CSS}
        @media (max-width: 767px) {
          .brix-split { flex-direction: column; height: auto !important; }
          .brix-agent {
            order: 1; flex: none !important;
            border-left: none !important;
            border-bottom: 1px solid rgba(255,255,255,0.07) !important;
          }
          .brix-agent-scroll { max-height: 46vh; }
          .brix-wb { order: 2; max-height: 58vh !important; }
          .brix-note { display: none; }
          .brix-page-preview-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @media (max-width: 520px) {
          .brix-options { flex-direction: column; }
          .brix-type-chip { display: none; }
          .brix-reason { padding-left: 0 !important; }
        }
      `}</style>
    </div>
    </StageFrame>
  );
}
