import { useCallback, useEffect, useState } from 'react'
import { loadGithub, type GithubData } from '@/utils/github'

export function useGithub() {
  const [data, setData] = useState<GithubData | null>(null)
  const [loading, setLoading] = useState(true)
  const run = useCallback(async (force: boolean, alive: () => boolean) => {
    setLoading(true)
    const d = await loadGithub(force)
    if (!alive()) return
    setData(d)
    setLoading(false)
  }, [])
  useEffect(() => {
    let on = true
    void run(false, () => on)
    return () => { on = false }
  }, [run])
  return { data, loading, reload: () => void run(true, () => true) }
}
