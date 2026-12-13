import { useRef, useState } from 'react'
import { Check, ImagePlus, Images, Trash2, Upload, X } from 'lucide-react'
import { imageLibrary } from '../data/imageLibrary'

const MAX_MB = 5

// Cover image for the tournament: upload your own (click or drag and drop) or pick from the library.
// Uploads stay in the browser as a data URL; nothing is sent anywhere.
export function ImagePicker({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const [library, setLibrary] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const file = useRef<HTMLInputElement>(null)

  const read = (f: File | undefined) => {
    if (!f) return
    if (!f.type.startsWith('image/')) return setError('That file is not an image. Use a JPG, PNG or WebP.')
    if (f.size > MAX_MB * 1024 * 1024) return setError(`That image is over ${MAX_MB} MB. Try a smaller one.`)
    setError('')
    const r = new FileReader()
    r.onload = () => { onChange(r.result as string); setLibrary(false) }
    r.readAsDataURL(f)
  }
  const browse = () => file.current?.click()

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-semibold">Cover image</span>
        <span className="text-[13px] text-ink-faint">Shown on the booking page and in the app</span>
      </div>
      <input ref={file} type="file" accept="image/*" className="hidden" onChange={e => { read(e.target.files?.[0]); e.target.value = '' }} />

      {value ? (
        <div className="group relative aspect-[16/7] overflow-hidden rounded-xl bg-white">
          <img src={value} alt="Tournament cover" className="h-full w-full object-cover" />
          <div className="absolute bottom-3 right-3 flex gap-2">
            <OverlayButton onClick={browse}><Upload size={16} /> Upload</OverlayButton>
            <OverlayButton onClick={() => setLibrary(true)}><Images size={16} /> Library</OverlayButton>
            <OverlayButton onClick={() => { onChange(null); setLibrary(false) }} label="Remove image"><Trash2 size={16} /></OverlayButton>
          </div>
        </div>
      ) : (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); read(e.dataTransfer.files[0]) }}
          className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${dragging ? 'border-brand-500 bg-brand-50' : 'border-line bg-white'}`}>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-600"><ImagePlus size={22} /></span>
          <div>
            <p className="font-semibold">{dragging ? 'Drop to upload' : 'Drag an image here'}</p>
            <p className="text-[13px] text-ink-soft">JPG, PNG or WebP up to {MAX_MB} MB. Wide images (16:9) look best.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={browse} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold hover:bg-canvas"><Upload size={16} /> Upload image</button>
            <button type="button" onClick={() => setLibrary(!library)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold hover:bg-canvas"><Images size={16} /> Choose from library</button>
          </div>
        </div>
      )}
      {error && <p className="mt-1.5 text-[13px] text-red-700" role="alert">{error}</p>}

      {library && (
        <div className="mt-3 rounded-xl bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold">Image library</p>
            <button type="button" onClick={() => setLibrary(false)} aria-label="Close library" className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft hover:bg-canvas"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {imageLibrary.map(img => {
              const selected = value === img.src
              return (
                <button key={img.id} type="button" onClick={() => { onChange(img.src); setLibrary(false); setError('') }} aria-pressed={selected}
                  className={`group text-left`}>
                  <span className={`relative block aspect-video overflow-hidden rounded-lg transition ${selected ? 'ring-2 ring-brand-500' : 'group-hover:ring-2 group-hover:ring-line'}`}>
                    <img src={img.src} alt="" className="h-full w-full object-cover" />
                    {selected && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-white"><Check size={14} /></span>}
                  </span>
                  <span className="mt-1 block text-[13px] text-ink-soft">{img.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

const OverlayButton = ({ onClick, children, label }: { onClick: () => void; children: React.ReactNode; label?: string }) => (
  <button type="button" onClick={onClick} aria-label={label}
    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/95 px-3 text-sm font-semibold text-ink shadow-sm backdrop-blur hover:bg-white">
    {children}
  </button>
)
