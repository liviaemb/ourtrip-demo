import { readFileSync } from 'node:fs'

const MiB = 1024 ** 2

export function sample(kind: string) {
  const png = (buffer: Buffer) => ({ name: 'limit.png', mimeType: 'image/png', buffer })
  const pdf = (buffer: Buffer) => ({ name: 'limit.pdf', mimeType: 'application/pdf', buffer })
  switch (kind) {
    case 'truncated PDF': return pdf(Buffer.from('%PDF-1.4'))
    case 'disguised PNG': return png(Buffer.from('<svg/>'))
    case 'broken JPEG': return { name: 'bad.jpg', mimeType: 'image/jpeg', buffer: Buffer.from([255, 216, 255]) }
    case 'WebP document': return 'src/portfolio/bay.webp'
    case 'oversized PDF': return pdf(Buffer.alloc(8 * MiB + 1))
    case 'oversized PNG': return png(Buffer.alloc(5 * MiB + 1))
    case '5 MiB PNG': {
      const bytes = Buffer.alloc(5 * MiB)
      readFileSync('tests/fixtures/sample.png').copy(bytes)
      return png(bytes)
    }
    case '8 MiB PDF': {
      const source = readFileSync('tests/fixtures/synthetic-wallet.pdf')
      const end = source.lastIndexOf('%%EOF')
      return pdf(Buffer.concat([source.subarray(0, end), Buffer.alloc(8 * MiB - source.length, 32), source.subarray(end)]))
    }
    default: throw new Error('Unknown sample ' + kind)
  }
}
