import { Download, ExternalLink } from 'lucide-react'
import { portfolio as P } from '@/data/portfolio'
import { NeedsInfo } from '@/ui/bits'
import { ResumePaper } from '@/ui/ResumePaper'

export const ResumeActions = () => (
  <>
    <a href={P.resume.path} download={P.resume.fileName} className="btn btn-main"><Download size={17} /> Download PDF</a>
    <a href={P.resume.path} target="_blank" rel="noopener noreferrer" className="btn btn-ghost"><ExternalLink size={16} /> Open in new tab</a>
    {P.resume.isDraft && <NeedsInfo>Generated from this site, swap in your own</NeedsInfo>}
  </>
)

export function ResumeSection({ framed }: { framed: boolean }) {
  if (framed && navigator.pdfViewerEnabled) return <iframe src={`${P.resume.path}#toolbar=0&navpanes=0&view=FitH`} title={`${P.name} résumé`} className="size-full border-0 bg-[#fbf8f2]" />
  return (
    <div className="@container h-full scroll-soft bg-[#fbf8f2]">
      {!framed && <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 bg-night/95 p-3"><ResumeActions /></div>}
      <ResumePaper />
    </div>
  )
}
