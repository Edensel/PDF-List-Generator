# KingMega Graduation List Generator

A specialized, client-side web application designed to automatically format and generate printable graduation lists matching the official KingMega School booklet design.

## Features

- **Data Import**: Upload `.xlsx`, `.xls`, or `.csv` files, or paste raw spreadsheet data directly into the application.
- **Smart Parsing**: Automatically identifies standard column names (`Full Name`, `University Email`, `Course Name`) regardless of capitalization or exact naming conventions.
- **Customization & Formatting**:
  - Dynamically adjustable names-per-page, column counts, font sizes, and line spacing.
  - Automatic Title Case formatting.
  - Automatic abbreviation of long names (4+ words) to prevent text wrapping.
- **Course Reordering**: Drag-and-drop interface to specify the exact print sequence of courses.
- **File History**: Securely saves the 5 most recent data uploads locally in the browser for quick retrieval without needing to re-upload.
- **Print Optimization**: High-fidelity CSS tailored strictly for PDF export and printing, ensuring background colors and precise formatting render flawlessly.

## Technologies

- React 18
- Vite
- Tailwind CSS v3
- SheetJS (`xlsx`)
- PapaParse
- Lucide React

## Usage

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

3. **Exporting PDFs**:
   To export the final list as a PDF, use the internal print functionality. **Ensure that "Background Graphics" is enabled** in your system's print dialog to capture the navy blue background and orange accents.
