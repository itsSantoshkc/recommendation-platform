import type { ResumeData } from '../schema/resume-data'

export type ResumeSectionId =
  | 'summary'
  | 'experience'
  | 'education'
  | 'projects'
  | 'skills'
  | 'certifications'

export type ResumeSectionItem = {
  id: string
  title: string
  details: string[]
  text: string
  bullets: string[]
}

export type ResumeSectionContent = {
  title: string
  text: string
  items: ResumeSectionItem[]
}

export const resumeSectionTitles: Record<ResumeSectionId, string> = {
  summary: 'Professional Summary',
  experience: 'Experience',
  education: 'Education',
  projects: 'Projects',
  skills: 'Skills',
  certifications: 'Certifications',
}

export const resumeSectionIds = Object.keys(
  resumeSectionTitles,
) as ResumeSectionId[]

export function getOrderedResumeSections(sectionOrder: readonly string[]) {
  const requestedOrder = sectionOrder.filter(
    (sectionId): sectionId is ResumeSectionId =>
      resumeSectionIds.includes(sectionId as ResumeSectionId),
  )

  return [...new Set([...requestedOrder, ...resumeSectionIds])]
}

export function getOrderedVisibleSections(data: ResumeData) {
  return getOrderedResumeSections(data.sectionOrder).filter(
    (sectionId) => data.sectionVisibility[sectionId] !== false,
  )
}

export function getContactDetails(data: ResumeData) {
  return [
    data.basics.email,
    data.basics.phone,
    data.basics.location,
    data.basics.website,
    ...data.basics.links.map((link) =>
      [link.label, link.url].filter(Boolean).join(': '),
    ),
  ].filter(Boolean)
}

export function getResumeDateRange(
  startDate: string,
  endDate: string,
  current = false,
) {
  return [startDate, current ? 'Present' : endDate].filter(Boolean).join(' - ')
}

function createItem(
  id: string,
  title: string,
  details: string[],
  text = '',
  bullets: string[] = [],
): ResumeSectionItem {
  return {
    id,
    title,
    details: details.filter(Boolean),
    text,
    bullets: bullets.filter((bullet) => bullet.trim()),
  }
}

export function getResumeSectionContent(
  data: ResumeData,
  sectionId: ResumeSectionId,
): ResumeSectionContent | null {
  if (data.sectionVisibility[sectionId] === false) return null

  if (sectionId === 'summary') {
    const text = data.basics.summary.trim() ? data.basics.summary : ''
    return text
      ? { title: resumeSectionTitles[sectionId], text, items: [] }
      : null
  }

  let items: ResumeSectionItem[]
  switch (sectionId) {
    case 'experience':
      items = data.experience
        .filter((entry) =>
          [
            entry.company,
            entry.role,
            entry.location,
            entry.startDate,
            entry.endDate,
            ...entry.bullets,
          ].some((value) => value.trim()),
        )
        .map((entry) =>
          createItem(
            entry.id,
            [entry.role, entry.company].filter(Boolean).join(' | '),
            [
              entry.location,
              getResumeDateRange(entry.startDate, entry.endDate, entry.current),
            ],
            '',
            entry.bullets,
          ),
        )
      break
    case 'education':
      items = data.education
        .filter((entry) =>
          [
            entry.school,
            entry.degree,
            entry.field,
            entry.startDate,
            entry.endDate,
            entry.grade,
            ...entry.bullets,
          ].some((value) => value.trim()),
        )
        .map((entry) =>
          createItem(
            entry.id,
            [entry.degree, entry.field].filter(Boolean).join(', '),
            [
              entry.school,
              getResumeDateRange(entry.startDate, entry.endDate),
              entry.grade,
            ],
            '',
            entry.bullets,
          ),
        )
      break
    case 'projects':
      items = data.projects
        .filter((entry) =>
          [
            entry.name,
            entry.url,
            entry.description,
            ...entry.techStack,
            ...entry.bullets,
          ].some((value) => value.trim()),
        )
        .map((entry) =>
          createItem(
            entry.id,
            entry.name,
            [entry.url, entry.techStack.filter(Boolean).join(', ')],
            entry.description.trim() ? entry.description : '',
            entry.bullets,
          ),
        )
      break
    case 'skills':
      items = data.skills
        .filter(
          (group) =>
            group.groupName.trim() || group.items.some((item) => item.trim()),
        )
        .map((group) =>
          createItem(
            group.id,
            '',
            [],
            `${group.groupName.trim() ? `${group.groupName}: ` : ''}${group.items.filter(Boolean).join(', ')}`,
          ),
        )
      break
    case 'certifications':
      items = data.certifications
        .filter((entry) =>
          [entry.name, entry.issuer, entry.date, entry.url].some((value) =>
            value.trim(),
          ),
        )
        .map((entry) =>
          createItem(entry.id, entry.name, [
            entry.issuer,
            entry.date,
            entry.url,
          ]),
        )
      break
  }

  return items.length > 0
    ? { title: resumeSectionTitles[sectionId], text: '', items }
    : null
}
