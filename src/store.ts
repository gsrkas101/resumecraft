import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PersonalInfo, ResumeData, SectionConfig, ThemeSettings } from './types';
import { customKey, DEFAULT_SECTION_ORDER, hasAnyContent } from './types';
import { emptyResume, sampleResume } from './sampleData';
import { getTemplate, TEMPLATES } from './templates/registry';
import { FONT_OPTIONS } from './fonts/fonts';

export type ListKey =
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages';

const LIST_KEYS: ListKey[] = [
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
];

export const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const entryFactories: Record<ListKey, () => { id: string } & Record<string, string>> = {
  experience: () => ({ id: uid(), role: '', company: '', location: '', startDate: '', endDate: '', bullets: '' }),
  education: () => ({ id: uid(), school: '', degree: '', location: '', startDate: '', endDate: '', details: '' }),
  skills: () => ({ id: uid(), label: '', items: '' }),
  projects: () => ({ id: uid(), name: '', link: '', tech: '', description: '' }),
  certifications: () => ({ id: uid(), name: '', issuer: '', date: '' }),
  languages: () => ({ id: uid(), name: '', level: '' }),
};

function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length || from === to) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

function clamp(n: number, lo: number, hi: number, fallback: number): number {
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
}

export function defaultTheme(): ThemeSettings {
  const t = getTemplate('classic');
  return {
    templateId: t.id,
    accentColor: t.recommendedAccent,
    fontFamily: t.recommendedFont,
    fontSize: 10,
    lineSpacing: 1.25,
    margins: 'normal',
    sectionSpacing: 1,
    pageSize: 'letter',
  };
}

/** Rebuild a ResumeData from untrusted/older input, dropping anything malformed. */
export function normalizeData(raw: unknown): ResumeData {
  const data = emptyResume();
  if (!raw || typeof raw !== 'object') return data;
  const r = raw as Record<string, any>;

  if (r.personal && typeof r.personal === 'object') {
    for (const k of Object.keys(data.personal) as (keyof PersonalInfo)[]) {
      if (typeof r.personal[k] === 'string') data.personal[k] = r.personal[k];
    }
  }
  data.summary = typeof r.summary === 'string' ? r.summary : '';

  // Entries are edited/moved/removed by id, so ids must be unique.
  const seen = new Set<string>();
  const uniqueId = (id: unknown): string => {
    const next = typeof id === 'string' && id && !seen.has(id) ? id : uid();
    seen.add(next);
    return next;
  };

  for (const key of LIST_KEYS) {
    const arr = Array.isArray(r[key]) ? r[key] : [];
    (data as any)[key] = arr
      .filter((e: unknown) => e && typeof e === 'object')
      .map((e: any) => {
        const fresh = entryFactories[key]();
        for (const f of Object.keys(fresh)) {
          if (f !== 'id' && typeof e[f] === 'string') fresh[f] = e[f];
        }
        fresh.id = uniqueId(e.id);
        return e.hidden === true ? { ...fresh, hidden: true } : fresh;
      });
  }

  data.customSections = Array.isArray(r.customSections)
    ? r.customSections
        .filter((c: unknown) => c && typeof c === 'object')
        .map((c: any) => ({
          id: uniqueId(c.id),
          title: typeof c.title === 'string' ? c.title : 'Custom Section',
          items: Array.isArray(c.items)
            ? c.items
                .filter((i: unknown) => i && typeof i === 'object')
                .map((i: any) => ({
                  id: uniqueId(i.id),
                  heading: typeof i.heading === 'string' ? i.heading : '',
                  subheading: typeof i.subheading === 'string' ? i.subheading : '',
                  date: typeof i.date === 'string' ? i.date : '',
                  description: typeof i.description === 'string' ? i.description : '',
                  ...(i.hidden === true ? { hidden: true } : {}),
                }))
            : [],
        }))
    : [];

  // Keep stored order/visibility for keys that still exist; append anything missing.
  const validKeys = new Set<string>([
    ...DEFAULT_SECTION_ORDER,
    ...data.customSections.map((c) => customKey(c.id)),
  ]);
  const stored = Array.isArray(r.sectionConfig) ? r.sectionConfig : [];
  const cfg: SectionConfig[] = [];
  for (const s of stored) {
    if (s && typeof s.key === 'string' && validKeys.has(s.key) && !cfg.some((c) => c.key === s.key)) {
      cfg.push({
        key: s.key,
        visible: s.visible !== false,
        ...(typeof s.title === 'string' && s.title ? { title: s.title } : {}),
      });
    }
  }
  for (const key of validKeys) {
    if (!cfg.some((c) => c.key === key)) cfg.push({ key, visible: true });
  }
  data.sectionConfig = cfg;
  return data;
}

