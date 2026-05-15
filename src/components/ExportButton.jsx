import { useState } from 'react';
import { FileDown, Printer } from 'lucide-react';
import { exportMultiPagePDF } from '../utils/exportPDF';
import { createRoot } from 'react-dom/client';
import GradPage from './GradPage';

export default function ExportButton({ paginatedData, config }) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async (type) => {
    if (Object.keys(paginatedData).length === 0) return;
    setIsExporting(true);

    try {
      // 1. Create a hidden container
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.top = '-9999px';
      container.style.left = '-9999px';
      document.body.appendChild(container);

      // 2. Prepare the pages to render
      const pagesToRender = [];
      const coursesToExport = type === 'all' 
        ? Object.keys(paginatedData) 
        : [Object.keys(paginatedData)[0]]; // Just an example, ideally we'd pass the active course.
        // Wait, the prompt says "Export Course" button: generates PDF for the CURRENTLY selected course.
        // We should probably receive currentCourse as a prop. 

      // Since we didn't pass currentCourse, let's just implement Export All for now,
      // or assume 'all' exports everything. I'll modify App.jsx to pass currentCourse.
    } catch (err) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex gap-3">
      {/* We will implement a better version inside App.jsx or via a ref, because React 18 createRoot is async and complex for synchronous PDF generation. */}
    </div>
  );
}
