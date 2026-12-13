import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Link2, X } from 'lucide-react'
import { FacebookIcon, InstagramIcon } from '../../components/SocialIcons'
import type { Draft, Tournament } from '../../lib/types'
import { defaultDraft, draftFrom } from './defaults'
import { Summary } from './Summary'
import { templates } from './defaults'
import { templateDescription } from '../../lib/description'
import { defaultRules } from '../../lib/rules'
import { BasicsStep, CourtsStep, FormatStep, PlayersStep, RegistrationStep, ReviewStep, StartStep, type PhaseMove, type StartPhase } from './steps'
import { Button } from '../../components/ui'
import { formatDate } from '../../components/DatePicker'

// When and where first (Basics, Courts): the format numbers and the estimate depend on both.
const steps = ['Start', 'Basics', 'Courts', 'Format', 'Players', 'Registration', 'Review']

/** create: new from scratch. again: new, prefilled from a past one. manage: edit an existing one
 *  (`draft` holds the full setup of a tournament saved earlier in this session). */
export type WizardMode = { kind: 'create' } | { kind: 'again'; t: Tournament } | { kind: 'manage'; t: Tournament; draft?: Draft }

/** 'draft': keep for later. 'publish': publish a new one, or save changes to a live one. */
export type SaveKind = 'draft' | 'publish'

