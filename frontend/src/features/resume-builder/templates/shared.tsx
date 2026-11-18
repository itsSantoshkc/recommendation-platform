import { Text, View } from '@react-pdf/renderer'
import type { ComponentProps } from 'react'

import type { ResumeData } from '../schema/resume-data'
import { getResumeSectionContent } from './content'
import type { ResumeSectionId } from './content'

export {
  getContactDetails,
  getOrderedVisibleSections,
  getResumeDateRange,
} from './content'
export type { ResumeSectionId } from './content'

type PdfStyle = NonNullable<ComponentProps<typeof View>['style']>

export type ResumeSectionStyles = {
  section: PdfStyle
  heading: PdfStyle
  item: PdfStyle
  itemHeading: PdfStyle
  itemMeta: PdfStyle
  body: PdfStyle
  bullet: PdfStyle
}

function BulletList({
  bullets,
  style,
}: {
  bullets: string[]
  style: PdfStyle
}) {
  const visibleBullets = bullets.filter((bullet) => bullet.trim())
  if (visibleBullets.length === 0) return null

  return (
    <View>
      {visibleBullets.map((bullet, index) => (
        <Text key={`${index}-${bullet}`} style={style}>
          {'\u2022'} {bullet}
        </Text>
      ))}
    </View>
  )
}

function ItemHeading({
  title,
  details,
  style,
  detailsStyle,
}: {
  title: string
  details: string[]
  style: PdfStyle
  detailsStyle: PdfStyle
}) {
  const visibleDetails = details.filter(Boolean)
  if (!title && visibleDetails.length === 0) return null

  return (
    <View minPresenceAhead={30}>
      <Text style={style}>{title}</Text>
      {visibleDetails.length > 0 && (
        <Text style={detailsStyle}>{visibleDetails.join(' | ')}</Text>
      )}
    </View>
  )
}

export function ResumeSection({
  data,
  sectionId,
  styles,
}: {
  data: ResumeData
  sectionId: ResumeSectionId
  styles: ResumeSectionStyles
}) {
  const content = getResumeSectionContent(data, sectionId)
  if (!content) return null

  return (
    <View style={styles.section}>
      <Text minPresenceAhead={24} style={styles.heading}>
        {content.title}
      </Text>
      {content.text && <Text style={styles.body}>{content.text}</Text>}
      {content.items.map((item) => (
        <View key={item.id} style={styles.item}>
          <ItemHeading
            title={item.title}
            details={item.details}
            style={styles.itemHeading}
            detailsStyle={styles.itemMeta}
          />
          {item.text && <Text style={styles.body}>{item.text}</Text>}
          <BulletList bullets={item.bullets} style={styles.bullet} />
        </View>
      ))}
    </View>
  )
}
