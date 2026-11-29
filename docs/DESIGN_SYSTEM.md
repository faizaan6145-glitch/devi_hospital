# DIVI platform design system: the ruled ledger

Binding for everything under `/platform`. The homepage keeps its own styles. Every hex is final; contrast ratios are computed (WCAG 2.1).

## 1. Principles

1. **Rule, not box.** Whitespace first, hairline second. A container only for what floats.
2. **Serif announces, sans works.** Cormorant names the page, the overlay and the day's headline figures. Everything else is Noto Sans.
3. **Plum means here, act or live:** primary action, location, selection, focus, the consultation in progress.
4. **Ink is the resting state.** Finished work prints in ink; colour marks what still needs someone.
5. **Keyboard is a complete path** through every list, calendar and action.
6. **One signature: the orbit** (section 9). The homepage's shoulder, slanted button, tilt, grain, glare, gradients and uppercase lead stay on the homepage.

## 2. Never

- Dark mode, `dark:` variants, a `.dark` class, a theme provider or a theme toggle. Strip the dark blocks shadcn generates.
- A box, card or shadow around in-flow content; grids of identical cards; icon-in-circle stat tiles.
- Plum as decoration; gradients, blur, grain, tilt, glare.
- Cormorant below 22px, heavier than 500, uppercase, or in a table, form, button, navigation item, badge, calendar event or chart.
- Eyebrows over headings, zebra rows, vertical table lines, tinted pills in table rows, monospace.
- Donuts, pies, dual axes, area fills, chart draw-in.
- Fade-up on load, stagger, count-up, scroll reveal, spring, bounce.
- Status by colour alone; hover-only actions; exclamation marks.

## 3. Tokens

### 3.1 `/tokens.css` (shared with the homepage)

Exactly these on `:root`; names and values match `styles.css`.

| Token | Value |
|---|---|
| `--primary` | `#AD198F` |
| `--brand-secondary` (new) | `#B92491` |
| `--plum` | `#8D347F` |
| `--pink-light` | `#D18AC1` (2.59 on white: never text) |
| `--dark` | `#26384A` |
| `--white` | `#FFFFFF` |
| `--light-bg` | `#F5F3F5` |
| `--text-muted` | `#6B7280` (homepage only: fails AA on the tints, 4.43 and 3.91) |
| `--tint` | `#F4E2F0` |
| `--tint-2` | `#FAF3F8` |
| `--line` | `#EAD9E6` |
| `--surface-2` | `#FBF7FA` |
| `--shadow-sm` | `0 1px 2px rgba(38, 56, 74, .05), 0 8px 24px -12px rgba(38, 56, 74, .14)` |
| `--shadow-lg` | `0 2px 4px rgba(38, 56, 74, .05), 0 30px 60px -24px rgba(141, 52, 127, .28)` |
| `--display` | `"Cormorant Garamond", "Noto Serif", Georgia, serif` |
| `--body` | `"Noto Sans", "Noto Sans Telugu", "Noto Sans Devanagari", system-ui, sans-serif` |
| `--ease` | `cubic-bezier(.2, .8, .2, 1)` |

**Naming trap.** `styles.css` uses `--secondary` (`#B92491`), `--muted` (`#6B7280`) and `--accent` (`#8D347F`); shadcn gives the same three names other meanings. `/tokens.css` must NOT define `--secondary`, `--muted` or `--accent`. The homepage keeps its own in `styles.css`; the platform defines the shadcn meanings in `platform/src/styles/globals.css`. `--primary` means the same in both, so globals.css does not redeclare it.

### 3.2 `globals.css` (Tailwind v4, shadcn)

`@import "tailwindcss"; @import "tw-animate-css"; @import "../../../tokens.css";` then this `:root`, then `@theme inline` mapping each variable to `--color-*`, plus `--font-sans: var(--body); --font-display: var(--display); --ease-brand: var(--ease);`.

