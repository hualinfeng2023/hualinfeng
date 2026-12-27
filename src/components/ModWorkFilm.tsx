import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Maximize, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { ProjectData } from '../config';
import { useLang } from '../i18n-hooks';
import { publicAsset } from '../lib/publicAsset';
import { pathForRoute } from '../lib/routes';
import { lenisStore } from '../lib/lenis';
import './mod-work-film.css';

const film = publicAsset('videos/mod-work-davis-5fe08e4b.mp4');
const duration = 59;
const chapters = [
  [0, '提出需求', 'Prompt'], [6.8, '联网找图', 'Search'], [16, 'AI 分析', 'Analysis'],
  [28.8, '自动试调', 'Preview'], [39.8, '前后对比', 'Compare'], [53, '本人确认', 'Review'],
] as const;
const captions = [
  [0, '打开原生模型，向 AI 助手发送一条请求。', 'Start with the original 2K27 model and ask the assistant to match Anthony Davis in 2018–19.'],
  [6.8, '按球员、球队和赛季检索实拍照片。', 'Search game reports and team galleries by player, team and season.'],
  [11.8, '检查角度与遮挡，选出两张全身照和四张局部参考。', 'Check angles and visibility. Keep two full-body shots and four views for detail.'],
  [16, '模型的肩宽约为头宽的 2.36 倍，实拍约为 2.59 倍。', 'The original shoulders span 2.36 head widths. In the reference photo, the ratio is 2.59.'],
  [21.2, '前臂靠近肘部略收，近腕处加厚。手掌的测量受角度影响，保留原值。', 'Taper the forearm near the elbow and thicken it near the wrist. Keep hand size unchanged.'],
  [26.16, '从侧面检查小腿厚度。袜面只作轮廓参考。', 'Check calf depth in profile. Socks affect the visible outline.'],
  [28.8, '按指定值将头部缩至 95%，加宽肩膀，缩短颈部。', 'Set head scale to the requested 95%, widen the shoulders and shorten the neck.'],
  [32.72, '调整三角肌外弧，再分别试调前臂和小腿的上下段。', 'Adjust the deltoid curve, then preview both sections of each forearm and calf.'],
  [39.8, '对照实拍、原生模型和试调后的模型。蓝色虚线标出原生轮廓。', 'Compare the photo, the original and the preview. The blue outline traces the original model.'],
  [47.32, '从侧面和正面看全身比例。片中误差只反映选定的八项测量。', 'Compare side and front views. The error figure covers only the eight selected measurements.'],
  [53, '创作者逐项查看建议，决定哪些调整进入草稿。', 'The creator reviews the changes and decides which ones to keep.'],
  [56.84, '本人确认 8 项调整，工作室已更新草稿。游戏文件保持原样。', 'The creator approved all eight changes. Only the studio draft was updated.'],
] as const;
const clock = (n: number) => '0:' + String(Math.floor(n)).padStart(2, '0');

type Props = { project: ProjectData; caseNumber?: string; onRead?: () => void };

