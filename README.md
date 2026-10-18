# ResumeCraft

**Free resume builder. No sign-up. Your data never leaves your browser.**

Live at: https://gsrkas101.github.io/resumecraft/

- 6 professional templates (Classic, Modern, Minimal, Professional, Elegant, Compact)
- Live PDF preview that updates as you type
- One-click download of a pixel-perfect, ATS-friendly PDF (real selectable text)
- Customize accent color, font, text size, line spacing, section spacing, margins, US Letter / A4
- Reorder, hide, rename, and add custom sections
- Hide, duplicate, collapse, and reorder individual entries
- Inline `**bold**` and `*italic*` in bullets and summary
- Multiple resumes — create, duplicate (to tailor per job), rename, switch, delete
- Undo / redo (Ctrl+Z, Ctrl+Y / ⇧⌘Z)
- Copy or download a plain-text version for pasting into application forms
- Autosaves to your browser's localStorage; JSON export/import for backups (imports open as a new resume)
- 100% client-side — no server, no database, no analytics, no accounts

## Tech

Vite + React + TypeScript · Tailwind CSS · Zustand (persist) · @react-pdf/renderer (PDF generation in the browser) · pdf.js (canvas preview)

Fonts (Inter, Lato, Roboto, Merriweather, EB Garamond) are bundled under the
[SIL Open Font License](https://openfontlicense.org/) via Google Fonts.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173/resumecraft/
npm run typecheck
npm run build      # production build in dist/
npm run preview    # serve dist/ locally
node scripts/smoke.mjs [url]   # headless smoke test (preview render + PDF download)
```

## Deploy

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the site and
publishes it to GitHub Pages (repo Settings → Pages → Source: GitHub Actions).

## Adding a template

1. Create `src/templates/YourTemplate.tsx` — a component `(data, theme) → react-pdf <Document>`
   (copy an existing template as a starting point).
2. Register it in `src/templates/registry.ts` with an id, name, tagline, recommended font, and accent.

That's it — the gallery, editor, and thumbnails pick it up automatically.

> **react-pdf gotcha:** unitless `lineHeight` resolves against the `fontSize` declared in the
> *same* style rule (default 18pt if absent — not the inherited size). Every style rule that
> sets `lineHeight` must also set `fontSize`, and never set `lineHeight` on the page rule.
