import Anthropic from '@anthropic-ai/sdk'
import type { Config } from '@netlify/functions'
import { portfolio } from '../../src/data/portfolio.ts'

/**
 * OPTIONAL. The robot works without this, using its built-in local FAQ.
 * It only answers when VITE_ASSISTANT_REMOTE=true and ANTHROPIC_API_KEY
 * are both set in Netlify's environment.
 * The key never reaches the browser.
 */
const { contactForm: _form, resume: _resume, ...facts } = portfolio

const SYSTEM = `You are the small robot in ${portfolio.name}'s 3D portfolio room. You help visitors learn about ${portfolio.name}.

Answer only from the portfolio data below. If the data does not contain the answer, say you don't have that information and suggest emailing ${portfolio.email}. Empty strings mean the information has not been provided. Never guess dates, employers, grades or achievements. If a question has nothing to do with the portfolio, say so in one friendly sentence and steer back.

Reply in plain text, in at most three short sentences, with no markdown.

<portfolio>
${JSON.stringify(facts)}
</portfolio>`

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405)
  // Hosts can supply a key by themselves, so a key alone must not switch this on.
  if (process.env.VITE_ASSISTANT_REMOTE !== 'true' || !process.env.ANTHROPIC_API_KEY) return json({ error: 'not_configured' }, 503)

  let question = ''
  try {
    const body = (await req.json()) as { question?: unknown }
    if (typeof body.question === 'string') question = body.question.trim()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  if (!question || question.length > 400) return json({ error: 'bad_request' }, 400)

  const client = new Anthropic({ timeout: 20_000, maxRetries: 1 })
  try {
    const res = await client.beta.messages.create({
      model: 'claude-opus-5-6',
      max_tokens: 2000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: question }],
    })
    if (res.stop_reason === 'refusal') return json({ error: 'declined' }, 422)
    const answer = res.content
      .flatMap((b) => (b.type === 'text' ? [b.text] : []))
      .join('')
      .trim()
    return answer ? json({ answer }) : json({ error: 'empty' }, 502)
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: 'busy' }, 429)
    if (e instanceof Anthropic.APIError) return json({ error: 'upstream' }, 502)
    return json({ error: 'server' }, 500)
  }
}

export const config: Config = {
  path: '/api/assistant',
  rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
