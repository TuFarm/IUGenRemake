# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Students of HCMC International University (IU, VNU-HCM) planning their timetable for course registration on Edusoft (edusoftweb.hcmiu.edu.vn). They work on a laptop during the registration window: they copy the open-classes table from Edusoft, paste it here, narrow down groups, and compare conflict-free timetables before registering. They come back during the add-drop week, when lecturers are revealed and seats change, to adjust a few courses without starting over. Phones are secondary: viewing the chosen timetable or an exported image.

## Product Purpose

IUHaha turns the text copied from Edusoft's course table into every timetable that has no conflicts, so a student can see all options instead of building one by hand on paper. Success is a student leaving with a timetable they trust and can register for: the right groups, no clashes, no full classes picked by accident.

## Positioning

It reads Edusoft's own table as-is (copy and paste, no login, no scraping) and shows the same columns Edusoft shows, so students can match every row with what they see on the registration page. It enumerates all valid combinations under simple constraints (no adjacent classes, minimum free days) rather than suggesting one.

## Operating Context

- Source data: the "Đăng ký môn học" table on Edusoft, columns Mã MHBĐ, Mã MH, Tên môn học, NMH, TTH, STC, STCHP, Mã lớp, Sĩ số, CL, TH, Thứ, Tiết BD, ST, Phòng, Giảng viên, TG học. Full classes show CL "Hết" (copied as "lblFull"). Exam-only groups ("EX") have no timetable.
- Lecturers are hidden on Edusoft until the add-drop week; students re-paste then to fill them in.
- IU periods: 50 minutes from 8:00, up to 16 periods a day; week days Monday to Sunday.
- Workflow: paste, review classes (full ones unchecked), generate, pick one timetable, export (PNG image, .ics calendar, print/PDF, .json to import later).

## Capabilities and Constraints

- Next.js 12 + React 18 + Tailwind CSS 3, deployed as a static-friendly web app; all data stays in the browser (local storage, share link, exported files). No backend, no accounts.
- Share links encode the course list in the URL (versioned format, older links must keep working).
- Interface in Vietnamese and English with a toggle; in Vietnamese, table columns use Edusoft's exact labels.
- Docs page (/docs) is a bilingual, text-only guide in the same visual world, with the IU period-time table; it shows no screenshots of the old IUGen UI.

## Brand Commitments

- Name: IUHaha (rebrand of IUGen). Full visual redesign; the previous IUGen look is not a reference.
- Color direction set by the user: the blue of HCMC International University.
- Credits must stay: built on IUGen 2 by Nguyễn Anh Khoa (github.com/Khoa-bit/IUGen2) with contributor Hồ Nguyễn Phương Anh; remake by TuFarm (github.com/TuFarm/IUGenRemake). MIT license.
- Not affiliated with the university; do not use the official IU logo.

## Evidence on Hand

- Real Edusoft copy sample (PE018IU groups, including a full class and an EX group) in the test suite: `__tests__/lib/classInput.test.ts`, `__tests__/lib/exports.test.ts`.
- Docs screenshots in `public/` show the old IUGen UI and must not be reused as product imagery for IUHaha.
- No user counts, testimonials or endorsements exist; do not fabricate any.

## Product Principles

1. Mirror Edusoft: every row and label should be recognisable next to the registration page.
2. Never lose the student's work: keep choices across re-pastes, reloads and add-drop updates.
3. Safe by default: full classes and conflicts are excluded unless the student opts in.
4. Fast to scan: dense tabular data on a laptop screen, readable at a glance.
5. Everything leaves with the student: image, calendar, print and file exports.
