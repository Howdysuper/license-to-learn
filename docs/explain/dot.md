# How Wendy works

Wendy is the driving instructor who greets visitors, gives the tour and answers questions. Read this with the files open.

## Is Wendy an AI?

No. She is a drawing plus a script. The home tour and page help live in `content/dot.ts`. Lesson directions live in `content/walkthrough.ts` and `components/guide/LessonGuide.tsx`. Nothing is sent anywhere, and she says so if you ask her. We chose this because the course teaches students to check AI, so a chatbot that could give wrong directions would be the wrong guide.

## The files

| File | What it does |
| --- | --- |
| `content/dot.ts` | The 8 tour steps, help for each page, 5 questions and answers |
| `components/guide/LessonGuide.tsx` | Shows what to read, what to press and how to finish. Resumes at the first unsolved question. Hiding it affects only that lesson. |
| `components/guide/Dot.tsx` | The drawing. Shapes for her body, plus joints at the shoulder, elbow and neck |
| `components/guide/Speech.tsx` | Shows her words one at a time, moves her mouth, and can read aloud |
| `components/guide/HeroDot.tsx` | The greeting at the top of the home page |
| `components/guide/Tour.tsx` | The tour: which step you are on, the buttons, and what she replies |
| `components/guide/SignDemo.tsx` | Step 2, where you pick the next word and the car changes lanes |
| `components/guide/ride.ts` | Remembers the step and scrolls the page to the next stop |
| `components/guide/AskDot.tsx` | The "Ask Wendy" button on every page |
| `lib/progress/next.ts` | Decides the one next thing to do |

## How a pose works

Her arm has two joints. In `app/globals.css`, each pose sets two angles, `--shoulder` and `--elbow`. "Wave" is one pair of angles and "point" is another. When the pose changes, the browser turns the arm from the old angles to the new ones.

## How the tour moves the car

The car on the home page already follows the scroll position. So the tour only has to scroll. `driveTo()` in `ride.ts` finds the next stop and scrolls there slowly, and the 3D road does the rest.

## How "what's next" is decided

`nextStop()` checks in this order: an unfinished lesson or lab you opened last, the next lesson, the module check, three labs, the Road Test, The Drive, the license. The first one that isn't finished wins. The home page, the Garage and Wendy all call this one function, so they can't disagree.

## If someone can't use part of it

- Prefers less motion: her words appear at once, the page jumps instead of driving, and she holds still.
- Uses a keyboard: every step can be done with Tab and Enter. Escape ends the tour.
- Uses a screen reader: the drawing is hidden from it, and each new step and reply is read out.
- No 3D: the same tour runs over still pictures.
- Doesn't want a tour: "Start Lesson 1.1" is right next to it, and "End tour" is on every step.

## Check yourself

1. Where would you change what Wendy says about the Toolkit page?
2. Why does Wendy not use a real chatbot? Give two reasons.
3. A student finished 1.1 and 1.2 and then opened 1.4 without finishing it. What does Wendy suggest? Which line decides that?
4. What happens to the tour if 3D is off?
