import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'

import { getResumeFontFamily } from '../font-families'
import type { ResumeData } from '../schema/resume-data'
import type { ResumeSectionStyles } from './shared'
import {
  getContactDetails,
  getOrderedVisibleSections,
  ResumeSection,
} from './shared'

export type ResumeTemplateProps = {
  data: ResumeData
  settings: ResumeData['settings']
}

export function ClassicTemplate({ data, settings }: ResumeTemplateProps) {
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
      lineHeight: 1.35,
    },
    header: {
      marginBottom: 18,
      textAlign: 'center',
    },
    name: {
      fontSize: settings.fontSize + 10,
      fontWeight: 'bold',
      lineHeight: 1.1,
    },
    headline: {
      marginTop: 4,
      fontSize: settings.fontSize + 1,
    },
    contact: {
      marginTop: 6,
      fontSize: Math.max(settings.fontSize - 1, 8),
      color: '#4b5563',
    },
    section: { marginBottom: 12 },
    sectionHeading: {
      marginBottom: 5,
      paddingBottom: 3,
      borderBottomWidth: 1,
      borderBottomColor: '#9ca3af',
      fontSize: settings.fontSize + 2,
      fontWeight: 'bold',
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    item: { marginBottom: 7 },
    itemHeading: { fontWeight: 'bold' },
    itemMeta: {
      fontSize: Math.max(settings.fontSize - 1, 8),
      color: '#4b5563',
    },
    body: { marginTop: 2 },
    bullet: { marginTop: 2, paddingLeft: 8 },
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
        {getOrderedVisibleSections(data).map((sectionId) => (
          <ResumeSection
            key={sectionId}
            data={data}
            sectionId={sectionId}
            styles={sectionStyles}
          />
        ))}
      </Page>
    </Document>
  )
}
