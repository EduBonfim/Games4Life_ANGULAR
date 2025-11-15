# Games4Life — Project Summary (EN)

![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

This document summarizes the Games4Life Angular project for GitHub without modifying the existing `README.md`.

## Overview
- Angular 17 SPA for consoles, games and accessories catalog.
- Rental flow: plan, games and accessories pricing, optional purchase fee.
- Simple auth via `localStorage`: fixed admin + customer registration.
- Styling with Bootstrap, FontAwesome and TailwindCSS.

## Tech Specs
- Angular CLI 17.3.17 (TypeScript ~5.4, RxJS ~7.8, Zone.js ~0.14)
- Global styles: `bootstrap.min.css`, `@fortawesome/fontawesome-free`, `src/styles.css`
- Global scripts: `bootstrap.bundle.min.js`
- Tailwind: `tailwind.config.js` with `content: ["./src/**/*.{html,ts}"]`
- Build (prod): `outputPath: dist/games4life`, `outputHashing: all`, budgets (`500kb` warn / `1mb` error)
- Dev server: `ng serve` with `development` config (no optimization, sourcemaps on)
- Assets: copy `src/assets/**` plus `assets/consoles` and `assets/planos`
- Router: `scrollPositionRestoration: 'top'`, `anchorScrolling: 'enabled'`

## Applied Features
- Public routes: `home`, `games`, `accessories`, `rent`, `login`.
- Protected routes: `admin`, `user-area` via `authGuard`.
- `authGuard` supports `data.requireAddress` to enforce user addresses.
- Auth with `AuthService` (admin `admin/1234`, customers in `localStorage`).
- Customer registration with CPF validation and duplicate checks.
- `DataService` seeds/persists data in `localStorage` and fixes duplicate accessory IDs.
- Total calculation: plan + games + accessories + optional purchase fee.

## Architecture & Decisions
- `AuthService`
  - Session via `localStorage` (`loggedIn`, `userType`, `currentUser`).
  - Fixed admin for demo; customers persisted locally.
  - `changePasswordByCpf` updates password and syncs `currentUser`.
- `DataService`
  - Seeds catalogs and provides basic CRUD (add/delete).
  - ID derived from `name` (`toLowerCase` + `-`).
  - `fixDuplicateAccessoryIds` ensures unique IDs after manual migrations.
  - `finalizeRental` creates sequential ID and ISO `orderDate`.
- Validators
  - `cpf.validator.ts`: valid check digits and repetition guard.
  - `cep.validator.ts`: `00000-000` or `00000000` formats.
- Guards
  - Redirects unauthenticated users to `/login`.
  - If `requireAddress` and user has none, redirect to `/user-area`.

## Stack
- Angular 17 (`@angular/*`), CLI `^17.3.17`
- TypeScript `~5.4.2`
- RxJS `~7.8.0`
- TailwindCSS `^3.4.18`
- Bootstrap `^5.3.8`
- FontAwesome `^7.1.0`

## Scripts
- `npm start` — dev server at `http://localhost:4200`
- `npm run build` — production build
- `npm run test` — unit tests with Karma

### Quickstart (PowerShell)
```powershell
npm install
npm start
```

## Build
- Output dir: `dist/games4life` (from `angular.json`).

```powershell
npm run build
```

### Preview build
```powershell
npx serve -s dist/games4life
# or
npx http-server dist/games4life
```

## Vercel Deploy
- Build Command: `npm run build`
- Output Directory: `dist/games4life`
- Use Vercel Project Environment Variables for secrets; project uses `localStorage` so none are required by default.

## Tests & Quality
```powershell
npm run test
```
Coverage output under `coverage/` (gitignored).

## Requirements
- Node.js LTS (18.x or 20.x) and recent npm
- Modern browsers (Chrome, Edge, Firefox, Safari)

## .gitignore essentials
```
/node_modules/
/dist/
/out-tsc/
/.angular/
.vercel
.env
.env.*
/coverage/
.vscode/
.idea/
.DS_Store
Thumbs.db
```
Keep your lockfile (`package-lock.json`/`yarn.lock`) versioned.

## Screenshots
Put images under `docs/screenshots/` and reference them:

![Home](docs/screenshots/home.png)
![Games](docs/screenshots/games.png)
![Admin](docs/screenshots/admin.png)

## Roadmap
- Real backend (REST) instead of `localStorage`.
- Auth with JWT/OAuth.
- E2E tests (Cypress/Playwright) and CI pipeline.
- i18n.

## Contributing
1. Open an issue describing the proposal.
2. Create a branch from `main`.
3. Commit with clear messages.
4. Open a Pull Request referencing the issue.
