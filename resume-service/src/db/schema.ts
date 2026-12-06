import { pgTable, uuid, text, jsonb, timestamp, index } from "drizzle-orm/pg-core";

export const resume = pgTable(
  "resume",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    title: text("title").notNull().default("Untitled resume"),
    data: jsonb("data").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("resume_userId_idx").on(table.userId)],
);

export type ResumeBuilderData = {
  basics: {
    fullName: string
    headline: string
    email: string
    phone: string
    location: string
    website: string
    links: Array<{ label: string; url: string }>
    summary: string
  }
  experience: Array<{
    id: string
    company: string
    role: string
    location: string
    startDate: string
    endDate: string
    current: boolean
    bullets: string[]
  }>
  education: Array<{
    id: string
    school: string
    degree: string
    field: string
    startDate: string
    endDate: string
    grade: string
    bullets: string[]
  }>
  projects: Array<{
    id: string
    name: string
    url: string
    description: string
    techStack: string[]
    bullets: string[]
  }>
  skills: Array<{
    id: string
    groupName: string
    items: string[]
  }>
  certifications: Array<{
    id: string
    name: string
    issuer: string
    date: string
    url: string
  }>
  sectionOrder: string[]
  sectionVisibility: Record<string, boolean>
  settings: {
    templateId: string
    accentColor: string
    fontFamily: string
    fontSize: number
    pageSize: "A4" | "Letter"
    margins: {
      top: number
      right: number
      bottom: number
      left: number
    }
  }
}
