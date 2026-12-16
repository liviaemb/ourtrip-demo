import { formatMinor, parseMinor } from '../services/monetary-input'
import { useState, type ReactNode } from 'react'
import { Empty, Modal, Options, PageHeading } from '../components/ui'
import { useTrip } from '../hooks/useTrip'
import { splitBalances, walletTotals } from '../services/trip'
import { euros, images } from './data'
import { Attachment } from './Attachment'
import { feedback, formats, putFile, removeFile, validate, type Kind } from './files'

type ReadField = (name: string) => string
type Item = { title: string; id?: string }

export function Collection<T extends Item>({ lock, kind, scene, title, noun, description, items, fields, render, parse, update }: {
  scene?: (item: T) => { url: string; place: string }
  kind?: Kind; lock?: (busy: boolean) => void
  title: string; noun: string; description: string; items: T[]
  fields: (item?: T) => ReactNode; render: (item: T) => ReactNode
  parse: (read: ReadField, title: string, id: string) => T; update: (items: T[]) => void
}) {
  const [editing, edit] = useState<number>()
  const current = editing === undefined ? undefined : items[editing]
  const [error, report] = useState('')
  const [saving, setSaving] = useState(false)
  function close() {
    if (saving) return
    edit(undefined)
    report('')
  }
  const format = kind && formats[kind]
  async function discard(index: number) {
    report('')
    lock?.(true)
    try {
      if (kind) await removeFile(`${noun}:${items[index].id}`)
      update(items.filter((_, i) => i !== index))
    } catch (error) { report(feedback(error)) }
    finally { lock?.(false) }
  }
  return <>
    <PageHeading label="ITALIAN SUMMER / JUNE 2027" title={title} description={description}
      action={<button className="button" onClick={() => edit(items.length)}>Add {noun}</button>} />
    {format && <p className="demo-notice">Files stay in this browser. Use sample documents only. <strong>{format.label} · up to {format.limit}&nbsp;MiB</strong></p>}
    {editing === undefined && error && <p role="alert">{error}</p>}
    {!items.length && <Empty>Add a {noun} to get started.</Empty>}
    <div className="card-grid">{items.map((item, index) =>
      <article className="panel" key={item.id ?? index}>
        <h2>{item.title}</h2>{render(item)}
        {kind && <Attachment fileKey={`${noun}:${item.id}`} lock={lock}
          fallback={scene?.(item)} />}
        <div className="quick-links">
          <button className="button secondary" onClick={() => edit(index)}>Edit</button>
          <button className="button secondary" onClick={() => discard(index)}>Delete</button>
        </div>
      </article>)}</div>
    {editing !== undefined && <Modal title={`${current ? 'Edit' : 'Add'} ${noun}`} close={close} closeLabel="Close">
      <form className="grid" onSubmit={async event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const read = (key: string) => String(data.get(key)).trim()
        if (data.has('amount') && !amount(read)) {
          report('Enter an amount between €0.01 and €100000 with up to two decimal places.')
          return
        }
        const next = [...items]
        const id = current?.id ?? crypto.randomUUID()
        next[editing] = parse(read, read('title'), id)
        const file = data.get('attachment')
        if (kind && file instanceof File && file.name) {
          setSaving(true)
          try {
            await validate(file, kind)
            await putFile(`${noun}:${id}`, file)
          } catch (error) {
            report(feedback(error))
            return
          } finally { setSaving(false) }
        }
        update(next)
        close()
      }}>
        <label>Title<input name="title" required pattern=".*\S.*" maxLength={80} defaultValue={current?.title} /></label>
        {fields(current)}
        {format && !current && <label>{kind === 'photo' ? 'Upload image' : 'Attach file'} (optional)
          <input type="file" name="attachment" accept={format.accept} />
          <small>{format.label} · up to {format.limit} MiB. Use sample files only.</small>
        </label>}
        {error && <p role="alert">{error}</p>}
        <button disabled={saving} className="button">{saving ? 'Saving…' : 'Save'}</button>
      </form>
    </Modal>}
  </>
}

function Field({ name, value, options }: { name: string; value?: string; options?: string[] }) {
  return <label>{name}{options
    ? <select name={name} defaultValue={value}><Options values={options} /></select>
    : <input name={name} required maxLength={180} pattern=".*\S.*" defaultValue={value} />}</label>
}

function DateField({ date }: { date?: string }) {
  const { trip } = useTrip()
  return <label>Date<input type="date" name="date" required min={trip.startDate} max={trip.endDate} defaultValue={date ?? trip.startDate} /></label>
}

function Amount({ cents }: { cents?: number }) {
  return <label>Amount (EUR)<input name="amount" type="number" inputMode="decimal" required min="0.01" max="100000" step="0.01" defaultValue={cents === undefined ? undefined : formatMinor(cents)} /></label>
}

const amount = (read: ReadField) => parseMinor(read('amount'), 10_000_000)!

