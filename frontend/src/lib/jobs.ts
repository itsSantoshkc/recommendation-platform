import { z } from 'zod'

export const experienceLevels = ['Entry-level', 'Mid-level', 'Senior'] as const

export const jobTypes = ['Full-time', 'Part-time', 'Contract'] as const

export const jobSearchSchema = z.object({
  q: z.string().optional(),
  title: z.string().optional(),
  location: z.string().optional(),
  experience: z.enum(experienceLevels).optional(),
  jobType: z.enum(jobTypes).optional(),
})

export type JobSearchParams = z.infer<typeof jobSearchSchema>
export type ExperienceLevel = (typeof experienceLevels)[number]
export type JobType = (typeof jobTypes)[number]

export type JobListing = {
  id: string
  title: string
  company: string
  location: string
  experience: ExperienceLevel
  category: string
  jobType: JobType
  postedAt: string
  expiresAt: string
  skills: string[]
  description: string
  responsibilities: string[]
  qualifications: string[]
}

export const demoJobs: JobListing[] = [
  {
    id: 'frontend-engineer',
    title: 'Frontend Engineer',
    company: 'Northstar Labs',
    location: 'Remote, US',
    experience: 'Mid-level',
    category: 'Software Engineering',
    jobType: 'Full-time',
    postedAt: '2026-11-13',
    expiresAt: '2026-12-13',
    skills: ['React', 'TypeScript', 'Accessibility'],
    description:
      'Build clear, accessible product experiences for teams working across the country.',
    responsibilities: [
      'Create and maintain React interfaces with a focus on accessibility.',
      'Collaborate with design and product partners to ship useful features.',
      'Improve frontend performance and share practical engineering patterns.',
    ],
    qualifications: [
      'Professional experience building production web applications.',
      'Working knowledge of React, TypeScript, and modern CSS.',
      'Comfort collaborating with a distributed product team.',
    ],
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    company: 'Juniper Market',
    location: 'Austin, TX',
    experience: 'Entry-level',
    category: 'Data & Analytics',
    jobType: 'Full-time',
    postedAt: '2026-11-14',
    expiresAt: '2026-12-14',
    skills: ['SQL', 'Python', 'Data visualization'],
    description:
      'Turn customer and product data into insights that help teams make better decisions.',
    responsibilities: [
      'Build clear reporting for product and operations teams.',
      'Explore datasets and communicate useful trends.',
      'Partner with stakeholders to define measurable questions.',
    ],
    qualifications: [
      'Foundational SQL skills and curiosity about data.',
      'Experience with Python or a data visualization tool.',
      'Strong written communication and attention to detail.',
    ],
  },
  {
    id: 'product-designer',
    title: 'Product Designer',
    company: 'Canvas North',
    location: 'New York, NY',
    experience: 'Mid-level',
    category: 'Design',
    jobType: 'Full-time',
    postedAt: '2026-11-12',
    expiresAt: '2026-12-12',
    skills: ['Figma', 'Prototyping', 'Design systems'],
    description:
      'Shape thoughtful workflows and interfaces for a growing collaboration product.',
    responsibilities: [
      'Map user needs into flows, wireframes, and interactive prototypes.',
      'Work with engineering to bring designs into production.',
      'Contribute to a consistent and accessible design system.',
    ],
    qualifications: [
      'A portfolio showing end-to-end product design work.',
      'Experience prototyping and working with design systems.',
      'Comfort using research and feedback to refine solutions.',
    ],
  },
  {
    id: 'customer-success',
    title: 'Customer Success Associate',
    company: 'Brightpath',
    location: 'Remote, US',
    experience: 'Entry-level',
    category: 'Customer Success',
    jobType: 'Full-time',
    postedAt: '2026-11-10',
    expiresAt: '2026-12-10',
    skills: ['Communication', 'Onboarding', 'Problem solving'],
    description:
      'Help customers get lasting value from a simple, people-first support experience.',
    responsibilities: [
      'Guide new customers through onboarding and best practices.',
      'Resolve questions and coordinate follow-up with internal teams.',
      'Document common feedback and product opportunities.',
    ],
    qualifications: [
      'Clear, empathetic communication.',
      'A service-oriented approach to solving problems.',
      'Ability to organize follow-ups across multiple customers.',
    ],
  },
  {
    id: 'marketing-manager',
    title: 'Content Marketing Manager',
    company: 'Fieldnote Studio',
    location: 'Chicago, IL',
    experience: 'Senior',
    category: 'Marketing',
    jobType: 'Full-time',
    postedAt: '2026-11-11',
    expiresAt: '2026-12-11',
    skills: ['Content strategy', 'SEO', 'Analytics'],
    description:
      'Lead practical, research-led content programs that help people discover our product.',
    responsibilities: [
      'Plan and publish content across educational channels.',
      'Partner with product and growth teams on launches.',
      'Measure performance and improve the editorial roadmap.',
    ],
    qualifications: [
      'Experience owning a content strategy from planning to measurement.',
      'Strong editing and project management skills.',
      'Familiarity with SEO and content analytics.',
    ],
  },
  {
    id: 'backend-engineer',
    title: 'Backend Software Engineer',
    company: 'Copperline Systems',
    location: 'Seattle, WA',
    experience: 'Senior',
    category: 'Software Engineering',
    jobType: 'Full-time',
    postedAt: '2026-11-09',
    expiresAt: '2026-12-09',
    skills: ['Node.js', 'PostgreSQL', 'APIs'],
    description:
      'Build dependable services and APIs that support products used by growing teams.',
    responsibilities: [
      'Design and maintain services and API integrations.',
      'Improve reliability, observability, and data access patterns.',
      'Review code and support technical planning.',
    ],
    qualifications: [
      'Experience building and operating backend services.',
      'Working knowledge of relational databases and API design.',
      'A thoughtful approach to testing and reliability.',
    ],
  },
  {
    id: 'people-operations',
    title: 'People Operations Coordinator',
    company: 'Common Ground Co.',
    location: 'Denver, CO',
    experience: 'Entry-level',
    category: 'People & Operations',
    jobType: 'Part-time',
    postedAt: '2026-11-08',
    expiresAt: '2026-12-08',
    skills: ['Organization', 'HR operations', 'Communication'],
    description:
      'Keep everyday people operations organized and welcoming as the team grows.',
    responsibilities: [
      'Coordinate interviews, onboarding, and internal events.',
      'Maintain accurate people records and team documentation.',
      'Help improve repeatable administrative processes.',
    ],
    qualifications: [
      'Strong organization and follow-through.',
      'Discretion when working with confidential information.',
      'Interest in people operations and employee experience.',
    ],
  },
  {
    id: 'qa-engineer',
    title: 'Quality Assurance Engineer',
    company: 'Bluejay Digital',
    location: 'Remote, US',
    experience: 'Mid-level',
    category: 'Quality Engineering',
    jobType: 'Contract',
    postedAt: '2026-11-07',
    expiresAt: '2026-12-07',
    skills: ['Playwright', 'Testing', 'JavaScript'],
    description:
      'Help a product team ship with confidence through thoughtful, repeatable testing.',
    responsibilities: [
      'Create and maintain end-to-end test coverage.',
      'Work with engineers to reproduce and resolve defects.',
      'Identify opportunities to make quality checks more efficient.',
    ],
    qualifications: [
      'Experience with manual or automated software testing.',
      'Familiarity with JavaScript and browser testing tools.',
      'Clear communication when documenting issues.',
    ],
  },
  {
    id: 'financial-analyst',
    title: 'Financial Analyst',
    company: 'Pine & Harbor',
    location: 'Boston, MA',
    experience: 'Mid-level',
    category: 'Finance',
    jobType: 'Full-time',
    postedAt: '2026-11-06',
    expiresAt: '2026-12-06',
    skills: ['Forecasting', 'Excel', 'Financial modeling'],
    description:
      'Support planning with accurate forecasts and straightforward financial analysis.',
    responsibilities: [
      'Prepare recurring reports and business forecasts.',
      'Analyze performance and explain key changes.',
      'Partner with teams on budgets and planning scenarios.',
    ],
    qualifications: [
      'Experience in financial analysis or business planning.',
      'Strong spreadsheet and communication skills.',
      'Careful attention to assumptions and data quality.',
    ],
  },
  {
    id: 'ux-researcher',
    title: 'UX Researcher',
    company: 'Morrow Works',
    location: 'Portland, OR',
    experience: 'Senior',
    category: 'Research & Design',
    jobType: 'Contract',
    postedAt: '2026-11-05',
    expiresAt: '2026-12-05',
    skills: ['User interviews', 'Usability testing', 'Synthesis'],
    description:
      'Bring user evidence into product decisions through inclusive, actionable research.',
    responsibilities: [
      'Plan and run interviews and usability studies.',
      'Synthesize findings into clear recommendations.',
      'Partner with product and design teams throughout discovery.',
    ],
    qualifications: [
      'Experience choosing and conducting qualitative research methods.',
      'Strong synthesis and storytelling skills.',
      'Commitment to inclusive and ethical research practices.',
    ],
  },
]

