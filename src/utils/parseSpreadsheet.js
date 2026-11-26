import Papa from 'papaparse';
import * as XLSX from 'xlsx';

/**
 * Maps a spreadsheet header to a student field understood by the graduation-list helpers.
 * Order matters: "Course Term" contains "course", "Chosen Full Name" contains "name".
 */
function fieldForHeader(header) {
  const key = header.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!key) return null;
  if (key.includes('email')) return 'email';
  if (key.includes('chosen') || key.includes('preferred')) return 'chosenFullName';
  if (key.includes('term')) return 'courseTerm';
  if (key.includes('cohort')) return 'cohort';
  if (key.includes('opportunity')) return 'opportunityName';
  if (key.includes('course') || key.includes('program')) return 'program';
  if (key.includes('name')) return 'fullName';
  return null;
}

function normalizeRows(rows) {
  return rows
    .map((row, index) => {
      const student = { id: index + 1 };
      for (const [header, value] of Object.entries(row)) {
        const field = fieldForHeader(header);
        if (field && student[field] == null) {
          student[field] = String(value ?? '').trim();
        }
      }
      return student;
    })
    .filter((student) => student.fullName || student.chosenFullName);
}

export function parseSpreadsheet(file) {
  return new Promise((resolve, reject) => {
    if (/\.csv$/i.test(file.name)) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => resolve(normalizeRows(results.data)),
        error: (err) => reject(err),
      });
    } else if (/\.(xlsx|xls)$/i.test(file.name)) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const workbook = XLSX.read(new Uint8Array(event.target.result), { type: 'array' });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          resolve(normalizeRows(XLSX.utils.sheet_to_json(sheet)));
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error('Unsupported file format. Please upload a CSV or Excel file.'));
    }
  });
}

export function parsePastedData(text) {
  const results = Papa.parse(text.trim(), { header: true, skipEmptyLines: true });
  return normalizeRows(results.data);
}
