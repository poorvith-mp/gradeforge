# SEO, AEO and GEO: what the code does and what it can't

## In the repo
- `src/seo/pages.ts` holds every page's title, description, social card, JSON-LD and FAQ. `npm run seo` writes the HTML entries, `public/sitemap.xml` and `public/llms.txt`.
- The SEO pages answer one question each, answer first, with a worked example and an official source: VTU SGPA, Presidency University CGPA, MIT GPA, US 4.0 GPA, CGPA to percentage, SGPA vs CGPA.
- `public/robots.txt` welcomes search and AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot and others).
- Social cards: `public/social/og-<page>.png` (1200×630, Open Graph, LinkedIn, WhatsApp) and `x-<page>.png` (1200×600, X).

## After each deploy
1. Submit `https://gradeforge.poorvithmp.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools. Bing also feeds Copilot and ChatGPT search.
2. Check one SEO page in the Rich Results Test (FAQ) and the X and LinkedIn post inspectors (cards).

## Off-site (backlinks and mentions: code can't do these)
- Link GradeForge from poorvithmp.com (project page and footer) and from the GitHub README.
- Answer real "how do I calculate VTU SGPA / CGPA to percentage" questions on Reddit (r/VTU, r/Indian_Academia), Quora and Stack Exchange with the worked formula and a link to the matching SEO page.
- List it on Product Hunt, AlternativeTo and student tool roundups.
- Post with the platform cards from `Downloads/Social Cards/GradeForge`: Square and Instagram-Feed for Instagram posts, Stories-Status for stories and WhatsApp status, LinkedIn for LinkedIn posts, X for X.
