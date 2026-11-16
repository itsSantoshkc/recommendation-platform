export const resumeFontFamilies = ['Open Sans', 'Liberation Serif'] as const

export type ResumeFontFamily = (typeof resumeFontFamilies)[number]

export function isResumeFontFamily(value: string): value is ResumeFontFamily {
  return resumeFontFamilies.some((family) => family === value)
}

export function getResumeFontFamily(value: string): ResumeFontFamily {
  if (!isResumeFontFamily(value)) {
    throw new Error(`Unsupported PDF font family: ${value}`)
  }

  return value
}
