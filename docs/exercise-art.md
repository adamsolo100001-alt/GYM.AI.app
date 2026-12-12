# Exercise artwork and catalog maintenance

The two supplied PDFs are design sources, not runtime dependencies. The UI reference informed the black-and-lime palette, training cards, workout controls, goal ring and medals. The app uses responsive HTML controls, not screenshots of the reference screens.

The second page of `GYM_AI_50_Exercise_Illustrations.pdf` contains **one unlabelled 1536 × 1024 raster**, arranged in 10 rows of five with uneven row heights. The numbers below are grid positions counted from the top left, one-based in reading order. They are not labels from the PDF.

Twenty-eight identifiable poses were individually cropped inside the green dividers, centered and padded, color-balanced and encoded as separate WebP files. Duplicate poses and unclear, distorted or severely truncated cells were not treated as additional movements. Some retained crops are low-resolution, especially toward the bottom of the source. Upsizing does not recover missing detail. Use the written cues for movement and range of motion.

| Cell | Exercise ID / WebP filename without extension |
| ---: | --- |
| 1 | `squat` |
| 2 | `goblet-squat` |
| 4 | `split-squat` |
| 5 | `step-up` |
| 6 | `glute-bridge` |
| 8 | `hip-hinge` |
| 9 | `deadlift` |
| 10 | `calf-raise` |
| 11 | `push-up` |
| 12 | `incline-push-up` |
| 13 | `knee-push-up` |
| 14 | `plank` |
| 15 | `side-plank` |
| 17 | `bird-dog` |
| 18 | `crunch` |
| 20 | `mountain-climber` |
| 21 | `bench-press` |
| 22 | `incline-press` |
| 23 | `shoulder-press` |
| 24 | `lateral-raise` |
| 25 | `front-raise` |
| 26 | `curl` |
| 28 | `triceps-extension` |
| 29 | `kickback` |
| 34 | `pull-up` |
| 36 | `chest-fly` |
| 38 | `wall-sit` |
| 48 | `band-pull-apart` |

Four individual supplemental illustrations were generated in the collection’s visual style: `row`, `child-pose`, `hip-stretch` and `jumping-jack`. The six generated plan covers and their cropped avatar images are editorial artwork, not demonstrations of the associated exercise list.

## Add a movement

1. Choose a stable, unique, URL-safe ID. Add one centered illustration at `public/images/exercises/<id>.webp` (current canvas: 660 × 350). Leave space near the upper-right favorite control. Record the source here.
2. Add an `Exercise` in `src/data/exercises.ts`. Use the types in `src/data/types.ts`. The target is repetitions by default, seconds with `timed: true`, and applies to each side with `perSide: true`. Include specific technique steps, mistakes and a safe simplification. Only link an `alternativeId` that exists.
3. Add prescriptions to `src/data/workouts.ts` if appropriate. Use `prescription(id, sets, target, restSeconds)` and keep a single entry per movement in a workout. Update catalog-count assertions if the library grows.
4. Run the unit and browser tests. Check the artwork in a card, on its detail screen and in a live session. Do not remove or rename an existing ID without migrating stored favorites, plans, sessions and history.
