# DIVI landing page: art direction and build contract

Everyone working on the landing page reads this first. The owner's brief is `docs/LANDING_BRIEF.md` (verbatim); this file is how we answer it together so nine people produce one page.

## 0. What the owner asked for, in their own words

- "i need a crazy landing page!", then "3d", then "only make ui for now, we'll see other things later".
- The brief: "Awwwards-level", "bold, but never chaotic", "visually breathtaking, incredibly clean, intuitive and professional". "Every animation must have a reason." "I've never seen a hospital website like this before."
- Earlier in the project: "don't make it look too childish, the website should give more premium vibe"; "make it white themed only, don't add an option for dark theme"; about 3D: "make it more smooth, the animation should not be blur at all".
- They removed a three.js DNA helix from the hero as "so bad": a generic sci-fi ornament. They love the CSS-3D skin block and the laser scene: realistic, tactile, about skin.

## 1. The idea

**A clinic seen in layers.** Skin has layers. A family has generations. A life has stages. DIVI looks at the whole person, so the page is built from layers: translucent material, light, hairlines and very large quiet type on warm white. Every 3D moment on the page (hero sculpture, speciality orbit, skin block, laser scene) is a physical object made of layers, so they read as one family.

Philosophy line from the brief, used once as an editorial statement: "Healthcare is not just about treating conditions. It is about helping people feel like themselves again."

Benchmark: a luxury skincare house with the clarity of Apple product pages. Not a tech demo. Not a hospital template.

## 2. Colour (tokens live in `/tokens.css`; use the role tokens, never raw hex)

| Role | Token | Value | Use |
|---|---|---|---|
| Page | `--ground` | #FAF9F6 warm white | every section background by default |
| Plane | `--plane` | #FFFFFF | things laid on the page: nav, panels, fields, image mats |
| Quiet plane | `--tint-plane` | #F0E7EB blush | one section in three at most, hover fills |
| Headline ink | `--ink-display` | #382039 deep plum | all display type |
| Body ink | `--ink` | #252326 charcoal | text |
| Soft ink | `--ink-soft` | #76536F muted plum | captions, labels, icons |
| Hairline | `--rule` / `--rule-ink` | #E9E7E4 / plum 18% | lines, borders |
| Action | `--action` | #AD198F (the logo colour) | the primary button, active states, the "light" in 3D scenes |

Rules: white only, no dark surfaces anywhere (the old dark top bar, dark hero, dark stats band and dark footer all go light). Brand magenta appears at most once per viewport besides the logo. No decorative gradients; a gradient is allowed only as light falling on a 3D object or as the soft plum light in the hero background. `--brand-soft` is decoration only (fails contrast as text). Material colours already inside the skin and laser scenes stay as they are.

## 3. Type

- Display: Cormorant Garamond (300, 400, 500; italic 400). Telugu and Hindi headlines fall back to Noto Serif Telugu / Noto Serif Devanagari, and `--k` shrinks display sizes for those languages automatically.
- Body: Noto Sans (400, 500, 600).
- Sizes: `--fs-mega` (footer signature, one-word statements), `--fs-d1` (hero), `--fs-d2` (section headlines), `--fs-d3`, `--fs-title`, `--fs-lead`, `--fs-body`, `--fs-small`, `--fs-micro`.
- Display is set light (300 at mega and d1, 400 below), leading `--lh-display`, tracking `--track-display`. Headlines are in `--ink-display`.
- Line breaks in headlines are designed, not left to the browser: each line is its own element, `<span class="line" data-i18n="key.l1">`, so every language keeps a deliberate break.
- Labels are sentence case, `--fs-micro`, `--ink-soft`. No tracked all-caps eyebrows. The one exception the brief asks for: the nav button reads BOOK A VISIT.
- No single italic or coloured word inside a headline. Italic is for whole quotations.
- Body text never animates and never sits on a moving 3D surface. Maximum line length 68 characters.

## 4. Layout

- Twelve columns, `--gap` between, `--gutter` at the page edges, content up to `--maxw`.
- Asymmetric by default: headlines start on column 1 or 4, text blocks are 4 to 6 columns wide, images bleed to one edge of the page. Nothing is centred except the footer signature and the final call to action.
- Section header pattern: a full-width hairline, then a small label in the left three columns (it matches the nav word for that section) with the oversized headline to its right. This is the only repeated chrome.
- Space is a material: `--s-xl` between sections, `--s-l` inside them.
- Corners are sharp (`--r-0`, `--r-s`). Round is reserved for objects that are round (orbs, slider handles, the cursor). Buttons are rectangles with `--r-s`.
- No cards as a layout device: separate things with hairlines, space and plane colour. A bordered rounded box with a shadow is a failure here.
- No shadows except `--float` on things that float (nav, hero panel, lightbox).
- No glassmorphism: floating things are solid `--plane` with a hairline.

