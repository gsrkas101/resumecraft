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

export default function Classic({ data, theme }: TemplateProps) {
  const fs = theme.fontSize;
  const sp = theme.sectionSpacing;
  const accent = theme.accentColor;
  const styles = StyleSheet.create({
    page: {
      fontFamily: fontFamilyFor(theme.fontFamily),
      fontSize: fs,
      color: '#1a1a1a',
      paddingHorizontal: MARGINS[theme.margins] + 8,
      paddingVertical: MARGINS[theme.margins],
    },
    // react-pdf quirk: unitless lineHeight is resolved against the fontSize declared in
    // the SAME style rule (falling back to an 18pt default, not the inherited size), and
    // it inherits as an absolute value. So every rule with lineHeight also sets fontSize,
    // and the page rule never sets lineHeight.
    body: { fontSize: fs, lineHeight: theme.lineSpacing },
    header: { textAlign: 'center', marginBottom: fs * 0.6 },
    name: { fontSize: fs * 2.1, fontWeight: 700, letterSpacing: 0.5, lineHeight: 1.1 },
    jobTitle: { fontSize: fs * 1.15, marginTop: 2, color: accent, lineHeight: 1.2 },
    contact: { fontSize: fs * 0.85, marginTop: 4, color: '#3c3c3c', lineHeight: 1.4 },
    section: { marginTop: fs * 0.9 * sp },
    sectionTitle: {
      fontSize: fs * 0.95,
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
      borderBottomWidth: 0.8,
      borderBottomColor: '#2a2a2a',
      paddingBottom: 2,
      marginBottom: fs * 0.45,
    },
    entry: { marginBottom: fs * 0.55 * sp },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
    grow: { flex: 1, paddingRight: 8 },
    bold: { fontWeight: 700 },
    italic: { fontStyle: 'italic' },
    muted: { color: '#3c3c3c' },
    dates: { fontSize: fs * 0.9, color: '#3c3c3c', flexShrink: 0 },
    bulletRow: { flexDirection: 'row', marginTop: 1.5 },
    bulletDot: { width: 10, textAlign: 'center' },
    bulletText: { flex: 1, fontSize: fs, lineHeight: theme.lineSpacing },
    para: { marginTop: 1.5, fontSize: fs, lineHeight: theme.lineSpacing },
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
        <Text style={[styles.bold, styles.grow]}>{primary}</Text>
        {dates ? <Text style={styles.dates}>{dates}</Text> : null}
      </View>
      {secondary ? <Text style={[styles.italic, styles.muted]}>{secondary}</Text> : null}
    </>
  );

  function renderSection(key: string) {
    const title = sectionTitle(data, key);
    switch (key) {
      case 'summary':
        return (
          <Section title={title}>
            {lines(data.summary).map((l, i) => (
              <Text key={i} style={styles.body}>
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
                  secondary={e.role.trim() ? joinParts([e.company, e.location], ', ') : e.location.trim()}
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
                  secondary={e.degree.trim() ? joinParts([e.school, e.location], ', ') : e.location.trim()}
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
                {g.label.trim() ? <Text style={styles.bold}>{g.label.trim()}: </Text> : null}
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
                  <Text style={styles.grow}>
                    <Text style={styles.bold}>{p.name}</Text>
                    {p.link.trim() ? (
                      <>
                        <Text style={styles.muted}>  ·  </Text>
                        <Link src={href(p.link)} style={styles.link}>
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
              <View key={c.id} style={[styles.rowBetween, { marginTop: 1.5 }]}>
                <Text style={styles.grow}>
                  <Text style={styles.bold}>{c.name}</Text>
                  {c.issuer.trim() ? <Text style={styles.muted}> — {c.issuer.trim()}</Text> : null}
                </Text>
                {c.date.trim() ? <Text style={styles.dates}>{c.date.trim()}</Text> : null}
              </View>
            ))}
          </Section>
        );
      case 'languages':
        return (
          <Section title={title}>
            <Text style={styles.body}>
              {data.languages
                .map((l) => (l.level.trim() ? `${l.name.trim()} (${l.level.trim()})` : l.name.trim()))
                .filter(Boolean)
                .join('   •   ')}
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
          {data.personal.jobTitle.trim() ? (
            <Text style={styles.jobTitle}>{data.personal.jobTitle.trim()}</Text>
          ) : null}
          {contactItems(data.personal).length > 0 ? (
            <Text style={styles.contact}>{contactItems(data.personal).join('  •  ')}</Text>
          ) : null}
        </View>
        {visibleSections(data).map((key) => (
          <View key={key}>{renderSection(key)}</View>
        ))}
      </Page>
    </Document>
  );
}
