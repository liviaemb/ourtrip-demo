import { sample } from './files'
import { createBdd, test as base, type DataTable } from 'playwright-bdd'
import { expect } from '@playwright/test'
import { Trip } from './trip'

export const test = base.extend<{ trip: Trip }>({
  trip: async ({ page }, provide) => { await provide(new Trip(page)) },
})
const { Given, When, Then } = createBdd(test)

Given('I open the public portfolio without signing in', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Demo Mode')).toBeVisible()
})

When('I navigate to the sample bookings and delete a stay', async ({ trip }) => {
  await trip.navigate('Bookings')
  await trip.remove('Lemon Courtyard')
})

Then('the stay is still missing after reload', async ({ page }) => {
  await page.reload()
  await expect(page.getByText('The Blue Oar')).toBeVisible()
  await expect(page.getByText('Lemon Courtyard')).toHaveCount(0)
})

When('I reset the portfolio', async ({ page }) => {
  await page.getByText('Reset Demo').click()
})

Then('the original booking returns without any backend requests', async ({ page }) => {
  await expect(page.getByText('Lemon Courtyard')).toBeVisible()
  expect((await page.requests()).filter(request => ['xhr', 'fetch'].includes(request.resourceType()))).toEqual([])
})
Given('I open the sample gallery', async ({ page }) => {
  await page.goto('/album')
  await page.getByText('Add photo').click()
})

When('I select a PDF for a new photo', async ({ page }) => {
  const form = page.getByRole('dialog')
  await form.getByLabel('Title').fill('Invalid photo')
  await form.locator('input[type=file]').setInputFiles('tests/fixtures/synthetic-wallet.pdf')
  await form.getByText('Save').click()
})

Then('the gallery rejects the file and keeps both sample photos', async ({ page }) => {
  await expect(page.getByRole('alert')).toContainText('JPEG, PNG or WebP')
  await page.reload()
  await expect(page.getByRole('article')).toHaveCount(2)
  await expect(page.getByText('Invalid photo')).toHaveCount(0)
})

