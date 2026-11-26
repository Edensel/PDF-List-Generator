import { useEffect, useRef, useState } from 'react';
import {
  ClipboardPaste,
  Clock,
  Download,
  FileSpreadsheet,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { parsePastedData, parseSpreadsheet } from '../utils/parseSpreadsheet';
import { Button, Card, CardBody, CardHeader, Notice } from './ui';

const HISTORY_KEY = 'graduation_list_history';
const EMPTY_MESSAGE =
  "No names found. Make sure the sheet has a 'Full Name' column and a 'Course Name' (or Course Term) column.";

function readHistory() {
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function DataImport({ onDataLoaded, activeSource }) {
  const [pasteData, setPasteData] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState(readHistory);
  const fileInputRef = useRef(null);

  // Restore the most recent roster on first load so the preview is ready immediately.
  useEffect(() => {
    if (history.length > 0) onDataLoaded(history[0].data, history[0].filename);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveToHistory = (filename, data) => {
    const entry = { id: Date.now().toString(), filename, date: new Date().toLocaleString(), data };
    const next = [entry, ...history.filter((item) => item.filename !== filename)].slice(0, 5);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // Storage may be full; history is a convenience only.
    }
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const load = (filename, parsed) => {
    if (parsed.length === 0) throw new Error(EMPTY_MESSAGE);
    saveToHistory(filename, parsed);
    onDataLoaded(parsed, filename);
  };

  const handleFile = async (file) => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      load(file.name, await parseSpreadsheet(file));
    } catch (err) {
      setError(err.message || 'Error parsing file.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasteSubmit = () => {
    if (!pasteData.trim()) return;
    setError(null);
    try {
      load('Pasted data', parsePastedData(pasteData));
      setPasteData('');
      setShowPaste(false);
    } catch (err) {
      setError(err.message || 'Error parsing pasted data.');
    }
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([
      { 'Full Name': 'Abdirahman Yussuf', 'Chosen Full Name': '', 'Course Name': 'Data Science', 'Course Term': 'DSF-PT6' },
      { 'Full Name': 'Agnes Chomba', 'Chosen Full Name': 'Agnes W. Chomba', 'Course Name': 'Software Engineering', 'Course Term': 'SDF-PT5' },
      { 'Full Name': 'Alice Nthenya Muia', 'Chosen Full Name': '', 'Course Name': 'Product Design', 'Course Term': 'PDF-PT1' },
    ]);
    ws['!cols'] = [{ wch: 28 }, { wch: 28 }, { wch: 40 }, { wch: 16 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'Graduation_List_Template.xlsx');
  };

  return (
    <Card>
      <CardHeader
        icon={FileSpreadsheet}
        title="Student Roster"
        action={
          <button
            type="button"
            onClick={downloadTemplate}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Template
          </button>
        }
      />
      <CardBody className="space-y-4">
        {error ? <Notice tone="error">{error}</Notice> : null}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            handleFile(event.dataTransfer.files?.[0]);
          }}
          className={`flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
            isDragging ? 'border-brand bg-brand-soft' : 'border-line hover:border-brand/50 hover:bg-canvas'
          }`}
        >
          {loading ? (
            <Loader2 className="mb-2 h-6 w-6 animate-spin text-brand" aria-hidden="true" />
          ) : (
            <UploadCloud className="mb-2 h-6 w-6 text-brand" aria-hidden="true" />
          )}
          <span className="text-sm font-semibold text-ink">
            {activeSource ? 'Replace roster' : 'Upload roster'}
          </span>
          <span className="mt-0.5 text-xs text-muted">Drop or click · .xlsx, .xls or .csv</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={(event) => handleFile(event.target.files?.[0])}
          className="hidden"
          aria-label="Upload roster file"
        />

        {showPaste ? (
          <div className="space-y-2">
            <textarea
              value={pasteData}
              onChange={(event) => setPasteData(event.target.value)}
              placeholder="Paste comma- or tab-separated rows, including the header row…"
              className="h-28 w-full resize-none rounded-lg border border-line p-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              aria-label="Pasted roster data"
            />
            <div className="flex gap-2">
              <Button className="flex-1" onClick={handlePasteSubmit} disabled={!pasteData.trim()}>
                Load pasted data
              </Button>
              <Button variant="secondary" onClick={() => setShowPaste(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowPaste(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"
          >
            <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
            Paste data instead
          </button>
        )}

        {history.length > 0 ? (
          <div className="border-t border-line pt-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Recent rosters
              </h3>
              <button
                type="button"
                onClick={clearHistory}
                className="inline-flex items-center gap-1 text-xs text-muted hover:text-red-600"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                Clear
              </button>
            </div>
            <ul className="space-y-1">
              {history.map((entry) => {
                const active = entry.filename === activeSource;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => onDataLoaded(entry.data, entry.filename)}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                        active ? 'bg-brand-soft text-brand-dark' : 'text-ink hover:bg-canvas'
                      }`}
                    >
                      <span className="truncate font-medium">{entry.filename}</span>
                      <span className="flex-shrink-0 text-muted">{entry.data.length} rows</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}