export function Records({ section, lock }: { section: string; lock: (busy: boolean) => void }) {
  const { state, setState, trip, member } = useTrip()
  const wallet = state.wallets[member]
  const balances = splitBalances(state, 'EUR', trip.members)
  const total = (expense: typeof state.expenses[number]) => expense.shares.reduce((sum, share) => sum + share.cents, 0)
  switch (section) {
    case 'carteira':
      return <Collection title="My Money" noun="transaction" description={`${member} · ${euros(walletTotals(wallet).balance)} left from a ${euros(wallet.initialBudget!)} budget`}
        items={wallet.transactions} update={transactions => setState({ ...state, wallets: { ...state.wallets, [member]: { ...wallet, transactions } } })}
        render={item => <p>{item.date} · {item.category} · {item.kind === 'income' ? '+' : '−'}{euros(item.cents)}</p>}
        fields={item => <><Amount cents={item?.cents} /><Field name="Type" options={['expense', 'income']} value={item?.kind} />
          <Field name="Category" value={item?.category} /><DateField date={item?.date} /></>}
        parse={(read, title, id) => ({ id, title, kind: read('Type') === 'income' ? 'income' as const : 'expense' as const, cents: amount(read), category: read('Category'), date: read('date') })} />
    case 'dividir':
      return <Collection title="Split It" noun="expense" description={trip.members.map(name => name + (balances[name] < 0 ? ' owes ' : ' gets ') + euros(Math.abs(balances[name]))).join(' · ')}
        items={state.expenses} update={expenses => setState({ ...state, expenses })}
        render={item => <><p>{item.payer} paid {euros(total(item))}</p>{item.shares.map(s => <p key={s.member}>{s.member} · {euros(s.cents)}</p>)}</>}
        fields={item => <><Amount cents={item && total(item)} /><Field name="Paid by" options={trip.members} value={item?.payer} /><p>Split equally between all travelers.</p></>}
        parse={(read, title, id) => {
          const cents = amount(read)
          const count = trip.members.length
          return { id, title, currency: 'EUR' as const, payerConfirmed: true, payer: read('Paid by'),
            shares: trip.members.map((member, i) => ({ member, cents: Math.floor(cents / count) + Number(i < cents % count) })) }
        }} />
    case 'reservas':
      return <Collection title="Bookings" noun="booking" lock={lock} kind="document" description="Stays, tables and activities for the group."
        items={state.bookings} update={bookings => setState({ ...state, bookings })}
        render={b => <><p>{b.date} · {b.place}</p><p>{b.kind} · {b.status}</p><p>{b.detail}</p></>}
        fields={b => <><DateField date={b?.date} /><Field name="Place" value={b?.place} /><Field name="Type" value={b?.kind} />
          <Field name="Status" options={['Planned', 'Confirmed']} value={b?.status} /><Field name="Details" value={b?.detail} /></>}
        parse={(read, title, id) => ({ id, title, date: read('date'), place: read('Place'), kind: read('Type'), status: read('Status'), detail: read('Details') })} />
    case 'ingressos':
      return <Collection title="Tickets" noun="ticket" lock={lock} kind="document" description="Sample passes for the group. No real documents needed."
        items={state.tickets} update={tickets => setState({ ...state, tickets })}
        render={t => <><p>{t.category}</p><p>{t.detail}</p></>}
        fields={t => <><Field name="Category" value={t?.category} /><Field name="Details" value={t?.detail} /></>}
        parse={(read, title, id) => ({ id, title, category: read('Category'), detail: read('Details') })} />
    default:
      return <Collection title="Pictures" noun="photo" lock={lock} kind="photo" scene={photo => photo} description="Add your own photos or choose a sample scene."
        items={state.photos} update={photos => setState({ ...state, photos })}
        render={p => <p>{p.place} · {p.author} · {p.date}</p>}
        fields={p => <><Field name="Scene" options={Object.keys(images)} value={p?.place} /><Field name="Photographer" options={trip.members} value={p?.author} /><DateField date={p?.date} /></>}
        parse={(read, title, id) => {
          const place = read('Scene') as keyof typeof images
          return { id, title, place, url: images[place], date: read('date'), author: read('Photographer') }
        }} />
  }
}

export function Itinerary({ update }: { update: (days: ReturnType<typeof useTrip>['trip']['days']) => void }) {
  const { trip } = useTrip()
  return <Collection title="The Route" noun="stop" description={trip.members.join(', ') + ' · June 12–19, 2027'}
    items={trip.days} update={days => update(days.sort((a, b) => a.date.localeCompare(b.date)))}
    render={day => <><p>{day.date} · {day.city}</p><p>{day.note}</p></>}
    fields={day => <><DateField date={day?.date} /><Field name="City" value={day?.city} /><Field name="Notes" value={day?.note} /></>}
    parse={(read, title) => {
      const city = read('City')
      const note = read('Notes')
      return { title, city, note, date: read('date'), travelers: trip.members, stops: [{ title, note, query: city }] }
    }} />
}
