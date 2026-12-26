import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Minimize2, RotateCcw, Waypoints } from 'lucide-react';
import { useLang } from '../i18n-hooks';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import './mod-work-demo.css';

type View = { yaw: number; tilt: number; pose: number; focus: number };
const HOME: View = { yaw: 0.73, tilt: 0.35, pose: 0, focus: 0 };
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

// Two synthetic poses share a single topology. The marker is a vertex ID,
// never a screen coordinate or a search for a new closest point.
const cols = 28;
const rows = 20;
const anchor = 10 * (cols + 1) + 16;
const vertices = Array.from({ length: (cols + 1) * (rows + 1) }, (_, i) => {
  const u = (i % (cols + 1)) * 2 / cols - 1;
  const v = Math.floor(i / (cols + 1)) * 2 / rows - 1;
  return {
    x: u * 1.47, z: v * 1.05,
    y: 0.57 * Math.exp(-2.7 * ((u + 0.16) ** 2 + v * v)) + 0.07 * Math.sin(4 * (u + v)),
    dx: 0.29 * (1 - v * v) * (1 - u * u),
    dy: 0.26 * Math.sin(3 * (u + 0.17)) * Math.cos(1.7 * v) + 0.21 * v,
    dz: -0.14 * Math.cos(2 * u),
  };
});
const cells = Array.from({ length: cols * rows }, (_, i) => i + Math.floor(i / cols));

