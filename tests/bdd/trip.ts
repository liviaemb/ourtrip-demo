import { expect, type Page } from '@playwright/test'

const paths: Record<string, string> = {
  Home: '/', 'The Route': '/roteiro', 'My Money': '/carteira', 'Split It': '/dividir',
  Tickets: '/ingressos', Bookings: '/reservas', Pictures: '/album', 'The Recap': '/retrospectiva',
}

export class Trip {
  readonly page: Page
  readonly unexpected: string[] = []

  constructor(page: Page) {
    this.page = page
    page.on('request', request => {
      const url = new URL(request.url())
      if (['fetch', 'xhr'].includes(request.resourceType()) ||
          (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1'))
        this.unexpected.push(request.url())
    })
  }

  get dialog() { return this.page.getByRole('dialog') }
  get cards() { return this.page.getByRole('article') }
  get menu() { return this.page.locator('#navigation') }
  card(title: string) {
    return this.cards.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) })
  }

  async open(section: string) {
    await this.page.goto(paths[section])
    await this.checkSection(section)
  }

  async checkSection(section: string) {
    await expect(this.page).toHaveURL(paths[section])
    await expect(this.page.locator('h1')).toHaveText(section === 'Home' ? 'The world is ours.' : section)
  }

  async navigate(section: string) {
    const toggle = this.page.getByRole('button', { name: 'Open menu' })
    if (await toggle.isVisible()) await toggle.click()
    await this.menu.getByRole('link', { name: section, exact: true }).click()
    await this.checkSection(section)
  }

  async enter(fields: Record<string, string>) {
    for (const [name, value] of Object.entries(fields)) {
      const field = this.dialog.getByLabel(name)
      if (await field.evaluate(el => el.tagName === 'SELECT')) await field.selectOption(value)
      else await field.fill(value)
    }
  }

  async save() {
    await this.dialog.getByRole('button', { name: 'Save' }).click()
  }

  async remove(title: string) {
    await this.card(title).getByText('Delete').click()
    await expect(this.card(title)).toHaveCount(0)
  }
}
