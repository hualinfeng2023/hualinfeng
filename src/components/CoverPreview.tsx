import gsap from 'gsap';
import { Check, MousePointer2, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useLang } from '../i18n-hooks';
import { lenisStore } from '../lib/lenis';
import { publicAsset } from '../lib/publicAsset';
import ReferenceCover from './ReferenceCover';
import './cover-preview.css';

const seconds = 14;
const clock = (time: number) => '0:' + String(Math.floor(time)).padStart(2, '0');

type Props = {
  work: { id: string; title: string; image: string };
  playing: boolean;
  setPlaying: Dispatch<SetStateAction<string | null>>;
};

// Use one reversible timeline for the stage and track. Keep motion brief
// and spend the extra time on the evidence, the choice and its outcome.
function sequence(tl: gsap.core.Timeline, mod: boolean, reduce: boolean) {
  const enter = (target: string, at: number, slide = true) =>
    tl.from(target, { opacity: 0, ...(slide && !reduce ? { y: 6 } : {}), duration: reduce ? 0.01 : 0.42 }, at);
  const exit = (target: string, at: number) =>
    tl.to(target, { opacity: 0, duration: reduce ? 0.01 : 0.18 }, at);

  tl.from('.preview-progress', { scaleX: 0, duration: seconds, ease: 'none' }, 0);
  if (mod) {
    if (!reduce) {
      tl.fromTo('.fit-scan', { top: '14%', opacity: 0 }, { opacity: 1, top: '86%', duration: 1.9, ease: 'power1.inOut' }, 0.35);
      exit('.fit-scan', 2.2);
    }
    enter('.fit-caption', 1.25);
    enter('.fit-measure, .fit-width', 2.25);
    enter('.fit-arms', 3.85);
    enter('.fit-legs', 5.45);
    enter('.fit-choice', 7.4);
    exit('.fit-before', 10.52);
    enter('.fit-after', 10.52);
  } else {
    enter('.review-highlight', 0.4);
    exit('.review-intro', 1.58);
    exit('.review-highlight', 1.65);
    enter('.review-focus', 1.55);
    // CSS owns these transforms so rotation and centering can adapt mid-play.
    enter('.review-quote', 3.45, false);
    tl.from('.review-wire path', { strokeDashoffset: 1, duration: reduce ? 0.01 : 0.82, ease: 'power1.inOut' }, 5.2);
    enter('.review-signal', 5.9, false);
    exit('.review-goal', 6.52);
    enter('.review-critic', 6.75);
  }
  enter('.preview-action', 8.25);
  if (!reduce) {
    tl.from('.preview-pointer', { xPercent: 110, yPercent: 100, opacity: 0, duration: 0.96 }, 9.16);
    tl.to('.preview-action', { scale: 0.96, duration: 0.12, yoyo: true, repeat: 1 }, 10.15);
  }
  exit('.preview-action', 10.42);
  enter('.preview-saved', 10.65);
}

function SympoScene({ en, image, started }: { en: boolean; image: string; started: boolean }) {
  return (
    <span className="preview-scene review-scene">
      <img loading="lazy" decoding="async" src={publicAsset(image)} alt="" />
      <span className="review-intro">
        <strong>{en ? 'Reviewing plan B' : '复核方案 B'}</strong>
        {en ? 'Does AI still save time on long clips?' : '用 AI 粗剪长视频，还能节省时间吗？'}
      </span>
      {started && <>
        <span className="review-highlight" />
        <span className="review-focus">
          <span className="review-quote">
            <small>{en ? 'Beta feedback' : '内测反馈'}</small>
            {en ? '“Long clips are faster to edit by hand.”' : '“长视频里，挑精彩片段比自己剪还慢。”'}
          </span>
          <svg className="review-wire" viewBox="0 0 100 62.5" fill="none">
            <path d="M24 33 V42 Q24 47 29 47 H45" stroke="currentColor" strokeWidth=".34" pathLength="1" strokeDasharray="1" />
          </svg>
          <span className="review-signal">{en ? 'Challenges B' : '反例'}</span>
          <span className="review-plan">
            <small>{en ? 'Chosen plan' : '已采纳的方案'}</small>
            <strong><b>B</b>{en ? 'Rough cut + highlights' : '粗剪 + 标出精彩片段'}</strong>
            <span className="review-goal">{en ? 'Goal · Less time editing' : '希望缩短剪辑时间'}</span>
            <span className="review-critic">
              <b>Critic</b>{en ? 'Retest long clips separately.' : '建议单独复测长视频。'}
            </span>
            <span className="preview-action">
              {en ? 'Keep B' : '保留 B'}<MousePointer2 className="preview-pointer" />
            </span>
            <span className="preview-saved">
              <Check />{en ? 'Kept B · Retest long clips' : '保留 B，单独复测长视频'}
            </span>
          </span>
        </span>
      </>}
    </span>
  );
}