| Variable | Value | Note |
|---|---|---|
| `--background`, `--card`, `--popover` | `#FFFFFF` | |
| `--foreground`, `--card-foreground`, `--popover-foreground` | `#26384A` | 12.02 on white, 9.72 on `#F4E2F0` |
| `--primary` | `#AD198F` | from tokens.css |
| `--primary-foreground` | `#FFFFFF` | 6.34 |
| `--secondary` | `#F4E2F0` | secondary button, selected row, applied filter |
| `--secondary-foreground` | `#8D347F` | 5.80; also the link colour (7.17 on white) |
| `--muted` | `#F5F3F5` | skeletons, chips, closed hours |
| `--muted-foreground` | `#5F6675` | 5.76 white, 4.66 on `#F4E2F0`, 4.9+ on status tints |
| `--accent` | `#FAF3F8` | hover, keyboard highlight, today |
| `--accent-foreground` | `#26384A` | 11.01 |
| `--destructive` | `#A8323E` | white on it 6.58 |
| `--border` | `#EAD9E6` | hairline |
| `--input` | `#9A8696` | control border, 3.37 |
| `--ring` | `#AD198F` | |
| `--radius` | `8px` | |
| `--sidebar`, `--sidebar-foreground` | `#FFFFFF`, `#4A5868` | |
| `--sidebar-primary`, `--sidebar-primary-foreground` | `#AD198F`, `#FFFFFF` | |
| `--sidebar-accent`, `--sidebar-accent-foreground` | `#FAF3F8`, `#26384A` | |
| `--sidebar-border`, `--sidebar-ring` | `#EAD9E6`, `#AD198F` | |
| `--chart-1` to `--chart-6` | `#AD198F` `#B97F12` `#28619E` `#C76BB2` `#228C6E` `#7566C6` | |
| `--ink-2` | `#4A5868` | secondary text, 7.27 |
| `--primary-hover`, `--primary-active` | `#8D347F`, `#742768` | white 7.17, 9.41 |
| `--disabled`, `--scrim` | `#9AA1AB`, `rgba(38, 56, 74, .32)` | |
| `--st-<status>-bg`, `-fg`, `-dot`; `--seq-0` to `--seq-6` | sections 4 and 5 | |

Plain `@theme` (literals, so utilities equal brand tokens): `--radius-sm: 4px; --radius-md: 8px; --radius-lg: 12px; --radius-xl: 18px; --radius-2xl: 22px;` `--shadow-sm` and `--shadow-lg` set to the two brand shadows verbatim (no other shadow utility is used); `--breakpoint-md: 48rem; --breakpoint-lg: 64rem; --breakpoint-xl: 90rem` (768, 1024, 1440; base styles target 390). Fonts: reuse the homepage `<link>`.

**Focus,** every interactive element: `outline: 2px solid #AD198F; outline-offset: 2px`. Replace shadcn's `ring-ring/50 ring-[3px]` with `outline-2 outline-offset-2 outline-ring`; inputs also turn their border plum.

## 4. Status colours

Glyphs are 12px SVG orbs that fill as the visit advances. On white: glyph in the dot colour, label in ink. In a pill or calendar event: tint ground, glyph in the text colour.

| Status (label) | Background | Text | Ratio | Dot | On white | Glyph |
|---|---|---|---|---|---|---|
| `requested` (Requested) | `#FBF1DC` | `#8A5A00` | 5.28 | `#B97F12` | 3.44 | hollow ring |
| `confirmed` (Confirmed) | `#E8EEF4` | `#2C4A6B` | 7.82 | `#4A7FC0` | 4.13 | half disc |
| `checked_in` (Checked in) | `#E3F1F2` | `#17636B` | 5.98 | `#0F766E` | 5.47 | full disc |
| `in_consultation` (In consultation) | `#AD198F` | `#FFFFFF` | 6.34 | `#AD198F` | 6.34 | full disc, halo |
| `completed` (Completed) | `#F5F3F5` | `#26384A` | 10.89 | `#26384A` | 12.02 | tick |
| `cancelled` (Cancelled) | `#F5F3F5` | `#5B6472` | 5.42 | `#858C98` | 3.39 | slashed ring |
| `no_show` (No-show) | `#FBE9EA` | `#A8323E` | 5.62 | `#A8323E` | 6.58 | cross |
| success | `#E4F1EA` | `#2F6B4F` | 5.41 | `#2F6B4F` | 6.29 | circle-check |

Halo: `box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 3px #AD198F`. Semantic states reuse rows: warning = requested (triangle-alert), info = confirmed (info), danger = no_show (octagon-alert), neutral = cancelled (minus). Other entities: draft, new, pending, due = warning; scheduled = info; issued, approved, converted, done = success; missed = danger; void, dismissed, declined = neutral.

## 5. Charts

**Categorical, fixed order, never cycled:** `#AD198F` `#B97F12` `#28619E` `#C76BB2` `#228C6E` `#7566C6` (on white 6.34, 3.44, 6.38, 3.40, 4.16, 4.70). Adjacent pairs separate under protan, deutan and tritan (validated, worst 10.3). Blue and violet are close, so slots 3 and 6 never sit side by side and five or more series get direct labels. A seventh folds into "Other" `#4A5868`. Colour follows the entity, not its rank.

**Sequential plum:** zero `#F5F3F5`, then `#DDA3D0` `#CB78B8` `#BA4AA2` `#AD198F` `#7E1568` `#4F0E42`.

