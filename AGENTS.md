# AGENTS.md

Personal site for Kaylee Williams — [kaylee.dev](https://www.kaylee.dev). Astro 7 + Svelte + Tailwind 4, built with Bun, deployed on Vercel.

> Note: `public/AGENTS.md` is a different file — it deploys verbatim to `kaylee.dev/AGENTS.md` for agents visiting the live site. This root file is for agents working in the repo. When positioning copy changes, update both (the writing skill has the full surface map).

## Commands

- `bun install` — install dependencies
- `bun run dev` — local dev server
- `bun run build` — the verification step for any change (we run the native TS7 preview; `astro check` and TS-API tooling don't work here, so a passing build is the check)
- `bun run fmt` — Biome format + lint

## What this site is for

Anyone landing here should leave able to say what Kaylee builds, see proof she's good at it, and remember the site as distinctly hers. The audience is peer engineers evaluating her craft or c15t, recruiters sizing up scope, founders in the privacy/consent space, and AI agents summarizing "who is Kaylee Williams". Visitors skim fast: the first screen must land identity, credibility, and personality at a glance.

Kaylee is a **founding engineer at Inth (YC P26)** and co-author of c15t. Explain how she builds the web and mobile consent SDKs and the tools that trace changes in personal data handling in code and in production. Show the engineering decisions behind that work.

## Voice

Precise, understated, design-minded. Clean and self-assured — the work and the metrics carry the weight, adjectives don't. One or two genuine winks per page, never a stream of them. Confident, not loud. Warm, not corporate.

For any copy or content change, follow the writing skill at `.claude/skills/writing/SKILL.md` — it has the editorial method, the banned-phrase list, and the map of which file renders where.

## Anti-references (what this site must never become)

- **Generic AI-slop portfolio** — identical card grids, hero-metric template, no point of view.
- **A clone of burnedchris.com** — her boss's site is the quality bar, not a template. Borrow his clarity and one-line positioning; never his founder-editorial voice, his headline-metrics-in-prose habit, or narrated career moments ("the case I made on stage…"). Kaylee confirmed this preference directly: no static stats in copy, no self-mythologizing.
- **Try-hard cringe** — emoji buzzword soup, labels that announce personality ("TypeScript Maximalist 💜") instead of demonstrating it.
- **Corporate / sterile** — over-polished agency-template feel with no warmth.

## Design principles

1. **Show, don't announce.** Personality comes through specific, earned details (the GitHub waveform, the c15t diagram, the story behind Ender Chest), never labels that declare "I'm quirky."
2. **Practice what you preach.** She builds privacy/consent infrastructure; the site runs privacy-first, needs no cookie banner, and is fast. The site is proof of the work.
3. **Let the work carry the weight.** Real evidence (stars, downloads, shipped products, GitHub contributions, talks) over adjectives.
4. **Earned whimsy only.** One or two delightful moments executed excellently beat scattershot quirk.
5. **Accessibility:** WCAG 2.1 AA. The site is dark only. Use `--primary` for small red text and `--brand` for the name and large shapes; respect `prefers-reduced-motion`; keyboard-navigable controls with visible focus states. Give 44px links the `tap` class and full-width list rows the `row` class, so their focus rings fit.

## Layout decisions already made (don't relitigate)

- The homepage leads with the name in block letters, then privacy engineering at Inth, expandable open-source projects with c15t and Inth SDK metrics, and the three latest posts. Only the homepage has the GitHub waveform. Keep it small and never show a contribution total.
- Block letters are for the name only (`src/components/Wordmark.astro`). Photos are black and white prints in tilted red files (`src/components/PhotoFile.astro`), on `/experience` and `/connect`, not on the homepage. Keep a pile to five at most and leave every caption uncovered. The small two-tone portrait is for `/connect/share` and `/records`. We tried a contact sheet and a full-width strip. The sheet had less character and the strip pushed the job history down.
- The main navigation has Projects, Writing, Experience and Connect. There is no About page because it repeated the homepage. `/about` 301s to `/experience`, which has the job history, talks and judging. Inth is the focus there, so give each earlier role one short paragraph. Write the roles as plain paragraphs, without labelled entries. Keep those off the homepage. Keep `/records` separate.
- Experience detail pages are retired (`/experience/*` 301s to `/experience`); experience content renders there and in the agent markdown mirrors.
- Every HTML page has a markdown mirror (`*.md.ts`) plus `llms.txt` / `llms-full.txt` for agents. Content edits flow into these automatically — but check the mirrors when adding new content types.
