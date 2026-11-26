export const GRADUATION_COURSE_ORDER = [
  'Software Engineering',
  'Data Science',
  'Data Analytics with Power BI & Excel',
  'Data Visualization with Python',
  'Applied Business Intelligence',
  'Cybersecurity Prep',
  'Cybersecurity BootCamp',
  'AI Agents and Workflow Automation - Essentials',
  'AI Agents and Workflow Automation',
  'Applied AI Engineering',
  'AWS DevOps Engineering',
  'Intro to DevOps Engineering',
  'DevOps Engineering',
  'Product Design',
];

export const DEFAULT_SETTINGS = {
  schoolName: 'MORINGA SCHOOL',
  eventTitle: 'FINAL GRADUATION LIST',
  ceremonySubtitle: 'JULY, 29TH 2026',
  fontSizePx: 11,
  lineSpacingPx: 6,
  page1NamesPerPage: 30,
  page1Columns: 2,
  page2NamesPerPage: 52,
  page2Columns: 2,
};

const COURSE_ORDER_LOOKUP = new Map(
  GRADUATION_COURSE_ORDER.map((course, index) => [normalizeCourseName(course), index]),
);

// Matchers are checked top to bottom; the first match wins. Keep more specific
// prefixes (e.g. CSFB-) above broader ones (e.g. CSF-).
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
  {
    courseName: 'Applied Business Intelligence',
    prefixes: ['BINT'],
    names: ['Applied Business Intelligence'],
  },
  {
    courseName: 'Cybersecurity BootCamp',
    prefixes: ['CSFB-'],
    names: ['Cybersecurity BootCamp', 'Cybersecurity'],
  },
  { courseName: 'Cybersecurity Prep', prefixes: ['CSF-'], names: ['Cybersecurity Prep'] },
  {
    courseName: 'AI Agents and Workflow Automation - Essentials',
    prefixes: ['AIWAE'],
    names: ['AI Agents and Workflow Automation - Essentials'],
  },
  {
    courseName: 'AI Agents and Workflow Automation',
    prefixes: ['AIWE'],
    names: ['AI Agents and Workflow Automation'],
  },
  { courseName: 'Applied AI Engineering', prefixes: ['AAE-'], names: ['Applied AI Engineering'] },
  { courseName: 'AWS DevOps Engineering', prefixes: ['DAWSB'], names: ['AWS DevOps Engineering'] },
  {
    courseName: 'Intro to DevOps Engineering',
    prefixes: ['DEVOPSB2C014'],
    names: ['Intro to DevOps Engineering'],
  },
  { courseName: 'DevOps Engineering', prefixes: ['DEVOPSB2C013'], names: ['DevOps Engineering'] },
  { courseName: 'Product Design', prefixes: ['PDF'], names: ['Product Design'] },
];

export function normalizePositiveInteger(value, fallback, min = 1) {
  return Number.isFinite(value) && Number.isInteger(value) && value >= min ? value : fallback;
}

export function resolveGraduationStudentName(student) {
  return String(student.chosenFullName || student.fullName || '').trim();
}

export function resolveGraduationCourseName(student) {
  const values = [student.program, student.courseTerm, student.cohort, student.opportunityName]
    .map((value) => String(value ?? '').trim())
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
    const name = resolveGraduationStudentName(student);
    if (!name) continue;

    const courseName = resolveGraduationCourseName(student);
    const existing = grouped.get(courseName) ?? { courseName, students: [] };
    existing.students.push({ name, sourceId: student.id });
    grouped.set(courseName, existing);
  }

  return Array.from(grouped.values())
    .map((section) => ({
      ...section,
      students: [...section.students].sort((left, right) => left.name.localeCompare(right.name)),
    }))
    .sort(compareCourseSections);
}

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
    (left, right) =>
      (orderLookup.get(left.courseName) ?? Number.MAX_SAFE_INTEGER) -
      (orderLookup.get(right.courseName) ?? Number.MAX_SAFE_INTEGER),
  );
}

export function pdfFilename(settings) {
  const suffix = settings.ceremonySubtitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `graduation-list${suffix ? `-${suffix}` : ''}.pdf`;
}

function compareCourseSections(left, right) {
  const leftRank = courseRank(left.courseName);
  const rightRank = courseRank(right.courseName);
  if (leftRank !== rightRank) return leftRank - rightRank;
  return left.courseName.localeCompare(right.courseName);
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
