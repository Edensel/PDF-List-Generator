export const groupByCourse = (data) => {
  const grouped = {};
  
  data.forEach((student) => {
    const course = student.course_name || 'Unspecified Course';
    if (!grouped[course]) {
      grouped[course] = [];
    }
    grouped[course].push(student);
  });

  // Sort alphabetically within each course
  for (const course in grouped) {
    grouped[course].sort((a, b) => {
      const nameA = (a.full_name || '').toUpperCase();
      const nameB = (b.full_name || '').toUpperCase();
      return nameA.localeCompare(nameB);
    });
  }

  return grouped;
};
