# Graduation List Generator

A client-side web app that turns a student roster spreadsheet into a print-ready graduation-list PDF, grouped by course.

## Features

- **Roster import**: upload `.xlsx`, `.xls` or `.csv` (or drag and drop, or paste rows). The five most recent rosters are kept in the browser, and the latest one is restored on load.
- **Smart grouping**: students are grouped into course sections by course name or by course-term prefix (`SDF-`, `DSF-`, `DAM-`, `DVF-`, `BINT`, `CSFB-`, `CSF-`, `AIWAE`, `AIWE`, `AAE-`, `DAWSB`, `DEVOPSB2C014`, `DEVOPSB2C013`, `PDF`). A "Chosen Full Name" column takes priority over "Full Name". Names are sorted alphabetically within each course.
- **Course order**: reorder sections by dragging or with the arrow buttons, then lock the arrangement. The order and lock state are saved in the browser.
- **Layout settings**: separate names-per-page and column counts (2 or 3) for page 1 and for pages 2+, plus font size, line spacing, titles and a custom logo.
- **Live PDF preview**: the actual PDF is rebuilt as you edit and shown inline.
- **Native PDF export**: vector PDF generated with jsPDF. No print dialog or "background graphics" setting needed.

## Roster columns

| Column | Required | Notes |
| --- | --- | --- |
| Full Name | yes\* | |
| Chosen Full Name | no | Used instead of Full Name when present (\*one of the two is required) |
| Course Name / Program | yes† | |
| Course Term / Cohort | no | Matched by prefix (†either this or Course Name) |

Use **Template** in the Student Roster card to download a sample sheet.

## Development

```bash
npm install
npm run dev
```

The default logo is served from `public/brand/moringa-logo.png`.
