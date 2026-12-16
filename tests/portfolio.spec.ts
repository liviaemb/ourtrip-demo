import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

function monitorTraffic(page: Page, baseURL: string | undefined) {
  const unexpected: string[] = []
  page.on('request', request => {
    if (['fetch', 'xhr'].includes(request.resourceType()) ||
      (/^https?:/.test(request.url()) && !request.url().startsWith(baseURL + '/'))) unexpected.push(request.url())
  })
  return unexpected
}

test('visit all eight modules without authentication or remote traffic', async ({ page, isMobile, baseURL }) => {
  const unexpected = monitorTraffic(page, baseURL)
  await page.goto('/')
  for (const name of ['The Route', 'My Money', 'Split It', 'Tickets', 'Bookings', 'Pictures', 'The Recap', 'Home']) {
    if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click()
    await page.locator('#navigation').getByRole('link', { name, exact: true }).click()
    await expect(page.locator('h1')).toHaveText(name === 'Home' ? 'The world is ours.' : name)
    await expect(page.getByText('Demo Mode', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  }
  expect(unexpected).toEqual([])
})

test('create, reload, edit, delete and restore tickets without clearing other keys', async ({ page }) => {
  await page.goto('/ingressos')
  await page.evaluate(() => localStorage.setItem('unrelated', 'keep'))
  await page.getByText('Add ticket').click()
  await page.getByLabel('Title').fill('Hilltop gardens')
  await page.getByLabel('Category').fill('Entry')
  await page.getByLabel('Details').fill('10:00')
  await page.getByText('Save').click()
  await page.reload()
  const card = (title: string) => page.getByRole('article').filter({ hasText: title })
  await card('Hilltop gardens').getByText('Edit').click()
  await page.getByLabel('Title').fill('Garden tour')
  await page.getByText('Save').click()
  await card('Garden tour').getByText('Delete').click()
  await card('Fresh pasta').getByText('Delete').click()
  await expect(card('Fresh pasta')).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('article')).toHaveCount(1)
  await page.getByText('Reset Demo').click()
  await expect(card('Fresh pasta')).toBeVisible()
  await page.reload()
  await expect(card('Fresh pasta')).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(2)
  expect(await page.evaluate(() => localStorage.getItem('unrelated'))).toBe('keep')
})

test('edits across collections feed the recap and reset together', async ({ page }) => {
  for (const path of ['roteiro', 'carteira', 'dividir', 'reservas', 'album']) {
    await page.goto('/' + path)
    await page.getByRole('button', { name: 'Edit' }).first().click()
    await page.getByLabel('Title').fill('Changed ' + path)
    if (path === 'dividir') await page.getByLabel('Amount').fill('10.01')
    await page.getByText('Save').click()
    await page.reload()
    await expect(page.getByText('Changed ' + path)).toBeVisible()
    if (path === 'dividir') await expect(page.getByText(/€3\.34/)).toHaveCount(2)
  }
  await page.goto('/retrospectiva')
  await expect(page.getByText('Changed roteiro')).toBeVisible()
  await expect(page.getByText('Changed album')).toBeVisible()
  await expect.poll(() => page.locator('figure img').evaluateAll(images => images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true)
  await page.getByText('Reset Demo').click()
  await expect(page.getByText(/^Changed/)).toHaveCount(0)
})

const png = 'tests/fixtures/sample.png'
const pdf = 'tests/fixtures/synthetic-wallet.pdf'

test('local pictures persist in the album and recap, replace and delete without losing samples', async ({ page, baseURL }) => {
  const traffic = monitorTraffic(page, baseURL)
  await page.goto('/album')
  const cards = page.getByRole('article')
  await expect(cards).toHaveCount(2)
  await page.getByText('Add photo').click()
  const form = page.getByRole('dialog')
  await form.getByLabel('Title').fill('Local sunset')
  await form.locator('input[type=file]').setInputFiles('src/portfolio/bay.webp')
  await form.getByText('Save').click()
  const card = cards.filter({ hasText: 'Local sunset' })
  await expect(card.getByAltText('bay.webp')).toHaveAttribute('src', /^data:image\/webp/)
  await page.goto('/retrospectiva')
  await expect(page.getByAltText('bay.webp')).toBeVisible()
  await page.goto('/album')
  await card.getByText('Preview').click()
  await expect(page.getByRole('dialog').getByRole('img')).toBeVisible()
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await card.locator('input[type=file]').setInputFiles(png)
  await expect(card.getByAltText('sample.png')).toBeVisible()
  await page.reload()
  await expect(card.getByAltText('sample.png')).toBeVisible()
  await card.getByText('Delete').click()
  await expect(cards).toHaveCount(2)
  await expect(page.locator('article img')).toHaveCount(2)
  await expectFiles(page, 0)
  expect(traffic).toEqual([])
})

async function expectFiles(page: Page, count: number) {
  expect(await page.evaluate(() => new Promise<number>((resolve, reject) => {
    const open = indexedDB.open('ourtrip:portfolio:files')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const request = open.result.transaction('attachments').objectStore('attachments').count()
      request.onsuccess = () => resolve(request.result)
      open.result.close()
    }
  }))).toBe(count)
}

for (const section of ['ingressos', 'reservas']) {
  test(section + ' supports local PDF and image preview, download, replacement and removal', async ({ page, baseURL }) => {
    const traffic = monitorTraffic(page, baseURL)
    await page.goto('/' + section)
    const card = page.getByRole('article').first()
    const input = card.locator('input[type=file]')
    await input.setInputFiles(pdf)
    await expect(card.getByText('Preview PDF')).toHaveAttribute('href', /^blob:/)
    await page.reload()
    const viewer = card.getByRole('link', { name: 'Preview PDF' })
    await expect(viewer).toHaveAttribute('href', /^blob:/)
    if (await page.evaluate(() => navigator.pdfViewerEnabled)) {
      const popup = page.waitForEvent('popup')
      await viewer.click()
      const preview = await popup
      await expect(preview).toHaveURL(/^blob:/)
      await preview.close()
    }
    const download = page.waitForEvent('download')
    await card.getByText('Download').click()
    const saved = await download
    expect(saved.suggestedFilename()).toBe('synthetic-wallet.pdf')
    expect(await readFile(await saved.path())).toEqual(await readFile(pdf))
    await input.setInputFiles('tests/fixtures/sample.jpg')
    await card.getByText('Preview', { exact: true }).click()
    await expect(page.getByRole('dialog').getByRole('img')).toBeVisible()
    await page.keyboard.press('Escape')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.reload()
    await expect(card.getByText('sample.jpg')).toBeVisible()
    await card.getByText('Remove file').click()
    await expect(card.getByText('Download')).toHaveCount(0)
    await expectFiles(page, 0)
    expect(traffic).toEqual([])
  })
}

test('rejects invalid and oversized files and keeps the prior file on quota failure', async ({ page }) => {
  await page.goto('/album')
  const card = page.getByRole('article').first()
  const input = card.locator('input[type=file]')
  await input.setInputFiles(pdf)
  await expect(card.getByRole('alert')).toContainText('JPEG, PNG or WebP')
  await input.setInputFiles({ name: 'large.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 ** 2 + 1) })
  await expect(card.getByRole('alert')).toContainText('5 MiB')
  await page.goto('/reservas')
  await input.setInputFiles({ name: 'large.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(8 * 1024 ** 2 + 1) })
  await expect(card.getByRole('alert')).toContainText('8 MiB')
  await input.setInputFiles({ name: 'fake.png', mimeType: 'image/png', buffer: Buffer.from('<svg/>') })
  await expect(card.getByRole('alert')).toContainText('PDF, JPEG or PNG')
  await input.setInputFiles(png)
  await expect(card.getByText('Preview')).toBeVisible()
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => { throw new DOMException('Full', 'QuotaExceededError') }
  })
  await input.setInputFiles(pdf)
  await expect(card.getByRole('alert')).toContainText('storage is full')
  await page.reload()
  await expect(card.getByText('sample.png')).toBeVisible()
})

test('reset clears all local files and restores sample scenes', async ({ page }) => {
  for (const path of ['ingressos', 'reservas', 'album']) {
    await page.goto('/' + path)
    await page.locator('article input[type=file]').first().setInputFiles(png)
    await expect(page.getByText('Replace')).toBeVisible()
  }
  await page.getByText('Restore scene').click()
  await expect(page.getByAltText('Positano')).toBeVisible()
  await expectFiles(page, 2)
  await page.locator('article input[type=file]').first().setInputFiles(png)
  await expect(page.getByText('Replace')).toBeVisible()
  await expectFiles(page, 3)
  await page.getByText('Reset Demo').click()
  await expect(page.getByText('Replace')).toHaveCount(0)
  await page.reload()
  await expect(page.getByAltText('Positano')).toBeVisible()
  await expectFiles(page, 0)
})

test('wallet validates amounts and carries the exact balance into Home', async ({ page }) => {
  await page.goto('/carteira')
  await page.getByText('Add transaction').click()
  const form = page.getByRole('dialog')
  await form.getByLabel('Title').fill('Espresso')
  await form.getByLabel('Category').fill('Coffee')
  const amount = form.getByLabel('Amount')
  await amount.fill('1.005')
  await form.getByText('Save').click()
  expect(await amount.evaluate(el => (el as HTMLInputElement).validity.stepMismatch)).toBe(true)
  await amount.fill('1.11')
  await form.getByText('Save').click()
  await expect(page.getByText('€919.99 left')).toBeVisible()
  await page.goto('/')
  await expect(page.getByText('€919.99 left')).toBeVisible()
})

test('equal split distributes remainder cents in traveler order', async ({ page }) => {
  await page.goto('/dividir')
  await page.getByText('Add expense').click()
  const form = page.getByRole('dialog')
  await form.getByLabel('Title').fill('Lemons')
  await form.getByLabel('Amount').fill('10.01')
  await form.getByLabel('Paid by').selectOption('Nina')
  await form.getByText('Save').click()
  const item = page.getByRole('article').filter({ hasText: 'Lemons' })
  for (const label of ['Nina paid €10.01', 'Bia · €3.34', 'Ravi · €3.34', 'Nina · €3.33'])
    await expect(item.getByText(label)).toBeVisible()
})
