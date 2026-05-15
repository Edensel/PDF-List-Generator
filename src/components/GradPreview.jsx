import { useState, useMemo, useEffect } from 'react';
import GradPage from './GradPage';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize } from 'lucide-react';

export default function GradPreview({ paginatedData, config }) {
  const [currentCourse, setCurrentCourse] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [zoom, setZoom] = useState(60); // 60% default zoom to fit on screen

  const courses = Object.keys(paginatedData);

  useEffect(() => {
    if (courses.length > 0 && !courses.includes(currentCourse)) {
      setCurrentCourse(courses[0]);
      setPageIndex(0);
    }
  }, [courses, currentCourse]);

  const handleCourseChange = (e) => {
    setCurrentCourse(e.target.value);
    setPageIndex(0);
  };

  if (!currentCourse || !paginatedData[currentCourse]) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100 rounded-xl border-2 border-dashed border-gray-300">
        <p className="text-gray-400 font-medium">Upload data to see preview</p>
      </div>
    );
  }

  const coursePages = paginatedData[currentCourse];
  const currentPageData = coursePages[pageIndex];

  return (
    <div className="flex flex-col h-full">
      {/* Preview Toolbar */}
      <div className="bg-white px-4 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4 rounded-t-xl shadow-sm z-10">
        
        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-gray-700">Course:</label>
          <select 
            value={currentCourse} 
            onChange={handleCourseChange}
            className="text-sm border border-gray-300 rounded-md py-1.5 px-3 bg-gray-50 focus:ring-1 focus:ring-moringa-orange focus:border-moringa-orange outline-none"
          >
            {courses.map(c => <option key={c} value={c}>{c} ({paginatedData[c].flat().length})</option>)}
          </select>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setZoom(z => Math.max(20, z - 10))}
              className="p-1.5 text-gray-500 hover:text-navy-bg hover:bg-gray-100 rounded"
              title="Zoom Out"
            ><ZoomOut className="w-4 h-4" /></button>
            <span className="text-xs font-medium text-gray-600 w-12 text-center">{zoom}%</span>
            <button 
              onClick={() => setZoom(z => Math.min(200, z + 10))}
              className="p-1.5 text-gray-500 hover:text-navy-bg hover:bg-gray-100 rounded"
              title="Zoom In"
            ><ZoomIn className="w-4 h-4" /></button>
            <button 
              onClick={() => setZoom(60)}
              className="p-1.5 text-gray-500 hover:text-navy-bg hover:bg-gray-100 rounded"
              title="Reset Zoom"
            ><Maximize className="w-4 h-4" /></button>
          </div>

          <div className="h-6 w-px bg-gray-300"></div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setPageIndex(p => Math.max(0, p - 1))}
              disabled={pageIndex === 0}
              className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            <span className="text-sm font-medium text-gray-700">
              Page {pageIndex + 1} of {coursePages.length}
            </span>
            <button 
              onClick={() => setPageIndex(p => Math.min(coursePages.length - 1, p + 1))}
              disabled={pageIndex === coursePages.length - 1}
              className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          </div>
        </div>
      </div>

      {/* Render Area */}
      <div className="flex-1 bg-gray-200 overflow-auto hide-scrollbar p-8 flex justify-center rounded-b-xl border border-t-0 border-gray-200">
        <div 
          className="bg-white shadow-2xl transition-transform duration-200 origin-top"
          style={{ transform: `scale(${zoom / 100})` }}
        >
          {/* We wrap GradPage to ensure it has the fixed A4 size for preview */}
          <div style={{ width: '210mm', height: '297mm' }}>
            <GradPage 
              students={currentPageData}
              courseName={currentCourse}
              config={config}
              isFirstPageOfCourse={pageIndex === 0}
              pageNumber={pageIndex + 1}
              totalPages={coursePages.length}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
