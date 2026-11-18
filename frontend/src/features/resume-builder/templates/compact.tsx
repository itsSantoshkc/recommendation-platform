import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'

import { getResumeFontFamily } from '../font-families'
import type { ResumeSectionStyles } from './shared'
import {
  getContactDetails,
  getOrderedVisibleSections,
  ResumeSection,
} from './shared'
import type { ResumeTemplateProps } from './classic'

export function CompactTemplate({ data, settings }: ResumeTemplateProps) {
  const fontFamily = getResumeFontFamily(settings.fontFamily)
  const styles = StyleSheet.create({
    page: {
      paddingTop: settings.margins.top,
      paddingRight: settings.margins.right,
      paddingBottom: settings.margins.bottom,
      paddingLeft: settings.margins.left,
      fontFamily,
      fontSize: settings.fontSize,
      color: '#1f2937',
      lineHeight: 1.25,
    },
    header: { marginBottom: 13 },
    name: {
      color: settings.accentColor,
      fontSize: settings.fontSize + 8,
      fontWeight: 'bold',
    },
    headline: { marginTop: 3, fontSize: settings.fontSize },
    contact: {
      marginTop: 5,
      fontSize: Math.max(settings.fontSize - 1, 8),
      color: '#4b5563',
    },
    columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
    main: { flexGrow: 1, flexBasis: 0 },
    sidebar: {
      width: '31%',
      padding: 9,
      borderRadius: 3,
      backgroundColor: '#f3f4f6',
    },
    section: { marginBottom: 10 },
    sectionHeading: {
      marginBottom: 4,
      paddingBottom: 2,
      borderBottomWidth: 1,
      borderBottomColor: settings.accentColor,
      color: settings.accentColor,
      fontSize: settings.fontSize + 1,
      fontWeight: 'bold',
      textTransform: 'uppercase',
    },
    item: { marginBottom: 6 },
    itemHeading: { fontWeight: 'bold' },
    itemMeta: {
      fontSize: Math.max(settings.fontSize - 1, 8),
      color: '#4b5563',
    },
    body: { marginTop: 1 },
    bullet: { marginTop: 1, paddingLeft: 7 },
  })
  const sectionStyles: ResumeSectionStyles = {
    section: styles.section,
    heading: styles.sectionHeading,
    item: styles.item,
    itemHeading: styles.itemHeading,
    itemMeta: styles.itemMeta,
    body: styles.body,
    bullet: styles.bullet,
  }
  const orderedSections = getOrderedVisibleSections(data)

  return (
    <Document
      title={`${data.basics.fullName || 'Resume'} - Resume`}
      subject="Professional resume"
    >
      <Page
        size={settings.pageSize === 'Letter' ? 'LETTER' : 'A4'}
        style={styles.page}
        wrap
      >
        <View style={styles.header}>
          {data.basics.fullName.trim() && (
            <Text style={styles.name}>{data.basics.fullName}</Text>
          )}
          {data.basics.headline.trim() && (
            <Text style={styles.headline}>{data.basics.headline}</Text>
          )}
          {getContactDetails(data).length > 0 && (
            <Text style={styles.contact}>
              {getContactDetails(data).join(' | ')}
            </Text>
          )}
        </View>
        <View style={styles.columns}>
          <View style={styles.main}>
            {orderedSections
              .filter((sectionId) => sectionId !== 'skills')
              .map((sectionId) => (
                <ResumeSection
                  key={sectionId}
                  data={data}
                  sectionId={sectionId}
                  styles={sectionStyles}
                />
              ))}
          </View>
          {orderedSections.includes('skills') && (
            <View style={styles.sidebar}>
              <ResumeSection
                data={data}
                sectionId="skills"
                styles={sectionStyles}
              />
            </View>
          )}
        </View>
      </Page>
    </Document>
  )
}
