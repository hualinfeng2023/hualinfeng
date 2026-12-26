import { ArrowDown, ArrowUpRight, Download, MousePointer2 } from 'lucide-react';
import { useConfigs, useLang } from '../i18n-hooks';
import { publicAsset } from '../lib/publicAsset';
import { useFeaturedWork } from './featured';
import { openProjectById } from '../lib/chatEvents';

export default function Foyer() {
  const { heroConfig: hero, experienceConfig } = useConfigs();
  const { lang } = useLang();
  const featured = useFeaturedWork();
  const en = lang === 'en';
  const text = [hero.titleLine1, hero.titleLine2].join(en ? ' ' : '');
  const [lead, rest] = text.split(hero.titleMark!);
  const showWork = () => window.dispatchEvent(new CustomEvent('linfeng-scroll-section', { detail: hero.ctaTargetId }));

  return (
    <section className="intro" aria-labelledby="foyer-title">
      <div className="intro-layout">
        <div className="intro-copy">
          <h1 id="foyer-title" aria-label={text}>
            <span aria-hidden="true">
              <span className="intro-lead">{lead}</span>
              <span className="keyword">
                {hero.titleMark}
                <span className="selection"><i /><i /><i /><i /></span>
                <span className="critic"><MousePointer2 fill="currentColor" strokeWidth={1.2} /><b>Critic</b></span>
              </span>{rest}
            </span>
          </h1>
          <p className="intro-role">{hero.paragraphs[0]}</p>
          <div className="intro-actions">
            <button type="button" onClick={showWork}>{hero.ctaText}<ArrowDown aria-hidden="true" /></button>
            <a href={publicAsset(experienceConfig.resumePath)} download={experienceConfig.resumePath}>{hero.resumeLabel}<Download aria-hidden="true" /></a>
          </div>
        </div>
        <img className="intro-portrait" width="1086" height="1448" fetchPriority="high"
          src={publicAsset('images/linfeng-portrait.png')} alt={en ? 'Linfeng Hua' : '华临风'} />
      </div>
      <div className="intro-shortcuts">
        {featured.map(work => (
          <button type="button" key={work.id} onClick={() => openProjectById(work.id)}>
            <img alt="" src={publicAsset(work.icon)} width="26" height="26" />
            {work.title}<ArrowUpRight size={17} aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