| Element | Rule |
|---|---|
| Frame | A figure, not a card: section-title heading, one 12/16 muted caption with units, plot on bare canvas, "Table" toggle and "CSV" |
| Series | Single = `#AD198F`; previous period `#9A8696` dashed 4 4. By status = status dot colours. Department mix = ranked bars in one plum |
| Marks | Lines 2px, 8px point on hover only. Bars max 28 wide, 4px top radius, 2px white gap, y from zero |
| Grid, axes | Horizontal `#EAD9E6` lines only, baseline `#9A8696`, no tick marks, at most 5 y ticks, labels 11/16 `#5F6675` tabular |
| Tooltip | White, hairline, radius 8, `--shadow-sm`, 12px: date ink 600; per row an 8px swatch, name `#4A5868`, value ink 600 right-aligned. Lines get a 1px `#9A8696` crosshair, bars a `#FAF3F8` band |
| Legend | None for one series. Otherwise above the plot, left, 12px `#4A5868`, click toggles; up to four series also labelled at line end |
| Heatmap | Ramp cells, radius 2, 2px gap, min and max legend |
| Behaviour | Marks click through to the filtered appointment list. `isAnimationActive={false}` |

## 6. Type

| Role | Font | Size/line | Weight | Tracking | Use |
|---|---|---|---|---|---|
| Page title | Cormorant | 36/40; 30/34 under 1024; 26/30 under 768 | 500 | -0.01em | one per page |
| Overlay title | Cormorant | 24/28 | 500 | 0 | dialog, drawer, Patient 360 name, empty and auth headline |
| KPI numeral | Cormorant | 40/40; 32/32 under 768 | 500 | -0.01em | day line only |
| Section title | Noto Sans | 15/22 | 600 | 0 | sections, figures |
| Body | Noto Sans | 14/22; patient 15/24 | 400 | 0 | |
| Table header | Noto Sans | 12/16 | 600 | 0 | `#4A5868`, sentence case |
| Table cell | Noto Sans | 13/20 | 400; identity column 600 | 0 | |
| Label, button, nav | Noto Sans | 13/18 | 600; nav 500, active 600 | 0 | |
| Helper, error, badge | Noto Sans | 12/16 | 400; error, badge 500 | 0 | |
| Axis, time gutter, kbd | Noto Sans | 11/16 | 400; kbd 500 | 0 | |
| Attribute chip | Noto Sans | 11/1 | 500 | 0.04em | uppercase, `#5F6675` on `#F5F3F5`, radius 4. Tags only (source, role, kind, DEMO), never above a heading |

**Numerals.** All data is `tabular-nums lining-nums`; numeric columns right-aligned, identifiers left. Cormorant numerals request `lining-nums`; if the served font ignores it, old-style figures are accepted (they match the homepage "4.9").

## 7. Space, radius, elevation

Scale 4, 8, 12, 16, 24, 32, 48, 72. Sections 48 apart with a hairline. Prose max 68ch.

| Dimension | Value |
|---|---|
| Top bar; sidebar; rail | 56; 232; 56 |
| Content max width | 1240 centred; forms 200 margin + 560 measure; patient 960 |
| Page gutter | 40 at 1440, 32 at 1024, 24 at 768, 16 at 390 |
| Table row | 40, dense 32; two-line 56 under 768 |
| Control | 36; filter bar 32; under 768: 44 high, 16px input text |

| Radius | Used for |
|---|---|
| 0 | rows, sections, sidebar |
| 4 | badges, chips, checkboxes, calendar events, menu items |
| 8 | buttons, inputs, nav items, menus, tooltips |
| 12 | popover panels, toasts |
| 18 | dialogs, drawers (leading corners), palette, bottom sheets (top corners) |
| 22 | only the patient "next visit" card and the auth panel |

**Elevation.** In flow: nothing or a hairline. `--shadow-sm`: menus, popovers, tooltips, toasts. `--shadow-lg`: dialog, drawer, palette. Sticky bars gain a hairline when stuck. Remove `shadow-sm` from shadcn `card.tsx`; set `dialog`, `sheet`, `command` to `rounded-xl`.

## 8. Shells

One `AppShell` serves admin and doctor. Sidebar: white, right hairline, items 36 high, 18px lucide icons (stroke 1.5), group labels 12/16 muted. Active item: ink 600, plum icon, 2px `#AD198F` left rule, no fill. `[` toggles the rail (icons with tooltips), remembered in `localStorage['divi.ui.sidebar']`. Admin groups: **Clinic** (Overview, Appointments, Patients, Records, Prescriptions), **People** (Doctors, Departments, Scheduling, Staff), **Insight** (Reports, Notifications), **System** (Website, Settings, Audit log).

