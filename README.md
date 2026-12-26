# Fieldwork

*Make the invisible visible.*

**Fieldwork** is a local-first generative art instrument built with React, TypeScript, Tailwind CSS, and Vite. Tune living particle systems, disturb them with your pointer, explore presets, and export images, motion, and portable recipes.

**Live demo:** https://tejasbfvvd.github.io/fieldwork/

## Tech Stack

- React 19 + TypeScript
- Vite 7 (`vite-plugin-singlefile`)
- Tailwind CSS v4
- Framer Motion & Lucide Icons

## Local Development

```bash
npm ci
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

Automatically built and deployed to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on every push to `main`.
