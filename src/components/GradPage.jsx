const formatName = (name) => {
  if (!name) return '';
  let properName = name.trim().toLowerCase().replace(/(^|\s|-)[a-z]/g, s => s.toUpperCase());
  
  const parts = properName.split(/\s+/);
  if (parts.length >= 4) {
    const targetIdx = parts.length - 2;
    parts[targetIdx] = parts[targetIdx].charAt(0) + '.';
  }
  return parts.join(' ');
};

export default function GradPage({ 
  students, 
  courseName, 
  config, 
  isFirstPageOfCourse, 
  pageNumber, 
  totalPages 
}) {
  const { schoolName, eventTitle, dateSubtitle, logoUrl, columns } = config;

  return (
    <div 
      className="print-exact w-full h-full relative overflow-hidden flex flex-col"
      style={{ 
        backgroundColor: '#0D1B3E', 
        color: '#C8D8F8',
        fontFamily: "'Nunito', system-ui, -apple-system, sans-serif",
        width: '210mm',
        height: '297mm',
        padding: '15mm',
        boxSizing: 'border-box'
      }}
    >
      {isFirstPageOfCourse && (
        <div className="mb-6">
          <div className="flex justify-between items-start mb-4">
            {/* Logo */}
            <div className="h-24 min-w-[120px] max-w-[350px] flex-shrink-0 flex items-center justify-center bg-white rounded-md p-2 overflow-hidden">
              {logoUrl ? (
                <img src={logoUrl} alt="School Logo" className="max-w-full max-h-full object-contain" />
              ) : (
                <div className="text-navy-bg font-bold text-center leading-tight">LOGO</div>
              )}
            </div>
            
            {/* Titles */}
            <div className="text-right flex flex-col justify-center h-24">
              <h1 className="text-white text-3xl font-bold uppercase tracking-wide leading-tight">{schoolName}</h1>
              <h2 className="text-moringa-orange text-xl font-bold uppercase tracking-wide mt-1">{eventTitle}</h2>
              <p className="text-sm font-medium mt-2 uppercase tracking-wider">{dateSubtitle}</p>
            </div>
          </div>
          {/* Divider */}
          <div className="w-full h-px bg-white opacity-80 mt-2"></div>
        </div>
      )}

      {/* Course Banner */}
      <div 
        className="w-full py-2 mb-8 text-center uppercase tracking-widest font-bold text-lg"
        style={{ backgroundColor: '#E8642C', color: 'white' }}
      >
        {courseName}
      </div>

      {/* Students List */}
      <div 
        className="flex-1"
        style={{
          columnCount: columns,
          columnGap: '10mm',
        }}
      >
        {students.map((student) => {
          const displayName = formatName(student.full_name);
          return (
            <div 
              key={student.globalNumber} 
              className="flex break-inside-avoid items-start"
              style={{ 
                fontSize: `${config.nameFontSize || 11}px`, 
                lineHeight: '1.2',
                marginBottom: `${config.lineSpacing ?? 6}px`
              }}
            >
              <span 
                className="w-8 font-bold text-right mr-2 flex-shrink-0 whitespace-nowrap"
                style={{ color: '#E8642C' }}
              >
                {student.globalNumber} .
              </span>
              <span className="font-bold text-white tracking-wide whitespace-nowrap">
                {displayName}
              </span>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-8 pt-4 border-t border-white border-opacity-20 flex justify-between items-end text-xs">
        <div>
          Page {pageNumber} of {totalPages}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-semibold uppercase tracking-wider text-white opacity-80">{schoolName}</span>
          {logoUrl && <img src={logoUrl} alt="Footer Logo" className="h-8 w-auto max-w-[150px] object-contain bg-white rounded p-1" />}
        </div>
      </div>
    </div>
  );
}