```
ADMIN 1440
+-- 232 ---+----------------------------------------------------+
| DIVI     | Appointments / Calendar  [Search or jump Ctrl K] o RK| 56
| Clinic   +----------------------------------------------------+
| |Appoint.|<40> Appointments                 [New appointment]  | Cormorant 36
|  Patients|     ==============================================  | 1px #26384A
| People   |     Table   Calendar   Requests 9                   | tabs 40
|  ...     |     [Search /] +Status +Doctor +Date   318  Export  | 32
| DEMO MODE|     ledger table, max 1240                          |
+----------+----------------------------------------------------+
DOCTOR 1440: rail by default, three-pane consultation
+56+---- 300 ----+----- 1fr, min 520 -----+------ 420 ------+
|| | Asha Reddy  | Notes: complaint,      | Prescription    |
|  | 34 F, MRN   | history, examination,  | rows, advice    |
|  | Allergies   | vitals, diagnosis, plan| [Complete visit]|
+--+-------------+------------------------+-----------------+
PATIENT 390                        AUTH 1440 (16 inset)
+----------------------------+     +---- 46% -----+---- 54% -----+
| DIVI [DEMO]          o  AR | 56  | #FAF3F8 r22  | Sign in      |
| Good morning, Asha         |     | orbit 360,   | Email [____] |
| +------------------------+ |     | seven orbs   | Pass  [____] |
| | Tue 1 Dec, 10:20 AM    | |     | Cormorant    | [Sign in]    |
| | Dr. Mallikarjun        | |     | 28/32 line   | Demo accounts|
| | [Reschedule] [Cancel]  | |     +--------------+--------------+
| +------------------------+ |       form column 400, centred
| Prescriptions ------------ |
+----------------------------+
| Home Book Visits Records Me| 64 + safe area
+----------------------------+
```

- **Masthead:** title and the page's single primary button on one baseline, then a 1px ink rule; tabs and filter bar below.
- **Top bar:** breadcrumb, search trigger (280, opens the palette), bell, account menu.
- **Patient:** bottom navigation (active = plum, 600, 2px top rule) becomes top-bar text navigation from 768. The "next visit" card is the one tint card (`#FAF3F8`, hairline, radius 22, no shadow); everything else is ruled lists.
- **Auth:** under 1024 the panel goes and a 120px orbit sits above the form. Panel line: "Skin, family and child care, booked in a minute."

| Width | Admin and doctor | Patient |
|---|---|---|
| 1440 | sidebar 232 (doctor: rail), all columns, KPIs 6 across | top navigation, main + 320 aside |
| 1024 | rail, priority-3 columns hidden, KPIs 3 by 2, consultation 280 + 1fr with Notes and Prescription tabs | single column |
| 768 | sidebar off-canvas, search icon, filters in a sheet, four columns plus expanding row, Day one doctor, Week three days | top navigation |
| 390 | two-line rows opening a sheet, calendar as hour-grouped agenda, overlays as bottom sheets, KPIs 2 by 3, consultation single column under a sticky patient bar | bottom navigation |

## 9. Signature: the orbit

One `Orbit` component with the homepage geometry: disc at `rotateX(56deg)`, 1px `#EAD9E6` rings (outer 100%, inner 50.5%), orbs 14% of the diameter in `#F4E2F0`, active orb `#AD198F` with halo, no floor glow. Exactly four appearances:

| Where | Form |
|---|---|
| Auth panel | 360px, seven speciality orbs, one full turn over 1200ms on load, then still; `aria-hidden` |
| `OrbitLoader` | 48px (16px in buttons): outer ring, one plum orb circling, 1.2s linear. Boot, route change, waits over 400ms |
| Empty state | 96px rings, one hollow orb (1px `#9A8696`) |
| Status orbs | section 4 glyphs; the calendar now-line ends in the haloed orb |

## 10. Recipes

