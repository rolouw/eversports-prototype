import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Check, FilePlus2, History, LayoutTemplate } from 'lucide-react'
import { HelpLink } from '../../components/HelpLink'
import { courtsFor, entrantUnit, formatsFor, matchLengthLabel, rulesFor, sportDefaults, sports, sportName } from '../../lib/sports'
import { SportIcon } from '../../components/SportIcon'
import type { Draft, FormatId } from '../../lib/types'
import { formats } from '../../lib/formats'
import { venue } from '../../data/venue'
import { sampleTournaments } from '../../data/tournaments'
import { blankDraft, defaultDraft, draftFrom, templates } from './defaults'
import { Field, Input, MoneyInput, Select, Stepper, Tabs, Toggle, fieldFocus } from '../../components/ui'
import { DatePicker, formatDate } from '../../components/DatePicker'
import { TimePicker } from '../../components/TimePicker'
import { estimate, toMin, toTime } from '../../lib/feasibility'
import { daysBetween, regDates } from '../../lib/registration'
import { hm } from './Summary'
import { ImagePicker } from '../../components/ImagePicker'

const today = new Date().toLocaleDateString('sv') // YYYY-MM-DD, local time

export type StepProps = { d: Draft; set: (p: Partial<Draft>) => void }

const H = ({ title, text }: { title: string; text: string }) => (
  <div className="mb-6"><h2 className="text-2xl font-bold">{title}</h2><p className="text-ink-soft">{text}</p></div>
)

export type StartPhase = 'sport' | 'start'
export type PhaseMove = 'none' | 'next' | 'back'

