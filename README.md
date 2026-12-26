# Siva B. — Personal Academic Portfolio (`siva.psynexus.com`)

A single-page, editorial, dark-themed academic portfolio built with **Astro**, **React**, **GSAP**, and custom CSS — designed for performance, accessibility, SEO, and effortless future editing via a visual admin dashboard.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Content Architecture (Ready for a Visual Admin Dashboard)

All personal data is completely decoupled from UI components and stored inside `src/data/`:

| File | Contents |
| --- | --- |
| `src/data/profile.json` | Identity, hero labels, bio, philosophy, metrics, contact links, reference, portrait slot, section visibility/order |
| `src/data/journey.json` | Education and work experience timeline entries |
| `src/data/research.json` | Research domains and categorized methodological/software toolkit |
| `src/data/projects.json` | Expandable research projects including TNCMRG and Psy Nexus |
| `src/data/publications.json` | Peer-reviewed publications with DOI links, types, topics, and full citations |
| `src/data/teaching.json` | Teaching appointments, invited talks/workshops, and conference presentations |
| `src/data/achievements.json` | UGC-NET, GATE, Best Paper Awards, Q1 reviewing, memberships, courses, and certifications |
| `src/data/schema.json` | Manifest describing each collection for future admin UI form generation |

All components consume data exclusively through `src/lib/content.ts`. To connect a custom admin panel (or Git-based CMS such as Decap CMS / Keystatic / custom Cloudflare Worker + D1 admin), you only need to update `src/lib/content.ts` or write edits back to `src/data/*.json`.

### Adding a Portrait or Replacing the CV PDF

- **CV Download:** Replace `public/cv/Siva-B-CV.pdf` with your exact signed PDF CV at any time (keep the same filename, or update `site.cvPath` in `src/data/profile.json`).
- **Portrait Photo:** Place your photograph in `public/images/portrait.jpg`, then set `"portrait": { "enabled": true, "src": "/images/portrait.jpg", "alt": "Portrait of Siva B." }` inside `src/data/profile.json`.

## Deploying to GitHub & Cloudflare Pages (`siva.psynexus.com`)

1. **Initialize Git & Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial Siva B. academic portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/siva-portfolio.git
   git push -u origin main
   ```

2. **Create Cloudflare Pages Project (Free Tier):**
   - Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
   - Select your GitHub repository.
   - Configure build settings:
     - **Framework preset:** `Astro`
     - **Build command:** `npm run build`
     - **Build output directory:** `dist`
     - **Node.js version:** `20` or `22` (via `NODE_VERSION` env var if needed)
   - Click **Save and Deploy**.

3. **Bind Custom Subdomain (`siva.psynexus.com`):**
   - In your Cloudflare Pages project, go to **Custom domains → Set up a custom domain**.
   - Enter `siva.psynexus.com`.
   - Because `psynexus.com` is on Cloudflare (or external DNS), Cloudflare Pages will automatically add the `CNAME` record pointing `siva` → `<project>.pages.dev` and provision a free SSL certificate.

`public/_headers` (security headers + asset caching) and `public/robots.txt` + automated sitemap (`@astrojs/sitemap`) are already configured.
