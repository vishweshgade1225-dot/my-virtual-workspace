export type ProjectCategory = 'AI & ML' | 'Data & Analytics' | 'Web' | 'Systems'

export interface Project {
  id: string
  title: string
  tagline: string
  category: ProjectCategory
  year: string
  featured?: boolean
  summary: string
  /** Case-study sections. Leave any of them out and the section is hidden. */
  problem?: string
  process?: string[]
  results?: string[]
  role?: string
  tech: string[]
  screenshots?: { src: string; caption: string }[]
  github?: string
  demo?: string
  /** Small honest note, e.g. "uses synthetic data". */
  note?: string
}

export interface SkillGroup {
  id: string
  label: string
  blurb: string
  skills: string[]
}

export interface ExperienceItem {
  id: string
  company: string
  role: string
  /** Leave as '' until known: the site shows a clear "add dates" marker. */
  period: string
  kind: 'Internship' | 'Freelance' | 'Hackathon' | 'Full-time' | 'Part-time'
  summary: string
  responsibilities: string[]
  achievements?: string[]
  tech: string[]
}

export interface EducationItem {
  id: string
  institution: string
  degree: string
  period: string
  detail?: string
  coursework?: string[]
  fundamentals?: string[]
  relatedProjects?: string[]
  /** Colour of this book on the 3D shelf. */
  bookColor: string
  /** Short text printed on the spine. */
  spine: string
}

export interface Certification {
  id: string
  title: string
  issuer: string
  /** '' = not provided yet */
  date: string
  /** Verification link. '' hides the button. */
  credentialUrl: string
  /** Printed certificate number, for issuers without a verification page. */
  credentialId?: string
  /** Image in /public/certificates. '' draws an on-brand placeholder. */
  image: string
}

export interface Portfolio {
  name: string
  initials: string
  title: string
  roles: string[]
  headline: string
  intro: string
  about: string[]
  journey: { when: string; what: string }[]
  goals: string[]
  interests: string[]
  funFacts: string[]
  profileImage: string
  availability: { open: boolean; label: string }
  email: string
  githubUsername: string
  social: { github: string; linkedin: string }
  resume: { path: string; fileName: string; isDraft: boolean }
  contactForm: { provider: 'formspree' | 'netlify'; endpoint: string }
  skills: SkillGroup[]
  projects: Project[]
  experience: ExperienceItem[]
  education: EducationItem[]
  certifications: Certification[]
}
