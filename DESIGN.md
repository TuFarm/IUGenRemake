---
name: IUHaha
description: Edusoft's course table turned into every clash-free timetable, set as a Saigon station enamel board in IU blue.
colors:
  enamel: "#0A3A82"
  enamel-deep: "#072C63"
  enamel-line: "#2B5296"
  enamel-soft: "#3E64A6"
  enamel-muted: "#9FB4DA"
  enamel-frost: "#C9D6EE"
  signal: "#F2C230"
  signal-deep: "#B88A00"
  paper: "#EEF2F7"
  paper-raised: "#F6F8FB"
  sheet: "#FFFFFF"
  ink: "#0F1B33"
  ink-soft: "#4A5A78"
  ink-faint: "#5B6982"
  hairline: "#DCE3EE"
  hairline-strong: "#B8C4D8"
  soldout: "#C8312B"
  course-1: "#7FB3F5"
  course-2: "#F59A8E"
  course-3: "#8FD3B5"
  course-4: "#C7B3F0"
  course-5: "#F7B267"
  course-6: "#9ED8E8"
  course-7: "#D9E37A"
  course-8: "#E8A6C9"
typography:
  display:
    fontFamily: "Barlow Semi Condensed, Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.1
  headline:
    fontFamily: "Barlow Semi Condensed, Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    fontFeature: "tnum"
  title:
    fontFamily: "Barlow Semi Condensed, Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
  section-label:
    fontFamily: "Barlow Semi Condensed, Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 600
    letterSpacing: "0.12em"
  board-label:
    fontFamily: "Barlow Semi Condensed, Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.08em"
  data:
    fontFamily: "Barlow Semi Condensed, Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "tnum"
  body:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  body-long:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
rounded:
  none: "0px"
spacing:
  cell: "4px"
  xs: "6px"
  sm: "8px"
  md: "12px"
  gutter: "16px"
  stack: "20px"
  gutter-wide: "28px"
components:
  button-primary:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.sheet}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.enamel-deep}"
    textColor: "{colors.sheet}"
  button-outline:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.enamel}"
    rounded: "{rounded.none}"
    padding: "8px 16px"
  button-plate-tool:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.none}"
    padding: "6px 8px"
  button-plate-tool-hover:
    backgroundColor: "{colors.enamel-deep}"
  button-choose:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "6px 8px"
  input-paste:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "10px 12px"
  stamp-soldout:
    textColor: "{colors.soldout}"
    typography: "{typography.board-label}"
    rounded: "{rounded.none}"
    padding: "0 4px"
  mini-board:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.enamel}"
    rounded: "{rounded.none}"
    padding: "6px"
  board-plate:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.none}"
    padding: "16px"
---

# Design System: IUHaha

## Overview

**Creative North Star: "The Station Timetable Board"**

IUHaha is set like the enamel departure board at ga Sài Gòn (Bảng giờ tàu). Columns are fixed and never move; each class is a service, a full class is a sold-out train, and the chosen timetable is a single reversed IU-blue plate with white and signal-yellow lettering standing on a light working screen. Everything else is paper, white sheets and 1px hairlines, dense enough to read Edusoft's sixteen columns on a laptop at a glance.

The system is flat, square and ruled. There are no rounded corners and no elevation; depth comes only from reversal (blue plate against cool paper) and from line weight (hairline, strong hairline, enamel rule). Numbers, codes, periods and counts are set in a semi-condensed face with tabular figures, the way a station board sets its times; prose is set in a Vietnamese-native sans. Colour carries meaning, never decoration: blue is the shell and the plate, yellow marks headings on the plate and whatever is selected, red means a class is full, and each course owns one flat colour used identically wherever it appears.

The previous IUGen look (sky and indigo, rounded cards, soft shadows) is not a reference for this world.

**Key Characteristics:**
- One reversed enamel plate per screen; the rest is a light working surface.
- Square corners everywhere (0px), 1px hairline rules, no drop shadows.
- Barlow Semi Condensed with tabular figures for every code, period and count; Be Vietnam Pro for prose.
- Signal yellow for plate headings and the selected or active state; sold-out red only on full classes.
- One flat, unmodulated colour per course, the same in the table chip, the board and the mini boards.
- Cells update in place with a short flip; layout never reflows to animate.