export default function ModWorkFilm({ project, caseNumber, onRead }: Props) {
  const { lang } = useLang();
  const en = lang === 'en';
  const column = en ? 2 : 1;
  const poster = publicAsset(project.image);
  const modal = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const resume = useRef(false);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const playLabel = en ? 'Watch recording' : '观看实录';
  const current = chapters.reduce<number>((index, row, i) => time >= row[0] ? i : index, 0);
  const line = captions.reduce<string>((text, row) => time >= row[0] ? row[column] : text, '');
  const play = (v: HTMLVideoElement) => {
    void v.play().catch(() => { if (v.error) setError(true); });
  };
  function open(from: HTMLElement) {
    const d = modal.current, v = video.current;
    if (!d || !v || d.open) return;
    trigger.current = from;
    setError(false);
    setTime(0);
    d.showModal();
    const scroll = lenisStore.current;
    resume.current = !!scroll && !scroll.isStopped;
    if (resume.current) scroll?.stop();
    // Do not request any MP4 bytes until a visitor actually opens the film.
    v.poster = poster;
    v.src = film;
    play(v);
  }
  function close() {
    const v = video.current;
    if (v) {
      v.pause();
      v.removeAttribute('src');
      v.load();
    }
    if (resume.current) lenisStore.current?.start();
    resume.current = false;
    trigger.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const v = video.current;
    const reset = () => { if (v && document.fullscreenElement !== v) v.controls = false; };
    document.addEventListener('fullscreenchange', reset);
    v?.addEventListener('webkitendfullscreen', reset);
    return () => {
      document.removeEventListener('fullscreenchange', reset);
      v?.removeEventListener('webkitendfullscreen', reset);
      if (resume.current) lenisStore.current?.start();
    };
  }, []);
  function toggle() {
    const v = video.current;
    if (!v) return;
    if (!v.paused && !v.ended) { v.pause(); return; }
    if (v.ended) v.currentTime = 0;
    play(v);
  }
  function seek(t: number, start = false) {
    const v = video.current;
    if (!v) return;
    v.currentTime = t;
    setTime(t);
    if (start) play(v);
  }
  function expand() {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    v.controls = true;
    if (v.requestFullscreen) void v.requestFullscreen().catch(() => { v.controls = false; });
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    else v.controls = false;
  }
  return <>
    {onRead && <div className="exhibit-body">
      <h3 className="exhibit-title font-serif-display" id="exhibit-mod-work">MOD WORK</h3>
      <p className="exhibit-meta font-mono-label"><span>No. {caseNumber}</span><span>{project.year}</span><span>{project.domain}</span><span>{en ? 'Independent' : '独立产品'}</span></p>
      <p className="exhibit-thesis font-serif-display">{project.subtitle}</p>
      <div className="exhibit-actions">
        <button type="button" className="exhibit-play font-sans-body" aria-haspopup="dialog" onClick={e => open(e.currentTarget)}>
          <Play size={14} aria-hidden="true" />{playLabel} · 0:59
        </button>
        <a className="exhibit-read font-sans-body" href={pathForRoute({ kind: 'work', locale: lang, projectId: project.id })}
           aria-label={en ? 'View MOD WORK case' : '查看 MOD WORK 案例'} onClick={event => {
             if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
             event.preventDefault(); onRead();
           }}>
          {en ? 'View case' : '查看案例'} <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </div>}
    <button type="button" aria-haspopup="dialog" className={onRead ? 'exhibit-plate mw-poster' : 'mw-poster mw-detail-poster'}
      aria-label={playLabel + ' · MOD WORK · 0:59'} onClick={e => open(e.currentTarget)}>
      <img src={poster} width={1664} height={936} alt="" loading={onRead ? 'lazy' : 'eager'} decoding="async" />
      <span className="mw-watch"><Play size={16} fill="currentColor" aria-hidden="true" />{!onRead && <span className="mw-label">{playLabel} ·</span>}0:59</span>
    </button>
    {!onRead && <div className="mw-credits font-sans-body">
      <span>{en ? 'Windows recording · Local AI extension · Edited for time' : 'Windows 实录 · 本机 AI 扩展 · 已加速剪辑'}</span>
      <details><summary>{en ? 'Photo credits' : '参考照片来源'}</summary>
        <a href="https://www.nba.com/news/anthony-davis-pelicans-better-record-shows" target="_blank" rel="noreferrer">NBA.com · Kings</a>
        <a href="https://www.nba.com/news/pelicans-anthony-davis-ankle-injury-illness" target="_blank" rel="noreferrer">NBA.com · Bucks</a>
        <a href="https://www.nba.com/pelicans/gallery/game-1-pelicans-vs-rockets-10-17-18" target="_blank" rel="noreferrer">New Orleans Pelicans / NBA · Getty Images</a>
        <a href="https://www.sbnation.com/nba/2019/1/28/18200424/anthony-davis-trades-pelicans-rumors-lakers-celtics-76ers" target="_blank" rel="noreferrer">Mitchell Leff / Getty Images · SB Nation</a>
      </details>
    </div>}
    <dialog ref={modal} data-lenis-prevent="" className="mw-player font-sans-body" aria-label="MOD WORK · Anthony Davis"
      onClose={close} onClick={e => { if (e.target === e.currentTarget) modal.current?.close(); }}>
      <div className="mw-stage">
        <header>
          <strong>MOD WORK</strong><span>{en ? 'Anthony Davis · Studio recording' : '戴维斯体型试调 · 工作室实录'}</span>
          <button type="button" aria-label={en ? 'Close video' : '关闭视频'} onClick={() => modal.current?.close()}><X size={21} /></button>
        </header>
        <video ref={video} preload="none" muted playsInline aria-label={en ? 'Anthony Davis body adjustment' : '戴维斯全身体型调整'}
          onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setTime(duration); }}
          onError={e => { if (e.currentTarget.hasAttribute('src')) setError(true); }}
          onClick={e => { if (!e.currentTarget.controls) toggle(); }} />
        {error ? <a className="mw-open-file" href={film}>{en ? 'Open MP4 directly' : '直接打开 MP4'}</a> : <>
          <div className="mw-controls">
            <button type="button" onClick={toggle} aria-label={playing ? (en ? 'Pause' : '暂停') : time >= duration ? (en ? 'Replay' : '重播') : (en ? 'Play' : '播放')}>
              {playing ? <Pause size={17} fill="currentColor" /> : time >= duration ? <RotateCcw size={18} /> : <Play size={17} fill="currentColor" />}
            </button>
            <output>{clock(time)} / 0:59</output>
            <input type="range" min={0} max={duration} step={0.04} value={time} aria-label={en ? 'Playback position' : '播放位置'}
              aria-valuetext={clock(time)} onChange={e => seek(e.currentTarget.valueAsNumber)} />
            <button type="button" onClick={expand} aria-label={en ? 'Full screen' : '全屏播放'}><Maximize size={18} /></button>
          </div>
          <div className="mw-chapters" role="group" aria-label={en ? 'Chapters' : '视频章节'}>
            {chapters.map(([at, zh, english], i) =>
              <button type="button" key={at} aria-current={i === current ? 'step' : undefined}
                onClick={() => seek(at ? at + 0.32 : 0, true)}>{en ? english : zh}</button>)}
          </div>
          <p className="mw-line">{line}</p>
        </>}
      </div>
    </dialog>
  </>;
}
