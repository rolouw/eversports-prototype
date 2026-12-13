import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CircleHelp, X } from 'lucide-react'

// "What is this?" style link to a Help Center article (public/help). It opens the article in a new
// tab so the draft stays put. Where new tabs are blocked, the article opens in a panel over the
// wizard instead, so the draft is never lost. Embedded app browsers (Electron based, such as the
// Claude desktop app's preview) accept the new tab but load it in place of the page, which the page
// cannot detect afterwards, so those go straight to the panel.
const embedded = /Electron|Claude\//.test(navigator.userAgent)

export function HelpLink({ article, children, className = '' }: { article: string; children: ReactNode; className?: string }) {
  const href = `${import.meta.env.BASE_URL}help/${article}`
  const [panel, setPanel] = useState(false)

  const open = (e: React.MouseEvent) => {
    e.preventDefault()
    if (embedded) { setPanel(true); return }
    const w = window.open(href, '_blank')
    if (w) w.opener = null
    else setPanel(true)
  }

  return (
    <>
      <a href={href} target="_blank" rel="noopener" onClick={open}
        className={`inline-flex items-center gap-1 text-[13px] font-medium text-brand-600 underline-offset-2 hover:underline ${className}`}>
        <CircleHelp size={14} /> {children}
      </a>
      {panel && <HelpPanel href={href} onClose={() => setPanel(false)} />}
    </>
  )
}

function HelpPanel({ href, onClose }: { href: string; onClose: () => void }) {
  // Escape closes the panel only, not the wizard behind it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    addEventListener('keydown', onKey, true)
    return () => removeEventListener('keydown', onKey, true)
  }, [onClose])

  return createPortal(
    <div className="fixed inset-0 z-[100] flex justify-end bg-ink/30" onClick={e => { e.stopPropagation(); onClose() }}>
      <div role="dialog" aria-modal="true" aria-label="Help Center article" onClick={e => e.stopPropagation()}
        className="anim-in-next flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
          <span className="text-sm font-semibold text-ink-soft">Help Center</span>
          <div className="flex items-center gap-1">
            <button type="button" onClick={onClose} autoFocus aria-label="Close help"
              className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-canvas hover:text-ink"><X size={20} /></button>
          </div>
        </div>
        <iframe src={href} title="Help Center article" className="min-h-0 w-full flex-1" />
      </div>
    </div>,
    document.body,
  )
}
