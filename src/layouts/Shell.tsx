import { useState, type ReactNode } from 'react'
import { ArrowUpRight, BookOpen, CalendarDays, Camera, CircleDollarSign, Compass, House, Menu, ReceiptText, Smile, Ticket, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

const navigation = [
  { path: '/', name: 'Home', icon: House },
  { path: '/roteiro', name: 'The Route', icon: Compass },
  { path: '/carteira', name: 'My Money', icon: CircleDollarSign },
  { path: '/dividir', name: 'Split It', icon: ReceiptText },
  { path: '/ingressos', name: 'Tickets', icon: Ticket },
  { path: '/reservas', name: 'Bookings', icon: CalendarDays },
  { path: '/album', name: 'Pictures', icon: Camera },
  { path: '/retrospectiva', name: 'The Recap', icon: BookOpen },
]

export function Shell({ resetDemo, offlineBanner }: { resetDemo: () => void; offlineBanner?: ReactNode }) {
  const [expandedPath, setExpandedPath] = useState<string | null>(null)
  const { pathname } = useLocation()
  const expanded = expandedPath === pathname
  return <div className="shell">
    <a className="skip" href="#conteudo">Skip to content</a>
    <aside className="sidebar">
      <div className="sidebar-brand"><Link to="/" className="wordmark" onClick={() => setExpandedPath(null)} aria-label="OURTRIP. — Home">OUR<span>TRIP.</span><Smile size={30} aria-hidden /></Link>
        <button className="mobile-menu icon-button" aria-expanded={expanded} aria-controls="navigation" aria-label={expanded ? "Close menu" : "Open menu"} onClick={() => setExpandedPath(expanded ? null : pathname)}>{expanded ? <X /> : <Menu />}</button>
      </div>
      <p className="sidebar-caption">THE GOOD TIMES CLUB</p>
      <nav id="navigation" aria-label="Main navigation" className={expanded ? 'nav visible' : 'nav'}>
        {navigation.map(({ path, name, icon: Icon }) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setExpandedPath(null)}><Icon size={19} aria-hidden /><span>{name}</span><ArrowUpRight className="nav-arrow" size={15} aria-hidden /></NavLink>)}
      </nav>
      <div className="side-bottom"><div className="checker" /><p>GOOD TRIPS.<br />GOOD PEOPLE.<br /><span>GOOD TIMES.</span></p></div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <strong>Demo Mode</strong>
        <button className="button secondary" onClick={resetDemo}>Reset Demo</button>
      </header>
      <main id="conteudo" className="content">{offlineBanner}<Outlet /></main>
      <footer className="footer"><strong>OURTRIP. ☻</strong><span>Fictional trip · Changes stay in this browser</span></footer>
    </div>
  </div>
}
