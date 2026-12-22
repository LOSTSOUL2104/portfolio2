# Priyansh Arora — Portfolio

Personal portfolio for **Priyansh Arora**, Reporting Analyst at EXL Analytics and Computer Science graduate from Chitkara University.

**Live site:** https://priyansh-portfolio-ruby.vercel.app

## Highlights
- **PulseCSV case study** (`/work/pulsecsv`): links to the live CSV analytics app (`https://pulse-csv.vercel.app`) and syncs the latest commit message and date directly from GitHub (`LOSTSOUL2104/pulseCSV`).
- **Interactive 3D iPhone showcase** (`/work/iphone-3d`): lazy-loaded Three.js viewer using the original Draco-compressed GLB model (`public/models/iphone.glb`), self-hosted Draco decoder (`public/draco/`), four Titanium finishes, size toggle, and orbit controls.
- **Contact API** (`api/contact.ts`): validates input with a 16 KB body limit and forwards messages via Resend when `RESEND_API_KEY` is configured in Vercel Environment Variables (otherwise runs in demo mode without claiming delivery).

## Stack
- React 19, TypeScript, Vite, Tailwind CSS v4, Motion, React Router, Three.js
- Vercel Functions (`api/health.ts`, `api/contact.ts`)

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tsc --noEmit
npm test           # runs API handler tests
npm run build      # outputs dist/
```

## Contact form setup (Vercel)
To send real emails from the footer form:
1. Create an API key on [Resend](https://resend.com).
2. In Vercel → Project Settings → Environment Variables, add:
   - `RESEND_API_KEY`
   - `CONTACT_TO_EMAIL` *(optional; defaults to `godinvoker0221@gmail.com`)*
   - `CONTACT_FROM_EMAIL` *(optional; defaults to Resend's `onboarding@resend.dev`)*
3. Redeploy.

## Structure
- `src/data/site.ts` — profile details, projects, skills, certifications, experience, education, and leadership
- `src/app/pages/` — `Home`, `About`, and `Work` case-study pages
- `src/app/components/` — navigation, footer, project cards, motion primitives, preloader, and lazy-loaded `IphoneViewer`
- `api/` — Vercel Functions (`/api/health`, `/api/contact`)
- `public/images/`, `public/models/`, `public/draco/` — optimized WebP artwork, GLB model, and self-hosted Draco decoder
