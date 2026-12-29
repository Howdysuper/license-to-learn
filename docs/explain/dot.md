# How Wendy works

Wendy is the driving instructor who greets visitors, gives the tour and answers questions. Read this with the files open.

## Is Wendy an AI?

No. She is a drawing plus a script. The site tour and page help live in `content/dot.ts`. Lesson directions live in `content/walkthrough.ts` and `components/guide/LessonGuide.tsx`. Nothing is sent anywhere, and she says so if you ask her. We chose this because the course teaches students to check AI, so a chatbot that could give wrong directions would be the wrong guide.

## The files

| File | What it does |
| --- | --- |
| `content/dot.ts` | The 19 real page stops, help for each page, 5 questions and answers |
| `components/guide/LessonGuide.tsx` | Shows what to read, what to press and how to finish. Resumes at the first unsolved question. Hiding it affects only that lesson. |
| `components/guide/Dot.tsx` | The drawing. Shapes for her body, with an articulated arm, blinking eyes, stitched badge and speaking mouth |
| `components/guide/Speech.tsx` | Shows her words one at a time, moves her mouth, and can read aloud |
| `components/guide/HeroDot.tsx` | The greeting at the top of the home page |
| `components/guide/Tour.tsx` | Finds and highlights a real target, explains it and links to the next page |
| `components/home/Journey.tsx` | Plays the 3D route on arrival and hands the camera to the reader on scroll |
| `components/guide/ride.ts` | Remembers whether the tour is active in this tab. The URL determines the step. |
| `components/guide/AskDot.tsx` | The "Ask Wendy" button on every page |
| `lib/progress/next.ts` | Decides the one next thing to do |

## How a pose works

The SVG groups for the arm, face, feet and mouth animate independently. The floating companion follows the cursor vertically or stays at the bottom on small screens. You can switch her side. During the tour, her hand points toward the highlighted part of the page. The guide stays outside the content; the page still works.

## How the drive works

The silent, 25-second desktop and portrait movies in public/drive are renders of the project’s own Three.js scene. They use trip.still(frame / 150) at 30 fps over the same five road segments. The road starts automatically without changing the page’s scroll position. Scrolling takes control of the camera; on capable devices live Three.js takes over. Slower browsers seek within the rendered movie. If movie playback fails, the site can use a canvas drive instead.

The numbered site tour is independent from the animation. The user moves between actual pages, not slides. Providers skips last-visited tracking during the tour, so previewing a lesson or lab does not replace the student’s resume point. End the tour with Escape or the close button. Choose Ask Wendy to replay it.

## How "what's next" is decided

`nextStop()` checks in this order: an unfinished lesson or lab you opened last, the next lesson, the module check, three labs, the Road Test, The Drive, the license. The first one that isn't finished wins. The home page, the Garage and Wendy all call this one function, so they can't disagree.

## If someone can't use part of it

- Prefers less motion: the drive starts still. Enable driving changes the site preference only. The Reduce motion checkbox has priority.
- Uses a keyboard: every step can be done with Tab and Enter. Escape ends the tour.
- Uses a screen reader: the drawing is hidden from it, and each new step and reply is read out.
- No 3D: the silent render still shows the 3D route. The tour also works with motion paused.
- Doesn't want a tour: "Start Lesson 1.1" is right next to it, and "End tour" is on every step.

## Check yourself

1. Where would you change what Wendy says about the Toolkit page?
2. Why does Wendy not use a real chatbot? Give two reasons.
3. A student finished 1.1 and 1.2 and then opened 1.4 without finishing it. What does Wendy suggest? Which line decides that?
4. What happens to the tour if 3D is off?