export function normalizeTheme(raw: unknown): ThemeSettings {
  const base = defaultTheme();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, any>;
  return {
    templateId: TEMPLATES.some((t) => t.id === r.templateId) ? r.templateId : base.templateId,
    accentColor:
      typeof r.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(r.accentColor)
        ? r.accentColor
        : base.accentColor,
    fontFamily: FONT_OPTIONS.some((f) => f.id === r.fontFamily) ? r.fontFamily : base.fontFamily,
    fontSize: clamp(Number(r.fontSize), 8.5, 12.5, base.fontSize),
    lineSpacing: clamp(Number(r.lineSpacing), 1, 1.6, base.lineSpacing),
    margins: r.margins === 'compact' || r.margins === 'relaxed' ? r.margins : 'normal',
    sectionSpacing: clamp(Number(r.sectionSpacing), 0.5, 1.8, base.sectionSpacing),
    pageSize: r.pageSize === 'a4' ? 'a4' : 'letter',
  };
}

export interface ResumeMeta {
  id: string;
  name: string;
}

interface StoredResume {
  data: ResumeData;
  theme: ThemeSettings;
}

type Library = Pick<ResumeStore, 'activeId' | 'resumes' | 'stash' | 'data' | 'theme'>;

/** Make `doc` the active resume: replaces the current one if it is still blank, else adds it. */
function openAsNew(s: Library, name: string, doc: StoredResume): Partial<Library> {
  if (!hasAnyContent(s.data)) {
    return {
      resumes: s.resumes.map((r) => (r.id === s.activeId ? { ...r, name } : r)),
      data: doc.data,
      theme: doc.theme,
    };
  }
  const id = uid();
  return {
    stash: { ...s.stash, [s.activeId]: { data: s.data, theme: s.theme } },
    resumes: [...s.resumes, { id, name }],
    activeId: id,
    data: doc.data,
    theme: doc.theme,
  };
}

/** Open resume `id` from `stash` (which must already hold the outgoing active resume). */
function activate(id: string, stash: Record<string, StoredResume>): Partial<Library> {
  const { [id]: target, ...rest } = stash;
  return {
    stash: rest,
    activeId: id,
    data: target?.data ?? emptyResume(),
    theme: target?.theme ?? defaultTheme(),
  };
}

function nextUntitled(resumes: ResumeMeta[]): string {
  const names = new Set(resumes.map((r) => r.name));
  for (let n = 1; ; n++) {
    const name = n === 1 ? 'Untitled resume' : `Untitled resume ${n}`;
    if (!names.has(name)) return name;
  }
}

