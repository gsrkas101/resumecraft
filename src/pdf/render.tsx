import { pdf } from '@react-pdf/renderer';
import type { ResumeData, ThemeSettings } from '../types';
import { getTemplate } from '../templates/registry';

export function buildDocument(data: ResumeData, theme: ThemeSettings) {
  const Template = getTemplate(theme.templateId).component;
  return <Template data={data} theme={theme} />;
}

export async function renderPdfBlob(data: ResumeData, theme: ThemeSettings): Promise<Blob> {
  return pdf(buildDocument(data, theme)).toBlob();
}

export async function downloadPdf(data: ResumeData, theme: ThemeSettings): Promise<void> {
  const blob = await renderPdfBlob(data, theme);
  // Keep letters/digits from any script ("José García" → "José-García-Resume").
  const base = `${data.personal.fullName} Resume`
    .replace(/[^\p{L}\p{M}\p{N}_\- ]+/gu, '')
    .trim()
    .replace(/\s+/g, '-');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${base || 'Resume'}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
