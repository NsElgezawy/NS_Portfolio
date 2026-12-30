# NS Portfolio

Static bilingual portfolio for GitHub Pages. Open index.html or run
`python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/.
The browser needs no build tools or GitHub token.

## Architecture

```text
projects.json ── build.py ──┬─ index.html (cards and posts regions)
                            ├─ project-*.html (one route per project)
                            ├─ note-*.html (technical articles)
                            ├─ recruiter.html
                            ├─ 404.html
                            └─ sitemap.xml

translations.js ── shared English to Arabic dictionary
tools.js ───────── shared navigation, commands, progress, copy and share
script.js ──────── home filters, language, modes, video dialog and contact
tailwind.css ───── prebuilt utility classes
style.css ──────── themes, layouts, responsive behavior and animations
assets/ ────────── local images and PDF
```

## Editing and deployment

1. Edit projects.json and keep existing keys stable. A key determines the shareable URL.
   Use a comma-separated category list, tags for technology filters, and status for progress.
   Year means repository creation year. Leave it empty when unverified.
   Optional fields include repo, image with alt, video (YouTube ID), chart and article.
   Article starts with the heading followed by paragraphs. Chart values use percentages by
   default, fractions below one, or an explicit scale such as seven development cases.
2. Update translations.js for new English strings. The language preference is shared across routes.
3. Edit featured in build.py to change the shortlist on both home and recruiter pages.
   Edit home sections outside the cards and posts markers directly in index.html.
4. Run `python build.py` using Python 3.10+ with the standard library. Run
   `python verify.py` and check the diff. Remove obsolete generated files when retiring a slug.
5. Publish the root with generated HTML and assets together. For a different host change
   base in build.py and metadata in index.html before rebuilding.

## Evidence and integrations

Repository links point to the project READMEs. Content is reviewed manually, never
fetched at runtime. ClaimGraph metrics describe M1 only. PCB scores refer to validation.
QALAM is a design case study. The bench test is proposed. No testimonials are assumed.
The site uses Formspree for submissions, GoatCounter for analytics, external fonts,
GitHub dashboard images and click-to-load YouTube embeds. No message is sent by tests.
Each article requires a numeric discussion field for its GitHub Discussions thread. Install the Giscus GitHub App on NS_Portfolio to enable inline comments. The direct thread link remains available independently.
