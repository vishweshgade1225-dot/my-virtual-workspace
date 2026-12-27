import snapshot from '@/data/github-snapshot.json'
import { portfolio } from '@/data/portfolio'

export interface Repo {
  name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  pushed_at: string
  fork: boolean
}
export interface GithubData {
  user: { public_repos: number; followers: number; created_at: string }
  repos: Repo[]
  source: 'live' | 'cache' | 'snapshot'
  reason?: 'rate-limit' | 'offline'
  resetAt?: number
  takenAt?: string
}

const KEY = `gh:${portfolio.githubUsername}`
const TTL = 15 * 60_000

const pick = (r: Repo): Repo => ({
  name: r.name, description: r.description, html_url: r.html_url, homepage: r.homepage, language: r.language,
  stargazers_count: r.stargazers_count, forks_count: r.forks_count, pushed_at: r.pushed_at, fork: r.fork,
})

function readCache(maxAge: number): GithubData | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { at: number; data: GithubData } | null
    return c && Date.now() - c.at < maxAge ? { ...c.data, source: 'cache' } : null
  } catch {
    return null
  }
}

/** Live data, then recent cache, then the snapshot bundled with the site. Never throws. */
export async function loadGithub(force = false): Promise<GithubData> {
  if (!force) {
    const c = readCache(TTL)
    if (c) return c
  }
  let reason: GithubData['reason'] = 'offline'
  let resetAt: number | undefined
  try {
    const base = `https://api.github.com/users/${encodeURIComponent(portfolio.githubUsername)}`
    const opts = { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(9000) }
    const [u, r] = await Promise.all([fetch(base, opts), fetch(`${base}/repos?per_page=100&sort=pushed`, opts)])
    if (u.ok && r.ok) {
      const user = (await u.json()) as GithubData['user']
      const repos = ((await r.json()) as Repo[]).filter((x) => !x.fork).map(pick)
      const data: GithubData = {
        user: { public_repos: user.public_repos, followers: user.followers, created_at: user.created_at },
        repos,
        source: 'live',
      }
      try {
        localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data }))
      } catch { /* storage blocked: fine */ }
      return data
    }
    const bad = u.ok ? r : u
    if (bad.status === 403 || bad.status === 429) {
      reason = 'rate-limit'
      const t = Number(bad.headers.get('x-ratelimit-reset'))
      if (t) resetAt = t * 1000
    }
  } catch { /* offline or timed out */ }
  const stale = readCache(Infinity)
  if (stale) return { ...stale, reason, resetAt }
  const s = snapshot as { takenAt: string; user: GithubData['user']; repos: Repo[] }
  return { user: s.user, repos: s.repos, source: 'snapshot', takenAt: s.takenAt, reason, resetAt }
}

export function languageBreakdown(repos: Repo[]) {
  const m = new Map<string, number>()
  for (const r of repos) if (r.language) m.set(r.language, (m.get(r.language) ?? 0) + 1)
  return [...m].sort((a, b) => b[1] - a[1])
}

export function timeAgo(iso: string) {
  const d = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000)
  if (d <= 0) return 'today'
  if (d === 1) return 'yesterday'
  if (d < 30) return `${d} days ago`
  const m = Math.round(d / 30)
  return m < 12 ? `${m} month${m > 1 ? 's' : ''} ago` : `${Math.round(d / 365)}y ago`
}
