import { useId, useState, type FormEvent } from 'react'
import { LoaderCircle, Send } from 'lucide-react'
import { portfolio } from '@/data/portfolio'
import { mailto, sendContact, validate, type ContactValues } from '@/utils/contact'
import { Status } from './bits'

const EMPTY: ContactValues = { name: '', email: '', message: '', company: '' }

export function ContactForm({ rows = 4 }: { rows?: number }) {
  const [v, setV] = useState(EMPTY)
  const [touched, setTouched] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const id = useId()
  const errors = touched ? validate(v) : {}
  const change = (k: keyof ContactValues) => (e: { target: { value: string } }) => { setV({ ...v, [k]: e.target.value }); if (state !== 'sending') setState('idle') }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    const bad = Object.keys(validate(v))
    if (bad.length) return document.getElementById(`${id}-${bad[0]}`)?.focus()
    setState('sending')
    try {
      await sendContact(v)
      setState('sent')
      setV(EMPTY)
      setTouched(false)
    } catch {
      setState('error')
    }
  }

  const err = (k: keyof ContactValues) => errors[k] && <span id={`${id}-${k}-e`} className="mt-1 block text-[13.5px] text-[var(--err,#ff9c8c)]">{errors[k]}</span>
  const props = (k: 'name' | 'email' | 'message') => ({ id: `${id}-${k}`, name: k, value: v[k], onChange: change(k), className: 'field', 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${id}-${k}-e` : undefined })

  return (
    <form onSubmit={submit} noValidate className="grid gap-3">
      <div><label htmlFor={`${id}-name`} className="mb-1 block text-[14px] font-semibold">Name</label><input {...props('name')} autoComplete="name" />{err('name')}</div>
      <div><label htmlFor={`${id}-email`} className="mb-1 block text-[14px] font-semibold">Email</label><input {...props('email')} type="email" autoComplete="email" inputMode="email" />{err('email')}</div>
      <div><label htmlFor={`${id}-message`} className="mb-1 block text-[14px] font-semibold">Message</label><textarea {...props('message')} rows={rows} />{err('message')}</div>
      <input type="text" name="company" value={v.company} onChange={change('company')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0" />
      <button type="submit" disabled={state === 'sending'} className="btn btn-main w-full">
        {state === 'sending' ? <><LoaderCircle size={17} className="animate-spin" /> Sending</> : <><Send size={16} /> Send message</>}
      </button>
      {state === 'sent' && <Status ok>Sent. Thanks for writing, I’ll reply by email.</Status>}
      {state === 'error' && <Status ok={false}>That didn’t send. Your message is still here: try again, or <a className="underline" href={mailto(v)}>email me at {portfolio.email}</a>.</Status>}
    </form>
  )
}
