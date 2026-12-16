import { ArrowRight, MapPin, Smile } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTrip } from '../hooks/useTrip'

export function TripHero({ coverUrl, fallback, dateRange, action }: {
  coverUrl?: string; fallback: boolean; dateRange: string; action: string
}) {
  const { trip } = useTrip()
  return <>
    <section className="hero" aria-labelledby="hero-title" style={coverUrl ? { backgroundImage: `url("${coverUrl}")` } : !fallback ? { backgroundImage: 'none' } : undefined}>
      <div className="hero-content">{trip.region && <span className="hero-kicker"><MapPin size={15} aria-hidden /> {trip.region.toUpperCase()}</span>}
        <h2 id="hero-title">{trip.title}</h2><p>{dateRange}</p>
        <Link className="button" to="/roteiro">{action} <ArrowRight size={18} aria-hidden /></Link>
      </div>
      <div className="hero-sticker" aria-hidden><Smile size={49} strokeWidth={1.7} /><span>GOOD TIMES<br />AHEAD</span></div>
    </section>
    <div className="checker hero-checker" aria-hidden />
  </>
}
