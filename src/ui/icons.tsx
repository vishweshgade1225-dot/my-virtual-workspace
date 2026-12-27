import {
  siC, siCss, siDuckdb, siFlask, siGit, siGithub, siGooglecolab, siGooglegemini,
  siHtml5, siHuggingface, siJavascript, siJupyter, siNumpy, siOpencv, siPandas, siPlotly, siPython, siReact, siScikitlearn, siSnowflake, siStreamlit,
  siSupabase, siTensorflow, siVite,
} from 'simple-icons'
import { BrainCircuit, ChartColumn, Cloud, Code, Database, Layers, Route, Server, Type, Zap, type LucideIcon } from 'lucide-react'

type Simple = { path: string; hex: string } | undefined
const BRANDS: Record<string, Simple> = {
  Python: siPython, JavaScript: siJavascript, C: siC, TensorFlow: siTensorflow, 'Scikit-learn': siScikitlearn, OpenCV: siOpencv, 'Hugging Face': siHuggingface,
  'Google Gemini': siGooglegemini, Snowflake: siSnowflake, DuckDB: siDuckdb, Pandas: siPandas, NumPy: siNumpy, Streamlit: siStreamlit, Plotly: siPlotly, React: siReact,
  HTML: siHtml5, CSS: siCss, Vite: siVite, Flask: siFlask, Supabase: siSupabase,
  Git: siGit, GitHub: siGithub, 'Google Colab': siGooglecolab, Jupyter: siJupyter,
}
const FALLBACK: Record<string, [LucideIcon, string]> = {
  SQL: [Database, '#7ba6ff'], 'Power BI': [ChartColumn, '#f2c811'], NLP: [Type, '#c9a6ff'], EfficientNet: [Layers, '#ff9a5c'], 'VS Code': [Code, '#4daafc'],
  'AWS Lambda': [Zap, '#ff9d3c'], DynamoDB: [Database, '#6f9bff'], 'API Gateway': [Route, '#c58bff'], 'AWS EC2': [Cloud, '#ff9d3c'], Canvas: [Layers, '#ff8fb1'], AI: [BrainCircuit, '#a58cff'],
}

/** Dark brand colours are lifted so they stay visible on dark glass. */
function readable(hex: string) {
  const n = parseInt(hex, 16)
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255]
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
  if (lum > 95) return `#${hex}`
  const k = (95 - lum) / 255 + 0.28
  const up = (c: number) => Math.round(c + (255 - c) * k)
  return `rgb(${up(r)},${up(g)},${up(b)})`
}

export function techColor(name: string) {
  const b = BRANDS[name]
  return b ? readable(b.hex) : (FALLBACK[name]?.[1] ?? '#9fb2e8')
}

export function TechIcon({ name, size = 22, className }: { name: string; size?: number; className?: string }) {
  const b = BRANDS[name]
  if (b) return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" className={className} aria-hidden="true"><path d={b.path} /></svg>
  const F = FALLBACK[name]?.[0] ?? Server
  return <F size={size} strokeWidth={1.9} className={className} aria-hidden="true" />
}

export const GithubIcon = ({ size = 18 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={siGithub.path} /></svg>
)
export const LinkedinIcon = ({ size = 18 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-.95 1.84-1.95 3.78-1.95 4.04 0 4.79 2.54 4.79 5.85V21h-4v-5.15c0-1.23-.02-2.81-1.77-2.81-1.77 0-2.04 1.33-2.04 2.72V21h-4V9.75h-.64Z" />
  </svg>
)

export const Monogram = ({ size = 34 }: { size?: number }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} fill="none" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19l11 27 11-27" stroke="var(--color-amber)" />
    <path d="M52 25a12 12 0 1 0 1 13h-9" stroke="currentColor" />
  </svg>
)
