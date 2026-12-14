---
version: 1
slug: "pages-index-tsx"
primary_target: "pages/index.tsx"
related_targets: ["components/ScheduleTables.tsx","components/FilterTable.tsx"]
---

# Planner (home route)

Scope: the main planner page, `/` (pages/index.tsx and the components it renders). Visitor mode: Operate.

Audience and job: IU students on a laptop during the Edusoft registration window and the add-drop week. Paste the Edusoft table, review classes against Edusoft's own columns (full classes unchecked and stamped), generate conflict-free timetables, pick one, export it (PNG, .ics, print/PDF, .json) or import a saved .json to adjust a few courses.

Constraints: Next.js 12 + Tailwind 3, everything client-side; VI/EN toggle; Vietnamese column labels exactly as Edusoft. Laptop first, phone must at least show the chosen timetable and exports.

Memorable moment: the chosen timetable as an enamel station board, one reversed blue plate on a light working screen.

Unresolved: evening period times (13 to 16) are extrapolated from the daytime pattern and need confirming against IU.

## Direction contract

THESIS: The timetable reads like the Saigon station departure board: fixed columns, each class a service, a full class a sold-out train. It refuses the category default of rounded cards on grey with a calendar widget.

OWN-WORLD: Enamel IU blue (#0A3A82) shell and one reversed board plate, white lettering, signal yellow (#F2C230) for headings and selection only, cool paper ground (#EEF2F7), sold-out red (#C8312B) only for full classes. Barlow Semi Condensed tabular numerals for every code, period and count; Be Vietnam Pro for prose. 1px hairline rules, square corners, no shadows. Each course owns one flat unmodulated colour used identically in the table and the board.

STORY: The student sees their pasted classes exactly as Edusoft lists them, trusts that full ones are already excluded, scans numbered timetable options, picks one and leaves with an image, a calendar or a file.

FIRST VIEWPORT: Blue shell bar (IUHaha wordmark, Planner/Docs, import/save .json, VI/EN). Left work column: paste field with primary "Add classes" button, then the classes table in Edusoft column order, course header rows with colour chip and check, class rows with HẾT stamps dimmed. Right column (about 560px, sticky): the chosen timetable as the reversed enamel board with periods 1 to 12 by Mon to Sun, export tools on its head. Below the table: the options strip, numbered mini boards packed edge to edge with the chosen one ringed in yellow; filters (no adjacent classes, minimum free days) sit above the strip.

FORM: Vietnamese railway station timetable board (Bảng giờ tàu, ga Sài Gòn), position 4 of 7 on the ordered list. seed:56e7f302e4242ed9. Raises: from doujin catalog, options packed as numbered mini boards; from timetable slide rack, rank by weight, case and reversal with one reversed plate per screen; from plate section, a 1px hairline system; from zoo map, one flat colour per course; from split-flap board, columns never move and cells update in place.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
