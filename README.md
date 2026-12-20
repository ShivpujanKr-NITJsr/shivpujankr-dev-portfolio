# Shivpujan Kumar — Portfolio v2

A modern, interactive, responsive developer portfolio built with **React 18**, **Vite**, **Tailwind CSS**, **Framer Motion**, and **Lucide Icons**.

## Features
- **Dark / Light Mode Toggle** (persisted in `localStorage`)
- **Command Palette (`Ctrl + K` / `⌘ + K`)** to jump to sections, search projects, copy email, switch themes, or open links
- **Interactive Hero Code Card** (`profile.go`, `stack.json`, `milestones.sh`) + live GitHub repository count fetch
- **Expandable Experience Timeline** (AnventoLabs, GBTECH SERVICE, SharpnerTech, Freelancing, KEC International) & Education
- **Category-Filtered Skills Matrix** (Languages, Backend, Frontend, Blockchain, Databases, DevOps & Cloud, CS Core)
- **Interactive Projects Showcase** with category filters, search, looping demo video + **Watch Full Demo** lightbox (`Land Registry — Hyperledger Fabric`), case study modals, and type-matched links (GitHub, Live, npm, Play Store)
- **Interactive Resume Viewer** with **Print / Save PDF**
- **One-click Copy Email** + pre-filled Contact Form

## Run Locally
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
npm run preview
```

All profile, experience, skills, projects, and achievement data lives in `src/data/portfolioData.js`.
