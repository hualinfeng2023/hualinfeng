import { useRef, useState } from 'react';
import { ArrowLeft, Check, RotateCcw, Undo2 } from 'lucide-react';
import { useLang } from '../i18n-hooks';
import './sympo-decision.css';

const options = ['A', 'B', 'C'] as const;
type Option = (typeof options)[number];

const plans = {
  zh: {
    A: ['一键成片', '成片更快，但关键瞬间由 AI 决定。'],
    B: ['粗剪 + 标出关键瞬间', 'AI 清理冗余片段，你来挑关键瞬间。'],
    C: ['只给建议', '每一刀都由你决定，剪辑时间未必缩短。'],
  },
  en: {
    A: ['One-click final cut', 'Faster, but AI picks the moments.'],
    B: ['Rough cut, moments marked', 'AI trims dead air. You pick the moments.'],
    C: ['Suggestions only', 'You make every cut. It may take just as long.'],
  },
};

export default function SympoDecision() {
  const { lang } = useLang();
  const en = lang === 'en';
  const [history, setHistory] = useState<Option[]>([]);
  const [choosing, setChoosing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const chooseRef = useRef<HTMLButtonElement>(null);
  const currentRef = useRef<HTMLButtonElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const current = history.at(-1) ?? 'B';
  const reviewed = history.length > 0;
  const copy = plans[lang];

  function showOptions(open: boolean) {
    setChoosing(open);
    requestAnimationFrame(() => (open ? currentRef : chooseRef).current?.focus({ preventScroll: true }));
  }

  function save(next: Option[]) {
    setHistory(next);
    setChoosing(false);
    setExpanded(false);
    requestAnimationFrame(() => (next.length ? undoRef : chooseRef).current?.focus({ preventScroll: true }));
  }

  return (
    <div
      className="sympo-decision"
      role="group"
      aria-label={en ? 'Review the AI editing decision' : '复核 AI 剪辑工具的方案'}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || (!choosing && !expanded)) return;
        event.stopPropagation();
        if (choosing) showOptions(false);
        else setExpanded(false);
      }}
    >
      <div className="sd-canvas">
        <div className="sd-bar">
          <span>{en ? 'Decision review' : '决策复核'}</span>
          <span aria-hidden="true">/</span>
          <span>{en ? 'AI video editor' : 'AI 剪辑工具'}</span>
          {(reviewed || choosing || expanded) && (
            <button type="button" className="sd-reset" onClick={() => save([])}>
              <RotateCcw size={15} />{en ? 'Reset' : '重置'}
            </button>
          )}
        </div>

        <svg className="sd-link" viewBox="0 0 688 514" fill="none" aria-hidden="true">
          <path d="M148 211 C148 311 178 328 244 328 H306" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 4" />
          <circle cx="304" cy="328" r="4" fill="currentColor" />
        </svg>
        <div className="sd-note">
          <div className="sd-label">{en ? 'Beta feedback' : '内测反馈'}</div>
          <p>{en ? 'On long clips, picking moments takes longer than cutting by hand.' : '长素材里，挑瞬间比自己剪还慢。'}</p>
        </div>
        <div className="sd-relation">
          <span>{en ? 'Challenges B' : reviewed && current !== 'B' ? '反驳 B' : '反驳'}</span>
        </div>

        <div className={`sd-decision${choosing ? ' sd-choosing' : ''}`}>
          {choosing ? (
            <>
              <button type="button" className="sd-back" onClick={() => showOptions(false)}>
                <ArrowLeft size={16} />{en ? 'Back' : '返回'}
              </button>
              <div className="sd-options">
                {options.map((key) => (
                  <button
                    key={key}
                    type="button"
                    ref={current === key ? currentRef : null}
                    aria-current={current === key}
                    onClick={() => save([...history, key])}
                  >
                    <b>{key}</b>
                    <span>
                      <strong>{copy[key][0]}</strong>
                      <span>{copy[key][1]}</span>
                    </span>
                    {current === key && <Check size={16} />}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="sd-heading" aria-live="polite" aria-atomic="true">
                <div className="sd-label">
                  {en ? 'Chosen plan' : '已采纳的方案'}
                  {reviewed
                    ? <span className="sd-saved"><Check size={15} />{en ? 'Reviewed' : '已复核'}</span>
                    : <span className="sd-new">{en ? 'New evidence' : '有新证据'}</span>}
                </div>
                <div className="sd-title" key={current}>
                  <b>{current}</b><strong>{copy[current][0]}</strong>
                </div>
              </div>
              {reviewed && current !== 'B' ? (
                <p className="sd-result">{copy[current][1]}</p>
              ) : (
                <button
                  type="button"
                  className="sd-critic"
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                >
                  <strong>Critic</strong>
                  <span>{en ? 'Test long clips separately.' : '建议单独验证长素材。'}</span>
                </button>
              )}
              {expanded && (
                <p className="sd-result">
                  {en ? 'B may slow editors down on long clips. This feedback says nothing about short clips.'
                    : '这条反馈只涉及长素材。把长短素材分开计时，再判断 B 能否节省剪辑时间。'}
                </p>
              )}
              <div className="sd-actions">
                <button type="button" ref={chooseRef} onClick={() => showOptions(true)}>
                  {en ? 'Choose again' : '重新选择'}
                </button>
                {reviewed ? (
                  <button type="button" ref={undoRef} onClick={() => save(history.slice(0, -1))}>
                    <Undo2 size={15} />{en ? 'Undo' : '撤回'}
                  </button>
                ) : (
                  <button type="button" className="sd-keep" onClick={() => save(['B'])}>
                    {en ? 'Keep B' : '维持 B'}
                    <span className="sd-pointer" aria-hidden="true">
                      <svg viewBox="0 0 22 26" fill="currentColor">
                        <path d="M1.5 1.5 21 13l-9 2.5L6 25Z" stroke="#101013" strokeWidth="1.5" strokeLinejoin="round" />
                      </svg>
                      <span>{en ? 'Linfeng' : '临风'}</span>
                    </span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
