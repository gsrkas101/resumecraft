import { FONT_OPTIONS } from '../fonts/fonts';
import { defaultTheme, useResume } from '../store';
import { getTemplate } from '../templates/registry';
import type { MarginPreset } from '../types';

const SWATCHES = [
  '#111827',
  '#1e3a8a',
  '#2563eb',
  '#0e7490',
  '#0f766e',
  '#15803d',
  '#7c2d12',
  '#9d174d',
  '#881337',
  '#6d28d9',
];

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      {children}
    </div>
  );
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-md border border-slate-200 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded px-2 py-1 text-xs font-medium transition ${
            value === o.value ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function CustomizePanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const theme = useResume((s) => s.theme);
  const setTheme = useResume((s) => s.setTheme);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40" onClick={onClose}>
      <div
        className="absolute right-3 top-14 max-h-[calc(100vh-5rem)] w-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Row label="Accent color">
          <div className="flex flex-wrap items-center gap-2">
            {SWATCHES.map((c) => (
              <button
                key={c}
                onClick={() => setTheme({ accentColor: c })}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  theme.accentColor.toLowerCase() === c ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-white shadow'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Accent ${c}`}
              />
            ))}
            <label
              className="flex h-7 cursor-pointer items-center gap-1 rounded-full border border-slate-300 px-2 text-xs text-slate-500 hover:border-indigo-400"
              title="Custom color"
            >
              <span
                className="inline-block h-4 w-4 rounded-full border border-slate-200"
                style={{ backgroundColor: theme.accentColor }}
              />
              Custom
              <input
                type="color"
                className="h-0 w-0 opacity-0"
                value={theme.accentColor}
                onChange={(e) => setTheme({ accentColor: e.target.value })}
              />
            </label>
          </div>
        </Row>

        <Row label="Font">
          <select
            className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
            value={theme.fontFamily}
            onChange={(e) => setTheme({ fontFamily: e.target.value })}
          >
            <optgroup label="Sans-serif">
              {FONT_OPTIONS.filter((f) => f.category === 'sans').map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Serif">
              {FONT_OPTIONS.filter((f) => f.category === 'serif').map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </optgroup>
          </select>
        </Row>

        <Row label={`Text size — ${theme.fontSize}pt`}>
          <input
            type="range"
            min={8.5}
            max={12.5}
            step={0.5}
            value={theme.fontSize}
            onChange={(e) => setTheme({ fontSize: Number(e.target.value) })}
            className="w-full accent-indigo-600"
          />
        </Row>

        <Row label={`Line spacing — ${theme.lineSpacing.toFixed(2)}×`}>
          <input
            type="range"
            min={1}
            max={1.6}
            step={0.05}
            value={theme.lineSpacing}
            onChange={(e) => setTheme({ lineSpacing: Number(e.target.value) })}
            className="w-full accent-indigo-600"
          />
        </Row>

        <Row label={`Section spacing — ${theme.sectionSpacing.toFixed(1)}×`}>
          <input
            type="range"
            min={0.5}
            max={1.8}
            step={0.1}
            value={theme.sectionSpacing}
            onChange={(e) => setTheme({ sectionSpacing: Number(e.target.value) })}
            className="w-full accent-indigo-600"
            aria-label="Section spacing"
          />
        </Row>

        <Row label="Margins">
          <Segmented<MarginPreset>
            options={[
              { value: 'compact', label: 'Compact' },
              { value: 'normal', label: 'Normal' },
              { value: 'relaxed', label: 'Relaxed' },
            ]}
            value={theme.margins}
            onChange={(margins) => setTheme({ margins })}
          />
        </Row>

        <Row label="Page size">
          <Segmented<'letter' | 'a4'>
            options={[
              { value: 'letter', label: 'US Letter' },
              { value: 'a4', label: 'A4' },
            ]}
            value={theme.pageSize}
            onChange={(pageSize) => setTheme({ pageSize })}
          />
        </Row>

        <button
          onClick={() => {
            const t = getTemplate(theme.templateId);
            setTheme({
              ...defaultTheme(),
              templateId: t.id,
              fontFamily: t.recommendedFont,
              accentColor: t.recommendedAccent,
              pageSize: theme.pageSize,
            });
          }}
          className="w-full rounded-md border border-slate-200 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700"
        >
          Reset to template defaults
        </button>
      </div>
    </div>
  );
}
