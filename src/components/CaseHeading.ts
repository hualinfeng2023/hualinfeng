import { createElement as h, Fragment } from 'react';
import type { ProjectData } from '../config';

type HeadingProps = { project: Pick<ProjectData, 'id' | 'title' | 'subtitle'> };

// Use the same elements for build-time HTML, the Suspense fallback and the
// interactive view. Never fade an already readable heading back out.
export function hasStaticHeading(id: string) {
  return id === 'manufacturing-copilot' || id === 'mod-work';
}

export function CaseHeading({ project }: HeadingProps) {
  const motion = hasStaticHeading(project.id) ? '' : ' pd-rise';
  return h(Fragment, null,
    h('h1', { className: 'font-serif-display pd-title' + motion }, project.title),
    h('p', { className: 'font-serif-display pd-subtitle' + motion }, project.subtitle),
  );
}

export function CaseOpening({ project }: HeadingProps) {
  return h('div', { className: 'pd-opening' }, h(CaseHeading, { project }));
}
