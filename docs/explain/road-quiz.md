# Quiz: can you explain the road?

One person asks, one person answers. Ask one question at a time. Don't read the answer until they have tried. The notes for the person asking are at the bottom.

1. Point at a lit sign. Why is it lit?
2. In `shine()`, what happens to a sign with 0 points? Which part of the line does that?
3. A sign has 1 point. The car is 15 metres away. Is it lit? How do you know?
4. "green" has a 38% chance. How wide is its road? What do all the roads add up to?
5. You drag the slider to the middle. What changes in the code, and what happens next?
6. What does the site do on a computer with no 3D? How would you show a judge?
7. When does the 3D stop drawing? Why does that matter?
8. Is the 3D only for looks? Give your answer in two sentences.
9. Which parts did AI suggest, and which did your team choose? What did you have to fix?

---

## Notes for the person asking

1. The student noticed that thing during the night. The brightness comes from the score, the same one shown under the picture.
2. It returns 0, so it stays dark all night. `points === 0 ? 0 : ...` does that.
3. No. With 1 point it starts to light at 10 metres and is fully lit at 7.
4. 38% of `TRUNK`, which is 4.6 metres, so about 1.75 metres. Together they add up to 4.6, the whole road.
5. `t` becomes 0.5. `frame(story, 0.5)` works out everything on screen, and the next picture shows it.
6. It shows the flat drawing with the same story. Turn on "Reduce motion" in the site's settings and replay the night.
7. When its canvas scrolls off the screen or the tab is hidden. It saves battery. While you can see it, it keeps drawing, because the grass, clouds and lights move.
8. A good answer says that the overhead signs show a real model's odds during the tour, a sign in the replay lights only if you noticed it, and the roads in Lab L3 are as wide as the odds. It also admits that the scenery is there to make the course feel like one trip.
9. Only the team can answer this. Be exact and honest.
