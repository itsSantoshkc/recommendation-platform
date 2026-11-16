import { z } from 'zod'

const resumeLinkSchema = z.object({
  label: z.string(),
  url: z.string(),
})

const experienceSchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  current: z.boolean(),
  bullets: z.array(z.string()),
})

const educationSchema = z.object({
  id: z.string(),
  school: z.string(),
  degree: z.string(),
  field: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  grade: z.string(),
  bullets: z.array(z.string()),
})

const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string(),
  description: z.string(),
  techStack: z.array(z.string()),
  bullets: z.array(z.string()),
})

const skillGroupSchema = z.object({
  id: z.string(),
  groupName: z.string(),
  items: z.array(z.string()),
})

const certificationSchema = z.object({
  id: z.string(),
  name: z.string(),
  issuer: z.string(),
  date: z.string(),
  url: z.string(),
})

const resumeSettingsSchema = z.object({
  templateId: z.string(),
  accentColor: z.string(),
  fontFamily: z.string(),
  fontSize: z.number().positive(),
  pageSize: z.enum(['A4', 'Letter']),
  margins: z.object({
    top: z.number().nonnegative(),
    right: z.number().nonnegative(),
    bottom: z.number().nonnegative(),
    left: z.number().nonnegative(),
  }),
})

export const ResumeData = z.object({
  basics: z.object({
    fullName: z.string(),
    headline: z.string(),
    email: z.string(),
    phone: z.string(),
    location: z.string(),
    website: z.string(),
    links: z.array(resumeLinkSchema),
    summary: z.string(),
  }),
  experience: z.array(experienceSchema),
  education: z.array(educationSchema),
  projects: z.array(projectSchema),
  skills: z.array(skillGroupSchema),
  certifications: z.array(certificationSchema),
  sectionOrder: z.array(z.string()),
  sectionVisibility: z.record(z.string(), z.boolean()),
  settings: resumeSettingsSchema,
})

export type ResumeData = z.infer<typeof ResumeData>
