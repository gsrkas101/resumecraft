import type { MarginPreset, PersonalInfo, ResumeData, ThemeSettings } from '../types';
import { sectionHasContent } from '../types';

export interface TemplateProps {
  data: ResumeData;
  theme: ThemeSettings;
}

export const MARGINS: Record<MarginPreset, number> = { compact: 30, normal: 42, relaxed: 56 };

export function pageSizeFor(theme: ThemeSettings): 'LETTER' | 'A4' {
  return theme.pageSize === 'a4' ? 'A4' : 'LETTER';
}

/** Split multi-line text into trimmed, non-empty lines, stripping leading bullet chars. */
export function lines(text: string): string[] {
  return text
    .split('\n')
    .map((l) => {
      const t = l.trim();
      // "* item" / "*item" are bullets; "**bold**" / "*italic*" at line start are formatting.
      if (/^\*[^*\s]/.test(t) && !t.slice(1).includes('*')) return t.slice(1);
      return t.replace(/^(?:[-–—•]\s*|\*\s+)/, '');
    })
    .filter(Boolean);
}

/** Inline formatting markers: `**bold**` and `*italic*` (no spaces just inside the stars). */
export const INLINE_MARK = /(\*\*[^*\n]+?\*\*|\*[^*\s](?:[^*\n]*?[^*\s])?\*)/g;

/** Remove inline formatting markers, keeping the text (for plain-text export). */
export function stripMarks(text: string): string {
  return text.replace(INLINE_MARK, (m) => (m.startsWith('**') ? m.slice(2, -2) : m.slice(1, -1)));
}

export function dateRange(start: string, end: string): string {
  const s = start.trim();
  const e = end.trim();
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

export function displayName(data: ResumeData): string {
  return data.personal.fullName.trim() || 'Your Name';
}

export function contactItems(p: PersonalInfo): string[] {
  return [p.email, p.phone, p.location, p.website, p.linkedin, p.github]
    .map((x) => x.trim())
    .filter(Boolean);
}

export function joinParts(parts: (string | undefined)[], sep: string): string {
  return parts
    .map((p) => (p ?? '').trim())
    .filter(Boolean)
    .join(sep);
}

/** Copy of the data with entries the user hid (but kept) removed, ready to render. */
export function withoutHiddenEntries(data: ResumeData): ResumeData {
  const shown = <T extends { hidden?: boolean }>(arr: T[]) => arr.filter((e) => !e.hidden);
  return {
    ...data,
    experience: shown(data.experience),
    education: shown(data.education),
    skills: shown(data.skills),
    projects: shown(data.projects),
    certifications: shown(data.certifications),
    languages: shown(data.languages),
    customSections: data.customSections.map((c) => ({ ...c, items: shown(c.items) })),
  };
}

/** Section keys that are visible and actually have content, in user order. */
export function visibleSections(data: ResumeData): string[] {
  return data.sectionConfig
    .filter((c) => c.visible && sectionHasContent(data, c.key))
    .map((c) => c.key);
}

/** Mix a hex color toward white. factor 0 → unchanged, 1 → white. */
export function tint(hex: string, factor: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const mix = (c: number) => Math.round(c + (255 - c) * factor);
  return `rgb(${mix((n >> 16) & 255)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`;
}

/** Mix a hex color toward black. factor 0 → unchanged, 1 → black. */
export function shade(hex: string, factor: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const mix = (c: number) => Math.round(c * (1 - factor));
  return `rgb(${mix((n >> 16) & 255)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`;
}

/** White or near-black, whichever is readable on the given background color. */
export function readableOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return '#ffffff';
  const n = parseInt(m[1], 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.62 ? '#111827' : '#ffffff';
}

export function href(url: string): string {
  const u = url.trim();
  if (!u) return '';
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}
