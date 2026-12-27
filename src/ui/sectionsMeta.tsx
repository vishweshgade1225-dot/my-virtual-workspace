import { Award, BookOpen, BriefcaseBusiness, FileText, Laptop, Smartphone, Sparkles, SquareTerminal, UserRound, type LucideIcon } from 'lucide-react'
import type { FocusId } from '@/store/useStore'
import { GithubIcon } from './icons'

const L = (I: LucideIcon) => ({ size = 20 }: { size?: number }) => <I size={size} strokeWidth={1.9} aria-hidden="true" />
export const SECTIONS: { id: FocusId; label: string; where: string; Icon: (p: { size?: number }) => React.ReactNode }[] = [
  { id: 'projects', label: 'Projects', where: 'Laptop', Icon: L(Laptop) },
  { id: 'skills', label: 'Skills', where: 'Main monitor', Icon: L(Sparkles) },
  { id: 'experience', label: 'Experience', where: 'Second monitor', Icon: L(BriefcaseBusiness) },
  { id: 'education', label: 'Education', where: 'Bookshelf', Icon: L(BookOpen) },
  { id: 'certifications', label: 'Certificates', where: 'Wall', Icon: L(Award) },
  { id: 'about', label: 'About', where: 'Photo frame', Icon: L(UserRound) },
  { id: 'resume', label: 'Résumé', where: 'Document', Icon: L(FileText) },
  { id: 'github', label: 'GitHub', where: 'Desktop PC', Icon: GithubIcon },
  { id: 'terminal', label: 'Terminal', where: 'Keyboard', Icon: L(SquareTerminal) },
  { id: 'contact', label: 'Contact', where: 'Phone', Icon: L(Smartphone) },
]
export const sectionLabel = (id: FocusId) => SECTIONS.find((s) => s.id === id)!.label
