import type { HoverId } from '@/store/useStore'

/** Where each hotspot dot and label floats. */
export const HOTSPOTS: { id: HoverId; at: [number, number, number]; label: string; hint: string }[] = [
  { id: 'projects', at: [-0.98, 1.06, -1.68], label: 'Projects', hint: 'Laptop' },
  { id: 'skills', at: [-0.24, 1.4, -1.86], label: 'Skills', hint: 'Main monitor' },
  { id: 'experience', at: [0.47, 1.4, -1.8], label: 'Experience', hint: 'Second monitor' },
  { id: 'education', at: [1.96, 1.74, -1.9], label: 'Education', hint: 'Bookshelf' },
  { id: 'certifications', at: [1.09, 2.06, -2.16], label: 'Certificates', hint: 'On the wall' },
  { id: 'about', at: [-0.73, 2.07, -2.05], label: 'About me', hint: 'Photo frame' },
  { id: 'contact', at: [0.3, 0.84, -1.4], label: 'Contact', hint: 'Phone' },
  { id: 'resume', at: [0.84, 0.84, -1.44], label: 'Résumé', hint: 'On the desk' },
  { id: 'github', at: [1.3, 1.27, -1.74], label: 'GitHub', hint: 'Desktop PC' },
  { id: 'terminal', at: [-0.24, 0.84, -1.42], label: 'Terminal', hint: 'Keyboard' },
  { id: 'lamp', at: [-1.2, 1.36, -1.8], label: 'Day / night', hint: 'Desk lamp' },
  { id: 'coffee', at: [0.52, 0.93, -1.46], label: 'Fun fact', hint: 'Coffee' },
]
