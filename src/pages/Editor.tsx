import { useEffect, useState } from 'react';
import CustomizePanel from '../components/CustomizePanel';
import EditorPanel from '../components/EditorPanel';
import TemplateModal from '../components/TemplateModal';
import TopBar from '../components/TopBar';
import { redo, undo } from '../history';
import PdfPreview from '../pdf/PdfPreview';
import { useResume } from '../store';

export default function Editor() {
  const data = useResume((s) => s.data);
  const theme = useResume((s) => s.theme);
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  // App-wide undo/redo, including while typing (inputs are controlled, so their
  // native undo would fight the store anyway).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((k === 'z' && e.shiftKey) || k === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const tabBtn = (active: boolean) =>
    `flex-1 border-b-2 py-2 text-sm font-semibold transition ${
      active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'
    }`;

  return (
    <div className="flex h-dvh flex-col bg-slate-100">
      <TopBar
        onOpenTemplates={() => setTemplatesOpen(true)}
        onOpenCustomize={() => setCustomizeOpen((v) => !v)}
      />
      <div className="flex bg-white lg:hidden">
        <button className={tabBtn(tab === 'edit')} onClick={() => setTab('edit')}>
          Edit
        </button>
        <button className={tabBtn(tab === 'preview')} onClick={() => setTab('preview')}>
          Preview
        </button>
      </div>
      <main className="flex min-h-0 flex-1">
        <div
          className={`w-full min-w-0 overflow-y-auto p-3 sm:p-4 lg:block lg:w-[46%] lg:max-w-[620px] ${
            tab === 'edit' ? 'block' : 'hidden lg:block'
          }`}
        >
          <EditorPanel />
        </div>
        <div
          // Stable gutter: otherwise the scrollbar appearing narrows the preview, which
          // re-renders it shorter, which can remove the scrollbar again — a resize loop.
          className={`w-full min-w-0 flex-1 overflow-y-auto bg-slate-200/70 p-3 [scrollbar-gutter:stable] sm:p-5 lg:block ${
            tab === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="mx-auto max-w-[780px]">
            <PdfPreview data={data} theme={theme} />
            <p className="mt-4 pb-4 text-center text-xs text-slate-400">
              Autosaved in your browser — nothing is uploaded anywhere.
            </p>
          </div>
        </div>
      </main>
      <TemplateModal open={templatesOpen} onClose={() => setTemplatesOpen(false)} />
      <CustomizePanel open={customizeOpen} onClose={() => setCustomizeOpen(false)} />
    </div>
  );
}