Given('I am viewing {string}', async ({ trip }, section) => trip.open(section))
When('I navigate to {string}', async ({ trip }, section) => trip.navigate(section))
Then('I reach {string}', async ({ trip }, section) => trip.checkSection(section))
When('I follow the trip shortcut {string}', async ({ page }, label) => {
  await page.locator('main a').filter({ hasText: label }).click()
})
When('I start a new {word}', async ({ page }, noun) => {
  await page.getByRole('button', { name: 'Add ' + noun }).click()
})
When('I edit {string}', async ({ trip }, title) => {
  await trip.card(title).getByText('Edit').click()
})
When('I delete {string}', async ({ trip }, title) => trip.remove(title))
When('I submit these details', async ({ trip }, fields: DataTable) => {
  await trip.enter(fields.rowsHash())
  await trip.save()
})
When('I submit {string} as the {string}', async ({ trip }, value, field) => {
  await trip.enter({ [field]: value })
  await trip.save()
})
Then('the {string} prevents saving', async ({ trip }, field) => {
  await expect(trip.dialog.locator(':is(input,select):invalid')).toHaveCount(1)
  expect(await trip.dialog.getByLabel(field).evaluate(el => el.matches(':invalid'))).toBe(true)
})
Then('the trip shows {string}', async ({ page }, value) => {
  await expect(page.locator('main')).toContainText(value)
})
Then('the summary reads {string}', async ({ page }, value) => {
  await expect(page.locator('.description')).toHaveText(value)
})
Then('{string} shows {string}', async ({ trip }, title, detail) => {
  await expect(trip.card(title)).toContainText(detail)
})
Then('{string} is missing', async ({ page }, title) => {
  await expect(page.getByText(title, { exact: true })).toHaveCount(0)
})
When('I reload the trip', async ({ page }) => { await page.reload() })
When('I abandon the changes', async ({ page, trip }) => {
  await page.keyboard.press('Escape')
  await expect(trip.dialog).toBeHidden()
})
Then('the stops in travel order are {string}', async ({ page }, titles) => {
  await expect(page.locator('article h2')).toHaveText(titles.split(', '))
})
Then('only {string} is marked current', async ({ trip }, section) => {
  await expect(trip.menu.locator('[aria-current=page]')).toHaveText([section])
})
When('I go back', async ({ page }) => { await page.goBack() })
When('I follow the OURTRIP logo', async ({ page }) => {
  await page.getByRole('link', { name: /OURTRIP/ }).click()
})
When('I visit an unknown trip address', async ({ page }) => { await page.goto('/missing') })
When('I use the skip link', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to content')).toBeFocused()
  await page.keyboard.press('Enter')
})
Then('the trip content is the navigation target', async ({ page }) => {
  await expect(page.locator('main:target')).toBeInViewport()
})
When('I draft {string} as the {string}', async ({ trip }, value, field) => {
  await trip.enter({ [field]: value })
})
When('I submit a title of {int} letters', async ({ trip }, length) => {
  await trip.enter({ Title: 'A'.repeat(length) })
  await trip.save()
})
Then('the saved ticket title has {int} letters', async ({ trip }, length) => {
  await expect(trip.card('A'.repeat(length))).toBeVisible()
})
Then('{string} displays the image {string}', async ({ trip }, title, alt) => {
  await expect(trip.card(title).getByAltText(alt)).toHaveJSProperty('complete', true)
  await expect.poll(() => trip.card(title).getByAltText(alt).evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
})
Then('the only recap image credits {string}', async ({ page }, credit) => {
  await expect(page.locator('figcaption span')).toHaveText([credit])
})
Then('the recap displays {string} read only', async ({ page }, image) => {
  await expect(page.locator('figure').getByAltText(image)).toBeVisible()
  await expect(page.locator('figure :is(input,button)')).toHaveCount(0)
})
When('the saved trip becomes unreadable', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('ourtrip:portfolio:v1', '{'))
})
Given('the browser refuses trip writes', async ({ page }) => {
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError') }
  })
})
Then('the warning mentions {string}', async ({ page }, message) => {
  await expect(page.getByRole('alert')).toContainText(message)
})
When('I attach {string} to {string}', async ({ trip }, file, title) => {
  const card = trip.card(title)
  await card.locator('input[type=file]').setInputFiles(file === 'bay.webp' ? 'src/portfolio/bay.webp' : 'tests/fixtures/' + file)
  await expect(card.getByText(file, { exact: true })).toBeVisible()
})
Then('no backend or external web requests were made', async ({ trip }) => {
  expect(trip.unexpected).toEqual([])
})
Then('a fresh browser still has the workshop pass', async ({ browser, baseURL }) => {
  const visitor = await browser.newPage({ baseURL })
  try {
    const other = new Trip(visitor)
    await other.open('Tickets')
    await expect(other.card('Fresh pasta workshop')).toContainText('DEMO-042')
  } finally { await visitor.close() }
})
Given('another application has saved a preference', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('other:theme', 'dark'))
})
Then('the unrelated preference is unchanged', async ({ page }) => {
  expect(await page.evaluate(() => localStorage.getItem('other:theme'))).toBe('dark')
})
When('the screen is {int} pixels wide', async ({ page }, width) => {
  await page.setViewportSize({ width, height: 850 })
})
When('I expand the menu', async ({ page }) => {
  await page.getByRole('button', { name: 'Open menu' }).click()
})
When('I collapse the menu', async ({ page }) => {
  await page.getByRole('button', { name: 'Close menu' }).click()
})
Then('all eight navigation links are visible', async ({ trip }) => {
  await expect(trip.menu.locator('a:visible')).toHaveCount(8)
})
Then('navigation is hidden', async ({ trip }) => { await expect(trip.menu).toBeHidden() })
Then('the menu toggle is hidden', async ({ page }) => {
  await expect(page.locator('[aria-controls=navigation]')).toBeHidden()
})
Then('the reservation form fits without horizontal scrolling', async ({ trip }) => {
  await expect(trip.dialog).toBeVisible()
  await expect.poll(() => trip.dialog.evaluate(el =>
    el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
When('I offer the file {string} to {string}', async ({ trip }, kind, title) => {
  await trip.card(title).locator('input[type=file]').setInputFiles(sample(kind))
})
Then('{string} has a local PDF preview', async ({ trip }, title) => {
  await expect(trip.card(title).getByRole('link', { name: 'Preview PDF' })).toHaveAttribute('href', /^blob:/)
})
When('I restore the scene for {string}', async ({ trip }, title) => {
  await trip.card(title).getByText('Restore scene').click()
  await expect(trip.card(title).getByText('Restore scene')).toHaveCount(0)
})
Then('no local files remain', async ({ page }) => {
  const count = await page.evaluate(() => new Promise<number>((resolve, reject) => {
    const open = indexedDB.open('ourtrip:portfolio:files')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const request = open.result.transaction('attachments').objectStore('attachments').count()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
      open.result.close()
    }
  }))
  expect(count).toBe(0)
})
Then('the overview counts {int} {string}', async ({ page }, count, label) => {
  const stat = page.locator('main a').filter({ has: page.getByText(label, { exact: true }) })
  await expect(stat.locator('strong')).toHaveText(String(count))
})
