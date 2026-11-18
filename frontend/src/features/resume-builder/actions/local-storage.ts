import { ResumeData } from '../schema/resume-data'
import type { ResumeData as ResumeDataType } from '../schema/resume-data'

const STORAGE_PREFIX = 'resume-builder:draft:'

export type ResumeDraft = {
  id: string
  title: string
  updatedAt: string
  data: ResumeDataType
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function storageKey(id: string) {
  return `${STORAGE_PREFIX}${encodeURIComponent(id)}`
}

export function loadResumeDraft(id: string): ResumeDraft | null {
  const raw = window.localStorage.getItem(storageKey(id))
  if (raw === null) return null

  let saved: unknown
  try {
    saved = JSON.parse(raw)
  } catch {
    throw new Error('The saved resume could not be read as valid JSON.')
  }

  if (
    !isRecord(saved) ||
    typeof saved.title !== 'string' ||
    typeof saved.updatedAt !== 'string'
  ) {
    throw new Error('The saved resume has an invalid document format.')
  }

  const parsedData = ResumeData.safeParse(saved.data)
  if (!parsedData.success) {
    throw new Error('The saved resume data does not match the current schema.')
  }
  const data = parsedData.data

  if (data.settings.fontFamily === 'Inter') {
    data.settings.fontFamily = 'Open Sans'
  }

  return {
    id,
    title: saved.title,
    updatedAt: saved.updatedAt,
    data,
  }
}

export function saveResumeDraft(
  id: string,
  data: ResumeDataType,
  fallbackTitle: string,
): ResumeDraft {
  const draft: ResumeDraft = {
    id,
    title: data.basics.fullName.trim() || fallbackTitle,
    updatedAt: new Date().toISOString(),
    data,
  }

  window.localStorage.setItem(storageKey(id), JSON.stringify(draft))
  return draft
}

export function deleteResumeDraft(id: string) {
  window.localStorage.removeItem(storageKey(id))
}
