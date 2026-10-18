import { useState } from 'react';
import type { ListKey } from '../store';
import { useResume } from '../store';
import type { BuiltinSectionKey, CustomSection } from '../types';
import { BUILTIN_SECTION_LABELS, customSectionByKey } from '../types';
import { TextArea, TextInput } from './fields';
import ResumeSwitcher from './ResumeSwitcher';
import {
  IconArrowDown,
  IconArrowUp,
  IconChevronDown,
  IconCopy,
  IconEye,
  IconEyeOff,
  IconPlus,
  IconTrash,
  IconX,
} from './icons';

const iconBtn =
  'rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-30 disabled:hover:bg-transparent';

const FORMAT_HINT = 'One bullet point per line. Use **bold** or *italic* for emphasis.';

/** One entry in a list section: a header (label + controls) over its form fields. */
function EntryCard({
  label,
  hidden,
  canUp,
  canDown,
  onUp,
  onDown,
  onToggleHidden,
  onDuplicate,
  onRemove,
  children,
}: {
  label: string;
  hidden: boolean;
  canUp: boolean;
  canDown: boolean;
  onUp: () => void;
  onDown: () => void;
  onToggleHidden: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const sm = 'h-3.5 w-3.5';
  return (
    <div className={`mb-3 rounded-lg border border-slate-200 ${hidden ? 'bg-slate-50' : 'bg-white'}`}>
      <div className="flex items-center gap-0.5 py-1 pl-2 pr-1.5">
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-1.5 py-0.5 text-left"
          aria-label={collapsed ? `Expand ${label}` : `Collapse ${label}`}
        >
          <IconChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${collapsed ? '-rotate-90' : ''}`}
          />
          <span
            className={`truncate text-xs font-medium ${hidden ? 'text-slate-400 line-through' : 'text-slate-600'}`}
          >
            {label}
          </span>
          {hidden ? (
            <span className="shrink-0 rounded bg-slate-200 px-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              Hidden
            </span>
          ) : null}
        </button>
        <button
          className={iconBtn}
          onClick={onToggleHidden}
          aria-label={hidden ? 'Show entry on resume' : 'Hide entry on resume'}
          title={hidden ? 'Show on resume' : 'Hide on resume (keeps it here)'}
        >
          {hidden ? <IconEyeOff className={sm} /> : <IconEye className={sm} />}
        </button>
        <button className={iconBtn} onClick={onDuplicate} aria-label="Duplicate entry" title="Duplicate">
          <IconCopy className={sm} />
        </button>
        <button className={iconBtn} onClick={onUp} disabled={!canUp} aria-label="Move up">
          <IconArrowUp className={sm} />
        </button>
        <button className={iconBtn} onClick={onDown} disabled={!canDown} aria-label="Move down">
          <IconArrowDown className={sm} />
        </button>
        <button className={iconBtn} onClick={onRemove} aria-label="Remove">
          <IconX className={sm} />
        </button>
      </div>
      {!collapsed ? (
        <div className={`border-t border-slate-100 p-3 ${hidden ? 'opacity-60' : ''}`}>{children}</div>
      ) : null}
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-dashed border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-500 transition hover:border-indigo-400 hover:text-indigo-600"
    >
      <IconPlus className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

/** Generic list-section body: maps entries to a form and wires move/hide/copy/remove/add. */
function ListSection<T extends { id: string; hidden?: boolean }>({
  list,
  items,
  addLabel,
  itemLabel,
  renderFields,
}: {
  list: ListKey;
  items: T[];
  addLabel: string;
  itemLabel: (item: T) => string;
  renderFields: (item: T, update: (patch: Record<string, string>) => void) => React.ReactNode;
}) {
  const addEntry = useResume((s) => s.addEntry);
  const updateEntry = useResume((s) => s.updateEntry);
  const removeEntry = useResume((s) => s.removeEntry);
  const moveEntry = useResume((s) => s.moveEntry);
  const duplicateEntry = useResume((s) => s.duplicateEntry);
  const toggleEntryHidden = useResume((s) => s.toggleEntryHidden);
  return (
    <>
      {items.map((item, i) => (
        <EntryCard
          key={item.id}
          label={itemLabel(item)}
          hidden={!!item.hidden}
          canUp={i > 0}
          canDown={i < items.length - 1}
          onUp={() => moveEntry(list, item.id, -1)}
          onDown={() => moveEntry(list, item.id, 1)}
          onToggleHidden={() => toggleEntryHidden(list, item.id)}
          onDuplicate={() => duplicateEntry(list, item.id)}
          onRemove={() => removeEntry(list, item.id)}
        >
          {renderFields(item, (patch) => updateEntry(list, item.id, patch))}
        </EntryCard>
      ))}
      <AddButton label={addLabel} onClick={() => addEntry(list)} />
    </>
  );
}

function SectionCard({
  title,
  placeholder,
  onRename,
  headerExtra,
  visible,
  collapsed,
  onToggleCollapsed,
  onToggleVisible,
  onMoveUp,
  onMoveDown,
  canUp,
  canDown,
  onRemove,
  children,
}: {
  title: string;
  /** Shown when the title is cleared (the default heading it falls back to) */
  placeholder?: string;
  onRename: (title: string) => void;
  headerExtra?: React.ReactNode;
  visible: boolean;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onToggleVisible: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canUp: boolean;
  canDown: boolean;
  onRemove?: () => void;
  children: React.ReactNode;
}) {
  const chevron = (
    <IconChevronDown
      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${collapsed ? '-rotate-90' : ''}`}
    />
  );
  return (
    <section
      className={`mb-3 rounded-xl border border-slate-200 bg-white shadow-sm ${visible ? '' : 'opacity-60'}`}
    >
      <div className="flex items-center gap-1 px-3 py-2.5">
        {/* The input must not live inside the toggle <button> (invalid nesting). */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            onClick={onToggleCollapsed}
            aria-label={collapsed ? 'Expand section' : 'Collapse section'}
          >
            {chevron}
          </button>
          <input
            className="w-56 min-w-0 shrink rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-slate-800 placeholder:text-slate-800 hover:border-slate-200 focus:border-indigo-400 focus:outline-none focus:placeholder:text-slate-400"
            value={title}
            placeholder={placeholder}
            onChange={(e) => onRename(e.target.value)}
            aria-label="Section title"
            title="Click to rename this section"
          />
          {/* The rest of the header still toggles the section, as the title used to. */}
          <button
            className="h-6 min-w-4 flex-1"
            onClick={onToggleCollapsed}
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
        {headerExtra}
        <button
          className={iconBtn}
          onClick={onToggleVisible}
          aria-label={visible ? 'Hide section on resume' : 'Show section on resume'}
          title={visible ? 'Hide on resume' : 'Show on resume'}
        >
          {visible ? <IconEye /> : <IconEyeOff />}
        </button>
        <button className={iconBtn} onClick={onMoveUp} disabled={!canUp} aria-label="Move section up">
          <IconArrowUp />
        </button>
        <button
          className={iconBtn}
          onClick={onMoveDown}
          disabled={!canDown}
          aria-label="Move section down"
        >
          <IconArrowDown />
        </button>
        {onRemove ? (
          <button className={iconBtn} onClick={onRemove} aria-label="Delete section">
            <IconTrash />
          </button>
        ) : null}
      </div>
      {!collapsed ? <div className="border-t border-slate-100 px-3 py-3">{children}</div> : null}
    </section>
  );
}

function PersonalCard() {
  const personal = useResume((s) => s.data.personal);
  const setPersonal = useResume((s) => s.setPersonal);
  const [collapsed, setCollapsed] = useState(false);
  return (
    <section className="mb-3 rounded-xl border border-slate-200 bg-white shadow-sm">
      <button
        onClick={() => setCollapsed((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left"
      >
        <IconChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${collapsed ? '-rotate-90' : ''}`}
        />
        <span className="text-sm font-semibold text-slate-800">Personal details</span>
      </button>
      {!collapsed ? (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 px-3 py-3 sm:grid-cols-2">
          <TextInput
            label="Full name"
            value={personal.fullName}
            onChange={(fullName) => setPersonal({ fullName })}
            placeholder="Priya Sharma"
          />
          <TextInput
            label="Job title"
            value={personal.jobTitle}
            onChange={(jobTitle) => setPersonal({ jobTitle })}
            placeholder="Senior Software Engineer"
          />
          <TextInput
            label="Email"
            value={personal.email}
            onChange={(email) => setPersonal({ email })}
            placeholder="you@example.com"
          />
          <TextInput
            label="Phone"
            value={personal.phone}
            onChange={(phone) => setPersonal({ phone })}
            placeholder="+1 (555) 000-0000"
          />
          <TextInput
            label="Location"
            value={personal.location}
            onChange={(location) => setPersonal({ location })}
            placeholder="City, Country"
          />
          <TextInput
            label="Website"
            value={personal.website}
            onChange={(website) => setPersonal({ website })}
            placeholder="yoursite.com"
          />
          <TextInput
            label="LinkedIn"
            value={personal.linkedin}
            onChange={(linkedin) => setPersonal({ linkedin })}
            placeholder="linkedin.com/in/you"
          />
          <TextInput
            label="GitHub / portfolio"
            value={personal.github}
            onChange={(github) => setPersonal({ github })}
            placeholder="github.com/you"
          />
        </div>
      ) : null}
    </section>
  );
}

function SectionBody({ sectionKey }: { sectionKey: string }) {
  const data = useResume((s) => s.data);
  const setSummary = useResume((s) => s.setSummary);

  switch (sectionKey) {
    case 'summary':
      return (
        <TextArea
          value={data.summary}
          onChange={setSummary}
          rows={4}
          placeholder="A short paragraph highlighting your experience, strengths, and what you're looking for."
          hint="Use **bold** or *italic* for emphasis."
        />
      );
    case 'experience':
      return (
        <ListSection
          list="experience"
          items={data.experience}
          addLabel="Add position"
          itemLabel={(e) => [e.role, e.company].map((x) => x.trim()).filter(Boolean).join(' · ') || 'New position'}
          renderFields={(e, update) => (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <TextInput label="Job title" value={e.role} onChange={(role) => update({ role })} placeholder="Software Engineer" />
              <TextInput label="Company" value={e.company} onChange={(company) => update({ company })} placeholder="Acme Corp" />
              <TextInput label="Location" value={e.location} onChange={(location) => update({ location })} placeholder="City, Country" />
              <div className="grid grid-cols-2 gap-2.5">
                <TextInput label="Start" value={e.startDate} onChange={(startDate) => update({ startDate })} placeholder="Jan 2021" />
                <TextInput label="End" value={e.endDate} onChange={(endDate) => update({ endDate })} placeholder="Present" />
              </div>
              <TextArea
                className="sm:col-span-2"
                label="Achievements"
                value={e.bullets}
                onChange={(bullets) => update({ bullets })}
                rows={4}
                placeholder={'Shipped X that improved Y by Z%\nLed a team of N engineers…'}
                hint={FORMAT_HINT}
              />
            </div>
          )}
        />
      );
    case 'education':
      return (
        <ListSection
          list="education"
          items={data.education}
          addLabel="Add education"
          itemLabel={(e) => e.degree.trim() || e.school.trim() || 'New education'}
          renderFields={(e, update) => (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <TextInput label="School" value={e.school} onChange={(school) => update({ school })} placeholder="University of…" />
              <TextInput label="Degree" value={e.degree} onChange={(degree) => update({ degree })} placeholder="B.S. in Computer Science" />
              <TextInput label="Location" value={e.location} onChange={(location) => update({ location })} placeholder="City, Country" />
              <div className="grid grid-cols-2 gap-2.5">
                <TextInput label="Start" value={e.startDate} onChange={(startDate) => update({ startDate })} placeholder="2015" />
                <TextInput label="End" value={e.endDate} onChange={(endDate) => update({ endDate })} placeholder="2019" />
              </div>
              <TextArea
                className="sm:col-span-2"
                label="Details (optional)"
                value={e.details}
                onChange={(details) => update({ details })}
                rows={2}
                placeholder="GPA, honors, relevant coursework…"
                hint={FORMAT_HINT}
              />
            </div>
          )}
        />
      );
    case 'skills':
      return (
        <ListSection
          list="skills"
          items={data.skills}
          addLabel="Add skill group"
          itemLabel={(g) => g.label.trim() || 'Skill group'}
          renderFields={(g, update) => (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[9rem_1fr]">
              <TextInput label="Group" value={g.label} onChange={(label) => update({ label })} placeholder="Languages" />
              <TextInput
                label="Skills"
                value={g.items}
                onChange={(items) => update({ items })}
                placeholder="Python, TypeScript, SQL"
              />
            </div>
          )}
        />
      );
    case 'projects':
      return (
        <ListSection
          list="projects"
          items={data.projects}
          addLabel="Add project"
          itemLabel={(p) => p.name.trim() || 'New project'}
          renderFields={(p, update) => (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <TextInput label="Project name" value={p.name} onChange={(name) => update({ name })} placeholder="OpenBudget" />
              <TextInput label="Link (optional)" value={p.link} onChange={(link) => update({ link })} placeholder="github.com/you/project" />
              <TextInput
                className="sm:col-span-2"
                label="Technologies (optional)"
                value={p.tech}
                onChange={(tech) => update({ tech })}
                placeholder="React, Node.js, PostgreSQL"
              />
              <TextArea
                className="sm:col-span-2"
                label="Description"
                value={p.description}
                onChange={(description) => update({ description })}
                rows={3}
                hint={FORMAT_HINT}
              />
            </div>
          )}
        />
      );
    case 'certifications':
      return (
        <ListSection
          list="certifications"
          items={data.certifications}
          addLabel="Add certification"
          itemLabel={(c) => c.name.trim() || 'New certification'}
          renderFields={(c, update) => (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <TextInput
                className="sm:col-span-3"
                label="Certification"
                value={c.name}
                onChange={(name) => update({ name })}
                placeholder="AWS Certified Solutions Architect"
              />
              <TextInput className="sm:col-span-2" label="Issuer" value={c.issuer} onChange={(issuer) => update({ issuer })} placeholder="Amazon Web Services" />
              <TextInput label="Year" value={c.date} onChange={(date) => update({ date })} placeholder="2024" />
            </div>
          )}
        />
      );
    case 'languages':
      return (
        <ListSection
          list="languages"
          items={data.languages}
          addLabel="Add language"
          itemLabel={(l) => l.name.trim() || 'New language'}
          renderFields={(l, update) => (
            <div className="grid grid-cols-2 gap-2.5">
              <TextInput label="Language" value={l.name} onChange={(name) => update({ name })} placeholder="English" />
              <TextInput label="Level" value={l.level} onChange={(level) => update({ level })} placeholder="Native / Fluent / B2" />
            </div>
          )}
        />
      );
    default:
      return null;
  }
}

function CustomSectionBody({ section }: { section: CustomSection }) {
  const addCustomItem = useResume((s) => s.addCustomItem);
  const updateCustomItem = useResume((s) => s.updateCustomItem);
  const removeCustomItem = useResume((s) => s.removeCustomItem);
  const moveCustomItem = useResume((s) => s.moveCustomItem);
  const duplicateCustomItem = useResume((s) => s.duplicateCustomItem);
  const toggleCustomItemHidden = useResume((s) => s.toggleCustomItemHidden);
  return (
    <>
      {section.items.map((item, i) => (
        <EntryCard
          key={item.id}
          label={item.heading.trim() || item.subheading.trim() || 'New entry'}
          hidden={!!item.hidden}
          canUp={i > 0}
          canDown={i < section.items.length - 1}
          onUp={() => moveCustomItem(section.id, item.id, -1)}
          onDown={() => moveCustomItem(section.id, item.id, 1)}
          onToggleHidden={() => toggleCustomItemHidden(section.id, item.id)}
          onDuplicate={() => duplicateCustomItem(section.id, item.id)}
          onRemove={() => removeCustomItem(section.id, item.id)}
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <TextInput
              label="Title"
              value={item.heading}
              onChange={(heading) => updateCustomItem(section.id, item.id, { heading })}
              placeholder="Award, activity, publication…"
            />
            <div className="grid grid-cols-[1fr_7rem] gap-2.5">
              <TextInput
                label="Subtitle (optional)"
                value={item.subheading}
                onChange={(subheading) => updateCustomItem(section.id, item.id, { subheading })}
                placeholder="Organization"
              />
              <TextInput
                label="Date"
                value={item.date}
                onChange={(date) => updateCustomItem(section.id, item.id, { date })}
                placeholder="2024"
              />
            </div>
            <TextArea
              className="sm:col-span-2"
              label="Description"
              value={item.description}
              onChange={(description) => updateCustomItem(section.id, item.id, { description })}
              rows={2}
              hint={FORMAT_HINT}
            />
          </div>
        </EntryCard>
      ))}
      <AddButton label="Add entry" onClick={() => addCustomItem(section.id)} />
    </>
  );
}

export default function EditorPanel() {
  const data = useResume((s) => s.data);
  const toggleSection = useResume((s) => s.toggleSection);
  const moveSection = useResume((s) => s.moveSection);
  const addCustomSection = useResume((s) => s.addCustomSection);
  const removeCustomSection = useResume((s) => s.removeCustomSection);
  const renameSection = useResume((s) => s.renameSection);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  return (
    <div>
      <ResumeSwitcher />
      <PersonalCard />
      {data.sectionConfig.map((cfg, i) => {
        const key = cfg.key;
        const custom = key.startsWith('custom-') ? customSectionByKey(data, key) : undefined;
        if (key.startsWith('custom-') && !custom) return null;
        return (
          <SectionCard
            key={key}
            visible={cfg.visible}
            collapsed={collapsed[key] ?? false}
            onToggleCollapsed={() => setCollapsed((c) => ({ ...c, [key]: !(c[key] ?? false) }))}
            onToggleVisible={() => toggleSection(key)}
            onMoveUp={() => moveSection(key, -1)}
            onMoveDown={() => moveSection(key, 1)}
            canUp={i > 0}
            canDown={i < data.sectionConfig.length - 1}
            onRemove={
              custom
                ? () => {
                    if (confirm(`Delete the "${custom.title}" section?`)) {
                      removeCustomSection(custom.id);
                    }
                  }
                : undefined
            }
            title={custom ? custom.title : (cfg.title ?? BUILTIN_SECTION_LABELS[key as BuiltinSectionKey])}
            placeholder={custom ? 'Custom Section' : BUILTIN_SECTION_LABELS[key as BuiltinSectionKey]}
            onRename={(title) => renameSection(key, title)}
          >
            {custom ? <CustomSectionBody section={custom} /> : <SectionBody sectionKey={key} />}
          </SectionCard>
        );
      })}
      <button
        onClick={addCustomSection}
        className="mb-8 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 py-3 text-sm font-semibold text-slate-500 transition hover:border-indigo-400 hover:text-indigo-600"
      >
        <IconPlus />
        Add custom section
      </button>
    </div>
  );
}