interface ResumeStore {
  /** The resume being edited */
  data: ResumeData;
  theme: ThemeSettings;
  activeId: string;
  /** Every saved resume (including the active one), in display order */
  resumes: ResumeMeta[];
  /** Contents of the inactive resumes, by id */
  stash: Record<string, StoredResume>;
  createResume: () => void;
  switchResume: (id: string) => void;
  duplicateResume: (id: string) => void;
  renameResume: (id: string, name: string) => void;
  deleteResume: (id: string) => void;
  setPersonal: (patch: Partial<PersonalInfo>) => void;
  setSummary: (summary: string) => void;
  addEntry: (list: ListKey) => void;
  updateEntry: (list: ListKey, id: string, patch: Record<string, string>) => void;
  removeEntry: (list: ListKey, id: string) => void;
  moveEntry: (list: ListKey, id: string, dir: -1 | 1) => void;
  duplicateEntry: (list: ListKey, id: string) => void;
  toggleEntryHidden: (list: ListKey, id: string) => void;
  renameSection: (key: string, title: string) => void;
  addCustomSection: () => void;
  removeCustomSection: (id: string) => void;
  addCustomItem: (sectionId: string) => void;
  updateCustomItem: (sectionId: string, itemId: string, patch: Record<string, string>) => void;
  removeCustomItem: (sectionId: string, itemId: string) => void;
  moveCustomItem: (sectionId: string, itemId: string, dir: -1 | 1) => void;
  duplicateCustomItem: (sectionId: string, itemId: string) => void;
  toggleCustomItemHidden: (sectionId: string, itemId: string) => void;
  toggleSection: (key: string) => void;
  moveSection: (key: string, dir: -1 | 1) => void;
  setTheme: (patch: Partial<ThemeSettings>) => void;
  setTemplate: (templateId: string) => void;
  loadSample: () => void;
  clearAll: () => void;
  importAll: (payload: unknown) => boolean;
}

const firstId = uid();

