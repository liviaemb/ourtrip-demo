import { createBdd } from 'playwright-bdd'
import { expect } from '@playwright/test'
const { Given, When, Then } = createBdd()

Given('I open the public portfolio without signing in', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Demo Mode')).toBeVisible()
})

When('I navigate to the sample bookings and delete a stay', async ({ page }) => {
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.locator('#navigation').getByText('Bookings').click()
  await page.getByRole('article').filter({ hasText: 'Lemon Courtyard' }).getByText('Delete').click()
  await expect(page.getByText('Lemon Courtyard')).toHaveCount(0)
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
