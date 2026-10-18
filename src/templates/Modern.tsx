import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { TemplateProps } from './shared';
import { rich } from './rich';
import {
  MARGINS,
  dateRange,
  displayName,
  href,
  joinParts,
  lines,
  pageSizeFor,
  shade,
  tint,
  visibleSections,
} from './shared';
import { fontFamilyFor } from '../fonts/fonts';
import { customSectionByKey, sectionTitle } from '../types';

const SIDEBAR_KEYS = new Set(['skills', 'languages', 'certifications', 'education']);

export default function Modern({ data, theme }: TemplateProps) {
  const fs = theme.fontSize;
  const sp = theme.sectionSpacing;
  const accent = theme.accentColor;
  const m = MARGINS[theme.margins];
  const dark = shade(accent, 0.45);
  const styles = StyleSheet.create({
    // Vertical margins live on the page so they repeat on every page; padding on the
    // columns would only apply to the first/last page of a wrapped resume.
    page: {
      fontFamily: fontFamilyFor(theme.fontFamily),
      fontSize: fs,
      color: '#1f2937',
      paddingVertical: m,
    },
    sidebarBg: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      width: '32%',
      backgroundColor: tint(accent, 0.92),
    },
    row: { flexDirection: 'row' },
    sidebar: { width: '32%', paddingHorizontal: m * 0.55 },
    main: { flex: 1, paddingLeft: m * 0.6, paddingRight: m * 0.75 },
    name: { fontSize: fs * 1.9, fontWeight: 700, color: dark, lineHeight: 1.1 },
    jobTitle: { fontSize: fs * 1.0, color: '#374151', marginTop: 3, lineHeight: 1.3 },
    contactBlock: { marginTop: fs * 1.1 },
    contactItem: { fontSize: fs * 0.82, color: '#374151', marginBottom: 3, lineHeight: 1.3 },
    sideSection: { marginTop: fs * 1.2 * sp },
    sideTitle: {
      fontSize: fs * 0.8,
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: 1.4,
      color: dark,
      marginBottom: fs * 0.45,
    },
    sideEntry: { marginBottom: fs * 0.55 * sp },
    sideBold: { fontWeight: 700, fontSize: fs * 0.92, lineHeight: 1.25 },
    sideText: { fontSize: fs * 0.85, color: '#374151', lineHeight: 1.3 },
    sideMuted: { fontSize: fs * 0.78, color: '#6b7280', marginTop: 1, lineHeight: 1.3 },
    section: { marginTop: fs * 1.0 * sp },
    firstSection: { marginTop: 0 },
    sectionTitle: {
      fontSize: fs * 0.95,
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: 1.3,
      color: accent,
      borderBottomWidth: 1,
      borderBottomColor: tint(accent, 0.7),
      paddingBottom: 3,
      marginBottom: fs * 0.5,
    },
    entry: { marginBottom: fs * 0.6 * sp },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
    grow: { flex: 1, paddingRight: 8 },
    role: { fontWeight: 700, fontSize: fs * 1.02, lineHeight: 1.25 },
    company: { color: '#4b5563', marginTop: 1, fontSize: fs * 0.95, lineHeight: 1.3 },
    dates: { fontSize: fs * 0.85, color: '#6b7280', flexShrink: 0 },
    bulletRow: { flexDirection: 'row', marginTop: 2 },
    bulletDot: { width: 11, textAlign: 'center', color: accent },
    bulletText: { flex: 1, fontSize: fs, lineHeight: theme.lineSpacing },
    para: { marginTop: 2, fontSize: fs, lineHeight: theme.lineSpacing },
    link: { color: accent, textDecoration: 'none' },
  });

  const vis = visibleSections(data);
  const sideKeys = vis.filter((k) => SIDEBAR_KEYS.has(k));
  const mainKeys = vis.filter((k) => !SIDEBAR_KEYS.has(k));
  const p = data.personal;
  const contact = [p.email, p.phone, p.location, p.website, p.linkedin, p.github]
    .map((x) => x.trim())
    .filter(Boolean);

  const Bullets = ({ text }: { text: string }) => {
    const items = lines(text);
    if (items.length === 0) return null;
    if (items.length === 1) return <Text style={styles.para}>{rich(items[0])}</Text>;
    return (
      <>
        {items.map((l, i) => (
          <View key={i} style={styles.bulletRow} wrap={false}>
            <Text style={styles.bulletDot}>•</Text>
            <Text style={styles.bulletText}>{rich(l)}</Text>
          </View>
        ))}
      </>
    );
  };

  function renderSideSection(key: string) {
    const title = sectionTitle(data, key);
    const Wrap = ({ children }: { children: React.ReactNode }) => (
      <View style={styles.sideSection}>
        <View minPresenceAhead={30}>
          <Text style={styles.sideTitle}>{title}</Text>
        </View>
        {children}
      </View>
    );
    switch (key) {
      case 'skills':
        return (
          <Wrap>
            {data.skills.map((g) => (
              <View key={g.id} style={styles.sideEntry}>
                {g.label.trim() ? <Text style={styles.sideBold}>{g.label.trim()}</Text> : null}
                <Text style={styles.sideText}>{g.items}</Text>
              </View>
            ))}
          </Wrap>
        );
      case 'languages':
        return (
          <Wrap>
            {data.languages.map((l) => (
              <View key={l.id} style={{ marginBottom: 2 }}>
                <Text style={styles.sideText}>
                  <Text style={styles.sideBold}>{l.name.trim()}</Text>
                  {l.level.trim() ? ` — ${l.level.trim()}` : ''}
                </Text>
              </View>
            ))}
          </Wrap>
        );
      case 'certifications':
        return (
          <Wrap>
            {data.certifications.map((c) => (
              <View key={c.id} style={styles.sideEntry}>
                <Text style={styles.sideBold}>{c.name}</Text>
                <Text style={styles.sideMuted}>{joinParts([c.issuer, c.date], ' · ')}</Text>
              </View>
            ))}
          </Wrap>
        );
      case 'education':
        return (
          <Wrap>
            {data.education.map((e) => (
              <View key={e.id} style={styles.sideEntry}>
                <Text style={styles.sideBold}>{e.degree.trim() || e.school.trim()}</Text>
                {e.degree.trim() && e.school.trim() ? (
                  <Text style={styles.sideText}>{e.school.trim()}</Text>
                ) : null}
                <Text style={styles.sideMuted}>
                  {joinParts([dateRange(e.startDate, e.endDate), e.location], ' · ')}
                </Text>
                {e.details.trim() ? <Text style={styles.sideMuted}>{e.details.trim()}</Text> : null}
              </View>
            ))}
          </Wrap>
        );
      default:
        return null;
    }
  }

  function renderMainSection(key: string, index: number) {
    const title = sectionTitle(data, key);
    const Wrap = ({ children }: { children: React.ReactNode }) => (
      <View style={index === 0 ? [styles.section, styles.firstSection] : styles.section}>
        <View minPresenceAhead={40}>
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        {children}
      </View>
    );
    switch (key) {
      case 'summary':
        return (
          <Wrap>
            {lines(data.summary).map((l, i) => (
              <Text key={i} style={styles.para}>
                {rich(l)}
              </Text>
            ))}
          </Wrap>
        );
      case 'experience':
        return (
          <Wrap>
            {data.experience.map((e) => (
              <View key={e.id} style={styles.entry}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.role, styles.grow]}>{e.role.trim() || e.company.trim()}</Text>
                  <Text style={styles.dates}>{dateRange(e.startDate, e.endDate)}</Text>
                </View>
                {e.role.trim() ? (
                  <Text style={styles.company}>{joinParts([e.company, e.location], ' · ')}</Text>
                ) : e.location.trim() ? (
                  <Text style={styles.company}>{e.location.trim()}</Text>
                ) : null}
                <Bullets text={e.bullets} />
              </View>
            ))}
          </Wrap>
        );
      case 'projects':
        return (
          <Wrap>
            {data.projects.map((pr) => (
              <View key={pr.id} style={styles.entry}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.grow, styles.role]}>
                    {pr.name}
                    {pr.link.trim() ? (
                      <>
                        <Text style={{ color: '#6b7280' }}>  ·  </Text>
                        <Link src={href(pr.link)} style={[styles.link, { fontSize: fs * 0.85 }]}>
                          {pr.link.trim()}
                        </Link>
                      </>
                    ) : null}
                  </Text>
                  {pr.tech.trim() ? <Text style={styles.dates}>{pr.tech.trim()}</Text> : null}
                </View>
                <Bullets text={pr.description} />
              </View>
            ))}
          </Wrap>
        );
      default: {
        const cs = customSectionByKey(data, key);
        if (!cs) return null;
        return (
          <Wrap>
            {cs.items.map((item) => (
              <View key={item.id} style={styles.entry}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.role, styles.grow]}>
                    {item.heading.trim() || item.subheading.trim()}
                  </Text>
                  {item.date.trim() ? <Text style={styles.dates}>{item.date.trim()}</Text> : null}
                </View>
                {item.heading.trim() && item.subheading.trim() ? (
                  <Text style={styles.company}>{item.subheading.trim()}</Text>
                ) : null}
                <Bullets text={item.description} />
              </View>
            ))}
          </Wrap>
        );
      }
    }
  }

  return (
    <Document
      title={`${displayName(data)} — Resume`}
      author={displayName(data)}
      creator="ResumeCraft"
      producer="ResumeCraft"
    >
      <Page size={pageSizeFor(theme)} style={styles.page}>
        <View style={styles.sidebarBg} fixed />
        <View style={styles.row}>
          <View style={styles.sidebar}>
            <Text style={styles.name}>{displayName(data)}</Text>
            {p.jobTitle.trim() ? <Text style={styles.jobTitle}>{p.jobTitle.trim()}</Text> : null}
            {contact.length > 0 ? (
              <View style={styles.contactBlock}>
                {contact.map((c, i) => (
                  <Text key={i} style={styles.contactItem}>
                    {c}
                  </Text>
                ))}
              </View>
            ) : null}
            {sideKeys.map((key) => (
              <View key={key}>{renderSideSection(key)}</View>
            ))}
          </View>
          <View style={styles.main}>
            {mainKeys.map((key, i) => (
              <View key={key}>{renderMainSection(key, i)}</View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
