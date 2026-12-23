# Three ways to miss a sign

Open `1.html`, `2.html` and `3.html` in Chrome or Edge. Each plays the same eight seconds: a careless Tuesday, and the first sign you missed.

**How to vote.** Each person watches all three once, in a different order, without talking. After each one, write down what you think happened. Pick the one the most people understood. If two tie, pick the one you would show a friend.

| Person | Version 1: what happened? | Version 2 | Version 3 | Which would you show a friend? |
| --- | --- | --- | --- | --- |
| | | | | |
| | | | | |
| | | | | |

**Read this only after you vote.** What each one is meant to feel like:

1. **The shape.** A black sign slides past the stars. You should feel that something was there and you were too late to read it.
2. **The gap in the stars.** The sign is the same color as the sky, so only the stars go out. You should wonder if you saw anything at all.
3. **The mirror.** Ahead of you there is almost nothing. Then your own tail lights show the blank back of a sign in the mirror. You should feel certain that you missed something, and unable to find out what.

The site uses version 3 for now because it was the AI's pick. To change it, edit one word in `components/road/night.ts`: `miss: Miss = "mirror"` can be `"shape"` or `"stars"`. To rebuild these pages after changing the 3D code, run `node design/missed-sign/build.mjs`.