// Task 1b: the scored part. Opens as a modal over the Tournaments list.
// Top = step progress, centre = step, right = live estimate.
export function SetupWizard({ mode, onClose, onSave }: { mode: WizardMode; onClose: () => void; onSave: (d: Draft, kind: SaveKind) => void }) {
  // Editing something already published. A saved draft opened again behaves like a new one.
  const editing = mode.kind === 'manage' && mode.t.status !== 'draft'
  const first = mode.kind === 'create' ? 0 : 1 // Start step is skipped when editing
  const [d, setD] = useState<Draft>(() =>
    mode.kind === 'create' ? defaultDraft : mode.kind === 'manage' && mode.draft ? mode.draft : draftFrom(mode.t, mode.kind === 'again'))
  const initial = useRef(d)
  const [i, setI] = useState(first)
  // Furthest step the user has reached. The summary only shows what they have decided so far.
  const [reached, setReached] = useState(first)
  useEffect(() => setReached(r => Math.max(r, i)), [i])
  // Editing or copying a tournament: everything is already decided. A template decides the courts and the format.
  const decided = mode.kind !== 'create' || d.startFrom === 'duplicate' ? 6 : Math.max(reached, d.startFrom === 'template' ? 3 : 0)
  const [done, setDone] = useState(false)
  const [confirming, setConfirming] = useState(false)
  // Start step screen: the sport question, then "How do you want to start?".
  const [phase, setPhase] = useState<{ p: StartPhase; move: PhaseMove }>(() => ({ p: d.sport ? 'start' : 'sport', move: 'none' }))
  const set = (p: Partial<Draft>) => setD(prev => ({ ...prev, ...p }))
  // A template's description follows the format and singles/doubles until the manager edits it.
  useEffect(() => {
    const t = d.descriptionAuto && templates.find(x => x.id === d.templateId)
    if (!t) return
    const text = templateDescription(d, t.intro)
    if (text !== d.description) setD(prev => ({ ...prev, description: text }))
  }, [d])
  // Same for the standard rules of the chosen format.
  useEffect(() => {
    if (!d.rulesAuto) return
    const text = defaultRules(d)
    if (text !== d.rules) setD(prev => ({ ...prev, rules: text }))
  }, [d])
  const props = { d, set }

  // Closing with unsaved edits asks first. Nothing changed (or already published): just close.
  const dirty = !done && JSON.stringify(d) !== JSON.stringify(initial.current)
  const requestClose = () => { if (dirty) setConfirming(true); else onClose() }
  const saveDraft = () => { onSave(d, 'draft'); onClose() }
  const saveChanges = () => { onSave(d, 'publish'); onClose() }
  const publish = () => { onSave(d, 'publish'); setDone(true) }

  // Escape closes the confirm first, then the modal. Stop the page behind from scrolling.
  // Every new step (and the second Start screen) begins at the top, not at the old scroll position.
  const scroller = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLElement>(null)
  // Wide screens scroll the form on its own, narrow ones scroll the whole body.
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); form.current?.scrollTo({ top: 0 }) }, [i, phase.p])

  const esc = useRef(() => {})
  esc.current = () => (confirming ? setConfirming(false) : requestClose())
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') esc.current() }
    addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [])

  const visible = steps.slice(first)
  const pos = i - first // 0-based position within the visible steps
  const title = mode.kind === 'manage' ? mode.t.name : 'New tournament'
  // Nothing past Start until a sport is picked.
  // Nothing is preselected on Start: later steps open once a sport and a way to start are chosen.
  // Nothing is preselected on a blank start, so each step waits for its own choices before Continue
  // works, and the stepper will not jump past a step that is still missing something.
  const incomplete = (n: number) => [
    !d.sport || !d.startFrom,                     // Start
    !d.date || !d.start || !d.end,                // Basics
    d.courtIds.length === 0,                      // Courts
    !d.format,                                    // Format
    false,                                        // Players: open to everyone unless narrowed
    !d.regOpens || !d.regCloses || d.price == null, // Registration
    false,                                        // Review
  ][n]
  const blocked = i === 0 ? (phase.p === 'sport' ? !d.sport : !d.startFrom) : incomplete(i)
  const locked = (n: number) => steps.slice(0, n).some((_, k) => incomplete(k))
  // On Start, Back and Continue first move between its two screens.
  const onStartScreen = i === 0 && phase.p === 'start'
  const back = () => (onStartScreen ? setPhase({ p: 'sport', move: 'back' }) : setI(Math.max(first, i - 1)))
  const next = () => (i === 0 && phase.p === 'sport' ? setPhase({ p: 'start', move: 'next' }) : setI(i + 1))

  return (
    <div className="modal-overlay-in fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 md:p-8" onMouseDown={e => { if (e.target === e.currentTarget) requestClose() }}>
      <div role="dialog" aria-modal="true" aria-labelledby="wizard-title"
        className={`modal-in flex max-h-full w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${done ? '' : 'h-full lg:max-h-[860px]'}`}>
        {done ? (
          <div className="relative p-10 text-center md:p-16">
            <CloseButton onClose={onClose} />
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-700"><Check /></div>
            <h2 id="wizard-title" className="text-[32px] font-bold">{editing ? 'Changes saved' : `${d.name || 'Your tournament'} is live`}</h2>
            <p className="mt-2 text-ink-soft">
              {editing ? 'Registered players get an email about anything that changed.' : `Registration opens ${formatDate(d.regOpens)}. Courts are blocked in your calendar.`}
            </p>
            {!editing && <Market />}
            <Button className="mt-6" onClick={onClose}>Back to tournaments</Button>
          </div>
        ) : (
          <>
            <header className="relative bg-white px-6 pb-5 pt-6 md:px-8">
              <CloseButton onClose={requestClose} />
              <h2 id="wizard-title" className="pr-12 text-[28px] font-bold leading-tight">{title}</h2>
              <ol className="mt-5 grid gap-2" style={{ gridTemplateColumns: `repeat(${visible.length}, minmax(0, 1fr))` }}>
                {visible.map((s, n) => {
                  const state = n < pos ? 'done' : n === pos ? 'current' : 'todo'
                  return (
                    <li key={s}>
                      <button type="button" onClick={() => setI(n + first)} aria-current={state === 'current' ? 'step' : undefined}
                        disabled={locked(n + first)} className="group block w-full text-left disabled:cursor-not-allowed">
                        <span className={`block h-1.5 rounded-full transition ${state === 'todo' ? 'bg-line group-hover:bg-ink-faint' : 'bg-brand-600'}`} />
                        <span className={`mt-1.5 flex items-center gap-1 truncate text-xs ${state === 'current' ? 'font-semibold text-ink' : 'text-ink-faint group-hover:text-ink-soft'}`}>
                          {state === 'done' && <Check size={12} className="shrink-0 text-brand-600" />}{s}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </header>

            {/* Start only asks for the sport and how to begin, so the estimate and summary wait until Basics. */}
            {/* On wide screens the form and the summary each scroll on their own, so the summary stays put. */}
            <div ref={scroller} className={`min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-white to-brand-50 lg:grid lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden ${i > 0 ? 'lg:grid-cols-[minmax(0,1fr)_368px]' : ''}`}>
              <section ref={form} className={`min-w-0 p-6 md:p-8 lg:overflow-y-auto lg:overscroll-contain ${i > 0 ? 'lg:pr-4' : ''}`}>
                {i === 0 && <StartStep {...props} phase={phase.p} move={phase.move} onPhase={(p, move) => setPhase({ p, move })} />}
                {i === 1 && <BasicsStep {...props} />}
                {i === 2 && <CourtsStep {...props} />}
                {i === 3 && <FormatStep {...props} />}
                {i === 4 && <PlayersStep {...props} />}
                {i === 5 && <RegistrationStep {...props} />}
                {i === 6 && <ReviewStep {...props} go={setI} editing={editing} first={first} />}
              </section>
              {i > 0 && (
                <div className="px-6 pb-6 md:px-8 md:pb-8 lg:overflow-y-auto lg:overscroll-contain lg:pl-4 lg:pt-8">
                  <Summary d={d} decided={decided} />
                </div>
              )}
            </div>

            <footer className="flex justify-between bg-white px-6 py-4 md:px-8">
              <Button variant="ghost" onClick={back} disabled={i === first && !onStartScreen}><ArrowLeft size={18} /> Back</Button>
              <div className="flex gap-2">
                {editing
                  ? <Button variant="secondary" onClick={requestClose}>Cancel</Button>
                  : <Button variant="secondary" onClick={saveDraft}>Save draft</Button>}
                {i < steps.length - 1
                  ? (
                    // A disabled button gets no hover events, so the wrapper shows the tooltip.
                    <span className="group relative inline-flex" aria-describedby={blocked ? 'continue-tip' : undefined}>
                      <Button onClick={next} disabled={blocked}>Continue <ArrowRight size={18} /></Button>
                      {blocked && (
                        <span id="continue-tip" role="tooltip"
                          className="pointer-events-none absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-sm font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                          Make a selection in order to continue
                          <span className="absolute -bottom-1 right-6 h-2 w-2 rotate-45 bg-ink" />
                        </span>
                      )}
                    </span>
                  )
                  : <Button onClick={publish}>{editing ? 'Save changes' : 'Publish tournament'}</Button>}
              </div>
            </footer>
          </>
        )}
      </div>

      {confirming && (
        <ConfirmClose editing={editing} onKeep={() => setConfirming(false)} onDiscard={onClose} onSave={editing ? saveChanges : saveDraft} />
      )}
    </div>
  )
}

// After publishing: share buttons. Not built in the prototype; each says what it would do.
function Market() {
  const [note, setNote] = useState('')
  const share = [
    { id: 'instagram', label: 'Instagram', icon: <InstagramIcon />, note: 'In the live product, this opens Instagram with a post ready to go: cover image, name, date and a sign-up link.' },
    { id: 'facebook', label: 'Facebook', icon: <FacebookIcon />, note: 'In the live product, this opens Facebook with a post ready to go: cover image, name, date and a sign-up link.' },
  ]
  const copy = () => {
    navigator.clipboard?.writeText(location.href.split('#')[0]).catch(() => {})
    setNote('Link copied. In the live product, this is the sign-up page for players.')
  }
  const btn = 'inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 font-semibold text-ink hover:border-ink-faint'
  return (
    <section className="mx-auto mt-8 max-w-xl rounded-2xl bg-canvas p-6">
      <h3 className="text-lg font-bold">Market this tournament</h3>
      <p className="mt-1 text-sm text-ink-soft">Share it where your players are, so places fill up.</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {share.map(s => <button key={s.id} type="button" onClick={() => setNote(s.note)} className={btn}>{s.icon}{s.label}</button>)}
        <button type="button" onClick={copy} className={btn}><Link2 size={20} />Copy link</button>
      </div>
      {note && <p role="status" className="mt-3 text-sm text-ink-soft">{note}</p>}
    </section>
  )
}

function ConfirmClose({ editing, onKeep, onDiscard, onSave }: { editing: boolean; onKeep: () => void; onDiscard: () => void; onSave: () => void }) {
  const primary = useRef<HTMLButtonElement>(null)
  useEffect(() => { primary.current?.focus() }, [])
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/30 p-4" onMouseDown={e => { if (e.target === e.currentTarget) onKeep() }}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-text"
        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <CloseButton onClose={onKeep} label="Keep editing" />
        <h3 id="confirm-title" className="pr-10 text-xl font-bold">{editing ? 'Save your changes?' : 'Are you sure you want to quit?'}</h3>
        <p id="confirm-text" className="mt-2 text-ink-soft">
          {editing
            ? 'You changed this tournament. Save the changes, or leave without saving them.'
            : 'You can save this draft and finish it later. If you quit, what you entered is lost.'}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onDiscard} className="text-red-700">{editing ? 'Discard changes' : 'Quit without saving'}</Button>
          <Button ref={primary} onClick={onSave}>{editing ? 'Save changes' : 'Save draft'}</Button>
        </div>
      </div>
    </div>
  )
}

const CloseButton = ({ onClose, label = 'Close' }: { onClose: () => void; label?: string }) => (
  <button type="button" onClick={onClose} aria-label={label}
    className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-canvas hover:text-ink">
    <X size={20} />
  </button>
)
