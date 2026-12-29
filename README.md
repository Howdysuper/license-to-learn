# License to Learn

AI driver's ed for grades 9 to 12: three modules (18 lessons), six in-browser labs, four study tools, a written Road Test, a behind-the-wheel test called The Drive, and a printable AI license. Built for the 2026-27 TSA High School Webmaster event.

All course content is static and open to guests. Guest saves stay in the browser. Optional email and Google login use Netlify Identity (open registration, email verification required, Google provider enabled). Deploy netlify/functions alongside out for versioned Netlify Blobs saves. No secrets belong in client code.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # questions, license rules, labs, prompts, The Drive, the 3D route and its pictures, Wendy, citations, links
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
| `lib/drive/`, `content/drive/` | The Drive: the scoring engine, and one data file for each night |
| `components/world/` | The 3D toolbox (light, sky, land, car, signs, buildings) and two scenes: the home page drive and the Garage. Start with `docs/explain/road.md` |
| `components/guide/`, `content/dot.ts`, `content/walkthrough.ts` | Wendy, the instructor: the drawing, the tour, the "Ask Wendy" button and every line she says. Start with `docs/explain/dot.md` |
| `components/road/` | The Drive's 3D replay, the 3D fork in Lab L3 and their flat versions |
| `public/scenes/` | Still pictures of our own 3D scenes: page headers, and what visitors see without 3D |
| `design/missed-sign/` | Three versions of one moment, for the team to compare and vote on |
| `public/models/` | MobileNet v2 (Google, Apache 2.0), so Lab 1 needs no other server |
| `docs/pdf-src/` | HTML source for the AI reflection PDF in `public/pdf/` (open in Chrome and print to PDF) |
| `scripts/` | Post-build step that fixes prefetch file names when building on Windows |

## Deploy

```bash
npm run build
npx netlify-cli deploy --prod --dir out --no-build --site <site id>
```

## Before submission

0. Vote on the missed sign (`design/missed-sign/README.md`), and take turns with `docs/explain/road-quiz.md`.
1. Set the real TSA team ID: `teamId` in `lib/site.ts`, and in `docs/pdf-src/resources-and-ai-reflection.html`.
2. Replace `public/pdf/student-copyright-checklist.pdf` with the completed official TSA form.
3. Rewrite the Resources and AI Reflection in the team's own words (4 pages at most) and re-print it.
4. Read through `docs/question-review.md` and approve or change each question.
5. Run user testing and add the results to the About page.
6. Do the manual keyboard, screen-reader, Safari and iPad checks, then update the Accessibility page.
