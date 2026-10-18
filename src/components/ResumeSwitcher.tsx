import { useState } from 'react';
import { useResume } from '../store';
import { IconCheck, IconChevronDown, IconCopy, IconFile, IconPencil, IconPlus, IconTrash } from './icons';

const iconBtn =
  'rounded p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-600 disabled:opacity-30 disabled:hover:bg-transparent';

/** Picker for the saved resumes: switch, create, rename, duplicate, delete. */
export default function ResumeSwitcher() {
  const resumes = useResume((s) => s.resumes);
  const activeId = useResume((s) => s.activeId);
  const createResume = useResume((s) => s.createResume);
  const switchResume = useResume((s) => s.switchResume);
  const duplicateResume = useResume((s) => s.duplicateResume);
  const renameResume = useResume((s) => s.renameResume);
  const deleteResume = useResume((s) => s.deleteResume);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{ id: string; draft: string } | null>(null);

  const nameOf = (name: string) => name.trim() || 'Untitled resume';
  const active = resumes.find((r) => r.id === activeId);

  function close() {
    setOpen(false);
    setEditing(null);
  }

  function commitRename() {
    if (editing && editing.draft.trim()) renameResume(editing.id, editing.draft.trim());
    setEditing(null);
  }

  return (
    <div className="relative mb-3">
      <button
        onClick={() => (open ? close() : setOpen(true))}
        className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left shadow-sm transition hover:border-slate-300"
        aria-expanded={open}
        aria-label="Switch resume"
      >
        <IconFile className="h-4 w-4 shrink-0 text-indigo-600" />
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
          {nameOf(active?.name ?? '')}
        </span>
        <span className="shrink-0 text-xs text-slate-400">
          {resumes.length} {resumes.length === 1 ? 'resume' : 'resumes'}
        </span>
        <IconChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open ? (
        <>
          <div className="fixed inset-0 z-40" onClick={close} />
          <div className="absolute inset-x-0 top-full z-50 mt-1 rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
            <p className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Your resumes
            </p>
            <div className="max-h-72 overflow-y-auto">
              {resumes.map((r) => {
                const isActive = r.id === activeId;
                return (
                  <div
                    key={r.id}
                    className={`flex items-center gap-0.5 px-1.5 ${isActive ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                  >
                    {editing?.id === r.id ? (
                      <input
                        autoFocus
                        className="my-1 min-w-0 flex-1 rounded border border-indigo-400 px-2 py-1 text-sm focus:outline-none"
                        value={editing.draft}
                        onChange={(e) => setEditing({ id: r.id, draft: e.target.value })}
                        onBlur={commitRename}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename();
                          if (e.key === 'Escape') setEditing(null);
                        }}
                        aria-label="Resume name"
                      />
                    ) : (
                      <button
                        onClick={() => {
                          switchResume(r.id);
                          close();
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2 px-1.5 py-1.5 text-left text-sm text-slate-700"
                      >
                        <IconCheck
                          className={`h-3.5 w-3.5 shrink-0 text-indigo-600 ${isActive ? '' : 'invisible'}`}
                        />
                        <span className={`truncate ${isActive ? 'font-semibold' : ''}`}>{nameOf(r.name)}</span>
                      </button>
                    )}
                    <button
                      className={iconBtn}
                      onClick={() => setEditing({ id: r.id, draft: r.name })}
                      aria-label={`Rename ${nameOf(r.name)}`}
                      title="Rename"
                    >
                      <IconPencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      className={iconBtn}
                      onClick={() => {
                        duplicateResume(r.id);
                        close();
                      }}
                      aria-label={`Duplicate ${nameOf(r.name)}`}
                      title="Duplicate — e.g. to tailor a copy for one job"
                    >
                      <IconCopy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      className={iconBtn}
                      disabled={resumes.length <= 1}
                      onClick={() => {
                        if (confirm(`Delete "${nameOf(r.name)}"? This cannot be undone.`)) {
                          deleteResume(r.id);
                        }
                      }}
                      aria-label={`Delete ${nameOf(r.name)}`}
                      title={resumes.length <= 1 ? 'Your only resume cannot be deleted' : 'Delete'}
                    >
                      <IconTrash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="my-1 border-t border-slate-100" />
            <button
              onClick={() => {
                createResume();
                close();
              }}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-slate-50"
            >
              <IconPlus className="h-3.5 w-3.5" />
              New blank resume
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
