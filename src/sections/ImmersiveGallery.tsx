import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import CoverPreview from '../components/CoverPreview';
import { useConfigs, useLang } from '../i18n-hooks';
import { publicAsset } from '../lib/publicAsset';
import { pathForRoute } from '../lib/routes';
import { openWorksIndex } from '../lib/worksIndex';
import { useFeaturedWork } from './featured';

export default function ImmersiveGallery({ onSelect }: { onSelect: (id: string) => void }) {
  const { lang } = useLang();
  const { getProjectById, galleryConfig } = useConfigs();
  const works = useFeaturedWork();
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const en = lang === 'en';

  useEffect(() => {
    if (!root.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setSeen(true);
        observer.disconnect();
      }
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={root} className={'featured' + (seen ? ' in-view' : '')} aria-labelledby="featured-title">
      <h2 id="featured-title">{en ? 'Selected work' : <>精选作品 <span>Selected work</span></>}</h2>
      <div className="featured-pair">
        {works.map(work => (
          <article key={work.id} id={work.id} className="work-entry" aria-labelledby={work.id + '-title'}>
            <div className="work-title">
              <img alt="" width="58" height="58" src={publicAsset(work.icon)} />
              <h3 id={work.id + '-title'}>{work.title}</h3>
              <span>{work.category}</span>
            </div>
            <p>{work.question}<span>{work.description}</span></p>
            <CoverPreview work={work} playing={playing === work.id} setPlaying={setPlaying} />
            <div className="work-credit">
              <a className="work-link"
                href={pathForRoute({ kind: 'work', locale: lang, projectId: work.id })}
                aria-label={(en ? 'View case ' : '查看案例 ') + work.title}
                onClick={event => {
                  if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || event.button !== 0) return;
                  event.preventDefault();
                  onSelect(work.id);
                }}>
                {en ? 'View case' : '查看案例'}<ArrowUpRight size={20} aria-hidden="true" />
              </a>
              <span>{work.credit}</span>
            </div>
          </article>
        ))}
      </div>
      <div className="more-work" id="archive">
        <span>{en ? 'More work' : '更多作品'}</span>
        {galleryConfig.exhibitIds.map(id => (
          <button key={id} type="button" onClick={() => onSelect(id)}>{getProjectById(id)?.title}</button>
        ))}
        <button type="button" onClick={openWorksIndex}>{en ? 'All projects' : '全部作品'} <ArrowUpRight size={18} aria-hidden="true" /></button>
      </div>
    </section>
  );
}