## Colors

A cool, ruled palette: one deep enamel blue and its tints, a cool paper ground, one signal yellow, one sold-out red, and a fixed set of eight flat course colours.

### Primary
- **Station Enamel** (enamel): The header shell, the reversed board plate, the docs period plate, primary buttons, column-header text and rules, course codes in the table, and option numbers. It is the brand blue of the university, used flat.
- **Night Enamel** (enamel-deep): Hover fill for every enamel button and plate tool; the phone menu panel.
- **Plate Rule** (enamel-line): Grid lines and dividers on the blue plate.
- **Plate Keyline / Tool Border** (enamel-soft): The inset keyline around the board plate, borders of tool buttons on enamel, active menu item.
- **Faded Lettering** (enamel-muted): Secondary text on the plate: period start times, extrapolated evening periods in the docs table.
- **Frost Lettering** (enamel-frost): Inactive nav links and inactive language toggle on the shell; notes on the plate; tool hover border.

### Secondary
- **Signal Yellow** (signal): Day headers and the option/credit line on the board, the "Haha" of the wordmark on the shell, the active nav underline, the selected-option ring on mini boards, the Choose/Chosen control, text selection, and (as shipped) the focus ring.
- **Signal Ochre** (signal-deep): The "Haha" of the wordmark when it sits on paper (footer), where full yellow would vanish.

### Tertiary
- **Sold-out Red** (soldout): Only the HẾT stamp on full classes. Errors use ink, not red.
- **Course colours** (course-1 to course-8): Light flat tints assigned in order, one per course, readable with ink lettering on both white and enamel. The same value fills the table chip, the board block and the mini-board block.

### Neutral
- **Cool Paper** (paper): Page ground, the inside of mini boards, scrollbar track.
- **Raised Paper** (paper-raised): Course header rows, inactive class rows (at 60%), the footer band.
- **Sheet White** (sheet): The classes table, inputs, notices, empty states, mini-board frames.
- **Board Ink** (ink): Primary text, text on course blocks and on yellow, error notices.
- **Soft Ink** (ink-soft): Section labels, secondary text, docs prose.
- **Faint Ink** (ink-faint): Hints, placeholders, full-class rows, delete and dismiss icons.
- **Hairline** (hairline): Row rules and mini-board day lines.
- **Strong Hairline** (hairline-strong): Table and section frames, input borders, mini-board borders, dashed empty-state border, scrollbar thumb.

### Named Rules
**The One Plate Rule.** A screen carries one reversed enamel plate (the chosen board on the planner, the period table on docs) besides the shell bar. A second blue block on the same screen breaks the board.

**The Sold-out Only Rule.** Sold-out red appears only on a full class. Errors, destructive actions and warnings are set in ink.

**The One Course, One Colour Rule.** A course keeps one flat colour from `course-1..8` everywhere it appears. No gradients, tints or alternate shades of a course colour.

## Typography

**Display Font:** Barlow Semi Condensed (with Be Vietnam Pro, system sans), weights 500, 600, 700
**Body Font:** Be Vietnam Pro (with system sans), weights 400, 500, 600, 700
Both are self-hosted through @fontsource.

**Character:** A narrow, upright board face for everything that is counted, coded or timed, beside a round Vietnamese-native sans for sentences. The condensed face carries the station; the sans carries the explanation.

### Hierarchy
- **Display** (700, 2.25rem): Page title on the Read surface (docs), in enamel.
- **Headline** (700, 1.5rem, 1.25, tabular): The options count ("8 phương án"), in enamel.
- **Title** (700, 1.25rem, 1.25): Plate titles (the chosen timetable, period times) and docs section headings; docs section headings add uppercase and 0.12em tracking.
- **Section label** (600, 0.95rem, 0.12em, uppercase): The heading itself for a work section or field ("Dán bảng môn học từ Edusoft", "Lớp đã dán"), in soft ink. Nothing larger sits under it.
- **Board label** (700, 0.75rem, 0.08em, uppercase): Day headers on the plate in yellow, the HẾT stamp, language toggle. Column headers in the table use the same face at 600 with 0.04em tracking.
- **Data** (0.9rem, tabular): Every class row value: codes, groups, counts, periods, rooms. Weights 500 to 700 only; course names on board blocks at 600, 0.8rem, clamped to three lines.
- **Body** (400, 0.875rem, 1.43): Interface prose, buttons, notices, hints (hints at 0.75rem).
- **Body long** (400, 1rem to 1.05rem, 1.625, max 65ch): Docs prose.

