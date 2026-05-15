export const paginateNames = (groupedData, namesPerPage) => {
  const paginated = {};

  for (const course in groupedData) {
    const students = groupedData[course];
    const pages = [];
    let currentPage = [];
    
    // Add a global index to each student within the course
    const numberedStudents = students.map((student, index) => ({
      ...student,
      globalNumber: index + 1
    }));

    for (let i = 0; i < numberedStudents.length; i++) {
      currentPage.push(numberedStudents[i]);
      if (currentPage.length === namesPerPage || i === numberedStudents.length - 1) {
        pages.push(currentPage);
        currentPage = [];
      }
    }
    
    paginated[course] = pages;
  }

  return paginated;
};
