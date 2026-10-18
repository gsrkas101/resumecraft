export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
}

export interface ExperienceEntry {
  id: string;
  /** Kept in the editor but left off the resume */
  hidden?: boolean;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  /** One bullet point per line */
  bullets: string;
}

export interface EducationEntry {
  id: string;
  /** Kept in the editor but left off the resume */
  hidden?: boolean;
  school: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  details: string;
}

export interface SkillGroup {
  id: string;
  /** Kept in the editor but left off the resume */
  hidden?: boolean;
  label: string;
  /** Comma-separated list */
  items: string;
}

export interface ProjectEntry {
  id: string;
  /** Kept in the editor but left off the resume */
  hidden?: boolean;
  name: string;
  link: string;
  tech: string;
  /** One bullet point per line */
  description: string;
}

export interface CertificationEntry {
  id: string;
  /** Kept in the editor but left off the resume */
  hidden?: boolean;
  name: string;
  issuer: string;
  date: string;
}

export interface LanguageEntry {
  id: string;
  /** Kept in the editor but left off the resume */
  hidden?: boolean;
  name: string;
  level: string;
}

export interface CustomItem {
  id: string;
  /** Kept in the editor but left off the resume */
  hidden?: boolean;
  heading: string;
  subheading: string;
  date: string;
  description: string;
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomItem[];
}

export type BuiltinSectionKey =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages';

export interface SectionConfig {
  /** Builtin key or `custom-${customSection.id}` */
  key: string;
  visible: boolean;
  /** User-chosen heading for builtin sections (custom sections keep theirs on the section) */
  title?: string;
}

export interface ResumeData {
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: SkillGroup[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  languages: LanguageEntry[];
  customSections: CustomSection[];
  sectionConfig: SectionConfig[];
}

export type MarginPreset = 'compact' | 'normal' | 'relaxed';

export interface ThemeSettings {
  templateId: string;
  accentColor: string;
  /** Font id from FONT_OPTIONS */
  fontFamily: string;
  /** Base body size in pt */
  fontSize: number;
  lineSpacing: number;
  margins: MarginPreset;
  /** Multiplier on the gaps between sections and entries */
  sectionSpacing: number;
  pageSize: 'letter' | 'a4';
}

export const BUILTIN_SECTION_LABELS: Record<BuiltinSectionKey, string> = {
  summary: 'Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
};

export const DEFAULT_SECTION_ORDER: BuiltinSectionKey[] = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'languages',
];

export function customKey(sectionId: string): string {
  return `custom-${sectionId}`;
}

export function customSectionByKey(data: ResumeData, key: string): CustomSection | undefined {
  return data.customSections.find((c) => customKey(c.id) === key);
}

export function sectionTitle(data: ResumeData, key: string): string {
  if (key.startsWith('custom-')) {
    return customSectionByKey(data, key)?.title || 'Custom Section';
  }
  const custom = data.sectionConfig.find((c) => c.key === key)?.title?.trim();
  return custom || (BUILTIN_SECTION_LABELS[key as BuiltinSectionKey] ?? key);
}

/** True if the user has entered anything at all (used to guard destructive replaces). */
export function hasAnyContent(data: ResumeData): boolean {
  return (
    Object.values(data.personal).some((v) => v.trim() !== '') ||
    data.summary.trim() !== '' ||
    data.experience.length > 0 ||
    data.education.length > 0 ||
    data.skills.length > 0 ||
    data.projects.length > 0 ||
    data.certifications.length > 0 ||
    data.languages.length > 0 ||
    data.customSections.length > 0
  );
}

export function sectionHasContent(data: ResumeData, key: string): boolean {
  switch (key) {
    case 'summary':
      return data.summary.trim().length > 0;
    case 'experience':
      return data.experience.length > 0;
    case 'education':
      return data.education.length > 0;
    case 'skills':
      return data.skills.length > 0;
    case 'projects':
      return data.projects.length > 0;
    case 'certifications':
      return data.certifications.length > 0;
    case 'languages':
      return data.languages.length > 0;
    default: {
      const cs = customSectionByKey(data, key);
      return !!cs && cs.items.length > 0;
    }
  }
}
