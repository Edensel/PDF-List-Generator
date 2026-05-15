import { useState, useMemo, useEffect } from 'react';
import DataImport from './components/DataImport';
import ConfigPanel from './components/ConfigPanel';
import GradPreview from './components/GradPreview';
import GradPage from './components/GradPage';
import { groupByCourse } from './utils/groupByCourse';
import { paginateNames } from './utils/paginateNames';
import { Printer } from 'lucide-react';

export default function App() {
  const [rawData, setRawData] = useState([]);
  const [config, setConfig] = useState({
    schoolName: 'MORINGA SCHOOL',
    eventTitle: 'FINAL GRADUATION LIST',
    dateSubtitle: 'NOVEMBER, 14TH 2025 GRADUATION CEREMONY',
    logoUrl: null,
    namesPerPage: 48,
    columns: 3,
    nameFontSize: 11,
    lineSpacing: 6,
  });

  const [customCourseOrder, setCustomCourseOrder] = useState([]);

  const handleDataLoaded = (data) => {
    setRawData(data);
  };

  const groupedData = useMemo(() => {
    if (rawData.length === 0) return {};
    return groupByCourse(rawData);
  }, [rawData]);

  // Update course order when new data arrives
  useEffect(() => {
    const courses = Object.keys(groupedData);
    setCustomCourseOrder(courses);
  }, [groupedData]);

  // Process data using the custom order
  const paginatedData = useMemo(() => {
    if (!groupedData || Object.keys(groupedData).length === 0) return {};
    
    const orderedGrouped = {};
    const orderToUse = customCourseOrder.length === Object.keys(groupedData).length 
      ? customCourseOrder 
      : Object.keys(groupedData);

    orderToUse.forEach(course => {
      if (groupedData[course]) {
        orderedGrouped[course] = groupedData[course];
      }
    });

    return paginateNames(orderedGrouped, config.namesPerPage);
  }, [groupedData, config.namesPerPage, customCourseOrder]);

  const hasData = Object.keys(paginatedData).length > 0;

  const handlePrintAll = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-900 flex flex-col">
      {/* --- SCREEN UI (Hidden when printing) --- */}
      <div className="print:hidden flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-navy-bg text-white px-6 py-4 flex justify-between items-center shadow-md z-20 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-moringa-orange rounded-md flex items-center justify-center font-bold text-lg">M</div>
            <h1 className="text-xl font-semibold tracking-wide">Graduation List Generator</h1>
          </div>
          {hasData && (
            <button 
              onClick={handlePrintAll}
              className="bg-moringa-orange hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
            >
              <Printer className="w-5 h-5" />
              Print / Export PDF
            </button>
          )}
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex overflow-hidden p-6 gap-6">
          {/* Left Sidebar: Controls */}
          <div className="w-1/3 min-w-[350px] max-w-[450px] flex flex-col gap-6 overflow-y-auto hide-scrollbar pb-6 pr-2">
            <DataImport onDataLoaded={handleDataLoaded} />
            <ConfigPanel 
              config={config} 
              setConfig={setConfig} 
              customCourseOrder={customCourseOrder}
              setCustomCourseOrder={setCustomCourseOrder}
            />
          </div>

          {/* Right Area: Live Preview */}
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden relative">
             <GradPreview paginatedData={paginatedData} config={config} />
          </div>
        </main>
      </div>

      {/* --- PRINT UI (Visible ONLY when printing) --- */}
      {hasData && (
        <div className="hidden print:block print:w-full">
          {Object.entries(paginatedData).map(([courseName, pages]) => (
            pages.map((pageStudents, pageIndex) => (
              <div 
                key={`${courseName}-${pageIndex}`} 
                style={{ pageBreakAfter: 'always', breakAfter: 'page' }}
              >
                <GradPage 
                  students={pageStudents}
                  courseName={courseName}
                  config={config}
                  isFirstPageOfCourse={pageIndex === 0}
                  pageNumber={pageIndex + 1}
                  totalPages={pages.length}
                />
              </div>
            ))
          ))}
        </div>
      )}
    </div>
  );
}