### Named Rules
**The Tabular Figure Rule.** Any number, code, period or count is set in Barlow Semi Condensed with tabular figures so columns align like a printed board. Day names and lecturer names are prose and stay in Be Vietnam Pro.

**The Edusoft Label Rule.** In Vietnamese, table column headers use Edusoft's exact labels and order; the board face sets them in uppercase, never renamed.

## Layout

A max-width 1600px working frame on cool paper, with 16px side gutters on phones and 28px from 640px. The shell bar is 56px high, sticky from 640px; sticky columns sit at 72px from the top.

The planner is one column below 1280px, with the chosen board stacked first so a phone opens on the timetable and its exports. From 1280px it splits into a work column that keeps the full classes table (`minmax(50rem, 1fr)`) and a sticky board column (`minmax(24rem, 38rem)`), 20px apart. The work column stacks paste form, notice, import prompt, classes table and options strip with 20px between them. The classes table scrolls inside its own frame (`max(16rem, 100vh - 25rem)`) with a sticky header and a 720px minimum width.

Options are numbered mini boards packed edge to edge in an auto-fill grid (min 7.5rem), sharing borders by a −1px overlap, 24 per page. Filters sit on the strip's heading row, right of the count.

The board grid is a period column (2.6rem, 2rem when compact) plus seven equal day columns, a 1.75rem header row and period rows of at least 2.1rem, 12 periods by default and more if a class runs later. Breaks after periods 3, 6 and 9 get a 2px rule. Below a 460px board width blocks show course codes instead of names; print and the PNG export always show names.

The Read surface (docs) uses a 44rem article column and a 16 to 22rem sticky plate from 1024px.

## Elevation & Depth

Flat. No surface casts a shadow. Depth is reversal and line weight only: the enamel plate against paper, white sheets framed by strong hairlines on paper, and enamel rules for emphasis. `box-shadow` appears only as an inset keyline, never as lift.

### Shadow Vocabulary
- **Plate keyline** (`box-shadow: inset 0 0 0 5px #0A3A82, inset 0 0 0 6px #3E64A6`): The enamel-sign keyline inset 5px from the board plate edge.
- **Sticky header rule** (`box-shadow: inset 0 -1px 0 #0A3A82`): Keeps the enamel rule under the classes table header while it is sticky.

### Named Rules
**The Enamel Is Flat Rule.** No drop, ambient or hover shadows. If something needs to stand apart, reverse it or rule it.

## Shapes

Square throughout (0px radius): buttons, inputs, checkboxes, selects, notices, menus, plates, blocks and the favicon. Frames are 1px lines; the HẾT stamp is a 1.5px red outline box; the selected mini board is ringed by a 3px signal-yellow outline inset 3px. Course blocks on the board sit 1px inside their grid cells so the plate's rules show between them. Empty states use a 1px dashed strong hairline.

## Components

### Buttons
Flat, square, lettered like signage.
- **Shape:** Square (0px).
- **Primary:** Enamel fill, white 600 text, 10px 20px ("Thêm lớp", docs back link); hover to Night Enamel.
- **Outline:** 1px enamel border, enamel text on white, 8px 16px; hover fills Cool Paper. Used for the secondary choice in the import prompt.
- **Text actions:** Enamel 500 text with underline on hover (check all, uncheck all); clear uses soft ink and asks for a second click.
- **Plate tools:** On enamel only. 1px enamel-soft border, white text with a 16px icon, 6px 8px at 0.75rem (board) or 36px high at 0.875rem (shell); hover lightens the border to frost and fills Night Enamel.
- **Choose / Chosen:** Signal-yellow fill and border, ink 700 text, leading the plate toolbar; the unchosen state hovers to white.
- **Focus (as shipped, open defect):** A 2px signal-yellow outline, 2px offset, on every control. It reads on enamel but falls to about 1.5:1 against paper and white, below the 3:1 a focus indicator needs; do not copy it onto new paper surfaces without a contrasting partner.

