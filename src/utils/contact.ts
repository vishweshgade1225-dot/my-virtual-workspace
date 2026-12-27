import { portfolio } from '@/data/portfolio'

export interface ContactValues { name: string; email: string; message: string; company: string }

export function validate(v: ContactValues) {
  const e: Partial<Record<keyof ContactValues, string>> = {}
  if (v.name.trim().length < 2) e.name = 'Please add your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'That email doesn’t look right.'
  if (v.message.trim().length < 10) e.message = 'A little more detail, please (10+ characters).'
  return e
}

export async function sendContact(v: ContactValues): Promise<void> {
  if (v.company) return // honeypot: people never see this field
  const { provider, endpoint } = portfolio.contactForm
  const fields = { name: v.name.trim(), email: v.email.trim(), message: v.message.trim() }
  const res =
    provider === 'netlify'
      ? await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ 'form-name': 'contact', ...fields }).toString(),
        })
      : await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(fields),
        })
  if (!res.ok) throw new Error(`Form service answered ${res.status}`)
}

export const mailto = (v?: Partial<ContactValues>) =>
  `mailto:${portfolio.email}?subject=${encodeURIComponent(v?.name ? `Hello from ${v.name}` : 'Hello from your portfolio')}&body=${encodeURIComponent(v?.message ?? '')}`