- **Data table.** No card. Ink rule above a sticky `#FBF7FA` header, hairlines between rows. Hover `#FAF3F8`; selected `#F4E2F0` plus plum left rule. Status = orb + ink label. Last column: one visible next-step button and a "More" menu. Footer "1 to 25 of 318"; page size 25, 50, 100. Arrows move, Enter opens, `/` searches; sort buttons set `aria-sort`.
- **Filter bar.** One unboxed row: search (240), dashed "add filter" buttons; an applied filter becomes a `#F4E2F0` token ("Status: Confirmed, Checked in") with a remove control; "Clear"; at right the count, density and "Export CSV". State lives in the URL.
- **Form.** From 1024: section title in the 200 margin, fields in the 560 measure, hairline between sections. Label above; "(optional)", no asterisks. Input white, 1px `#9A8696`. Error: `#A8323E` border, icon, message below, `aria-describedby`. Sticky footer, primary first.
- **Dialog.** 480; decisions and up to five fields. Scrim `--scrim`, no blur. Footer right-aligned: "Cancel", then the action; a destructive action is `#A8323E` and names the act.
- **Drawer.** Right, 480 (640 for booking); record detail and multi-step work. Header: status pill, Cormorant title, tabular identifier. Ruled sections, sticky footer. URL-addressable; J and K step records; Esc closes.
- **Calendar, day.** 56 time gutter, 80 per hour, hairline on the hour. Sticky column per doctor (min 200): name and "14 of 22 booked". Event: status tint, 3px dot-colour left rule, ink text 12/16; `in_consultation` solid plum. Closed hours `#F5F3F5`, labelled; time off adds a 45 degree `#EAD9E6` hatch. Now = 1px plum line. Empty slot opens booking prefilled. Keys: T today; D, W, M views; arrows move; Enter opens; P and N change period.
- **Calendar, week.** One doctor, seven days, one-line 20px events, "+3 more" popover, today column `#FAF3F8`.
- **Calendar, month.** Ruled cells (min 96): tabular date, visit count, 4px bar whose width is the booked share of capacity (`#AD198F` on `#F5F3F5`), requested glyph with count when pending. Click opens the day.
- **KPI, the day line.** One ruled strip under the masthead: six cells split by vertical hairlines, padding 16 24. Muted 13px label (live figures add their status orb), Cormorant numeral, 12px change ("+3 vs last Tue", arrow and sign). Each cell links to its filtered list.
- **Status badge.** Inline (orb + 13px ink label) in rows. Pill (22 high, radius 4, 12/16 500, glyph first) in drawer and page headers, legends, patient cards.
- **Empty state.** Left-aligned in the table body, header kept: empty orbit, a Cormorant 24 fact ("No appointments match these filters"), one sentence, one secondary button.
- **Loading.** Boot and route: `OrbitLoader`. First load: skeleton rows at true height, `#F5F3F5`, opacity pulse. Refetch: old data stays under a 2px plum progress line on the masthead rule. Error: danger icon, one sentence, "Try again".
- **Toast.** Bottom right (top centre under 768). White, hairline, 3px semantic left rule and icon, one action. Four seconds; errors persist.
- **Command palette.** Ctrl or Cmd K. 640 wide, 20vh from top. Input Noto 18/28. Groups: Go to, Actions, Patients, Appointments, Doctors. Rows 40; selected `#FAF3F8` plus plum rule. Prefixes `>` actions, `@` patients, `#` references.
- **Notification panel.** Bell with an 8px plum dot and a count up to "9+". Popover 380 by max 480: "Mark all read", ruled rows (unread = 6px plum dot and 600 title; two-line `#4A5868` body; relative time), "View all". Empty: "You are up to date." Sheet under 768.
- **Demo-mode notice.** Never dismissible, never coloured. Full: "DEMO MODE" chip plus "Data is stored only in this browser. Records are fictional." in 12/16 muted, at the sidebar foot and under the auth form. Compact: a "DEMO" chip button opening that sentence in a popover, at the rail foot and in the patient top bar.

## 11. Motion

| What | Duration | Easing |
|---|---|---|
| Colour, border, focus | 150ms | linear |
| Menus, popovers, tooltips, tab underline | 180ms | `--ease` |
| Dialog, drawer, sheet, palette (opacity plus 8px) | 240ms | `--ease` |
| Any exit | 150ms | ease-in |

Page content, rows and charts never animate in. Reduced motion: no transforms, opacity only, skeletons static, the loader is a still ring beside the word "Loading".

## 12. Copy

- Sentence case everywhere; uppercase only in the attribute chip.
- Buttons are verb plus object ("Book appointment", "Check in", "Save changes"), never "Submit", "OK" or "Yes".
- No exclamation marks, "please", "successfully", "oops" or emoji.
- Errors say what happened and what to do: "That slot was just taken. Pick another time."
- Confirmations name the object: "Cancel the appointment for Asha Reddy on Tue 1 Dec at 10:20 AM?" Toasts are past tense: "Appointment confirmed".
- Dates "Tue 1 Dec" (add the year outside the current one), times "10:20 AM", always clinic time (IST); ranges use "to".
- Staff screens say "appointment", patient screens "visit". British spelling: speciality, gynaecology, paediatrics.
