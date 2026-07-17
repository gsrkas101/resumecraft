import type { ComponentType } from 'react';
import type { TemplateProps } from './shared';
import Classic from './Classic';
import Modern from './Modern';
import Minimal from './Minimal';
import Professional from './Professional';
import Elegant from './Elegant';
import Compact from './Compact';

export interface TemplateMeta {
  id: string;
  name: string;
  tagline: string;
  component: ComponentType<TemplateProps>;
  /** Font id from FONT_OPTIONS applied when this template is selected */
  recommendedFont: string;
  recommendedAccent: string;
}

export const TEMPLATES: TemplateMeta[] = [
  {
    id: 'classic',
    name: 'Classic',
    tagline: 'Timeless single-column serif — the ATS-safest pick',
    component: Classic,
    recommendedFont: 'ebgaramond',
    recommendedAccent: '#1f2937',
  },
  {
    id: 'modern',
    name: 'Modern',
    tagline: 'Two-column layout with a tinted sidebar for skills & contact',
    component: Modern,
    recommendedFont: 'inter',
    recommendedAccent: '#2563eb',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    tagline: 'Airy and understated with generous whitespace',
    component: Minimal,
    recommendedFont: 'inter',
    recommendedAccent: '#18181b',
  },
  {
    id: 'professional',
    name: 'Professional',
    tagline: 'Bold color header with a confident, corporate feel',
    component: Professional,
    recommendedFont: 'lato',
    recommendedAccent: '#0f766e',
  },
  {
    id: 'elegant',
    name: 'Elegant',
    tagline: 'Refined serif with spaced small-cap headings',
    component: Elegant,
    recommendedFont: 'merriweather',
    recommendedAccent: '#881337',
  },
  {
    id: 'compact',
    name: 'Compact',
    tagline: 'Dense one-pager that fits a long work history',
    component: Compact,
    recommendedFont: 'roboto',
    recommendedAccent: '#4338ca',
  },
];

export function getTemplate(id: string): TemplateMeta {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
