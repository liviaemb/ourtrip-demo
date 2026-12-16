# OURTRIP · Italian Summer

[Explore the live demo](https://ourtrip-demo.pages.dev)

Plan a week on the Amalfi Coast with Bia, Ravi and Nina. This interactive travel journal brings a group's itinerary, reservations, spending and photos together in one place. The trip and travelers are fictional. Open the demo on a phone or desktop and start editing without an account.

Try adding a café stop in Naples, splitting a €10.01 bill three ways, then opening **The Recap**. Select **Reset Demo** at any time to restore the original trip and remove local attachments.

![Desktop dashboard showing the Italian Summer itinerary and coastal panorama](docs/desktop.png)

| The Route | Split It | Bookings |
| --- | --- | --- |
| <img src="docs/route.png" width="255" alt="Daily stops in Naples and Sorrento"> | <img src="docs/mobile.png" width="255" alt="The three travelers’ shares of dinner and taxi bills"> | <img src="docs/bookings.png" width="255" alt="Fictional hotel and dining reservations"> |

[Image sources and redistribution rights](docs/assets.md) · Screenshots come from the standalone build with fresh browser storage. Mobile views use Pixel 7 emulation.

## Eight connected views

| View | What you can do |
| --- | --- |
| Home | Check destination, booking and ticket counts and jump to the remaining budget. |
| The Route | Add dated stops, edit notes and review the itinerary in order. |
| My Money | Record income and expenses against Bia’s €950 starting budget. |
| Split It | Pick a payer and divide a bill evenly, including remainder cents. |
| Tickets | Organize activities and transport with local ticket previews. |
| Bookings | Track stays and meals, dates, locations and confirmations. |
| Pictures | Choose a sample scene or attach a local photo with a caption. |
| The Recap | Review the updated route, spending and album. |

## Architecture

React 19 and TypeScript power the interface. React Router handles deep links. Vite bundles the app, Tailwind CSS, custom styles, Lucide icons and two local WebP scenes.

```mermaid
flowchart TD
  Seed["Italian Summer seed"] -->|First visit or reset| State["React trip context"]
  Views["Eight routed views"] <-->|Read and edit| State
  State <-->|Save and restore records| Local["localStorage"]
  Views --> Files["File validation and previews"]
  Files <-->|Store by record ID| DB["IndexedDB"]
  Assets["Bundled coastal images"] --> Views
```

The production content security policy blocks network connections from application code. The static host serves the page and assets. All edits happen in the browser.

## Run locally

Use Node.js 24 and npm. No environment file, API key or database is required.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To inspect the production version, run `npm run build` followed by `npm run preview`. A static host must serve `dist/` at the origin root and return `index.html` for client routes such as `/roteiro`.

## Quality engineering

These checks cover the **standalone demo only**. They exclude the original OURTRIP application’s authentication, database, offline and private integration suites. The existing live demo is a separate deployment.

| Standalone suite | Executions | Coverage |
| --- | ---: | --- |
| Node | 3 | Monetary input and formatting |
| Playwright E2E | 20 | 10 workflows on each of two Chromium profiles |
| Gherkin BDD | 170 | 85 scenarios on each of two Chromium profiles |

The full run has 190 browser executions. Mobile coverage uses emulation. See the [test guide and coverage matrix](docs/testing.md) for filters, reports and scenario counts.

```sh
npm run lint
npm run typecheck
npm audit
npm test
npm run build
npm run check:build
npx playwright install --with-deps chromium
npm run test:browser
```

- Node’s test runner checks conversion to integer cents, invalid precision, limits and input formatting.
- Playwright exercises the production build on desktop Chromium and an emulated Pixel 7. Coverage includes route navigation, browser storage, money calculations, file previews, download integrity and recovery from quota errors.
- Playwright BDD generates executable tests from Gherkin across all eight sections and cross-cutting behaviors. The browser command runs both suites and starts its own preview on port 4181. Set `CHROMIUM_PATH` to use an installed Chromium executable.
- The build check inspects the output inventory, policy, credential markers and image metadata markers. GitHub Actions runs these checks on pushes and pull requests with read-only repository access. The workflow has no deployment step.

## Demo boundaries

Use sample files only. Records and attachments remain unencrypted in the current browser profile. Other people using that profile may see them. Storage limits or clearing site data can erase changes. Reset removes the demo’s saved records and files.

Photos support JPEG, PNG and WebP up to 5 MiB. Documents support PDF, JPEG and PNG up to 8 MiB. PDF preview depends on browser support. The demo uses euros, a fixed group and a single personal wallet. There is no multi-device sync, account management, payment processing or live reservation service.

## Author

Lívia Moura
