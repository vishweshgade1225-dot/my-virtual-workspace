// npm run resume → builds public/resume.pdf from src/data/portfolio.ts (Node 22.6+ reads TypeScript directly)
import { writeFileSync } from 'node:fs'
import { PDFDocument, StandardFonts, rgb, PDFName, PDFString } from 'pdf-lib'
import { portfolio as P } from '../src/data/portfolio.ts'

if (!P.resume.isDraft && !process.argv.includes('--force')) {
  console.log('resume.isDraft is false, so public/resume.pdf is your own file. Not overwriting it (use --force to do it anyway).')
  process.exit(0)
}
const doc = await PDFDocument.create()
doc.setTitle(`${P.name}, résumé`)
doc.setAuthor(P.name)
const [reg, bold] = [await doc.embedFont(StandardFonts.Helvetica), await doc.embedFont(StandardFonts.HelveticaBold)]
const ink = rgb(0.1, 0.13, 0.24), soft = rgb(0.33, 0.37, 0.48), accent = rgb(0.64, 0.34, 0.1), blue = rgb(0.15, 0.33, 0.81), rule = rgb(0.86, 0.83, 0.78)
const [W, H, M] = [595.28, 841.89, 36]
let page = doc.addPage([W, H])
let y = H - M
// Standard PDF fonts only cover Latin-1; swap the few characters outside it.
const clean = (s) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/–/g, '-').replace(/→/g, 'to').replace(/[^\x20-\xff]/g, '')
const lines = (t, f, s, w) => {
  const out = []
  let l = ''
  for (const word of clean(t).split(' ')) {
    if (l && f.widthOfTextAtSize(`${l} ${word}`, s) > w) { out.push(l); l = word } else l = l ? `${l} ${word}` : word
  }
  return [...out, l]
}
const need = (h) => { if (y - h < M - 12) { page = doc.addPage([W, H]); y = H - M } }
const text = (t, { f = reg, s = 9.2, c = ink, x = M, w = W - M - x, lh = 1.32 } = {}) => {
  for (const l of lines(t, f, s, w)) { need(s * lh); y -= s * lh; page.drawText(l, { x, y, size: s, font: f, color: c }) }
}
const link = (t, url, x) => {
  const w = reg.widthOfTextAtSize(t, 9.6)
  page.drawText(t, { x, y, size: 9.6, font: reg, color: blue })
  const a = doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x, y - 2, x + w, y + 10], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) } }))
  const cur = page.node.get(PDFName.of('Annots'))
  if (cur) cur.push(a)
  else page.node.set(PDFName.of('Annots'), doc.context.obj([a]))
  return x + w + 16
}
const head = (t) => { need(60); y -= 10; text(t, { f: bold, s: 11.5, c: accent }); y -= 4; page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.7, color: rule }); y -= 3 }

text(P.name, { f: bold, s: 25, lh: 1 })
text(P.title, { s: 12, c: soft, lh: 1.6 })
y -= 14
let x = link(P.email, `mailto:${P.email}`, M)
x = link(P.social.github.replace('https://', ''), P.social.github, x)
link('LinkedIn', P.social.linkedin, x)
y -= 5
text(P.intro, { lh: 1.35 })

head('Education')
for (const e of P.education) { need(34); text(`${e.institution}, ${e.period}`, { f: bold, s: 10.4 }); text(`${e.degree}${e.detail ? `. ${e.detail}` : ''}`, { c: soft }); y -= 3 }
head('Experience')
for (const e of P.experience) { need(40); text(`${e.role}, ${e.company}${e.period ? ` (${e.period})` : ''}`, { f: bold, s: 10.4 }); text(e.summary, { c: soft }); y -= 3 }
head('Selected projects')
for (const p of P.projects.filter((q) => q.featured).slice(0, 6)) {
  need(46)
  text(p.title, { f: bold, s: 10.4 })
  text(p.summary, { c: soft })
  text(`Built with ${p.tech.join(', ')}`, { s: 8.4, c: soft })
  y -= 4
}
head('Skills')
for (const g of P.skills) text(`${g.label}: ${g.skills.join(', ')}`)
head('Certificates')
for (const issuer of new Set(P.certifications.map((c) => c.issuer))) text(`${issuer}: ${P.certifications.filter((c) => c.issuer === issuer).map((c) => c.title).join(', ')}`)

writeFileSync(new URL('../public/resume.pdf', import.meta.url), await doc.save())
console.log(`public/resume.pdf written, ${doc.getPageCount()} page(s), ${Math.round(y - M)}pt free on the last`)