## 5. Motion

Every motion has one of three jobs.

1. **Arrival** (once, when content enters): headlines rise line by line from behind a mask; a lead paragraph fades up 16px; images unveil with a clip-path wipe plus a slow inner scale from 1.08 to 1; hairlines draw from the left. Use the shared primitives (`data-reveal`, see `css/motion.css` and `js/motion.js` once they land) instead of inventing new ones.
2. **Depth** (scrubbed by scroll): the 3D scenes, and at most one parallax image per section (6% travel).
3. **Response** (to the pointer): magnetic primary buttons, the cursor ring with a context label, image hover (clip reveal plus 1.03 scale), underline redraw on links.

Tokens: `--ease-out`, `--ease-io`, `--t-fast`, `--t-med`, `--t-slow`. Nothing loops forever in view except the 3D scenes' idle drift. No scroll hijacking, no smooth-scroll library, never `preventDefault` on wheel or touch. `prefers-reduced-motion`: everything is simply there; scenes show a composed still.

3D rules learned on this project:
- Animate transforms only. No `filter: blur`, no `backdrop-filter` in or over a 3D scene. Never animate opacity or filter on an element with 3D-transformed children (it flattens and blurs them): fade leaf elements or use a flat colour veil.
- When motion stops, focal text and pictures sit at `translateZ(0) scale(1)`. No `will-change` on text that changes scale. Do not upscale photographs beyond 1.3 times their natural size.
- One `requestAnimationFrame` loop per scene with eased values, running only while the scene is on screen and the tab is visible. Passive listeners. No layout reads inside the loop.
- Canvas pixel ratio capped at 1.5. Phones get a lighter version of anything expensive.

Libraries: GSAP 3 with ScrollTrigger and SplitText, vendored in `/vendor`, for arrivals and scroll choreography in new code. The existing 3D scenes keep their own vanilla code and are enhanced in place. three.js only if the chosen hero sculpture needs it, loaded lazily. Icons: inline SVG in the Lucide style (1.5 stroke). React, Next.js, Tailwind and Framer Motion are not used on this page: the brief says to use the existing architecture, which is plain HTML, CSS and JavaScript, and GSAP does the job Framer Motion would.

## 6. Content rules

- Verified information only: what is already in `index.html`, `i18n.js` and `script.js` (taken from the clinic's own site), plus the copy lines the brief dictates. No invented statistics, awards, testimonials, qualifications, prices or outcomes.
- The only patient quotes are the three real Google reviews already on the page. The only patient photographs are the clinic's own files in `images/`.
- Medical wording never promises a result. "Results vary from person to person" and the quiz's "not a diagnosis" line stay.
- Three languages: every visible string needs English, Telugu and Hindi. Split text for animation by line or word, never by character.
- Copy fixed by the brief: hero "Care that sees / the whole you." with "Thoughtful healthcare for your skin, your family and every stage of life."; buttons "Book an Appointment" and "Explore Our Specialities"; nav Home, About, Specialities, Doctors, Gallery, Contact and BOOK A VISIT; stories headline "Every patient has a story."; final call "Your health deserves thoughtful care." with "Book a Visit" and "Talk to Our Team".

## 7. Quality bar

- Looks right at 1440x900, 1024x768, 820x1180 and 390x844. Phones get a rebuilt layout, not a shrunken desktop.
- One `<h1>` (the hero). Landmarks, labels, keyboard access and visible focus (`outline: 2px solid var(--action)`) everywhere. Text contrast 4.5:1 or better.
- No console errors. No layout shift: every image has width and height or an aspect ratio; fonts swap without jumping headlines out of their boxes.
- Nothing that worked before stops working: 3D orbit, skin explainer, laser scene, quiz, doctor profiles, before/after slider, gallery and lightbox, three languages, WhatsApp booking, feedback.

## 8. Never

A generic hospital template. Rows of identical cards. Random gradients. Everything rounded. Glass panels. Animation with no reason. Dark sections. Stock imagery. Emoji. Numbered markers on things that are not a sequence. Arrows glued to button text. Tracked all-caps eyebrows.
