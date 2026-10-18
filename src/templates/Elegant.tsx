import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { TemplateProps } from './shared';
import { rich } from './rich';
import {
  MARGINS,
  contactItems,
  dateRange,
  displayName,
  href,
  joinParts,
  lines,
  pageSizeFor,
  visibleSections,
} from './shared';
import { fontFamilyFor } from '../fonts/fonts';
import { customSectionByKey, sectionTitle } from '../types';

export default function Elegant({ data, theme }: TemplateProps) {
  const fs = theme.fontSize;
  const sp = theme.sectionSpacing;
  const accent = theme.accentColor;
  const m = MARGINS[theme.margins];
  const styles = StyleSheet.create({
    page: {
      fontFamily: fontFamilyFor(theme.fontFamily),
      fontSize: fs,
      color: '#292524',
      paddingHorizontal: m + 12,
      paddingVertical: m + 4,
    },
    header: { alignItems: 'center', marginBottom: fs * 0.5 },
    name: {
      fontSize: fs * 1.85,
      textTransform: 'uppercase',
      letterSpacing: 3,
      textAlign: 'center',
      lineHeight: 1.2,
    },
    headerRule: {
      width: 96,
      borderBottomWidth: 0.9,
      borderBottomColor: accent,
      marginTop: 7,
      marginBottom: 7,
    },
    jobTitle: {
      fontSize: fs * 1.05,
      fontStyle: 'italic',
      color: '#57534e',
      textAlign: 'center',
      lineHeight: 1.3,
    },
    contact: {
      fontSize: fs * 0.82,
      color: '#57534e',
      marginTop: 5,
      textAlign: 'center',
      lineHeight: 1.4,
    },
    section: { marginTop: fs * 1.2 * sp },
    sectionTitle: {
      fontSize: fs * 0.88,
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: 2,
      color: accent,
      marginBottom: fs * 0.5,
    },
    entry: { marginBottom: fs * 0.65 * sp },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
    grow: { flex: 1, paddingRight: 8 },
    role: { fontWeight: 700, fontSize: fs, lineHeight: 1.3 },
    company: { fontStyle: 'italic', color: '#57534e', marginTop: 1, fontSize: fs * 0.95, lineHeight: 1.3 },
    dates: { fontSize: fs * 0.85, fontStyle: 'italic', color: '#78716c', flexShrink: 0 },
    bulletRow: { flexDirection: 'row', marginTop: 2 },
    bulletDot: { width: 11, textAlign: 'center', color: accent },
    bulletText: { flex: 1, fontSize: fs, lineHeight: theme.lineSpacing },
    para: { marginTop: 2, fontSize: fs, lineHeight: theme.lineSpacing },
    link: { color: accent, textDecoration: 'none' },
  });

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

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
      <View minPresenceAhead={40}>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );

  const EntryHeader = ({
    primary,
    secondary,
    dates,
  }: {
    primary: string;
    secondary?: string;
    dates: string;
  }) => (
    <>
      <View style={styles.rowBetween}>
        <Text style={[styles.role, styles.grow]}>{primary}</Text>
        {dates ? <Text style={styles.dates}>{dates}</Text> : null}
      </View>
      {secondary ? <Text style={styles.company}>{secondary}</Text> : null}
    </>
  );

  function renderSection(key: string) {
    const title = sectionTitle(data, key);
    switch (key) {
      case 'summary':
        return (
          <Section title={title}>
            {lines(data.summary).map((l, i) => (
              <Text key={i} style={styles.para}>
                {rich(l)}
              </Text>
            ))}
          </Section>
        );
      case 'experience':
        return (
          <Section title={title}>
            {data.experience.map((e) => (
              <View key={e.id} style={styles.entry}>
                <EntryHeader
                  primary={e.role.trim() || e.company.trim()}
                  secondary={
                    e.role.trim() ? joinParts([e.company, e.location], ', ') : e.location.trim()
                  }
                  dates={dateRange(e.startDate, e.endDate)}
                />
                <Bullets text={e.bullets} />
              </View>
            ))}
          </Section>
        );
      case 'education':
        return (
          <Section title={title}>
            {data.education.map((e) => (
              <View key={e.id} style={styles.entry}>
                <EntryHeader
                  primary={e.degree.trim() || e.school.trim()}
                  secondary={
                    e.degree.trim() ? joinParts([e.school, e.location], ', ') : e.location.trim()
                  }
                  dates={dateRange(e.startDate, e.endDate)}
                />
                <Bullets text={e.details} />
              </View>
            ))}
          </Section>
        );
      case 'skills':
        return (
          <Section title={title}>
            {data.skills.map((g) => (
              <Text key={g.id} style={styles.para}>
                {g.label.trim() ? <Text style={{ fontWeight: 700 }}>{g.label.trim()}: </Text> : null}
                {g.items}
              </Text>
            ))}
          </Section>
        );
      case 'projects':
        return (
          <Section title={title}>
            {data.projects.map((p) => (
              <View key={p.id} style={styles.entry}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.grow, styles.role]}>
                    {p.name}
                    {p.link.trim() ? (
                      <>
                        <Text style={{ color: '#78716c', fontWeight: 400 }}>  ·  </Text>
                        <Link
                          src={href(p.link)}
                          style={[styles.link, { fontSize: fs * 0.85, fontWeight: 400 }]}
                        >
                          {p.link.trim()}
                        </Link>
                      </>
                    ) : null}
                  </Text>
                  {p.tech.trim() ? <Text style={styles.dates}>{p.tech.trim()}</Text> : null}
                </View>
                <Bullets text={p.description} />
              </View>
            ))}
          </Section>
        );
      case 'certifications':
        return (
          <Section title={title}>
            {data.certifications.map((c) => (
              <View key={c.id} style={[styles.rowBetween, { marginTop: 2 }]}>
                <Text style={styles.grow}>
                  <Text style={{ fontWeight: 700 }}>{c.name}</Text>
                  {c.issuer.trim() ? (
                    <Text style={{ fontStyle: 'italic', color: '#57534e' }}> — {c.issuer.trim()}</Text>
                  ) : null}
                </Text>
                {c.date.trim() ? <Text style={styles.dates}>{c.date.trim()}</Text> : null}
              </View>
            ))}
          </Section>
        );
      case 'languages':
        return (
          <Section title={title}>
            <Text style={styles.para}>
              {data.languages
                .map((l) => (l.level.trim() ? `${l.name.trim()} (${l.level.trim()})` : l.name.trim()))
                .filter(Boolean)
                .join('   ·   ')}
            </Text>
          </Section>
        );
      default: {
        const cs = customSectionByKey(data, key);
        if (!cs) return null;
        return (
          <Section title={title}>
            {cs.items.map((item) => (
              <View key={item.id} style={styles.entry}>
                <EntryHeader
                  primary={item.heading.trim() || item.subheading.trim()}
                  secondary={item.heading.trim() ? item.subheading.trim() : ''}
                  dates={item.date.trim()}
                />
                <Bullets text={item.description} />
              </View>
            ))}
          </Section>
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
        <View style={styles.header}>
          <Text style={styles.name}>{displayName(data)}</Text>
          <View style={styles.headerRule} />
          {data.personal.jobTitle.trim() ? (
            <Text style={styles.jobTitle}>{data.personal.jobTitle.trim()}</Text>
          ) : null}
          {contactItems(data.personal).length > 0 ? (
            <Text style={styles.contact}>{contactItems(data.personal).join('  ·  ')}</Text>
          ) : null}
        </View>
        {visibleSections(data).map((key) => (
          <View key={key}>{renderSection(key)}</View>
        ))}
      </Page>
    </Document>
  );
}
