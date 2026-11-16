import type { ComponentType } from 'react'

import { ClassicTemplate } from './classic'
import type { ResumeTemplateProps } from './classic'
import { CompactTemplate } from './compact'
import { ModernTemplate } from './modern'

export const resumeTemplateRegistry = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  compact: CompactTemplate,
} satisfies Record<string, ComponentType<ResumeTemplateProps>>

export type ResumeTemplateId = keyof typeof resumeTemplateRegistry

export function getResumeTemplate(templateId: string) {
  const template = Object.entries(resumeTemplateRegistry).find(
    ([id]) => id === templateId,
  )

  return template?.[1]
}
