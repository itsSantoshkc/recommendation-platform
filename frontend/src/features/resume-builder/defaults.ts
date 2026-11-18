import type { ResumeData } from './schema/resume-data'

export function createEmptyResume(): ResumeData {
  return {
    basics: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      links: [],
      summary: '',
    },
    experience: [],
    education: [],
    projects: [],
    skills: [],
    certifications: [],
    sectionOrder: [
      'summary',
      'experience',
      'education',
      'projects',
      'skills',
      'certifications',
    ],
    sectionVisibility: {
      summary: true,
      experience: true,
      education: true,
      projects: true,
      skills: true,
      certifications: true,
    },
    settings: {
      templateId: 'classic',
      accentColor: '#1e3a5f',
      fontFamily: 'Open Sans',
      fontSize: 10,
      pageSize: 'A4',
      margins: {
        top: 40,
        right: 40,
        bottom: 40,
        left: 40,
      },
    },
  }
}
