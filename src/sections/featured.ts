import { useLang } from '../i18n-hooks';

export function useFeaturedWork() {
  const { lang } = useLang();
  const en = lang === 'en';
  const credit = en ? 'Solo design & development' : '独立设计与开发';
  return [
    {
      id: 'sympo',
      title: 'SYMPŌ',
      icon: 'images/logos/sympo-mark.svg',
      image: `images/cases/sympo-overview${en ? '-en' : ''}.jpg`,
      category: en ? 'Multi-agent canvas' : '多智能体决策画板',
      credit,
      question: en ? 'When should AI interrupt you?' : 'AI 什么时候应该打断你？',
      description: en ? 'See which decision new evidence challenges, then decide whether to revisit it.' : '让人看清新证据会影响哪项决定，再选择是否修改。',
    },
    {
      id: 'mod-work',
      title: 'MOD WORK',
      icon: 'images/logos/mod-work.png',
      image: 'images/cases/mod-work.webp',
      category: en ? '3D mod creation' : '3D 模组创作工具',
      credit,
      question: en ? 'What can AI infer from a single photo?' : '给 AI 一张参考照，它能校正哪些体型细节？',
      description: en ? 'Compare proportions and preview each change before updating the draft.' : '先看模型与照片的差异，再决定哪些调整进入草稿。',
    },
  ];
}
