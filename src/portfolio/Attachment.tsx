import { useEffect, useRef, useState } from 'react'
import { Modal } from '../components/ui'
import { feedback, formats, putFile, readFile, removeFile, validate, type Kind } from './files'

function Picker({ kind, select, label }: { kind: Kind; select: (file: File) => void; label: string }) {
  const input = useRef<HTMLInputElement>(null)
  return <>
    <button type="button" className="button secondary" onClick={() => input.current?.click()}>{label}</button>
    <input ref={input} type="file" hidden aria-label={label} accept={formats[kind].accept} onChange={event => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (file) select(file)
    }} />
  </>
}

export function Attachment({ fileKey, fallback, readOnly, lock }: {
  fileKey: string; fallback?: { url: string; place: string }; readOnly?: boolean
  lock?: (value: boolean) => void
}) {
  const [file, setFile] = useState<File>()
  const [image, setImage] = useState('')
  const [error, report] = useState('')
  const [preview, show] = useState(false)
  const kind = fallback ? 'photo' : 'document'
  const pdf = file?.type === 'application/pdf'

  useEffect(() => {
    let active = true
    readFile(fileKey).then(value => { if (active) setFile(value) },
      error => { if (active) report(feedback(error)) })
    return () => { active = false }
  }, [fileKey])

  useEffect(() => {
    if (!file || pdf) return
    const reader = new FileReader()
    reader.onload = () => setImage(String(reader.result))
    reader.onerror = () => report('Could not preview this image.')
    reader.readAsDataURL(file)
    return () => reader.abort()
  }, [file, pdf])

  function localLink(anchor: HTMLAnchorElement | null) {
    if (!anchor || !file) return
    const url = URL.createObjectURL(file)
    anchor.href = url
    return () => URL.revokeObjectURL(url)
  }

  async function change(next?: File) {
    lock?.(true)
    report('')
    try {
      if (next) {
        await validate(next, kind)
        await putFile(fileKey, next)
      } else await removeFile(fileKey)
      setImage('')
      setFile(next)
    } catch (error) { report(feedback(error)) }
    finally { lock?.(false) }
  }

  const src = file ? image : fallback?.url
  const photo = src && <img src={src} alt={file?.name ?? fallback?.place} />
  if (readOnly) return <>{photo}{error && <p role="alert">{error}</p>}</>
  return <div className="demo-file">
    {fallback && photo}
    {file && <p>{file.name}</p>}
    <div className="quick-links">
      {file && (pdf || image) && <>
        {pdf ? <a className="button secondary" ref={localLink} target="_blank" rel="noopener noreferrer">Preview PDF</a>
          : <button className="button secondary" onClick={() => show(true)}>Preview</button>}
        {!fallback && <a className="button secondary" ref={localLink} download={file.name}>Download</a>}
      </>}
      <Picker kind={kind} label={file ? 'Replace' : fallback ? 'Upload image' : 'Attach file'} select={change} />
      {file && <button className="button secondary" onClick={() => change()}>{fallback ? 'Restore scene' : 'Remove file'}</button>}
    </div>
    {error && <p role="alert">{error}</p>}
    {preview && <Modal title="Image preview" closeLabel="Close" close={() => show(false)}>{photo}</Modal>}
  </div>
}
