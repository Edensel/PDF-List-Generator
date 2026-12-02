import Papa from 'papaparse';
import * as XLSX from 'xlsx';

/**
 * Normalizes keys to standard names
 */
const normalizeHeaders = (data) => {
  return data.map(row => {
    const normalized = { full_name: '', university_email: '', course_name: '', cohort: '' };
    for (const key in row) {
      const lowerKey = key.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      if (lowerKey.includes('course') || lowerKey.includes('program')) {
        normalized.course_name = row[key];
      } else if (lowerKey.includes('cohort')) {
        normalized.cohort = row[key];
      } else if (lowerKey.includes('email')) {
        normalized.university_email = row[key];
      } else if (lowerKey.includes('name') || lowerKey === 'fullname') {
        normalized.full_name = row[key];
      }
    }
    return normalized;
  }).filter(row => row.full_name || row.course_name || row.cohort); // basic filter
};

export const parseSpreadsheet = (file) => {
  return new Promise((resolve, reject) => {
    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          resolve(normalizeHeaders(results.data));
        },
        error: (err) => reject(err)
      });
    } else if (file.name.match(/\.(xlsx|xls)$/i)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.SheetNames[0];
          const sheet = workbook.Sheets[firstSheet];
          const jsonData = XLSX.utils.sheet_to_json(sheet);
          resolve(normalizeHeaders(jsonData));
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error("Unsupported file format. Please upload CSV or Excel."));
    }
  });
};

export const parsePastedData = (text) => {
  const results = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
  });
  return normalizeHeaders(results.data);
};
