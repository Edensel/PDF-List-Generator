export const GRADUATION_COURSE_ORDER = [
  'Software Engineering',
  'Data Science',
  'Data Analytics with Power BI & Excel',
  'Data Visualization with Python',
  'Business Intelligence',
  'Cybersecurity Prep',
  'Cybersecurity BootCamp',
  'AI Agents and Workflow Automation',
  'Applied AI Engineering',
  'AWS DevOps Engineering',
  'Intro to DevOps Engineering',
  'Product Design',
];

const COURSE_ORDER_LOOKUP = new Map(
  GRADUATION_COURSE_ORDER.map((course, index) => [normalizeCourseName(course), index]),
);

// Matched in order: a value matches when it equals one of `names` (case/space-insensitive)
// or starts with one of `prefixes` (cohort codes such as "SDF-PT12").
const COURSE_MATCHERS = [
  { courseName: 'Software Engineering', prefixes: ['SDF-'], names: ['Software Engineering'] },
  { courseName: 'Data Science', prefixes: ['DSF-'], names: ['Data Science'] },
  {
    courseName: 'Data Analytics with Power BI & Excel',
    prefixes: ['DAM-'],
    names: ['Data Analytics with Power BI & Excel'],
  },
  {
    courseName: 'Data Visualization with Python',
    prefixes: ['DVF-'],
    names: ['Data Visualization with Python'],
  },
  { courseName: 'Business Intelligence', prefixes: ['BINT'], names: ['Business Intelligence'] },
  // CSFB also starts with CSF, so BootCamp must be checked before Prep.
  {
    courseName: 'Cybersecurity BootCamp',
    prefixes: ['CSFB-'],
    names: ['Cybersecurity BootCamp', 'Cybersecurity'],
  },
  { courseName: 'Cybersecurity Prep', prefixes: ['CSF-'], names: ['Cybersecurity Prep'] },
  {
    courseName: 'AI Agents and Workflow Automation',
    prefixes: ['AIWAE'],
    names: ['AI Agents and Workflow Automation', 'AI Agents and Workflow Automation - Essentials'],
  },
  { courseName: 'Applied AI Engineering', prefixes: ['AAE'], names: ['Applied AI Engineering'] },
  { courseName: 'AWS DevOps Engineering', prefixes: ['DAWSB'], names: ['AWS DevOps Engineering'] },
  {
    courseName: 'Intro to DevOps Engineering',
    prefixes: ['DEVOPSB2C'],
    names: ['Intro to DevOps Engineering', 'DevOps Engineering'],
  },
  { courseName: 'Product Design', prefixes: ['PDF'], names: ['Product Design'] },
];

export function normalizePositiveInteger(value, fallback, min = 1) {
  return Number.isFinite(value) && Number.isInteger(value) && value >= min ? value : fallback;
}

/** Title-cases a name and shortens the second-to-last part of 4+ part names to an initial. */
export function formatGraduateName(name) {
  const properName = String(name || '')
    .trim()
    .toLowerCase()
    .replace(/(^|\s|-|')[a-z]/g, (s) => s.toUpperCase());
  const parts = properName.split(/\s+/).filter(Boolean);
  if (parts.length >= 4) {
    const targetIdx = parts.length - 2;
    parts[targetIdx] = `${parts[targetIdx].charAt(0)}.`;
  }
  return parts.join(' ');
}

/** `student` is an imported row: { full_name, course_name, cohort? }. */
export function resolveGraduationCourseName(student) {
  const values = [student.course_name, student.cohort]
    .map((value) => String(value || '').trim())
    .filter(Boolean);

  for (const matcher of COURSE_MATCHERS) {
    if (values.some((value) => matchesKnownCourse(value, matcher))) {
      return matcher.courseName;
    }
  }

  return values[0] || 'Unassigned Course';
}

export function groupGraduationStudentsByCourse(students) {
  const grouped = new Map();

  for (const student of students) {
    const name = formatGraduateName(student.full_name);
    if (!name) continue;

    const courseName = resolveGraduationCourseName(student);
    const existing = grouped.get(courseName) ?? { courseName, students: [] };
    existing.students.push({ name });
    grouped.set(courseName, existing);
  }

  return Array.from(grouped.values())
    .map((section) => ({
      ...section,
      students: [...section.students].sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort(compareCourseSections);
}

/** Page 1 of each course has its own capacity/columns; pages 2+ share another. */
export function buildGraduationListPages(sections, settings) {
  const page1Capacity = normalizePositiveInteger(settings.page1NamesPerPage, 30);
  const page2Capacity = normalizePositiveInteger(settings.page2NamesPerPage, 52);

  return sections.flatMap((section) => {
    const pageEntries = [];
    const firstPageStudents = section.students.slice(0, page1Capacity);
    if (firstPageStudents.length > 0) {
      pageEntries.push(
        firstPageStudents.map((student, index) => ({ number: index + 1, name: student.name })),
      );
    }

    for (let offset = page1Capacity; offset < section.students.length; offset += page2Capacity) {
      pageEntries.push(
        section.students.slice(offset, offset + page2Capacity).map((student, index) => ({
          number: offset + index + 1,
          name: student.name,
        })),
      );
    }

    const sectionPageCount = pageEntries.length;
    return pageEntries.map((entries, index) => ({
      courseName: section.courseName,
      sectionPage: index + 1,
      sectionPageCount,
      columns: index === 0 ? settings.page1Columns : settings.page2Columns,
      entries,
      isFirstPage: index === 0,
    }));
  });
}

/** Fills columns top-to-bottom, left-to-right. */
export function splitEntriesIntoColumns(entries, columnCount) {
  const columnSize = Math.ceil(entries.length / columnCount);
  return Array.from({ length: columnCount }, (_value, index) =>
    entries.slice(index * columnSize, index * columnSize + columnSize),
  );
}

export function orderCourseSections(sections, courseOrder) {
  if (courseOrder.length === 0) return sections;
  const orderLookup = new Map(courseOrder.map((courseName, index) => [courseName, index]));
  return [...sections].sort(
    (a, b) =>
      (orderLookup.get(a.courseName) ?? Number.MAX_SAFE_INTEGER) -
      (orderLookup.get(b.courseName) ?? Number.MAX_SAFE_INTEGER),
  );
}

function compareCourseSections(a, b) {
  const rankDiff = courseRank(a.courseName) - courseRank(b.courseName);
  if (rankDiff !== 0) return rankDiff;
  return a.courseName.localeCompare(b.courseName);
}

function courseRank(courseName) {
  return COURSE_ORDER_LOOKUP.get(normalizeCourseName(courseName)) ?? Number.MAX_SAFE_INTEGER;
}

function normalizeCourseName(courseName) {
  return courseName.trim().replace(/\s+/g, ' ').toLowerCase();
}

function matchesKnownCourse(value, matcher) {
  const normalizedValue = normalizeCourseName(value);
  const upperValue = value.trim().toUpperCase();

  return (
    matcher.names?.some((name) => normalizedValue === normalizeCourseName(name)) ||
    matcher.prefixes?.some((prefix) => upperValue.startsWith(prefix.toUpperCase()))
  );
}
