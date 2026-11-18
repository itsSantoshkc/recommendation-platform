import { pdf } from '@react-pdf/renderer'

import { isResumeFontFamily } from '../font-families'
import { ResumeData } from '../schema/resume-data'
import { getResumeTemplate } from '../templates/registry'
import '../pdf-fonts'

export async function createResumePdfBlob(data: ResumeData) {
  const parsedData = ResumeData.safeParse(data)
  if (!parsedData.success) {
    throw new Error(
      `The resume is invalid and cannot be exported: ${parsedData.error.issues[0]?.message ?? 'check the resume fields.'}`,
    )
  }

  const Template = getResumeTemplate(parsedData.data.settings.templateId)
  if (!Template) {
    throw new Error('The selected PDF template is not available.')
  }

  if (!isResumeFontFamily(parsedData.data.settings.fontFamily)) {
    throw new Error('The selected PDF font is not available.')
  }

  return pdf(
    <Template data={parsedData.data} settings={parsedData.data.settings} />,
  ).toBlob()
}