const relatedTerms: Record<string, string[]> = {
  frontend: ['front end', 'front-end', 'react', 'ui', 'web'],
  backend: ['back end', 'back-end', 'api', 'server', 'node'],
  developer: ['engineer', 'programmer', 'software'],
  engineer: ['developer', 'programmer', 'software'],
  design: ['designer', 'ux', 'ui', 'figma'],
  designer: ['design', 'ux', 'ui'],
  data: ['analytics', 'analyst', 'sql', 'python'],
  analyst: ['analysis', 'analytics', 'data'],
  remote: ['distributed', 'work from home'],
  junior: ['entry-level', 'entry level'],
}

function normalize(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\s+/g, ' ')
}

function matchesKeyword(job: JobListing, query: string) {
  const searchText = normalize(
    [
      job.title,
      job.company,
      job.location,
      job.category,
      job.jobType,
      ...job.skills,
    ].join(' '),
  )

  const terms = normalize(query).split(' ').filter(Boolean)

  return terms.every((term) => {
    const expandedTerms = [term, ...(relatedTerms[term] ?? [])]
    return expandedTerms.some((expandedTerm) =>
      searchText.includes(expandedTerm),
    )
  })
}

export function filterJobs(params: JobSearchParams) {
  const filtered = demoJobs.filter((job) => {
    if (params.q && !matchesKeyword(job, params.q)) return false
    if (
      params.title &&
      !normalize(job.title).includes(normalize(params.title))
    ) {
      return false
    }
    if (
      params.location &&
      !normalize(job.location).includes(normalize(params.location))
    ) {
      return false
    }
    if (params.experience && job.experience !== params.experience) return false
    if (params.jobType && job.jobType !== params.jobType) return false
    return true
  })

  if (!params.q) return filtered

  return filtered.sort((first, second) => {
    const score = (job: JobListing) => {
      const query = normalize(params.q ?? '')
      const title = normalize(job.title)
      const skills = normalize(job.skills.join(' '))
      return (
        (title.includes(query) ? 4 : 0) +
        (skills.includes(query) ? 3 : 0) +
        (normalize(job.category).includes(query) ? 2 : 0)
      )
    }

    return score(second) - score(first)
  })
}

export function formatJobDate(date: string) {
  // If the value already contains a time component, use it as-is;
  // otherwise treat it as a date-only string and add a UTC time component.
  if (!date) return ''
  const normalized = date.includes('T') ? date : `${date}T00:00:00Z`;
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(normalized))
}
