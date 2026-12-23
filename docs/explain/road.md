# How the 3D road works

For someone who has never used 3D. Read it with the files open. Everything is in `components/road/`.

## The idea

Real road signs glow because they send your own headlights back to you. In the replay, your **attention** is the headlight. If you noticed something last night, its sign lights up. If you didn't, it stays dark, and you only find out in the morning that it was there.

## What 3D is, in five words you need

| Word | What it means here |
| --- | --- |
| Scene | A list of everything in the world: road, signs, houses, car, lights |
| Mesh | One object: a shape plus a material (its color and how it reacts to light) |
| Camera | Where you are standing and which way you look |
| Renderer | The part that turns the scene into one picture on the page |
| Frame | One of those pictures. Many frames in a row look like movement |

Three.js is the library that does this. It is free and open source (MIT license). The signs, the road, the houses and the car are shapes we describe in code. No 3D models were downloaded.

## One number runs everything

`t` goes from 0 (last night) to 1 (morning). The play button raises it slowly. The slider sets it. "Skip to morning" makes it 1. `frame(story, t)` in `story.ts` answers "what should be on screen right now?": how far the car has gone, how bright each sign is, what the caption says, and how far dawn has come.

The 3D picture (`night.ts`) and the flat picture (`FlatNight.tsx`) both draw that answer. Neither one decides anything. That is why they always tell the same story, and why the tests can check the story without drawing it.

## The part everyone should be able to explain

```ts
// story.ts. points: 2 = seen, 1 = late, 0 = missed. left = metres to the sign
const far = points === 2 ? 28 : 10;
const near = points === 2 ? 20 : 7;
return points === 0 ? 0 : 1 - between(left, near, far);

// lanes.ts. each road gets its share of the width
width: x.p * TRUNK
```

**The first part.** The answer is how much light the sign sends back, from 0 to 1. A sign you saw starts to glow 28 metres away and is fully lit at 20. A sign you saw late starts at 10 metres, when you are almost past it. A sign you missed always returns 0. `points` comes from `score()`, the same scoring shown under the picture.

**The second part.** `x.p` is the chance of a word, such as 0.38 for "green". `TRUNK` is the width of the whole road. If the chance is 38%, that road gets 38% of the width. All the chances add up to 1, so all the roads add up to the whole road.

## The files

| File | Job |
| --- | --- |
| `story.ts` | Turns a finished night into six signs, and `t` into everything on screen. No drawing. |
| `lanes.ts` | Turns next-word odds into road widths. No drawing. |
| `kit.ts` | Builds the shapes both scenes use: signs, road, car, lights |
| `stage.ts` | Draws a frame only when something changed. Times itself. Frees memory at the end. |
| `night.ts` | The night drive |
| `fork.ts` | The fork in Lab L3 |
| `FlatNight.tsx` | The replay without 3D |
| `Road.tsx`, `ForkRoad.tsx` | Load the 3D, decide between 3D and flat, and hold the buttons |

## How the site picks 3D or flat

1. "Reduce motion" is on: flat, and it goes straight to morning. The 3D code is never downloaded.
2. The 3D code takes more than 4 seconds to arrive, or the browser can't do 3D: flat.
3. Ten hidden test frames are drawn and timed. If the middle one takes over 35 milliseconds: flat.
4. The first second of the real drive is timed too. If the page manages fewer than 20 frames a second: flat, before the first sign goes by.
5. Otherwise: 3D.

## The mirror

At night a second camera looks out of the back of the car. Its picture is drawn first and then pinned to the top of the windshield. The back of a road sign is blank, so when you pass one you missed, the mirror shows that a sign was there and can't tell you what it said.

## Things that went wrong while it was built

- The mirror first sat in the middle and covered the good signs. It moved to the left.
- The camera first turned away from the signs at dawn, so nobody saw them light up. Now it rises and goes back over the whole road.
- "You crashed" was visible under the picture before the drive was over. The results now wait for morning.
- At the end of a long sentence, the fork's camera went so far away that the picture was black.
- The caption for a missed sign first described the wrong moment. It now appears after the sign is behind you.

## What we chose not to make 3D

Lessons, the Garage, the Toolkit and the license card stay flat because 3D would add nothing there. The home page keeps its flat odds bars, because the first few seconds matter most. The detour in Lesson 3.3 stays a drawing: driving it would take longer and explain the same thing.