// Start is two screens: the sport question alone, then "How do you want to start?".
// Picking a sport slides the first out and the second in. The wizard owns the phase so its
// Back and Continue buttons can move between the two.
export function StartStep({ d, set, phase, move, onPhase }: StepProps & { phase: StartPhase; move: PhaseMove; onPhase: (p: StartPhase, move: PhaseMove) => void }) {
  const [leaving, setLeaving] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const go = (p: StartPhase, m: PhaseMove) => {
    setLeaving(true)
    timer.current = window.setTimeout(() => { setLeaving(false); onPhase(p, m) }, 200)
  }

  const sport = d.sport ? sportName(d.sport).toLowerCase() : ''
  const offered = templates.filter(t => t.sport === d.sport)
  const past = sampleTournaments.filter(t => t.status === 'finished' && t.sport === d.sport)
  const anim = leaving ? 'anim-out' : move === 'next' ? 'anim-in-next' : move === 'back' ? 'anim-in-back' : ''

  if (phase === 'sport' || !d.sport) return (
    <div key="sport" className={anim}>
      <H title="What tournament do you want to run?" text="Pick the sport first. We tailor the next questions to it." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {sports.map(sp => {
          const on = d.sport === sp.id
          return (
            <button key={sp.id} type="button" disabled={leaving} aria-pressed={on}
              onClick={() => { set({ ...sportDefaults(sp.id, d), ...(sp.id !== d.sport ? { startFrom: null } : {}) }); go('start', 'next') }}
              className={`relative rounded-xl border p-4 text-left transition ${on ? 'border-brand-500 bg-white ring-1 ring-inset ring-brand-500' : 'border-line bg-white hover:border-ink-faint'}`}>
              {on && <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-white"><Check size={12} /></span>}
              <SportIcon sport={sp.id} className="mb-2 text-brand-600" />
              <p className="text-lg font-bold">{sp.name}</p>
            </button>
          )
        })}
      </div>
    </div>
  )

  // One flat screen, no nested choice: every option is a concrete starting point, and only one
  // can be selected. Nothing is preselected; Continue waits for a choice.
  const sel = 'border-brand-500 ring-1 ring-inset ring-brand-500 bg-brand-50'
  const idle = 'border-line bg-white hover:border-ink-faint'
  const shown = showAll ? past : past.slice(0, 3)
  return (
    <div key="start" className={anim}>
      <button type="button" onClick={() => go('sport', 'back')}
        className="mb-5 inline-flex h-8 items-center gap-2 rounded-full bg-brand-700 pl-2.5 pr-3 text-sm font-semibold text-white hover:bg-brand-600">
        <SportIcon sport={d.sport} size={18} /> {sportName(d.sport)}
        <span className="font-normal text-white/80 underline underline-offset-2">Change</span>
      </button>
      <H title="How do you want to start?" text="Pick a template, run a past tournament again, or start from scratch." />
      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-3xl bg-white p-4">
          <h3 className="mb-3 flex items-start gap-2 text-lg font-bold leading-snug text-ink"><LayoutTemplate size={20} className="mt-0.5 shrink-0 text-brand-600" /> {sportName(d.sport)} templates</h3>
          <div className="space-y-2">
            {offered.map(t => {
              const on = d.startFrom === 'template' && d.name === t.patch.name
              return (
                <button key={t.id} type="button" aria-pressed={on}
                  onClick={() => set({ ...t.patch, ...sportDefaults(t.sport, { ...d, ...t.patch }, t.patch.play), startFrom: 'template', templateId: t.id, descriptionAuto: true,
                    regLead: defaultDraft.regLead, ...regDates(d.date, defaultDraft.regLead) })}
                  className={`block w-full rounded-xl border p-3 text-left transition ${on ? sel : idle}`}>
                  <p className="font-semibold">{t.title}</p><p className="text-sm text-ink-soft">{t.text}</p>
                </button>
              )
            })}
            {offered.length === 0 && <p className="rounded-lg bg-canvas p-3 text-sm text-ink-soft">No {sport} templates yet.</p>}
          </div>
          {offered.length > 0 && (
            <HelpLink article={`tournament-templates.html#${d.sport}`} className="mt-3">What's the difference?</HelpLink>
          )}
        </section>
        <section className="rounded-3xl bg-white p-4">
          <h3 className="mb-3 flex items-start gap-2 text-lg font-bold leading-snug text-ink"><History size={20} className="mt-0.5 shrink-0 text-brand-600" /> Run one again</h3>
          <div className="space-y-2">
            {shown.map(t => {
              const on = d.startFrom === 'duplicate' && d.name === draftFrom(t, true).name
              return (
                <button key={t.id} type="button" aria-pressed={on}
                  onClick={() => {
                    const copy = draftFrom(t, true)
                    const date = d.date || copy.date
                    set({ ...copy, date, ...regDates(date, copy.regLead), image: d.image ?? copy.image })
                  }}
                  className={`block w-full rounded-xl border p-3 text-left transition ${on ? sel : idle}`}>
                  <p className="font-semibold">{t.name}</p><p className="text-sm text-ink-soft">{formatDate(t.date)} · {t.entries} {t.unit}</p>
                </button>
              )
            })}
            {past.length === 0 && <p className="rounded-lg bg-canvas p-3 text-sm text-ink-soft">No past {sport} tournaments yet.</p>}
          </div>
          {past.length > 3 && (
            <button type="button" onClick={() => setShowAll(v => !v)} className="mt-3 text-sm font-medium text-brand-600 hover:underline">
              {showAll ? 'Show fewer' : `Show all ${past.length}`}
            </button>
          )}
        </section>
        <section className="rounded-3xl bg-white p-4">
          <h3 className="mb-3 flex items-start gap-2 text-lg font-bold leading-snug text-ink"><FilePlus2 size={20} className="mt-0.5 shrink-0 text-brand-600" /> Start from scratch</h3>
          <button type="button" aria-pressed={d.startFrom === 'blank'} onClick={() => d.startFrom !== 'blank' && set({ ...blankDraft(d.sport!), image: null })}
            className={`block w-full rounded-xl border p-3 text-left transition ${d.startFrom === 'blank' ? sel : idle}`}>
            <p className="font-semibold">Blank tournament</p><p className="text-sm text-ink-soft">Set everything yourself, step by step</p>
          </button>
        </section>
      </div>
    </div>
  )
}

export function BasicsStep({ d, set }: StepProps) {
  return (
    <div className="space-y-5">
      <H title="The basics" text="What players see first." />
      <Field label="Tournament name"><Input value={d.name} placeholder="e.g. Friday Night Americano" onChange={e => set({ name: e.target.value })} /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Date"><DatePicker value={d.date} min={today} onChange={v => set({ date: v, ...regDates(v, d.regLead) })} marked={[...new Set(venue.bookings.filter(b => courtsFor(d.sport).some(c => c.id === b.courtId)).map(b => b.date))]} markedLabel="Courts already booked" /></Field>
        <Field label="Starts"><TimePicker value={d.start}
          onChange={v => set(d.start && d.end ? { start: v, end: toTime(Math.min(toMin(v) + toMin(d.end) - toMin(d.start), 23 * 60 + 59)) } : { start: v })} /></Field>
        <Field label="Ends"><TimePicker value={d.end} onChange={v => set({ end: v })} /></Field>
      </div>
      <Field label="Description" hint={d.descriptionAuto ? 'Written from your template. It follows the format you pick, until you edit it.' : 'Optional. Prizes, dress code, what to bring.'}>
        <textarea value={d.description} onChange={e => set({ description: e.target.value, descriptionAuto: false })} rows={d.description ? 14 : 4} className={`w-full rounded-lg border border-line bg-white p-3 text-base ${fieldFocus}`} />
      </Field>
      <ImagePicker value={d.image} onChange={v => set({ image: v })} />
    </div>
  )
}

export function FormatStep({ d, set }: StepProps) {
  const rules = rulesFor(d)
  const unit = entrantUnit(d)
  const Unit = unit === 'pairs' ? 'Pairs' : 'Players'
  const bracketUnit = d.play === 'doubles' ? 'pairs' : 'players'
  const facts = (id: FormatId) => {
    const f = formats[id]
    return `${f.bestFor} · ${f.range[0]} to ${f.range[1]} ${f.kind === 'rotating' ? 'players' : bracketUnit} · ${f.typical}`
  }
  const describe = (id: FormatId) => (bracketUnit === 'pairs' && formats[id].oneLinerPairs) || formats[id].oneLiner
  // Once a format is picked the cards collapse into one bar, so the numbers below are not missed.
  // "Change" brings all the cards back (and hides the numbers until a card is clicked again).
  const [choosing, setChoosing] = useState(!d.format)
  const picked = !choosing && d.format ? d.format : null
  // Keep keyboard focus in place: on the bar after picking, on the selected card after Change.
  const bar = useRef<HTMLButtonElement>(null)
  const cards = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    const el = choosing ? cards.current?.querySelector<HTMLElement>('[aria-pressed="true"]') : bar.current
    el?.focus({ preventScroll: true })
  }, [choosing])
  // The cards (or the bar) fade out briefly before the other appears, so the switch is not abrupt.
  const [leaving, setLeaving] = useState(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const toggle = (open: boolean) => {
    setLeaving(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => { setLeaving(false); moved.current = true; setChoosing(open) }, 140)
  }
  const out = leaving ? 'format-out' : 'format-in'
  return (
    <div className="space-y-6">
      {picked
        ? <H title="Set up your format" text="The estimate on the right updates as you change the numbers." />
        : <H title="Choose a format" text="Pick one to set the number of players and matches next." />}
      {rules.play.length > 1 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Singles or doubles?</p>
          <Tabs label="Singles or doubles" value={d.play} onChange={p => set(sportDefaults(d.sport ?? 'padel', d, p))}
            options={rules.play.map(p => ({ id: p, label: p === 'singles' ? 'Singles' : 'Doubles' }))} />
        </div>
      )}
      {picked ? (
        <div className={out}>
          <button ref={bar} type="button" onClick={() => toggle(true)}
            className="flex w-full items-center gap-4 rounded-xl bg-brand-700 px-4 py-3.5 text-left text-white hover:bg-brand-600">
            <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
              <span className="text-lg font-bold">{formats[picked].name}</span>
              <span className="text-sm text-white/80">{facts(picked)}</span>
            </span>
            <span className="shrink-0 text-sm text-white/80 underline underline-offset-2">Change</span>
          </button>
          {/* A reminder of how the format works while setting its numbers. */}
          <p className="mt-3 text-ink-soft">{describe(picked)}</p>
        </div>
      ) : (
        <div ref={cards} className={`${out} grid gap-3 sm:grid-cols-2`}>
          {formatsFor(d.play).map(id => {
            const f = formats[id]
            return (
              <button key={id} type="button" aria-pressed={d.format === id} onClick={() => { set({ format: id }); toggle(false) }}
                className={`flex flex-col rounded-xl border p-4 text-left ${d.format === id ? 'border-brand-500 bg-white ring-1 ring-inset ring-brand-500' : 'border-line bg-white hover:border-ink-faint'}`}>
                <p className="text-lg font-bold">{f.name}</p>
                <p className="mt-1 flex-1 text-sm text-ink-soft">{describe(id)}</p>
                <p className="mt-3 text-[13px] font-semibold text-ink-soft">{facts(id)}</p>
              </button>
            )
          })}
        </div>
      )}
      {/* The numbers depend on the format, so they wait until one is picked. */}
      {!picked ? null : picked === 'americano' || picked === 'mexicano' ? (
        <div className="format-in format-in-2 grid gap-5 sm:grid-cols-3">
          <Field label="Players" hint="Multiples of 4 work best"><Stepper value={d.players} min={4} max={48} onChange={v => set({ players: v })} /></Field>
          <Field label="Rounds"><Stepper value={d.rounds} min={1} max={15} onChange={v => set({ rounds: v })} /></Field>
          <div>
            <Field label="Points per match"><Select value={d.pointsPerMatch} onChange={e => set({ pointsPerMatch: +e.target.value })}>{rules.points.map(n => <option key={n} value={n}>{n} points</option>)}</Select></Field>
            <HelpLink article="points-per-match.html" className="mt-1.5">What is this?</HelpLink>
          </div>
        </div>
      ) : (
        <div className="format-in format-in-2 grid gap-5 sm:grid-cols-2">
          <Field label={Unit}><Stepper value={d.teams} min={4} max={32} onChange={v => set({ teams: v })} /></Field>
          <Field label="Match length"><Select value={d.matchLength} onChange={e => set({ matchLength: e.target.value })}>
            {rules.matchLengths.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}</Select></Field>
          {picked === 'groups_ko' && <>
            <Field label={`${Unit} per group`}><Stepper value={d.groupSize} min={3} max={6} onChange={v => set({ groupSize: v })} /></Field>
            <Field label="Advance per group"><Stepper value={d.advancePerGroup} min={1} max={2} onChange={v => set({ advancePerGroup: v })} /></Field>
          </>}
        </div>
      )}
      {picked && (
        // Standard rules for the format, on by default. Editable; switching them off hides them from players.
        <section className="format-in format-in-3 rounded-2xl bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">Rules</h3>
              <p className="text-sm text-ink-soft">Shown to players on the tournament page.</p>
            </div>
            <Toggle checked={d.showRules} onChange={v => set({ showRules: v })} label={d.showRules ? 'Show rules' : 'Rules hidden'} labelFirst />
          </div>
          {d.showRules ? (
            <div className="mt-4">
              <textarea aria-label="Rules" value={d.rules} rows={Math.max(6, d.rules.split('\n').length + 1)}
                onChange={e => set({ rules: e.target.value, rulesAuto: false })}
                className={`w-full rounded-lg border border-line bg-white p-3 text-[15px] leading-relaxed ${fieldFocus}`} />
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <span className="text-ink-soft">{d.rulesAuto ? `Our standard ${formats[picked].name} rules. Edit them to match your club.` : 'Edited by you.'}</span>
                {!d.rulesAuto && (
                  <button type="button" onClick={() => set({ rulesAuto: true })} className="font-semibold text-brand-600 hover:text-brand-700">
                    Reset to standard rules
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-4 rounded-lg bg-canvas p-3 text-sm text-ink-soft">Players will not see any rules. Switch this on to show them.</p>
          )}
        </section>
      )}
    </div>
  )
}

export function PlayersStep({ d, set }: StepProps) {
  const toggleGroup = (g: string) => set({ customerGroups: d.customerGroups.includes(g) ? d.customerGroups.filter(x => x !== g) : [...d.customerGroups, g] })
  return (
    <div className="space-y-5">
      <H title="Who can join?" text="Keep games fair and the right people in." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Lowest level"><Select value={d.levelMin} onChange={e => set({ levelMin: e.target.value })}>{venue.levels.map(l => <option key={l}>{l}</option>)}</Select></Field>
        <Field label="Highest level"><Select value={d.levelMax} onChange={e => set({ levelMax: e.target.value })}>{venue.levels.map(l => <option key={l}>{l}</option>)}</Select></Field>
      </div>
      {/* Same grid as the levels, so this field is exactly one column wide. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Gender"><Select value={d.gender} onChange={e => set({ gender: e.target.value as Draft['gender'] })}>
        <option value="open">Open to everyone</option>{d.play === 'doubles' && <option value="mixed">Mixed pairs</option>}<option value="men">Men</option><option value="women">Women</option></Select></Field>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Only for these customer groups <span className="font-normal text-ink-soft">(optional)</span></p>
        <div className="flex flex-wrap gap-2">{venue.customerGroups.map(g => (
          <button key={g} type="button" onClick={() => toggleGroup(g)} className={`h-10 rounded-full border px-4 text-sm font-semibold ${d.customerGroups.includes(g) ? 'border-brand-500 ring-1 ring-inset ring-brand-500 bg-brand-50 text-brand-700' : 'border-line bg-white'}`}>{g}</button>
        ))}</div>
      </div>
      <Toggle checked={d.waitlist} onChange={v => set({ waitlist: v })} label="Open a waitlist when full" />
    </div>
  )
}

export function CourtsStep({ d, set }: StepProps) {
  const toggle = (id: string) => set({ courtIds: d.courtIds.includes(id) ? d.courtIds.filter(x => x !== id) : [...d.courtIds, id] })
  return (
    <div className="space-y-5">
      <H title="Courts" text="We block these in your calendar once you publish." />
      <div className="grid gap-3 sm:grid-cols-2">
        {courtsFor(d.sport).map(c => {
          const busy = venue.bookings.filter(b => b.courtId === c.id && b.date === d.date)
          return (
            <button key={c.id} type="button" onClick={() => toggle(c.id)}
              aria-pressed={d.courtIds.includes(c.id)}
              className={`relative flex flex-col items-start justify-start rounded-xl border p-4 pr-10 text-left ${d.courtIds.includes(c.id) ? 'border-brand-500 bg-white ring-1 ring-inset ring-brand-500' : 'border-line bg-white hover:border-ink-faint'}`}>
              {/* Same check as the selected sport card on Start. */}
              {d.courtIds.includes(c.id) && <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-white"><Check size={12} /></span>}
              <p className="text-lg font-bold">{c.name}</p>
              <p className="text-sm capitalize text-ink-soft">{c.type}</p>
              {busy.map(b => <p key={b.start} className="mt-2 text-[13px] text-amber-700">Booked {b.start} to {b.end}: {b.label}</p>)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function RegistrationStep({ d, set }: StepProps) {
  // Picking a date by hand sets a new gap, which is then kept if the tournament moves again.
  const pickReg = (k: 'opens' | 'closes', v: string) => set({
    [k === 'opens' ? 'regOpens' : 'regCloses']: v,
    ...(d.regLead && d.date ? { regLead: { ...d.regLead, [k]: daysBetween(v, d.date), copied: false } } : {}),
  })
  // On a copy, say where the dates come from, or why one differs from last time.
  const copiedHint = (k: 'opens' | 'closes', v: string) => {
    if (!d.regLead?.copied || !d.date || !v) return undefined
    const n = d.regLead[k], days = (x: number) => `${x} day${x === 1 ? '' : 's'} before`
    return daysBetween(v, d.date) === n ? `${days(n)}, same as last time.` : `Last time it was ${days(n)}. That has passed, so we set today.`
  }
  return (
    <div className="space-y-5">
      <H title="Registration and price" text="Players pay online when they sign up, through your existing payment settings." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Registration opens" hint={copiedHint('opens', d.regOpens)}><DatePicker value={d.regOpens} min={today} max={d.date} event={d.date} onChange={v => pickReg('opens', v)} /></Field>
        <Field label="Registration closes" hint={copiedHint('closes', d.regCloses) ?? 'We suggest 2 days before, so you can make the draw.'}><DatePicker value={d.regCloses} min={d.regOpens} max={d.date} event={d.date} onChange={v => pickReg('closes', v)} /></Field>
        <Field label="Entry fee per player"><MoneyInput value={d.price ?? ''} onChange={e => set({ price: e.target.value === '' ? null : +e.target.value })} /></Field>
        <Field label="Member price" hint="Leave empty for no discount"><MoneyInput value={d.memberPrice ?? ''} onChange={e => set({ memberPrice: e.target.value === '' ? null : +e.target.value })} /></Field>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Toggle checked={d.autoCancel} onChange={v => set({ autoCancel: v })} label="Cancel automatically if fewer than" />
        <Stepper value={d.minEntries} min={2} max={48} disabled={!d.autoCancel} onChange={v => set({ minEntries: v })} />
        <span className={d.autoCancel ? 'text-ink-soft' : 'text-ink-faint'}>{entrantUnit(d)} sign up</span>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Visibility</legend>
        <div className="space-y-2">
          {([['public', 'Public: bookable in the app and widget'], ['internal', 'Hidden: add players yourself']] as const).map(([v, label]) => (
            <label key={v} className="flex w-fit cursor-pointer items-center gap-3 py-1">
              <input type="radio" name="visibility" value={v} checked={d.visibility === v} onChange={() => set({ visibility: v })}
                className="h-5 w-5 cursor-pointer accent-brand-600" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

// `first`: earliest step this wizard shows. Rows for skipped steps (e.g. Sport when editing) have no Edit link.
export function ReviewStep({ d, set, go, editing, first = 0 }: StepProps & { go: (i: number) => void; editing?: boolean; first?: number }) {
  const f = d.format ? formats[d.format] : null
  // Only when the estimate says the event runs past the end time: suggest an end time that fits,
  // rounded up to the next 5 minutes. Past midnight there is no end time to suggest.
  const e = estimate(d)
  const over = e.minutes - e.available
  const needed = Math.ceil((toMin(d.start) + e.minutes) / 5) * 5
  const suggestEnd = needed < 24 * 60 ? toTime(needed) : null
  const rows: [string, string, number][] = [
    ['Sport', `${sportName(d.sport)}, ${d.play}`, 0],
    ['Name', d.name || 'Untitled tournament', 1],
    ['When', `${formatDate(d.date)} · ${d.start} to ${d.end}`, 1],
    ['Courts', venue.courts.filter(c => d.courtIds.includes(c.id)).map(c => c.name).join(', ') || 'None', 2],
    ['Format', !f ? 'Not chosen yet' : f.kind === 'rotating' ? `${f.name}, ${d.players} players, ${d.rounds} rounds, ${d.pointsPerMatch} points`
      : `${f.name}, ${d.teams} ${entrantUnit(d)}${d.format === 'groups_ko' ? `, groups of ${d.groupSize}, top ${d.advancePerGroup} advance` : ''}, ${matchLengthLabel(d).toLowerCase()}`, 3],
    ['Rules', !d.showRules ? 'Hidden from players' : d.rulesAuto ? `Standard ${f?.name ?? ''} rules, shown to players` : 'Your own rules, shown to players', 3],
    ['Who', `${d.levelMin} to ${d.levelMax}, ${d.gender}${d.customerGroups.length ? `, ${d.customerGroups.join(', ')}` : ''}`, 4],
    ['Registration', `${formatDate(d.regOpens)} to ${formatDate(d.regCloses)} · ${d.price != null ? `€${d.price}` : 'no fee set'}${d.memberPrice != null ? ` (members €${d.memberPrice})` : ''}`, 5],
    ['Visibility', d.visibility === 'public' ? 'Public: bookable in the app and widget' : 'Hidden: you add players yourself', 5],
  ]
  return (
    <div>
      {editing
        ? <H title="Review changes" text="Registered players are told about changes to time, courts or price." />
        : <H title="Review and publish" text={d.regOpens > today ? `Players can sign up from ${formatDate(d.regOpens)}.` : 'Players can sign up as soon as you publish.'} />}
      <div className="divide-y divide-line rounded-2xl bg-white px-6">
        <div className="flex items-start justify-between gap-4 py-4">
          <div className="min-w-0">
            <p className="mb-2 text-sm text-ink-soft">Cover image</p>
            {d.image
              ? <img src={d.image} alt="" className="aspect-[16/7] w-64 rounded-lg object-cover" />
              : <p className="font-medium">None. Players see a plain card.</p>}
          </div>
          <button type="button" onClick={() => go(1)} className="text-sm font-semibold text-brand-600">Edit</button>
        </div>
        {rows.map(([k, v, i]) => (
          <div key={k} className="flex items-start justify-between gap-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-ink-soft">{k}</p><p className="font-medium">{v}</p>
              {k === 'When' && over > 0 && d.courtIds.length > 0 && (
                <div role="alert" className="mt-3 flex items-start gap-2.5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Runs about {hm(over)} over your time slot</p>
                    {suggestEnd
                      ? <>
                          <p>Adjust the end time to {suggestEnd} so every match fits.</p>
                          <button type="button" onClick={() => set({ end: suggestEnd })} className="mt-1.5 font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700">Change end time to {suggestEnd}</button>
                        </>
                      : <p>It would end after midnight. Shorten the format or add courts.</p>}
                  </div>
                </div>
              )}
            </div>
            {i >= first && <button type="button" onClick={() => go(i)} className="text-sm font-semibold text-brand-600">Edit</button>}
          </div>
        ))}
      </div>
    </div>
  )
}
