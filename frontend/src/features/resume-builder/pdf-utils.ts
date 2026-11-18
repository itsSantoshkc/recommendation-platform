export function getResumePdfFilename(fullName: string) {
  const fileStem =
    fullName
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\p{L}\p{N}-]/gu, '')
      .replace(/-+/g, '-') || 'Resume'

  return `${fileStem}-Resume.pdf`
}
