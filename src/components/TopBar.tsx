import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { downloadPdf } from '../pdf/render';
import { useResume } from '../store';
import { getTemplate } from '../templates/registry';
import { IconDots, IconDownload, IconLayout, IconSliders } from './icons';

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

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
    const payload = { app: 'resumecraft', version: 1, data, theme };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resumecraft-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    setMenuOpen(false);
  }

  async function handleImportFile(file: File) {
    try {
      const text = await file.text();
      const ok = importAll(JSON.parse(text));
      if (!ok) alert('That file does not look like a ResumeCraft backup.');
    } catch {
      alert('Could not read that file — it is not valid JSON.');
    }
  }

  const btn =
    'inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50';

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

      <div className="ml-auto flex items-center gap-2">
        <button onClick={onOpenTemplates} className={btn}>
          <IconLayout />
          <span className="hidden md:inline">Template:</span> {getTemplate(theme.templateId).name}
        </button>
        <button onClick={onOpenCustomize} className={btn}>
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
              <div className="absolute right-0 top-10 z-50 w-52 rounded-lg border border-slate-200 bg-white py-1 shadow-xl">
                <MenuItem
                  label="Load example resume"
                  onClick={() => {
                    const hasContent =
                      data.personal.fullName.trim() !== '' ||
                      data.summary.trim() !== '' ||
                      data.experience.length > 0 ||
                      data.education.length > 0;
                    if (!hasContent || confirm('Replace your current content with the example resume?')) {
                      loadSample();
                    }
                    setMenuOpen(false);
                  }}
                />
                <MenuItem label="Export data (JSON)" onClick={exportJson} />
                <MenuItem
                  label="Import data (JSON)"
                  onClick={() => {
                    fileRef.current?.click();
                  }}
                />
                <div className="my-1 border-t border-slate-100" />
                <MenuItem
                  label="Clear all data"
                  danger
                  onClick={() => {
                    if (confirm('Clear the entire resume? This cannot be undone.')) {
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
              setMenuOpen(false);
            }}
          />
        </div>

        <button
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
        >
          <IconDownload />
          {downloading ? 'Preparing…' : 'Download PDF'}
        </button>
      </div>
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