### Chips
- **Course chip:** A 12px flat square of the course colour on the course header row, beside the course code in enamel.
- **HẾT stamp:** Sold-out red text and 1.5px outline, uppercase board label, 0 4px padding, on the remaining-seats cell of a full class; the whole row drops to faint ink.

### Cards / Containers
- **Corner Style:** Square (0px).
- **Background:** Sheet white on paper for working containers; enamel for the one plate.
- **Shadow Strategy:** None (see Elevation & Depth).
- **Border:** 1px strong hairline frame; import prompt in a 1px enamel frame; info notices at enamel 25%, error notices in an ink frame.
- **Internal Padding:** 10px 12px for notices, 16px for prompts and plates.

### Inputs / Fields
- **Style:** White, 1px strong hairline border, square, 10px 12px, ink text, faint-ink placeholder, enamel caret.
- **Focus:** Border turns enamel with a 1px enamel ring.
- **Checkboxes:** 16px square, enamel at 60% border, enamel when checked, signal focus ring; indeterminate on partially checked courses.

### Navigation
- **Shell bar:** Enamel, 56px. The IUHaha wordmark (Barlow Semi Condensed 700, 1.75rem, "Haha" in signal), then Planner / Docs as 0.875rem 500 links in frost, white on hover; the active link is white with a 2px signal underline at the bar's foot. Import, save and share tools and a square VI/EN toggle (active segment white with enamel text) sit on the right.
- **Phone:** Tools and language collapse behind a square 36px "more" button into a Night Enamel menu.
- **Footer:** Raised paper band with a strong hairline top rule, wordmark in enamel and ochre, credits in soft ink, links in enamel with hairline underlines that turn enamel on hover.

### Timetable Board (signature)
The reversed enamel plate: keyline inset, title in white and option/credits line in yellow at the head, export tools above. Days across in yellow board labels, periods down with their start times in faded lettering, rules in Plate Rule with heavier rules at breaks. Each class is a flat block in its course colour with ink lettering: course name (or code when compact), group and room, lecturer when known. Blocks enter with the flip motion (0.28s, `cubic-bezier(0.16, 1, 0.3, 1)`, opacity 0.35 and −3px to rest), only when reduced motion is not requested. Prints alone on A4 landscape with exact colours.

### Mini Board (signature)
A white frame with a tabular "#01" number in enamel (ink when selected) over a 64px paper strip ruled into seven days, each class a flat course-colour bar positioned by period. Hover borders it in enamel; selected rings it in signal yellow.

## Do's and Don'ts

### Do:
- **Do** keep every corner square (0px) and every frame a 1px line.
- **Do** set codes, periods, counts and option numbers in Barlow Semi Condensed with tabular figures.
- **Do** give each course one flat colour from the eight-colour set and use it unchanged in the table chip, board and mini boards.
- **Do** reserve signal yellow for plate headings, the selected or active state and the Choose control.
- **Do** mark a full class with the HẾT stamp in sold-out red and dim its row to faint ink.
- **Do** update board and option cells in place with the flip motion, gated on reduced motion.
- **Do** keep Edusoft's column order and Vietnamese labels in the classes table.

### Don't:
- **Don't** add rounded corners, drop shadows or hover lift; the only box-shadows are inset keylines.
- **Don't** put a second reversed enamel plate on a screen that already has one.
- **Don't** use sold-out red for errors, warnings or delete actions.
- **Don't** use signal yellow as body text on paper or as a decorative fill.
- **Don't** shade, tint or gradient a course colour.
- **Don't** set Barlow Semi Condensed at 400; only 500, 600 and 700 are loaded.
- **Don't** reuse the old IUGen sky/indigo palette, rounded cards or the official IU logo.
