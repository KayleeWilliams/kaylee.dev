---
name: writing
description: Voice, editorial method, and content-flow map for writing or editing any copy on kaylee.dev — page prose, project/experience descriptions, SEO strings, or agent-mirror content. Use before touching anything in content/ or user-facing strings in src/.
---

# Writing for kaylee.dev

## The method: story = facts in causal order

Kaylee writes concisely and factually — keep that. "Storytelling" here never means long narrative prose. It means every section has a spine:

1. **Why** — the problem, stated concretely (e.g. "consent tooling is usually the worst code on a page").
2. **What** — the thing she built in response.
3. **Proof** — a shipped artifact the page can show for itself: a project link, live star/download badges, the appearances list, a benchmark. Prose never restates the numbers or retells the moments.

One "why" sentence is usually enough. If a paragraph only lists whats, it's a job description, not copy — add the causal link or cut it.

Connect the Inth SDK and c15t to the engineering decisions behind consent enforcement. Explain how Code Audit and Website Audit detect changes to data collection. Keep the title **founding engineer at Inth**.

## Voice rules

- Precise, understated, design-minded. Short sentences. No hedging, no hype.
- Max one or two winks per page, and they must be earned (a real observation, not decoration).
- **No hardcoded metrics in prose.** Stars/downloads live in the c15t stats; static numbers go stale and read as founder copy. Kaylee rejected "1,800+ stars and 190K+ downloads a month" in about prose explicitly.
- **No narrated career moments.** Talks and judging live in the appearances list; prose doesn't retell them ("the case I made on stage…" was rejected as sounding like her boss).
- First person, her voice. She is not the founder-editorial register of burnedchris.com — borrow its clarity, never its tone or its self-mythologizing.

## Banned

- "bloat", "no bloat", "zero bloat", "minimal bundle" as self-description — filler we removed twice already.
- Adjective-stacked capability claims ("blazing fast", "beautifully crafted", "high-performance X") — replace with the number or artifact that proves it.
- Labels that announce personality instead of demonstrating it.
- Static star/download counts written into prose (badges carry the numbers live).
- Self-referencing achievements narratively ("the case I made on stage at…"). The artifact list is the proof; prose stays about the work.
- Long biographical narrative ("My Story" pages, dramatic turning points). Not her genre.

## Humanize (AI-pattern sweep)

Distilled from Wikipedia's "Signs of AI writing" (via blader/humanizer). These patterns read as machine-generated; sweep for them in every copy change.

**Dashes.** No em or en dashes in `<title>` strings, meta descriptions, `person.json` meta fields, or the `/llms.txt` summary — use a colon, a comma, or a new sentence. Titles are natural phrases ("About Kaylee Williams", "Projects by Kaylee Williams"), not "Page — Name" separators. In page prose an em dash is allowed but rationed: at most one per paragraph, and only where a comma or period wouldn't do. (Dashes separating a link from its annotation in generated link lists are layout, not prose — fine.)

**Sentence shapes to rewrite:**

- Copula avoidance: "serves as", "stands as", "boasts", "features" → just say "is" / "has".
- Tacked-on "-ing" analysis: "…, showcasing her commitment to…" → cut, or make it its own factual sentence.
- Negative parallelism: "not just X, it's Y", "it's more than a banner" → state what it is.
- False ranges: "from consent to compliance" when the endpoints aren't a scale → list the actual things.
- Forced rule-of-three triads for rhythm. Real lists of projects such as c15t, Cookiebench and Leadtype are exempt.
- Filler: "in order to", "it's important to note", "at this point in time" → shorter.
- Generic upbeat closers ("exciting times ahead") → end on a fact or don't add an ending.

**Vocabulary to avoid:** delve, showcase, landscape (abstract), tapestry, testament, underscore, pivotal, crucial, vibrant, seamless, robust, leverage, foster, elevate. These co-occur in AI text; each has a plainer word.

Titles and descriptions in `lib/seo.ts` have hard limits: title ≤60 chars, description ≤160. Descriptions are complete sentences, not keyword fragments.

## Content-flow map (where each string renders)

| File | Renders |
|---|---|
| `content/site/about.md` | `/about` prose. The main story arc lives here. Experience and appearances render below it on the same page — don't repeat them in the prose. |
| `content/site/hero.md` | The privacy engineering introduction on the homepage, `/index.md` and `/llms-full.txt`. |
| `content/site/profile.md` | Profile introduction in `/index.md` and `/llms-full.txt`. |
| `content/site/person.json` | `description` = homepage SEO meta. `bio` = records-page subtitle — **it truncates, keep it short**. `appearances` and `speaking` render on `/about#speaking` and in the Markdown copies. |
| `content/experience/*.md` | Frontmatter `description` shows in the `/about` experience list. These descriptions also appear in the Markdown copies. The detail pages redirect to `/about`. |
| `content/projects/*.md` | Featured descriptions appear in the homepage disclosures. The body of each featured project appears on `/projects`. Other projects use the description as a short label. |
| `public/AGENTS.md` | Deploys verbatim to `kaylee.dev/AGENTS.md` — the agent-facing site doc. **Not the same file as the repo-root `AGENTS.md`** (contributor doc). Its one-line positioning must stay in sync with the thesis. |
| `lib/agent-markdown.ts` | Builds the individual mirrors, `/sitemap.md` and `/llms.txt`. The summary comes from `person.json`. `/llms.txt` is the first agent entrypoint — update its summary whenever positioning changes. |
| `lib/seo.ts` | Per-page `<title>`/meta descriptions. |

## Checklist before finishing a copy change

1. Does every paragraph have a why → what → proof spine (or serve one)?
2. Any banned phrases introduced? Grep for `bloat` and `minimal bundle`.
3. Humanize sweep: no `—`/`–` in `lib/seo.ts`, `person.json` meta fields, or the `/llms.txt` summary (`grep -n "—" lib/seo.ts content/site/person.json lib/agent-markdown.ts` — hits in generated link lists are fine); no words from the vocabulary list above.
4. If you touched `person.json` `bio`, check it against the records-page truncation.
5. `bun run build` passes (this is the only check — `astro check` doesn't work on the TS7 preview).
6. Skim the corresponding markdown mirror (`/about.md`, `/llms.txt`) output if the content feeds it.
