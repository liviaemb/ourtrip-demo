import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { PageHeading } from '../components/ui'
import { TripContext } from '../contexts/trip'
import { useTrip } from '../hooks/useTrip'
import { Shell } from '../layouts/Shell'
import { TripHero } from '../components/TripHero'
import { walletTotals } from '../services/trip'
import { Itinerary, Records } from './Collection'
import { euros, images, seed, storageKey, type Snapshot } from './data'
import { Attachment } from './Attachment'
import { clearFiles, feedback } from './files'
import '../index.css'
import '../styles/app.css'
import './files.css'

function Overview({ recap = false }: { recap?: boolean }) {
  const { trip, member, state } = useTrip()
  const { spent, balance } = walletTotals(state.wallets[member])
  return <>
    <PageHeading label="ITALY / JUNE 12–19, 2027" title={recap ? 'The Recap' : 'The world is ours.'}
      description={recap ? `${trip.days.length} stops · ${state.photos.length} photos · ${euros(spent)} spent by ${member}`
        : `Hi, ${member}! Explore a fictional trip with ${trip.members.slice(1).join(' and ')}. Changes stay in this browser.`} />
    {!recap && <TripHero fallback dateRange="June 12–19, 2027" action="Explore the route" />}
    <div className="stats">
      <Link to="/roteiro" className="stat yellow"><div><strong>{new Set(trip.days.map(d => d.city)).size}</strong><span>Destinations</span></div></Link>
      <Link to="/reservas" className="stat pink"><div><strong>{state.bookings.length}</strong><span>Bookings</span></div></Link>
      <Link to="/ingressos" className="stat"><div><strong>{state.tickets.length}</strong><span>Tickets</span></div></Link>
    </div>
    <section className="panel">
      <h2>{recap ? 'Along the coast' : 'Trip highlights'}</h2>
      {trip.days.map((day, i) => <div key={i} className="list-row"><span className="date-stamp">Jun {day.date.slice(-2)}</span>
        <div><strong>{day.city}</strong><p>{day.title}</p></div></div>)}
      <div className="quick-links">
        <Link className="button" to="/carteira">{euros(balance)} left</Link>
        <Link className="button secondary" to="/dividir">{state.expenses.length} shared expenses</Link>
        <Link className="button secondary" to="/album">Open album</Link>
      </div>
    </section>
    {recap && <div className="gallery mt-5">{state.photos.map(p => <figure key={p.id} className="polaroid">
      <Attachment fileKey={`photo:${p.id}`} fallback={p} readOnly /><figcaption>{p.title}<span>{p.author} · {p.date}</span></figcaption>
    </figure>)}</div>}
  </>
}

function load(): Snapshot {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const { trip, state }: Snapshot = JSON.parse(raw)
      state.photos = state.photos.map(photo => ({ ...photo, url: images[photo.place as keyof typeof images] }))
      if (trip.days && state.wallets[trip.members[0]]) return { trip, state }
    }
  } catch { /* Unavailable storage or unreadable snapshot. */ }
  return seed()
}

export function Portfolio() {
  const [{ trip, state }, setSnapshot] = useState(load)
  const [warning, warn] = useState(false)
  const [busy, lock] = useState(false)
  const [generation, resetKey] = useState(0)
  const [error, report] = useState('')
  async function reset() {
    lock(true)
    try {
      await clearFiles()
      save(seed(), true)
      resetKey(value => value + 1)
      report('')
    } catch (error) { report(feedback(error)) }
    finally { lock(false) }
  }
  function save(next: Snapshot, reset = false) {
    setSnapshot(next)
    try {
      if (reset) localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, JSON.stringify(next))
      warn(false)
    } catch { warn(true) }
  }
  return <TripContext.Provider value={{ trip, state, member: trip.members[0],
    setState: change => save({ trip, state: typeof change === 'function' ? change(state) : change }) }}>
    <div style={{ display: 'contents' }} inert={busy}><Routes key={generation}>
      <Route element={<Shell resetDemo={reset}
        offlineBanner={error ? <p role="alert">{error}</p> : warning && <p role="alert">Browser storage unavailable. Changes may be lost on reload.</p>} />}>
        <Route index element={<Overview />} />
        <Route path="roteiro" element={<Itinerary update={days => save({ state, trip: { ...trip, days } })} />} />
        {['carteira', 'dividir', 'reservas', 'ingressos', 'album'].map(section =>
          <Route key={section} path={section} element={<Records lock={lock} key={section} section={section} />} />)}
        <Route path="retrospectiva" element={<Overview recap />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes></div>
  </TripContext.Provider>
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><Portfolio /></BrowserRouter>)