function draw(canvas: HTMLCanvasElement, view: View) {
  const ctx = canvas.getContext('2d');
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!ctx || !w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(w * dpr);
  const height = Math.round(h * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const { yaw, tilt, pose, focus } = view;
  const ca = Math.cos(yaw), sa = Math.sin(yaw);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  let top = Infinity, bottom = -Infinity;
  const points = vertices.map((v) => {
    const x = v.x + v.dx * pose;
    const y = v.y + v.dy * pose;
    const z = v.z + v.dz * pose;
    const depth = x * sa + z * ca;
    const screenY = depth * st - y * ct;
    top = Math.min(top, screenY);
    bottom = Math.max(bottom, screenY);
    return { x: x * ca - z * sa, y: screenY, depth, elevation: y };
  });
  const pin = points[anchor];
  const scale = Math.min(w / 3.64, h * 0.83 / (bottom - top)) * (1 + 1.12 * focus);
  const cx = pin.x * focus;
  const cy = (top + bottom) / 2 * (1 - focus) + pin.y * focus;
  for (const p of points) {
    p.x = w / 2 + (p.x - cx) * scale;
    p.y = h * 0.53 + (p.y - cy) * scale;
  }

  // Back-to-front quads hide the far side of the surface at low angles.
  const sorted = cells.slice().sort((a, b) => points[a].depth - points[b].depth);
  ctx.lineWidth = clamp(w / 780, 0.55, 0.9);
  ctx.lineJoin = 'round';
  for (const i of sorted) {
    const a = points[i], b = points[i + 1], c = points[i + cols + 2], d = points[i + cols + 1];
    const light = clamp(0.46 + 0.4 * a.elevation + 1.9 * (b.elevation - d.elevation), 0, 1);
    const grey = Math.round(19 + 29 * light);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fillStyle = `rgb(${grey - 2} ${grey} ${grey - 3})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(190,199,182,${0.17 + 0.38 * light})`;
    ctx.stroke();
  }

  const { x, y } = pin;
  const radius = clamp(w * 0.097, 32, 60) * (1 + focus * 0.5);
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, 'rgba(196,252,61,.27)');
  glow.addColorStop(1, 'rgba(196,252,61,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

  const accent = '#ceff50';
  ctx.lineWidth = 1;
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(x, y, 4 + focus, 0, 2 * Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 10 + focus * 5, 0, 2 * Math.PI);
  ctx.stroke();

  // Keep the distance readable, including when dragging the pin near an edge.
  ctx.font = `500 ${w < 430 ? 12 : 14}px Geist, sans-serif`;
  const label = '−0.07 mm';
  const leader = clamp(w * 0.07, 16, 42);
  const space = leader + ctx.measureText(label).width + 18;
  const side = x > w / 2 && w - x < space + 20 ? -1 : 1;
  const reach = Math.min(w * 0.12, 78, (side > 0 ? w - x : x) - space);
  const labelY = clamp(y + (y < 43 ? 1 : -1) * clamp(w * 0.102, 38, 70), 14, h - 14);
  const elbow = x + side * reach;
  const tip = elbow + side * leader;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(elbow, labelY);
  ctx.lineTo(tip, labelY);
  ctx.stroke();
  ctx.textAlign = side > 0 ? 'left' : 'right';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 5;
  ctx.fillText(label, tip + side * 7, labelY);
  ctx.shadowBlur = 0;
}

export default function ModWorkDemo() {
  const zh = useLang().lang === 'zh';
  const reduced = usePrefersReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef(HOME);
  const drag = useRef<{ id: number; x: number; y: number; yaw: number; tilt: number } | null>(null);
  const moved = useRef(false);
  const [view, setView] = useState(HOME);
  const [dragging, setDragging] = useState(false);

  useLayoutEffect(() => {
    const node = canvas.current!;
    const resize = new ResizeObserver(() => draw(node, current.current));
    resize.observe(node);
    return () => resize.disconnect();
  }, []);

  useLayoutEffect(() => {
    const node = canvas.current!;
    const from = current.current;
    if (reduced || dragging || view === from) {
      current.current = view;
      draw(node, view);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = clamp((now - start) / 540, 0, 1);
      const ease = t * t * (3 - 2 * t);
      const mix = (key: keyof View) => from[key] + (view[key] - from[key]) * ease;
      const turn = view.yaw - from.yaw;
      const yaw = from.yaw + Math.atan2(Math.sin(turn), Math.cos(turn)) * ease;
      current.current = t === 1 ? view : { yaw, tilt: mix('tilt'), pose: mix('pose'), focus: mix('focus') };
      draw(node, current.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [view, reduced, dragging]);

  const reset = () => setView(HOME);
  const locate = () => setView((v) => ({ ...v, focus: 1 - v.focus }));
  const locateLabel = view.focus
    ? (zh ? '返回全景' : 'Zoom out')
    : (zh ? '查看位置' : 'Locate');
  const poseLabel = view.pose
    ? (zh ? '姿势 B' : 'Pose B')
    : (zh ? '姿势 A' : 'Pose A');
  const hint = zh
    ? '拖动或按方向键旋转。按回车键切换局部与全景，按 Home 重置。'
    : 'Drag or use arrow keys to rotate. Enter toggles zoom. Home resets the view.';

  return (
    <div className="mw-demo" role="group" aria-label={zh ? '护具贴合风险定位示例' : 'Gear fit risk location example'}>
      <div className="mw-demo-top">
        <span className="mw-demo-dot" />
        <span>{zh ? '护具贴合' : 'Gear fit'}</span>
        <span className="mw-demo-slash">/</span>
        <span>{zh ? '风险定位' : 'Risk location'}</span>
        <button type="button" className="mw-demo-reset" aria-label={zh ? '重置视图' : 'Reset view'} title={zh ? '重置视图' : 'Reset view'} onClick={reset}>
          <RotateCcw size={16} />
        </button>
      </div>
      <button
        type="button" className="mw-demo-view" aria-label={zh ? '旋转三维网格' : 'Rotate 3D mesh'}
        aria-description={hint}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          moved.current = false;
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: view.yaw, tilt: view.tilt };
        }}
        onPointerMove={(e) => {
          const origin = drag.current;
          if (!origin || e.pointerId !== origin.id) return;
          const dx = e.clientX - origin.x, dy = e.clientY - origin.y;
          if (!moved.current && Math.hypot(dx, dy) < 4) return;
          moved.current = true;
          setDragging(true);
          const sensitivity = Math.PI / e.currentTarget.clientWidth;
          setView((v) => ({ ...v, yaw: origin.yaw + dx * sensitivity, tilt: clamp(origin.tilt + dy * sensitivity, 0.18, 1.16) }));
        }}
        onLostPointerCapture={() => { drag.current = null; setDragging(false); }}
        onClick={(e) => { if (!e.detail || !moved.current) locate(); }}
        onKeyDown={(e) => {
          if (e.key === 'Home') { e.preventDefault(); reset(); return; }
          if (e.key === 'Escape') { setView((v) => ({ ...v, focus: 0 })); return; }
          const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
          const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
          if (!dx && !dy) return;
          e.preventDefault();
          setView((v) => ({ ...v, yaw: v.yaw + dx * 0.32, tilt: clamp(v.tilt + dy * 0.16, 0.18, 1.16) }));
        }}
      >
        <canvas ref={canvas} aria-hidden="true" />
      </button>
      <div className="mw-demo-bottom">
        <span className="mw-demo-meta" aria-live="polite">
          {zh ? '示例数据' : 'Sample data'} · {poseLabel}
          <span className="sr-only">{zh ? ' 同一顶点，穿入深度 0.07 毫米。' : ' Same vertex, 0.07 mm penetration.'}</span>
        </span>
        <span className="mw-demo-hint">{zh ? '拖动旋转' : 'Drag to rotate'}</span>
        <button type="button" className="mw-demo-pose" onClick={() => setView((v) => ({ ...v, pose: 1 - v.pose }))}>
          <Waypoints size={15} />{zh ? '换个姿势' : 'Change pose'}
        </button>
        <button type="button" className="mw-demo-locate" onClick={locate}>
          {locateLabel}{view.focus ? <Minimize2 size={15} /> : <ArrowUpRight size={16} />}
        </button>
      </div>
    </div>
  );
}
