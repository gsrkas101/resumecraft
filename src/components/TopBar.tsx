import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { fileStem, saveBlob } from '../download';
import { resumeToPlainText } from '../export/plainText';
import { redo, undo, useHistory } from '../history';
import { downloadPdf } from '../pdf/render';
import { useResume } from '../store';
import { getTemplate } from '../templates/registry';
import { hasAnyContent } from '../types';
import { IconDots, IconDownload, IconLayout, IconRedo, IconSliders, IconUndo } from './icons';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? '⌘' : 'Ctrl+';

export default function TopBar({
  onOpenTemplates,
  onOpenCustomize,
}: {
  onOpenTemplates: () => void;
  onOpenCustomize: () => void;
}) {
  const data = useResume((s) => s.data);
  const theme = useResume((s) => s.theme);
  const loadSample = useResume((s) => s.loadSample);
  const clearAll = useResume((s) => s.clearAll);
  const importAll = useResume((s) => s.importAll);
  const resumeName = useResume((s) => s.resumes.find((r) => r.id === s.activeId)?.name ?? '');
  const { canUndo, canRedo } = useHistory();
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  async function handleDownload() {
    setDownloading(true);
    try {
      await downloadPdf(data, theme);
    } catch (err) {
      alert(`Sorry, the PDF could not be generated: ${err instanceof Error ? err.message : err}`);
    } finally {
      setDownloading(false);
    }
  }

  function exportJson() {
    const payload = { app: 'resumecraft', version: 1, name: resumeName, data, theme };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    saveBlob(blob, `${fileStem(resumeName, 'resumecraft-backup')}.json`);
    setMenuOpen(false);
  }

  async function copyPlainText() {
    setMenuOpen(false);
    try {
      await navigator.clipboard.writeText(resumeToPlainText(data));
      setToast('Copied resume as plain text');
    } catch {
      setToast('Clipboard unavailable — use “Download as text” instead');
    }
  }

  function downloadPlainText() {
    const blob = new Blob([resumeToPlainText(data)], { type: 'text/plain;charset=utf-8' });
    saveBlob(blob, `${fileStem(`${data.personal.fullName} Resume`, 'Resume')}.txt`);
    setMenuOpen(false);
  }

  async function handleImportFile(file: File) {
    try {
      const text = await file.text();
      const ok = importAll(JSON.parse(text));
      if (ok) setToast('Imported — it is now your open resume');
      else alert('That file does not look like a ResumeCraft backup.');
    } catch {
      alert('Could not read that file — it is not valid JSON.');
    }
  }

  const btn =
    'inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50';
  const histBtn =
    'rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-slate-200 bg-white px-3 py-2">
      <Link to="/" className="mr-1 flex items-center gap-2" title="Back to home">
        <svg viewBox="0 0 64 64" className="h-7 w-7">
          <rect width="64" height="64" rx="14" fill="#4f46e5" />
          <rect x="16" y="14" width="32" height="7" rx="3.5" fill="#ffffff" />
          <rect x="16" y="28" width="32" height="4" rx="2" fill="#c7d2fe" />
          <rect x="16" y="37" width="24" height="4" rx="2" fill="#c7d2fe" />
          <rect x="16" y="46" width="28" height="4" rx="2" fill="#c7d2fe" />
        </svg>
        <span className="hidden text-lg font-bold text-slate-900 sm:block">
          Resume<span className="text-indigo-600">Craft</span>
        </span>
      </Link>

      <div className="flex items-center">
        <button
          onClick={undo}
          disabled={!canUndo}
          className={histBtn}
          aria-label="Undo"
          title={`Undo (${mod}Z)`}
        >
          <IconUndo />
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          className={histBtn}
          aria-label="Redo"
          title={`Redo (${isMac ? '⇧⌘Z' : 'Ctrl+Y'})`}
        >
          <IconRedo />
        </button>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button onClick={onOpenTemplates} className={btn} aria-label="Change template">
          <IconLayout />
          <span className="hidden md:inline">Template:</span>
          <span className="hidden sm:inline">{getTemplate(theme.templateId).name}</span>
        </button>
        <button onClick={onOpenCustomize} className={btn} aria-label="Customize design">
          <IconSliders />
          <span className="hidden md:inline">Customize</span>
        </button>

        <div className="relative">
          <button onClick={() => setMenuOpen((v) => !v)} className={btn} aria-label="More actions">
            <IconDots />
          </button>
          {menuOpen ? (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-10 z-50 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-xl">
                <MenuItem
                  label="Load example resume"
                  onClick={() => {
                    if (
                      !hasAnyContent(data) ||
                      confirm('Replace your current content with the example resume?')
                    ) {
                      loadSample();
                    }
                    setMenuOpen(false);
                  }}
                />
                <MenuItem label="Copy as plain text" onClick={() => void copyPlainText()} />
                <MenuItem label="Download as text (.txt)" onClick={downloadPlainText} />
                <div className="my-1 border-t border-slate-100" />
                <MenuItem label="Export backup (JSON)" onClick={exportJson} />
                <MenuItem
                  label="Import backup (JSON)"
                  onClick={() => {
                    fileRef.current?.click();
                    // Close now: cancelling the file dialog fires no change event.
                    setMenuOpen(false);
                  }}
                />
                <div className="my-1 border-t border-slate-100" />
                <MenuItem
                  label="Clear this resume"
                  danger
                  onClick={() => {
                    if (confirm('Clear everything in this resume? (You can undo this.)')) {
                      clearAll();
                    }
                    setMenuOpen(false);
                  }}
                />
              </div>
            </>
          ) : null}
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImportFile(f);
              e.target.value = '';
            }}
          />
        </div>

        <button
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
        >
          <IconDownload />
          {downloading ? (
            'Preparing…'
          ) : (
            <span>
              <span className="hidden sm:inline">Download </span>PDF
            </span>
          )}
        </button>
      </div>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </header>
  );
}

function MenuItem({
  label,
  onClick,
  danger,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`block w-full px-3 py-1.5 text-left text-sm ${
        danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-700 hover:bg-slate-50'
      }`}
    >
      {label}
    </button>
  );
}
