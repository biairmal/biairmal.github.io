# Concept: "Blueprint"

**One particle cloud, redrawn for every section, over a faint line drawing.** About 40,000 points (17,000 on phones) form a technical drawing for each section. As you scroll they scatter like dust and settle into the next drawing. White points are the drawing. The glowing accent marks the part that matters.

## Lines (style B, picked by Bia)
Every drawing also has a 1px line layer at about 36% strength: glasses mesh edges, real coastlines on Earth, hourglass frame, plates, satellite. Particles still do the glow, drift and morph. On a section change the old lines fade out and the new ones redraw along their length once the particles settle. Accent lines follow the same glow as their particles. Comparison page: `style-compare/`.

## Model labels
Small one-line mono tags (dark box, accent square), joined by a thin white leader line to a ring dot on the exact point of the model. They follow the model and flip side near screen edges. Skill labels are hidden on mobile.

## The drawings
| Section | Drawing | What glows |
|---|---|---|
| Hero | Earth with real continents, two orbit rings, Jakarta lit | Jakarta, with data arcs flying to other cities |
| What I do | The glasses model from Hero and Mind | A web app dashboard reflected in the lenses, mirrored and curved, scrolling on its own with a drifting cursor |
| How I work | A building drawn on blueprint paper, then built brick by brick under a tower crane | Follows the step you are reading: the plan draws in, bricks drop one at a time, the bricks pour into solid walls while the roof and beacon go on, then the windows light up |
| Work 1 (bank rewrite) | 12 biller boxes feeding one engine cube | The engine, with pulses flowing in |
| Work 2 (stopped slipping) | Hourglass | The sand stream and the bottom pile |
| Work 3 (university) | Core DB stacks, a hexagonal middle layer, three separate Azure app windows | The middle layer, with white packets in and a separate accent flow to each app |
| Also shipped: global bank | A vault door swung open, deposit boxes inside, spoked wheel turning | Payments streaming into the vault |
| Also shipped: SoleUI | Design tokens at the bottom, two exploded stacks (React, Blazor) of primitives, components and pages | Toggles flip, sliders move, and one change rises up both stacks at once |
| Also shipped: travel order | A boarding pass with an approved stamp, a map with two pins | A plane flies the dashed route from request to booked flight |
| Also shipped: competition | A laptop showing a leaderboard, a trophy above it | The trophy turns, 17 markers orbit it, confetti falls |
| Experience | A spiral stair from the lab floor to a lit landing, one flight of four steps for each of the five milestones | The flight for the row you are reading. Flights already passed stay faintly lit |
| Skills | Six clusters with links | The cluster you hover in the list (labels sit on the clusters) |
| Contact | Detailed satellite (hinged panels, dish, thrusters) over Earth, centred on Indonesia | Signal rings grow from the feed horn and fade out softly |

## Motion rules (from Bia's feedback)
- Text only moves on entrance: words rise in, paragraphs fade up, numbers count up once. Nothing moves when idle.
- The background is always alive: Earth spins, pulses flow, stars twinkle, points drift a little.
- Cursor: a crosshair with X/Y numbers. Particles near it move aside and glow. Buttons don't move. Hover only changes colour.
- Parallax: the camera follows the mouse, stars move with scroll, the drawing drifts within its section, and big outline numbers sit behind each section.
- Section change: the points scatter and re-form, a thin scan line sweeps down.
- Mobile: a burger opens a side panel. Drawings sit in the top half, dimmer, with the text below.

## Type and colour
- Archivo extra bold, slightly expanded, tight. IBM Plex Mono only for drawing notes (labels, tags).
- Near-black with cold white. The accent is blue (#4d8dff).

## Still open
- "5+ client projects delivered" and "4 yrs" come from the CV text. Confirm the numbers.
- The CV link isn't on the page yet.

Files: the page is `app/blueprint/page.tsx` (route `/blueprint`). Markup in `components/blueprint/Blueprint.tsx`, styles in `blueprint.css` (all scoped to `.bp`), drawings and behaviour in `scene.js`, point data in `data.js`. The FIG captions and the accent switch were concept-only and are gone; the accent is fixed to blue.
