import { useEffect, useRef, useState } from 'react';
import { ensurePdfjs, pdfjs } from './pdfjsSetup';
import type { ResumeData, ThemeSettings } from '../types';
import { renderPdfBlob } from './render';

interface Props {
  data: ResumeData;
  theme: ThemeSettings;
}

/**
 * Renders the resume through react-pdf, then paints the resulting PDF onto
 * canvases with pdf.js. Debounced so typing stays smooth; the previous render
 * stays on screen until the new one is ready (no flicker).
 */
export default function PdfPreview({ data, theme }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const [width, setWidth] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.floor(el.clientWidth)));
    ro.observe(el);
    setWidth(Math.floor(el.clientWidth));
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    const gen = ++generation.current;
    setRendering(true);
    const timer = setTimeout(async () => {
      try {
        await ensurePdfjs();
        const blob = await renderPdfBlob(data, theme);
        if (gen !== generation.current) return;
        const buf = await blob.arrayBuffer();
        const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
        if (gen !== generation.current) {
          void doc.destroy();
          return;
        }
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const frag = document.createDocumentFragment();
        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const base = page.getViewport({ scale: 1 });
          const vp = page.getViewport({ scale: (width / base.width) * dpr });
          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(vp.width);
          canvas.height = Math.floor(vp.height);
          canvas.style.width = `${width}px`;
          canvas.style.height = `${Math.floor(vp.height / dpr)}px`;
          await page.render({ canvas, viewport: vp }).promise;
          frag.appendChild(canvas);
        }
        if (gen !== generation.current) {
          void doc.destroy();
          return;
        }
        pagesRef.current?.replaceChildren(frag);
        setPageCount(doc.numPages);
        setError(null);
        void doc.destroy();
      } catch (err) {
        if (gen === generation.current) {
          setError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (gen === generation.current) setRendering(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [data, theme, width]);

  return (
    <div ref={containerRef} className="relative w-full">
      {error && (
        <div className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Preview error: {error}
        </div>
      )}
      <div
        ref={pagesRef}
        className="flex flex-col items-center gap-6 [&>canvas]:rounded-sm [&>canvas]:bg-white [&>canvas]:shadow-[0_2px_16px_rgba(15,23,42,0.14)]"
      />
      {rendering && (
        <div className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-slate-500 shadow">
          <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
          Updating
        </div>
      )}
      {pageCount > 1 && (
        <p className="mt-3 text-center text-xs text-slate-400">{pageCount} pages</p>
      )}
    </div>
  );
}
