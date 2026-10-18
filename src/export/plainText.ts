import type { ResumeData } from '../types';
import { customSectionByKey, sectionTitle } from '../types';
import {
  contactItems,
  dateRange,
  displayName,
  joinParts,
  lines,
  stripMarks,
  visibleSections,
  withoutHiddenEntries,
} from '../templates/shared';

/**
 * The resume as plain text — for pasting into application forms and ATS text boxes.
 * Follows the same section order, visibility, and hidden entries as the PDF.
 */
export function resumeToPlainText(input: ResumeData): string {
  const data = withoutHiddenEntries(input);
  const out: string[] = [];
  const bullets = (text: string) => lines(text).map((l) => `• ${stripMarks(l)}`);
  const entry = (title: string, subtitle: string, dates: string, body: string) => {
    out.push(joinParts([title, subtitle], ' — '));
    if (dates.trim()) out.push(dates.trim());
    out.push(...bullets(body));
    out.push('');
  };

  out.push(displayName(data));
  if (data.personal.jobTitle.trim()) out.push(data.personal.jobTitle.trim());
  const contact = contactItems(data.personal);
  if (contact.length) out.push(contact.join(' | '));

  for (const key of visibleSections(data)) {
    out.push('', sectionTitle(data, key).toUpperCase(), '');
    switch (key) {
      case 'summary':
        out.push(...lines(data.summary).map(stripMarks), '');
        break;
      case 'experience':
        for (const e of data.experience) {
          entry(e.role, joinParts([e.company, e.location], ', '), dateRange(e.startDate, e.endDate), e.bullets);
        }
        break;
      case 'education':
        for (const e of data.education) {
          entry(e.degree, joinParts([e.school, e.location], ', '), dateRange(e.startDate, e.endDate), e.details);
        }
        break;
      case 'skills':
        for (const g of data.skills) {
          out.push(g.label.trim() ? `${g.label.trim()}: ${g.items.trim()}` : g.items.trim());
        }
        out.push('');
        break;
      case 'projects':
        for (const p of data.projects) {
          entry(joinParts([p.name, p.link], ' — '), p.tech, '', p.description);
        }
        break;
      case 'certifications':
        for (const c of data.certifications) {
          out.push(joinParts([joinParts([c.name, c.issuer], ' — '), c.date], ', '));
        }
        out.push('');
        break;
      case 'languages':
        for (const l of data.languages) {
          out.push(l.level.trim() ? `${l.name.trim()} (${l.level.trim()})` : l.name.trim());
        }
        out.push('');
        break;
      default: {
        const cs = customSectionByKey(data, key);
        for (const item of cs?.items ?? []) entry(item.heading, item.subheading, item.date, item.description);
      }
    }
  }

  // Collapse the blank-line runs left between sections.
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}
