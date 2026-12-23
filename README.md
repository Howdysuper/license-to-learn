# License to Learn

AI driver's ed for grades 9 to 12: three modules (18 lessons), six in-browser labs, four study tools, a Road Test and a printable AI license. Built for the 2026-27 TSA High School Webmaster event.

The site is fully static: no server, database, login, analytics or API keys. Progress is saved in the visitor's browser.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests: progress rules, lab math, citations, content links
npm run lint
npm run build    # writes the finished site to out/
```

## Where things are

| Folder | What it holds |
| --- | --- |
| `app/` | Pages (Next.js App Router) and `globals.css` (design tokens) |
| `content/` | Lessons, glossary, references, badges, Road Test bank, Policy Decoder table |
| `components/` | Header and search, lesson view, widgets, labs, Garage, road signs |
| `lib/progress/` | Progress model, rules (miles, stages, badges, streaks), storage, export codes |
| `lib/labs/` | Lab algorithms: n-gram model, logistic regression, digit recognizer, kNN, bias lab |
| `docs/pdf-src/` | HTML sources for the two PDFs in `public/pdf/` (open in Chrome and print to PDF) |
| `scripts/` | Post-build step that fixes prefetch file names when building on Windows |

## Deploy

```bash
npm run build
npx netlify-cli deploy --prod --dir out --no-build --site <site id>
```

## Before submission

1. Set the real TSA team ID: `teamId` in `lib/site.ts`, and in both files in `docs/pdf-src/`.
2. Replace `public/pdf/student-copyright-checklist.pdf` with the completed official TSA form.
3. Rewrite the Resources and AI Reflection in the team's own words (4 pages at most) and re-print it.
4. Run user testing and add the results to the About page.
5. Do the manual keyboard, screen-reader, Safari and iPad checks, then update the Accessibility page.
