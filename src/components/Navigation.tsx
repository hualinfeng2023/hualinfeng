import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { loadEnglish, useConfigs, useLang } from '../i18n-hooks';
import type { Lang } from '../i18n-hooks';
import { useIsMobile } from '../hooks/useIsMobile';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { lenisStore } from '../lib/lenis';
import ThemeToggle from './ThemeToggle';
import Magnetic from './Magnetic';

const profession = 'AI Product Engineer';

function BrandLogo({ size }: { size: number }) {
  return (
    /* 个人 Logo「LF 风蚀字母」：L 的主干与脚落地，F 的两条横臂被风吹离 —— 风不在图里，风在断裂处 */
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <path d="M16 12 V 31.5 C 16 34.5, 17.5 35.5, 20 35.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path className="logo-wind logo-wind-1" d="M25.5 18 C 30.5 18, 35.5 17.3, 41 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path className="logo-wind logo-wind-2" d="M25.5 28.5 C 30.5 28.5, 35.5 27.8, 41 26.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function LangToggle({ compact }: { compact?: boolean }) {
  const { lang, setLang } = useLang();
  /* The thumb moves the moment it is pressed, ahead of the content swap. */
  const [pressed, setPressed] = useState<{ from: Lang; to: Lang } | null>(null);
  const shown = pressed && pressed.from === lang ? pressed.to : lang;
  /* A small pill with one sliding thumb. The visible control is 26px tall to
   * sit level with the menu icon; each segment's hit area is padded out to
   * 44px by ::before, so it stays an honest touch target. */
  return (
    <div
      role="group"
      aria-label="Language / 语言"
      className={`lang-pill${compact ? ' is-compact' : ''}`}
      data-lang={shown}
      /* fetch the English copy as soon as the pointer or focus arrives, so
         the switch itself does not wait on the network */
      onPointerEnter={lang === 'zh' ? () => void loadEnglish().catch(() => {}) : undefined}
      onFocus={lang === 'zh' ? () => void loadEnglish().catch(() => {}) : undefined}
    >
      <span className="lang-pill-thumb" aria-hidden="true" />
      {(['zh', 'en'] as Lang[]).map((l) => (
        <button key={l} type="button" onClick={() => {
            setPressed({ from: lang, to: l });
            setLang(l);
          }}
          className="lang-pill-seg font-mono-label"
          aria-pressed={shown === l}
        >
          {l === 'zh' ? '中' : 'EN'}
        </button>
      ))}
    </div>
  );
}

export default function Navigation() {
  const { navigationConfig } = useConfigs();
  const { lang } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const menuDialogRef = useRef<HTMLDivElement>(null);
  const menuFirstLinkRef = useRef<HTMLButtonElement>(null);
  const isMobile = useIsMobile();

  const closeMenu = () => setMenuOpen(false);

  useDialogFocus({
    open: menuOpen,
    containerRef: menuDialogRef,
    initialFocusRef: menuFirstLinkRef,
    returnFocusRef: menuTriggerRef,
    onEscape: closeMenu,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Lock page scroll while the mobile menu is open */
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('linfeng-nav-menu', { detail: menuOpen }));
    /* Only touch the lock while the menu is open: clearing it on every
       mount would undo other owners' locks (the loader curtain). */
    if (!menuOpen) return;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [menuOpen]);

  const handleNavClick = (id: string) => {
    closeMenu();
    window.dispatchEvent(new CustomEvent('linfeng-scroll-section', { detail: id }));
  };

  const handleLogoClick = () => {
    closeMenu();
    if (lenisStore.current) {
      lenisStore.current.scrollTo(0, { duration: 1.4, force: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  if (!navigationConfig.brandMark && navigationConfig.links.length === 0) {
    return null;
  }

  return (
    <>
      <nav
        ref={navRef}
        className={`pd-topbar home-nav${scrolled || menuOpen ? ' is-scrolled' : ''}`}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          zIndex: 100,
          paddingLeft: '5vw',
          paddingRight: '5vw',
          paddingBottom: isMobile ? 10 : 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transition: 'background-color 0.5s ease',
          backgroundColor: scrolled || menuOpen ? 'var(--portfolio-bar)' : 'transparent',
          backdropFilter: scrolled || menuOpen ? 'blur(8px)' : 'none',
          WebkitBackdropFilter: scrolled || menuOpen ? 'blur(8px)' : 'none',
        }}
      >
        <div className="brand-slot">
          <Magnetic strength={7} radius={70}>
            <button
              aria-label={`${navigationConfig.brandMark}, ${profession}, ${lang === 'en' ? 'Back to top' : '回到顶部'}`}
              className="nav-logo"
              onClick={handleLogoClick}
              style={{
                background: 'none',
                border: 'none',
                padding: isMobile ? '7px' : '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <BrandLogo size={isMobile ? 32 : 44} />
              <span className="brand-signature">
                <span className="nav-brand-name font-sans-body">{navigationConfig.brandMark}</span>
                <span className="brand-profession" lang="en">{profession}</span>
              </span>
            </button>
          </Magnetic>
        </div>

        {/* Desktop: inline links + language toggle */}
        {!isMobile && (
          <div style={{ display: 'flex', gap: 'clamp(10px, 1.6vw, 26px)', alignItems: 'center' }}>
            {navigationConfig.links.map((item) => (
              <button
                key={item.targetId}
                onClick={() => handleNavClick(item.targetId)}
                className="font-sans-body nav-link"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--portfolio-text)',
                  opacity: 0.72,
                  fontSize: 'clamp(15px, 1.2vw, 18px)',
                  letterSpacing: '0',
                  cursor: 'pointer',
                  transition: 'opacity 0.4s ease',
                  /* 44px-tall hit area; the visible type stays the same size */
                  padding: '12px 8px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '0.72';
                }}
              >
                {item.label}
              </button>
            ))}
            <LangToggle />
            <ThemeToggle />
          </div>
        )}

        {/* Mobile: language toggle always visible + hamburger */}
        {isMobile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ThemeToggle />
            <button
              ref={menuTriggerRef}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-menu"
              onClick={() => setMenuOpen((v) => !v)}
              className="nav-menu-button"
            >
              {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
            </button>
          </div>
        )}
      </nav>

      {/* Mobile full-screen menu overlay */}
      {isMobile && menuOpen && (
        <div
          id="mobile-navigation-menu"
          ref={menuDialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'var(--portfolio-bar)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 10vw',
            animation: 'fade-in var(--dur-hover) var(--ease-expo)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <LangToggle compact />
            {navigationConfig.links.map((item, i) => (
              <button
                key={item.targetId}
                ref={i === 0 ? menuFirstLinkRef : undefined}
                onClick={() => handleNavClick(item.targetId)}
                className="font-serif-display"
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom:
                    i === navigationConfig.links.length - 1
                      ? 'none'
                      : '1px solid rgba(255,255,255,0.08)',
                  textAlign: 'left',
                  color: 'var(--portfolio-text)',
                  fontSize: 'clamp(30px, 8vw, 42px)',
                  fontWeight: 300,
                  letterSpacing: '0.06em',
                  padding: '18px 0',
                  cursor: 'pointer',
                  opacity: 0,
                  animation: `rise var(--dur-enter) var(--ease-expo) ${0.08 + i * 0.07}s forwards`,
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
