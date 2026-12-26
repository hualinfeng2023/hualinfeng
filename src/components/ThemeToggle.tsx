import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { useLang } from '../i18n-hooks';

export default function ThemeToggle() {
  const { lang } = useLang();
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light');
  const label = lang === 'zh' ? (light ? '切换到深色模式' : '切换到浅色模式') : (light ? 'Use dark theme' : 'Use light theme');
  const Icon = light ? Moon : Sun;
  function toggle() {
    const next = light ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#131315' : '#f9f8f5');
    try { localStorage.setItem('portfolio-theme', next); } catch { /* Storage may be blocked. */ }
    setLight(!light);
  }
  return <button className="appearance-toggle" type="button" title={label} aria-label={label} onClick={toggle}>
    <Icon key={label} size={21} strokeWidth={1.65} aria-hidden="true" />
  </button>;
}
