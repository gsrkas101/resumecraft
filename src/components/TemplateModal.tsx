import { TEMPLATES } from '../templates/registry';
import { useResume } from '../store';
import TemplateThumb from './TemplateThumb';
import { IconX } from './icons';

export default function TemplateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const templateId = useResume((s) => s.theme.templateId);
  const setTemplate = useResume((s) => s.setTemplate);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Choose a template</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Switching applies the template's recommended font and color — you can customize both after.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTemplate(t.id);
                onClose();
              }}
              className={`rounded-lg border-2 p-2 text-left transition ${
                t.id === templateId
                  ? 'border-indigo-600 bg-indigo-50/50'
                  : 'border-slate-200 hover:border-indigo-300'
              }`}
            >
              <TemplateThumb templateId={t.id} />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                {t.name}
                {t.id === templateId ? (
                  <span className="ml-2 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Current
                  </span>
                ) : null}
              </p>
              <p className="mt-0.5 text-xs leading-snug text-slate-500">{t.tagline}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
