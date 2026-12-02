import { useEffect, useMemo, useState } from 'react';
import { Download, Loader2, Upload } from 'lucide-react';
import DataImport from './components/DataImport';
import ConfigPanel from './components/ConfigPanel';
import CourseSections from './components/CourseSections';
import {
  buildGraduationListPages,
  groupGraduationStudentsByCourse,
  normalizePositiveInteger,
  orderCourseSections,
} from './utils/graduationList';
import { createGraduationListPdf, pdfFilename } from './utils/graduationListPdf';

const DEFAULT_SETTINGS = {
  schoolName: 'KINGMEGA SCHOOL',
  eventTitle: 'FINAL GRADUATION LIST',
  ceremonySubtitle: 'JULY, 29TH 2026',
  fontSizePx: 11,
  lineSpacingPx: 6,
  page1NamesPerPage: 30,
  page1Columns: 2,
  page2NamesPerPage: 52,
  page2Columns: 2,
};

const NUMBER_SETTING_MIN = { fontSizePx: 6, lineSpacingPx: 0, page1NamesPerPage: 1, page2NamesPerPage: 1 };

const ORDER_KEY = 'graduation_list_course_order';
const LOCK_KEY = 'graduation_list_order_locked';

export default function App() {
  const [rawData, setRawData] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [logo, setLogo] = useState(null); // { dataUrl, aspectRatio, name }
  const [courseOrder, setCourseOrder] = useState(() => {
    const saved = readStorageJson(ORDER_KEY, []);
    return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string') : [];
  });
  const [isOrderLocked, setIsOrderLocked] = useState(() => readStorageJson(LOCK_KEY, false) === true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewPdfUrl, setPreviewPdfUrl] = useState(null);
  const [previewError, setPreviewError] = useState(null);
  const [error, setError] = useState(null);

  const discoveredSections = useMemo(() => groupGraduationStudentsByCourse(rawData), [rawData]);
  const sections = useMemo(
    () => orderCourseSections(discoveredSections, courseOrder),
    [discoveredSections, courseOrder],
  );
  const pages = useMemo(() => buildGraduationListPages(sections, settings), [sections, settings]);
  const totalNames = sections.reduce((sum, section) => sum + section.students.length, 0);

  // Keep the saved order for courses that still exist; append newly discovered ones.
  useEffect(() => {
    setCourseOrder((current) => {
      const discoveredNames = discoveredSections.map((section) => section.courseName);
      if (discoveredNames.length === 0) return current;
      const retained = current.filter((name) => discoveredNames.includes(name));
      const additions = discoveredNames.filter((name) => !retained.includes(name));
      const next = [...retained, ...additions];
      return arraysEqual(current, next) ? current : next;
    });
  }, [discoveredSections]);

  useEffect(() => {
    if (courseOrder.length > 0) writeStorage(ORDER_KEY, JSON.stringify(courseOrder));
  }, [courseOrder]);

  useEffect(() => {
    return () => {
      if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
    };
  }, [previewPdfUrl]);

  // Debounced live preview of the real PDF.
  useEffect(() => {
    if (sections.length === 0) {
      setIsPreviewing(false);
      setPreviewError(null);
      setPreviewPdfUrl(null);
      return;
    }

    let isCancelled = false;
    setIsPreviewing(true);
    setPreviewError(null);

    const timer = window.setTimeout(() => {
      try {
        const blob = buildPdf(sections, settings, logo).output('blob');
        if (!isCancelled) setPreviewPdfUrl(URL.createObjectURL(blob));
      } catch (err) {
        if (!isCancelled) setPreviewError(err?.message || 'The live PDF preview could not be generated.');
      } finally {
        if (!isCancelled) setIsPreviewing(false);
      }
    }, 250);

    return () => {
      isCancelled = true;
      window.clearTimeout(timer);
    };
  }, [sections, settings, logo]);

  const updateSetting = (key, value) => setSettings((current) => ({ ...current, [key]: value }));

  const updateNumberSetting = (key, value) => {
    updateSetting(key, normalizePositiveInteger(Number(value), DEFAULT_SETTINGS[key], NUMBER_SETTING_MIN[key]));
  };

  const handleLogoUpload = async (event) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Logo must be an image file.');
      return;
    }
    try {
      // jsPDF only embeds PNG/JPEG reliably, so normalize any image (SVG, WebP...) to PNG.
      const { dataUrl, width, height } = await imageFileToPng(file);
      setLogo({ dataUrl, aspectRatio: width / height, name: file.name });
      setError(null);
    } catch {
      setError('That logo image could not be read.');
    }
  };

  const handleToggleLock = (checked) => {
    setIsOrderLocked(checked);
    writeStorage(LOCK_KEY, String(checked));
  };

  const moveCourse = (courseName, direction) => {
    if (isOrderLocked) return;
    setCourseOrder((current) => {
      const next = [...current];
      const from = next.indexOf(courseName);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= next.length) return current;
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  };

  const reorderCourse = (source, target) => {
    if (isOrderLocked || source === target) return;
    setCourseOrder((current) => {
      const next = [...current];
      const from = next.indexOf(source);
      const to = next.indexOf(target);
      if (from < 0 || to < 0) return current;
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleDownload = () => {
    if (sections.length === 0) return;
    setIsGenerating(true);
    setError(null);
    try {
      buildPdf(sections, settings, logo).save(pdfFilename(settings));
    } catch (err) {
      setError(err?.message || 'An unexpected error occurred while creating the PDF.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-900 flex flex-col h-screen overflow-hidden">
      <header className="bg-navy-bg text-white px-6 py-4 flex justify-between items-center shadow-md z-20 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-moringa-orange rounded-md flex items-center justify-center font-bold text-lg">M</div>
          <h1 className="text-xl font-semibold tracking-wide">Graduation List Generator</h1>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          disabled={isGenerating || sections.length === 0}
          className="bg-[#FA5104] hover:bg-[#d94402] disabled:opacity-50 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
          Download PDF
        </button>
      </header>

      <main className="flex-1 flex overflow-hidden p-6 gap-6">
        <div className="w-1/3 min-w-[360px] max-w-[460px] flex flex-col gap-6 overflow-y-auto hide-scrollbar pb-6 pr-2">
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md">{error}</div>}
          <DataImport onDataLoaded={setRawData} />
          <CourseSections
            sections={sections}
            pages={pages}
            isLocked={isOrderLocked}
            onToggleLock={handleToggleLock}
            onMove={moveCourse}
            onReorder={reorderCourse}
          />
          <ConfigPanel
            settings={settings}
            onSettingChange={updateSetting}
            onNumberChange={updateNumberSetting}
            onLogoUpload={handleLogoUpload}
            logoName={logo?.name}
          />
        </div>

        <div className="flex-1 flex flex-col gap-4 overflow-y-auto hide-scrollbar pb-6">
          <div className="grid grid-cols-3 gap-4 flex-shrink-0">
            <SummaryTile label="Course sections" value={sections.length} />
            <SummaryTile label="Names included" value={totalNames} />
            <SummaryTile label="PDF pages" value={pages.length} />
          </div>

          <div className="flex-shrink-0 flex flex-col rounded-xl overflow-hidden bg-[#1A1A2E] text-white shadow-sm">
            <div className="px-4 py-3 font-semibold border-b border-white/10">Full PDF Preview</div>
            <div className="p-4 relative">
              {previewPdfUrl ? (
                <>
                  {isPreviewing && (
                    <div className="absolute right-7 top-7 z-10 rounded bg-[#1A1A2E]/90 px-3 py-1.5 text-xs font-medium shadow">
                      Updating preview...
                    </div>
                  )}
                  <iframe
                    title="Graduation list PDF preview"
                    // Fit page width and hide the thumbnail pane so one full A4 page fills the frame.
                    src={`${previewPdfUrl}#view=FitH&navpanes=0`}
                    // A4 is 210 x 297; the extra height leaves room for the viewer's toolbar.
                    style={{ aspectRatio: '210 / 315', minHeight: '700px' }}
                    className="w-full rounded-md border border-white/20 bg-white"
                  />
                </>
              ) : (
                <div className="min-h-[700px] flex flex-col items-center justify-center rounded-md border border-dashed border-white/25 px-6 text-center">
                  <div className="mb-4 flex h-20 w-36 items-center justify-center rounded bg-white p-3">
                    {logo ? (
                      <img src={logo.dataUrl} alt="Uploaded logo preview" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <div className="flex items-center text-xs font-bold text-[#1A1A2E]">
                        <Upload className="mr-1 h-4 w-4 text-[#FA5104]" />
                        LOGO
                      </div>
                    )}
                  </div>
                  {isPreviewing ? (
                    <>
                      <Loader2 className="mb-3 h-5 w-5 animate-spin text-[#FA5104]" />
                      <p className="text-lg font-semibold">Preparing live preview</p>
                    </>
                  ) : (
                    <>
                      <p className="text-lg font-semibold">
                        {previewError || 'Preview will appear when student data is available.'}
                      </p>
                      <p className="mt-2 max-w-md text-sm text-white/70">
                        Upload a spreadsheet or paste data with name and course columns.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SummaryTile({ label, value }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-4 py-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-[#1A1A2E]">{value}</div>
    </div>
  );
}

function buildPdf(sections, settings, logo) {
  return createGraduationListPdf({
    sections,
    settings,
    logoDataUrl: logo?.dataUrl,
    logoAspectRatio: logo?.aspectRatio,
  });
}

function imageFileToPng(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      try {
        const width = image.naturalWidth || image.width || 600;
        const height = image.naturalHeight || image.height || 300;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(image, 0, 0, width, height);
        resolve({ dataUrl: canvas.toDataURL('image/png'), width, height });
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image failed to load'));
    };
    image.src = url;
  });
}

function readStorageJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (private mode, quota).
  }
}

function arraysEqual(a, b) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}
