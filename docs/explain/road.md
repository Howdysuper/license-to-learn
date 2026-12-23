# How the 3D works

For someone who has never used 3D. Read it with the files open.

## The four places you see it

| Where | What it shows | File |
| --- | --- | --- |
| Home page | One drive from dawn to night, past every part of the course. The overhead signs show the three steps of the course. During Dot's tour they show a real next-word model's odds. | `components/world/trip.ts` |
| Garage | Your car, in the paint you pick, and a sign on the wall for every badge | `components/world/bay.ts` |
| The Drive, replay | Last night from the driver's seat. Signs you missed stay dark. | `components/road/night.ts` |
| Lab L3 | A fork where each road is as wide as its word is likely | `components/road/fork.ts` |

## The idea

Real road signs glow because they send your own headlights back to you. In the replay, your **attention** is the headlight. If you noticed something last night, its sign lights up. If you didn't, it stays dark, and you only find out in the morning that it was there.

## What 3D is, in six words you need

| Word | What it means here |
| --- | --- |
| Scene | A list of everything in the world: road, signs, houses, car, lights |
| Mesh | One object: a shape plus a material (its color and how it reacts to light) |
| Camera | Where you are standing and which way you look |
| Renderer | The part that turns the scene into one picture on the page |
| Frame | One of those pictures. Many frames in a row look like movement |
| Shader | A tiny program that runs once for every pixel. Ours draw the sky, the glow and the floor's reflection |

Three.js is the library that does this. It is free and open source (MIT license). The signs, road, trees, buildings and car are shapes we describe in code. No 3D models or textures were downloaded.

## One number runs each scene

**Home page.** Scrolling makes `s`, which counts stops: 0 is the start, 1 is the next stop, 1.5 is halfway to the one after. `tripAt(s)` in `route.ts` answers "where is the car, where is the camera, and what time is it?" `moodAt(time)` in `mood.ts` turns the time into sunlight, sky colors and fog.

**Replay.** `t` goes from 0 (last night) to 1 (morning). `frame(story, t)` in `story.ts` answers "what should be on screen right now?"

The 3D only draws those answers. That is why the tests can check the whole drive without a graphics card, and why the flat replay (`FlatNight.tsx`) always tells the same story.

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

## The files in `components/world/`

| File | Job |
| --- | --- |
| `route.ts` | The plan of the home page drive: where the road bends, where each stop is, where the camera stands. No drawing. |
| `mood.ts` | The light at every time of day. No drawing. |
| `engine.ts` | Draws a frame: the scene, then the glow around bright things, then smooth edges and final colors. Picks the sharpness. |
| `sky.ts` | Sky, clouds, stars, mountains, the sun and its shadows |
| `land.ts`, `meadow.ts` | Hills, road, grass and trees along the drive; the endless field in Lab L3 |
| `parts.ts` | Small helpers for shapes, painted pictures and smooth movement |
| `car.ts`, `cockpit.ts` | The car from outside, and the dashboard from inside |
| `signs.ts`, `props.ts` | Every road sign; the shop, school, bus, houses and lamps |
| `trip.ts`, `bay.ts` | The two scenes made from those parts: the drive and the Garage |

## Sharp, but never slow

1. Every computer starts at the sharpest setting. `settle()` draws a few real frames, times them and steps down until a frame takes less than 13 milliseconds. Sixty frames a second leaves 16.7.
2. Some browsers limit every page to about 30 frames a second to save battery. The engine notices when it has time left over and spends it on more sharpness.
3. If a computer can't manage it even at the softest setting, the page switches to still pictures.
4. Before the home page drive appears, it takes one unseen lap past every stop. Without that, a building had to be sent to the graphics chip in the middle of a scroll, and the page hiccuped.

On the laptop it was built on (Intel Iris Xe graphics, no separate graphics card), one home page frame took 10 to 13 milliseconds in the finished build. That browser was limited to about 28 frames a second on every page, with or without 3D, so we have **not** measured 60 on a screen. Nobody has timed it on a phone yet.

## Who gets no 3D

- "Reduce motion" is on, in the browser or in our settings: still pictures, and the 3D code is never downloaded.
- The browser can't do 3D, or loses it while running: still pictures or the flat replay.
- Screen readers: every canvas is hidden from them, because the words, numbers and buttons are ordinary page content.

The still pictures in `public/scenes/` are frames saved from these same scenes. If you change a scene, save them again so they still match.

## The mirror

At night a second camera looks out of the back of the car. Its picture is drawn first and then pinned to the top of the windshield. The back of a road sign is blank, so when you pass one you missed, the mirror shows that a sign was there and can't tell you what it said.

## Things that went wrong while it was built

- The mirror first sat in the middle and covered the good signs.
- The camera first turned away from the signs at dawn, so nobody saw them light up. Now it rises and goes back over the whole road.
- With high beams on, the signs were too bright to read, exactly when you need the answer. The paint now takes less of the headlights.
- The first 3D Garage was so bright that the badges washed out, and the wall posts covered some of them.
- After you picked the right lane on the home page, the car drove out of the picture. The camera now slides over with it.
- Twice, a resize arrived before the scene was finished and stopped the page's code. Both scenes now wait until they are ready.

## What stays flat

Lessons, quizzes, the Toolkit and five of the six labs. You read and type there, and moving scenery would get in the way.
