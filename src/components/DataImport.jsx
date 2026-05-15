import { useState, useRef, useEffect } from 'react';
import { UploadCloud, FileText, Download, Clock, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { parseSpreadsheet, parsePastedData } from '../utils/parseSpreadsheet';

export default function DataImport({ onDataLoaded }) {
  const [pasteData, setPasteData] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('graduation_list_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  const saveToHistory = (filename, data) => {
    try {
      const newEntry = {
        id: Date.now().toString(),
        filename,
        date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
        data
      };
      
      const updatedHistory = [newEntry, ...history].slice(0, 5); // Keep last 5
      setHistory(updatedHistory);
      localStorage.setItem('graduation_list_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error("Failed to save history. Storage might be full.", e);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('graduation_list_history');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    try {
      const parsed = await parseSpreadsheet(file);
      if (parsed.length === 0) {
        throw new Error("No valid data found. Ensure headers match 'full_name', 'university_email', 'course_name'.");
      }
      saveToHistory(file.name, parsed);
      onDataLoaded(parsed);
    } catch (err) {
      setError(err.message || 'Error parsing file.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasteSubmit = () => {
    if (!pasteData.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const parsed = parsePastedData(pasteData);
      if (parsed.length === 0) {
        throw new Error("No valid data found. Ensure headers match 'full_name', 'university_email', 'course_name'.");
      }
      saveToHistory('Pasted Data', parsed);
      onDataLoaded(parsed);
      setPasteData('');
    } catch (err) {
      setError(err.message || 'Error parsing pasted data.');
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([
      { 'Full Name': 'Abdirahman Yussuf', 'University Email': 'a.yussuf@moringaschool.com', 'Course Name': 'Data Science' },
      { 'Full Name': 'Agnes Chomba', 'University Email': 'a.chomba@moringaschool.com', 'Course Name': 'Software Engineering' },
      { 'Full Name': 'Alice Nthenya Muia', 'University Email': 'a.muia@moringaschool.com', 'Course Name': 'Data Science' },
    ]);
    
    ws['!cols'] = [
      { wch: 30 },
      { wch: 45 },
      { wch: 45 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Moringa_Graduation_Template.xlsx");
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">1. Import Data</h2>
        <p className="text-sm text-gray-500 mb-4">Upload a spreadsheet or paste raw data.</p>
        
        {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md mb-4">{error}</div>}

        <div 
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center text-center hover:bg-gray-50 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="w-10 h-10 text-moringa-orange mb-3" />
          <p className="text-sm font-medium text-gray-700">Click to upload or drag and drop</p>
          <p className="text-xs text-gray-500 mt-1">.xlsx, .xls, or .csv allowed</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" 
            className="hidden" 
          />
        </div>
      </div>

      {history.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-500" /> Recent Uploads
            </h3>
            <button onClick={clearHistory} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          </div>
          <div className="space-y-2">
            {history.map((entry) => (
              <button 
                key={entry.id}
                onClick={() => onDataLoaded(entry.data)}
                className="w-full text-left bg-white border border-gray-200 p-2 rounded hover:border-moringa-orange hover:shadow-sm transition-all flex justify-between items-center"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="text-sm font-medium text-gray-700 truncate">{entry.filename}</span>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap ml-2">{entry.date}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="h-px bg-gray-200 flex-1"></div>
        <span className="text-xs text-gray-400 font-medium uppercase">OR Paste Data</span>
        <div className="h-px bg-gray-200 flex-1"></div>
      </div>

      <div>
        <textarea
          value={pasteData}
          onChange={(e) => setPasteData(e.target.value)}
          placeholder="Paste comma or tab-separated data here, including headers..."
          className="w-full h-32 p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-moringa-orange focus:border-moringa-orange outline-none resize-none"
        ></textarea>
        <button 
          onClick={handlePasteSubmit}
          disabled={loading || !pasteData.trim()}
          className="mt-3 w-full bg-navy-bg text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-opacity-90 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Processing...' : 'Load Pasted Data'}
        </button>
      </div>

      <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
        <span className="text-xs text-gray-500">Need the correct format?</span>
        <button 
          onClick={downloadTemplate}
          className="flex items-center gap-2 text-sm text-moringa-orange font-medium hover:underline"
        >
          <Download className="w-4 h-4" />
          Download Template
        </button>
      </div>
    </div>
  );
}