export const useResume = create<ResumeStore>()(
  persist(
    (set) => ({
      data: emptyResume(),
      theme: defaultTheme(),
      activeId: firstId,
      resumes: [{ id: firstId, name: 'My Resume' }],
      stash: {},

      createResume: () =>
        set((s) => {
          const id = uid();
          return {
            ...activate(id, { ...s.stash, [s.activeId]: { data: s.data, theme: s.theme } }),
            resumes: [...s.resumes, { id, name: nextUntitled(s.resumes) }],
          };
        }),

      switchResume: (id) =>
        set((s) => {
          if (id === s.activeId || !s.resumes.some((r) => r.id === id)) return {};
          return activate(id, { ...s.stash, [s.activeId]: { data: s.data, theme: s.theme } });
        }),

      duplicateResume: (id) =>
        set((s) => {
          const meta = s.resumes.find((r) => r.id === id);
          const src = id === s.activeId ? { data: s.data, theme: s.theme } : s.stash[id];
          if (!meta || !src) return {};
          const newId = uid();
          const resumes = [...s.resumes];
          resumes.splice(resumes.indexOf(meta) + 1, 0, { id: newId, name: `${meta.name} (copy)` });
          const copy = JSON.parse(JSON.stringify(src)) as StoredResume;
          return {
            resumes,
            stash: { ...s.stash, [s.activeId]: { data: s.data, theme: s.theme } },
            activeId: newId,
            data: copy.data,
            theme: copy.theme,
          };
        }),

      renameResume: (id, name) =>
        set((s) => ({ resumes: s.resumes.map((r) => (r.id === id ? { ...r, name } : r)) })),

      deleteResume: (id) =>
        set((s) => {
          const idx = s.resumes.findIndex((r) => r.id === id);
          if (idx < 0 || s.resumes.length <= 1) return {};
          const resumes = s.resumes.filter((r) => r.id !== id);
          const { [id]: _removed, ...stash } = s.stash;
          if (id !== s.activeId) return { resumes, stash };
          // Deleting the open resume: open its neighbour instead.
          return { resumes, ...activate(resumes[Math.max(0, idx - 1)].id, stash) };
        }),

      setPersonal: (patch) =>
        set((s) => ({ data: { ...s.data, personal: { ...s.data.personal, ...patch } } })),

      setSummary: (summary) => set((s) => ({ data: { ...s.data, summary } })),

      addEntry: (list) =>
        set((s) => ({
          data: { ...s.data, [list]: [...(s.data[list] as any[]), entryFactories[list]()] },
        })),

      updateEntry: (list, id, patch) =>
        set((s) => ({
          data: {
            ...s.data,
            [list]: (s.data[list] as any[]).map((e) => (e.id === id ? { ...e, ...patch } : e)),
          },
        })),

      removeEntry: (list, id) =>
        set((s) => ({
          data: { ...s.data, [list]: (s.data[list] as any[]).filter((e) => e.id !== id) },
        })),

      moveEntry: (list, id, dir) =>
        set((s) => {
          const arr = s.data[list] as any[];
          const i = arr.findIndex((e) => e.id === id);
          if (i < 0) return {};
          return { data: { ...s.data, [list]: move(arr, i, i + dir) } };
        }),

      duplicateEntry: (list, id) =>
        set((s) => {
          const arr = s.data[list] as any[];
          const i = arr.findIndex((e) => e.id === id);
          if (i < 0) return {};
          const copy = [...arr];
          copy.splice(i + 1, 0, { ...arr[i], id: uid() });
          return { data: { ...s.data, [list]: copy } };
        }),

      toggleEntryHidden: (list, id) =>
        set((s) => ({
          data: {
            ...s.data,
            [list]: (s.data[list] as any[]).map((e) => (e.id === id ? { ...e, hidden: !e.hidden } : e)),
          },
        })),

      renameSection: (key, title) =>
        set((s) => {
          if (key.startsWith('custom-')) {
            return {
              data: {
                ...s.data,
                customSections: s.data.customSections.map((c) =>
                  customKey(c.id) === key ? { ...c, title } : c,
                ),
              },
            };
          }
          return {
            data: {
              ...s.data,
              sectionConfig: s.data.sectionConfig.map((c) => (c.key === key ? { ...c, title } : c)),
            },
          };
        }),

      addCustomSection: () =>
        set((s) => {
          const id = uid();
          return {
            data: {
              ...s.data,
              customSections: [...s.data.customSections, { id, title: 'New Section', items: [] }],
              sectionConfig: [...s.data.sectionConfig, { key: customKey(id), visible: true }],
            },
          };
        }),

      removeCustomSection: (id) =>
        set((s) => ({
          data: {
            ...s.data,
            customSections: s.data.customSections.filter((c) => c.id !== id),
            sectionConfig: s.data.sectionConfig.filter((c) => c.key !== customKey(id)),
          },
        })),

      addCustomItem: (sectionId) =>
        set((s) => ({
          data: {
            ...s.data,
            customSections: s.data.customSections.map((c) =>
              c.id === sectionId
                ? {
                    ...c,
                    items: [
                      ...c.items,
                      { id: uid(), heading: '', subheading: '', date: '', description: '' },
                    ],
                  }
                : c,
            ),
          },
        })),

      updateCustomItem: (sectionId, itemId, patch) =>
        set((s) => ({
          data: {
            ...s.data,
            customSections: s.data.customSections.map((c) =>
              c.id === sectionId
                ? { ...c, items: c.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) }
                : c,
            ),
          },
        })),

      removeCustomItem: (sectionId, itemId) =>
        set((s) => ({
          data: {
            ...s.data,
            customSections: s.data.customSections.map((c) =>
              c.id === sectionId ? { ...c, items: c.items.filter((i) => i.id !== itemId) } : c,
            ),
          },
        })),

      moveCustomItem: (sectionId, itemId, dir) =>
        set((s) => ({
          data: {
            ...s.data,
            customSections: s.data.customSections.map((c) => {
              if (c.id !== sectionId) return c;
              const i = c.items.findIndex((it) => it.id === itemId);
              if (i < 0) return c;
              return { ...c, items: move(c.items, i, i + dir) };
            }),
          },
        })),

      duplicateCustomItem: (sectionId, itemId) =>
        set((s) => ({
          data: {
            ...s.data,
            customSections: s.data.customSections.map((c) => {
              if (c.id !== sectionId) return c;
              const i = c.items.findIndex((it) => it.id === itemId);
              if (i < 0) return c;
              const items = [...c.items];
              items.splice(i + 1, 0, { ...c.items[i], id: uid() });
              return { ...c, items };
            }),
          },
        })),

      toggleCustomItemHidden: (sectionId, itemId) =>
        set((s) => ({
          data: {
            ...s.data,
            customSections: s.data.customSections.map((c) =>
              c.id === sectionId
                ? { ...c, items: c.items.map((i) => (i.id === itemId ? { ...i, hidden: !i.hidden } : i)) }
                : c,
            ),
          },
        })),

      toggleSection: (key) =>
        set((s) => ({
          data: {
            ...s.data,
            sectionConfig: s.data.sectionConfig.map((c) =>
              c.key === key ? { ...c, visible: !c.visible } : c,
            ),
          },
        })),

      moveSection: (key, dir) =>
        set((s) => {
          const i = s.data.sectionConfig.findIndex((c) => c.key === key);
          if (i < 0) return {};
          return { data: { ...s.data, sectionConfig: move(s.data.sectionConfig, i, i + dir) } };
        }),

      setTheme: (patch) => set((s) => ({ theme: { ...s.theme, ...patch } })),

      setTemplate: (templateId) =>
        set((s) => {
          const t = getTemplate(templateId);
          return {
            theme: {
              ...s.theme,
              templateId: t.id,
              fontFamily: t.recommendedFont,
              accentColor: t.recommendedAccent,
            },
          };
        }),

      loadSample: () => set({ data: JSON.parse(JSON.stringify(sampleResume)) as ResumeData }),

      clearAll: () => set({ data: emptyResume() }),

      importAll: (payload) => {
        if (!payload || typeof payload !== 'object') return false;
        const p = payload as Record<string, unknown>;
        if (!p.data || typeof p.data !== 'object') return false;
        const data = normalizeData(p.data);
        const theme = normalizeTheme(p.theme);
        const name =
          (typeof p.name === 'string' && p.name.trim()) ||
          data.personal.fullName.trim() ||
          'Imported resume';
        set((s) => openAsNew(s, name, { data, theme }));
        return true;
      },
    }),
    {
      name: 'resumecraft-v1',
      partialize: (s) => ({
        data: s.data,
        theme: s.theme,
        activeId: s.activeId,
        resumes: s.resumes,
        stash: s.stash,
      }),
      merge: (persisted, current) => {
        if (!persisted || typeof persisted !== 'object') return current;
        const p = persisted as Record<string, any>;
        const data = normalizeData(p.data);
        const theme = normalizeTheme(p.theme);

        const resumes: ResumeMeta[] = [];
        for (const r of Array.isArray(p.resumes) ? p.resumes : []) {
          if (r && typeof r.id === 'string' && r.id && !resumes.some((x) => x.id === r.id)) {
            resumes.push({ id: r.id, name: typeof r.name === 'string' ? r.name : 'Untitled resume' });
          }
        }
        // Saves from before multiple resumes existed hold just one, with no library.
        let activeId = typeof p.activeId === 'string' ? p.activeId : '';
        if (!resumes.some((r) => r.id === activeId)) {
          activeId = uid();
          resumes.unshift({ id: activeId, name: data.personal.fullName.trim() || 'My Resume' });
        }
        const stash: Record<string, StoredResume> = {};
        for (const r of resumes) {
          if (r.id === activeId) continue;
          const doc = p.stash && typeof p.stash === 'object' ? p.stash[r.id] : undefined;
          stash[r.id] = { data: normalizeData(doc?.data), theme: normalizeTheme(doc?.theme) };
        }
        return { ...current, data, theme, activeId, resumes, stash };
      },
    },
  ),
);
