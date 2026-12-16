import { useEffect, useId, useRef, type ReactNode, type KeyboardEventHandler } from 'react'
import { X } from 'lucide-react'

export function PageHeading({ label, title, description, action }: { label: string; title: string; description: string; action?: ReactNode }) {
  return <header className="page-heading"><div><p className="eyebrow">{label}</p><h1>{title}</h1><p className="description">{description}</p></div>{action}</header>
}

export function Modal({ title, close, children, closeLabel = 'Close', onKeyDown }: { title: string; close: () => void; children: ReactNode; closeLabel?: string; onKeyDown?: KeyboardEventHandler<HTMLDialogElement> }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} aria-labelledby={titleId} onKeyDown={onKeyDown} onCancel={event => { event.preventDefault(); close() }} className="modal">
    <div className="section-head"><h2 id={titleId}>{title}</h2><button className="icon-button" aria-label={closeLabel} onClick={close}><X size={20} /></button></div>
    {children}
  </dialog>
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>
}


export function Options({ values }: { values: readonly string[] }) {
  return values.map(value => <option key={value}>{value}</option>)
}
