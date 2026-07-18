import { useEffect, useState } from 'react';
import { ensurePdfjs, pdfjs } from '../pdf/pdfjsSetup';
import { renderPdfBlob } from '../pdf/render';
import { getTemplate } from '../templates/registry';
import { sampleResume } from '../sampleData';
import type { ThemeSettings } from '../types';

const thumbCache = new Map<string, string>();

/** Renders page 1 of a template (with sample data) to a PNG data URL, cached per template. */
export default function TemplateThumb({ templateId }: { templateId: string }) {
  const [src, setSrc] = useState<string | undefined>(thumbCache.get(templateId));

  useEffect(() => {
    if (thumbCache.has(templateId)) {
      setSrc(thumbCache.get(templateId));
      return;
    }
    let alive = true;
    (async () => {
      await ensurePdfjs();
      const t = getTemplate(templateId);
      const theme: ThemeSettings = {
        templateId: t.id,
        accentColor: t.recommendedAccent,
        fontFamily: t.recommendedFont,
        fontSize: 10,
        lineSpacing: 1.25,
        margins: 'normal',
        pageSize: 'letter',
      };
      const blob = await renderPdfBlob(sampleResume, theme);
      const buf = await blob.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
      const page = await doc.getPage(1);
      const base = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: 480 / base.width });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      await page.render({ canvas, viewport: vp }).promise;
      const url = canvas.toDataURL('image/png');
      thumbCache.set(templateId, url);
      void doc.destroy();
      if (alive) setSrc(url);
    })().catch(() => {
      /* thumbnail failure is non-fatal */
    });
    return () => {
      alive = false;
    };
  }, [templateId]);

  if (!src) {
    return (
      <div className="aspect-[17/22] w-full animate-pulse rounded-md border border-slate-200 bg-slate-100" />
    );
  }
  return (
    <img
      src={src}
      alt={`${getTemplate(templateId).name} template preview`}
      className="aspect-[17/22] w-full rounded-md border border-slate-200 object-cover object-top shadow-sm"
    />
  );
}