export default function CoverPreview({ work, playing, setPlaying }: Props) {
  const en = useLang().lang === 'en';
  const { id, title, image } = work;
  const mod = id === 'mod-work';
  const player = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLButtonElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const elapsed = useRef<HTMLSpanElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [rest, setRest] = useState<'idle' | 'paused' | 'ended'>('idle');
  const state = playing ? 'playing' : rest;
  const started = state !== 'idle';

  useDialogFocus({
    open: expanded, containerRef: player, initialFocusRef: screen, returnFocusRef: screen,
    preventReturnScroll: true, onEscape: closePreview,
  });
  useLayoutEffect(() => {
    if (!expanded) return;
    const scroll = lenisStore.current;
    const resume = scroll && !scroll.isStopped;
    const style = document.documentElement.style;
    const previous = style.overflow;
    if (resume) scroll.stop();
    style.overflow = 'hidden';
    return () => {
      style.overflow = previous;
      if (resume) scroll.start();
    };
  }, [expanded]);

  useLayoutEffect(() => {
    if (!started) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.out' },
        onUpdate() {
          if (slider.current) slider.current.value = String(tl.time());
          if (elapsed.current) elapsed.current.textContent = clock(tl.time());
        },
        onComplete() {
          setRest('ended');
          setPlaying(active => active === id ? null : active);
        },
      });
      sequence(tl, mod, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      timeline.current = tl;
    }, player);
    return () => {
      ctx.revert();
      timeline.current = null;
    };
  }, [started, mod, id, setPlaying]);

  useLayoutEffect(() => {
    const tl = timeline.current;
    if (!tl) return;
    if (!playing) tl.pause();
    else if (tl.progress() === 1) tl.restart();
    else tl.play();
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(active => active === id ? null : active);
    };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, [playing, id, setPlaying]);

  function toggle() {
    if (!expanded) setExpanded(true);
    setRest('paused');
    setPlaying(playing ? null : id);
  }

  function closePreview() {
    setPlaying(active => active === id ? null : active);
    setExpanded(false);
  }

  function seek(time: number) {
    // Scrubbing parks the frame for reading.
    setPlaying(null);
    setRest(time === seconds ? 'ended' : 'paused');
    timeline.current?.pause().seek(time, false);
  }

  const label = (en
    ? { idle: 'Play', playing: 'Pause', paused: 'Resume', ended: 'Replay' }
    : { idle: '播放', playing: '暂停', paused: '继续播放', ended: '重播' })[state];
  const accessibleLabel = en
    ? `${label} ${title} preview${expanded ? '' : ' in large view'}, ${seconds} seconds`
    : `${expanded ? '' : '放大并'}${label} ${title} 预览，${seconds} 秒`;
  const Icon = playing ? Pause : state === 'ended' ? RotateCcw : Play;
  const closeLabel = en ? 'Close preview' : '关闭预览';
  const result = mod
    ? (en ? 'Only shoulder width was applied to the draft. Manual edits were kept and the thighs need review.'
      : '草稿只调整了肩宽，保留手动修改的前臂，腿围待复核。')
    : (en ? 'Plan B was kept. Long clips will be retested separately.' : '保留方案 B，单独复测长视频。');

  return (
    <div className="preview-space">
      <div ref={player} className="preview-player" data-expanded={expanded} role={expanded ? 'dialog' : 'group'}
        aria-modal={expanded || undefined} aria-label={title}
        onClick={event => { if (expanded && event.target === event.currentTarget) closePreview(); }}>
        <div className="preview-deck">
          <button type="button" ref={screen} className="work-screen" data-state={state} onClick={toggle}
            aria-haspopup={expanded ? undefined : 'dialog'} aria-label={accessibleLabel}>
            <span aria-hidden="true" className="preview-frame">
              {mod ? <ReferenceCover en={en} started={started} /> : <SympoScene en={en} image={image} started={started} />}
            </span>
            {!expanded && <span className="preview-play" aria-hidden="true"><Play fill="currentColor" /></span>}
          </button>
          <div className="preview-bar" hidden={!expanded}>
            <button type="button" title={label} onClick={toggle} aria-label={accessibleLabel}>
              <Icon size={16} fill={state === 'ended' ? 'none' : 'currentColor'} aria-hidden="true" />
            </button>
            <span className="preview-time" aria-hidden="true"><span ref={elapsed}>0:00</span> / {clock(seconds)}</span>
            <label className="preview-track">
              <span className="preview-progress" />
              <input ref={slider} type="range" min="0" max={seconds} step="0.1" defaultValue="0"
                aria-label={en ? 'Seek in ' + title : title + ' 播放进度（秒）'}
                onChange={event => seek(event.currentTarget.valueAsNumber)} />
            </label>
            <button type="button" title={closeLabel} aria-label={closeLabel + ' ' + title} onClick={closePreview}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <span role="status" className="sr-only">{state === 'ended' ? title + ' · ' + result : ''}</span>
        </div>
      </div>
    </div>
  );
}
