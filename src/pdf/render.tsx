import { pdf } from '@react-pdf/renderer';
import type { ResumeData, ThemeSettings } from '../types';
import { getTemplate } from '../templates/registry';
import { withoutHiddenEntries } from '../templates/shared';
import { fileStem, saveBlob } from '../download';

export function buildDocument(data: ResumeData, theme: ThemeSettings) {
  const Template = getTemplate(theme.templateId).component;
  return <Template data={withoutHiddenEntries(data)} theme={theme} />;
}

export async function renderPdfBlob(data: ResumeData, theme: ThemeSettings): Promise<Blob> {
  return pdf(buildDocument(data, theme)).toBlob();
}

export async function downloadPdf(data: ResumeData, theme: ThemeSettings): Promise<void> {
  const blob = await renderPdfBlob(data, theme);
  saveBlob(blob, `${fileStem(`${data.personal.fullName} Resume`, 'Resume')}.pdf`);
}
