export const formats = {
  photo: { accept: 'image/jpeg,image/png,image/webp', label: 'JPEG, PNG or WebP', limit: 5 },
  document: { accept: 'application/pdf,image/jpeg,image/png', label: 'PDF, JPEG or PNG', limit: 8 },
}
export type Kind = keyof typeof formats

class InvalidFile extends Error {}

export function feedback(error: unknown) {
  if (error instanceof InvalidFile) return error.message
  if (error instanceof DOMException && error.name === 'QuotaExceededError')
    return 'Browser storage is full. Remove some files and try again.'
  return 'Could not access browser file storage. Check site permissions and available space, then try again.'
}

export async function validate(file: File, kind: Kind) {
  const { accept, label, limit } = formats[kind]
  if (file.size > limit * 1024 ** 2) throw new InvalidFile(`Choose a file of at most ${limit} MiB.`)
  const header = String.fromCharCode(...new Uint8Array(await file.slice(0, 12).arrayBuffer()))
  const signature = {
    'image/jpeg': header.startsWith('\xff\xd8\xff'),
    'image/png': header.startsWith('\x89PNG\r\n\x1a\n'),
    'image/webp': header.startsWith('RIFF') && header.slice(8) === 'WEBP',
    'application/pdf': header.startsWith('%PDF-') && (await file.slice(-1024).text()).includes('%%EOF'),
  }[file.type]
  if (!accept.split(',').includes(file.type) || !signature)
    throw new InvalidFile(`Choose a valid ${label} file.`)
  if (file.type !== 'application/pdf') {
    try { (await createImageBitmap(file)).close() }
    catch { throw new InvalidFile('This image is unreadable. Choose another image.') }
  }
}

// Resolve writes only after the transaction commits, including quota checks.
function transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open('ourtrip:portfolio:files', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('attachments')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      try {
        const tx = db.transaction('attachments', mode)
        tx.onabort = () => reject(tx.error)
        const request = run(tx.objectStore('attachments'))
        tx.oncomplete = () => resolve(request.result)
      } catch (error) { reject(error) }
      finally { db.close() }
    }
  })
}

export const readFile = (key: string) => transaction<File | undefined>('readonly', store => store.get(key))
export const putFile = (key: string, file: File) => transaction('readwrite', store => store.put(file, key))
export const removeFile = (key: string) => transaction('readwrite', store => store.delete(key))
export const clearFiles = () => transaction('readwrite', store => store.clear())
