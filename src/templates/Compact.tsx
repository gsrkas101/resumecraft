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

export default function Compact({ data, theme }: TemplateProps) {
  const fs = theme.fontSize;
  const sp = theme.sectionSpacing;
  const accent = theme.accentColor;
  const m = MARGINS[theme.margins] * 0.8;
  const styles = StyleSheet.create({
    page: {
      fontFamily: fontFamilyFor(theme.fontFamily),
      fontSize: fs * 0.95,
      color: '#1f2937',
      paddingHorizontal: m,
      paddingVertical: m,
    },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: fs * 0.6 },
    name: { fontSize: fs * 1.7, fontWeight: 700, lineHeight: 1.15 },
    jobTitle: { fontSize: fs * 1.0, color: accent, fontWeight: 700, marginTop: 1, lineHeight: 1.3 },
    contactCol: { alignItems: 'flex-end', justifyContent: 'center' },
    contactLine: { fontSize: fs * 0.75, color: '#4b5563', marginBottom: 2, lineHeight: 1.3 },
    section: { marginTop: fs * 0.55 * sp },
    sectionTitleBar: {
      backgroundColor: tint(accent, 0.88),
      paddingVertical: 2.5,
      paddingHorizontal: 6,
      marginBottom: fs * 0.35,
    },
    sectionTitle: {
      fontSize: fs * 0.8,
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: shade(accent, 0.25),
    },
    entry: { marginBottom: fs * 0.4 * sp },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
    grow: { flex: 1, paddingRight: 8 },
    headerLine: { fontSize: fs * 0.95, lineHeight: 1.25 },
    bold: { fontWeight: 700 },
    muted: { color: '#4b5563' },
    dates: { fontSize: fs * 0.78, color: '#6b7280', flexShrink: 0 },
    bulletRow: { flexDirection: 'row', marginTop: 1 },
    bulletDot: { width: 9, textAlign: 'center', color: accent },
    bulletText: { flex: 1, fontSize: fs * 0.95, lineHeight: Math.max(1.05, theme.lineSpacing - 0.1) },
    para: { marginTop: 1, fontSize: fs * 0.95, lineHeight: Math.max(1.05, theme.lineSpacing - 0.1) },
    link: { color: accent, textDecoration: 'none' },
  });

  const p = data.personal;
  const contactA = joinParts([p.email, p.phone, p.location], '  |  ');
  const contactB = joinParts([p.website, p.linkedin, p.github], '  |  ');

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
      <View minPresenceAhead={30} style={styles.sectionTitleBar}>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );

  const InlineHeader = ({
    primary,
    secondary,
    dates,
  }: {
    primary: string;
    secondary?: string;
    dates: string;
  }) => (
    <View style={styles.rowBetween}>
      <Text style={[styles.headerLine, styles.grow]}>
        <Text style={styles.bold}>{primary}</Text>
        {secondary ? <Text style={styles.muted}>  ·  {secondary}</Text> : null}
      </Text>
      {dates ? <Text style={styles.dates}>{dates}</Text> : null}
    </View>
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
                <InlineHeader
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
                <InlineHeader
                  primary={e.degree.trim() || e.school.trim()}
                  secondary={
                    e.degree.trim() ? joinParts([e.school, e.location], ', ') : e.location.trim()
                  }
                  dates={dateRange(e.startDate, e.endDate)}
                />
                {e.details.trim() ? <Bullets text={e.details} /> : null}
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
            {data.projects.map((pr) => (
              <View key={pr.id} style={styles.entry}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.headerLine, styles.grow]}>
                    <Text style={styles.bold}>{pr.name}</Text>
                    {pr.link.trim() ? (
                      <>
                        <Text style={styles.muted}>  ·  </Text>
                        <Link src={href(pr.link)} style={[styles.link, { fontSize: fs * 0.8 }]}>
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
          </Section>
        );
      case 'certifications':
        return (
          <Section title={title}>
            {data.certifications.map((c) => (
              <View key={c.id} style={[styles.rowBetween, { marginTop: 1 }]}>
                <Text style={[styles.headerLine, styles.grow]}>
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
            <Text style={styles.para}>
              {data.languages
                .map((l) => (l.level.trim() ? `${l.name.trim()} (${l.level.trim()})` : l.name.trim()))
                .filter(Boolean)
                .join('  |  ')}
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
                <InlineHeader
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
        <View style={styles.headerRow}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.name}>{displayName(data)}</Text>
            {p.jobTitle.trim() ? <Text style={styles.jobTitle}>{p.jobTitle.trim()}</Text> : null}
          </View>
          <View style={styles.contactCol}>
            {contactA ? <Text style={styles.contactLine}>{contactA}</Text> : null}
            {contactB ? <Text style={styles.contactLine}>{contactB}</Text> : null}
          </View>
        </View>
        {visibleSections(data).map((key) => (
          <View key={key}>{renderSection(key)}</View>
        ))}
      </Page>
    </Document>
  );
}
