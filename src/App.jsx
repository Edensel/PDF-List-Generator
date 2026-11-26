import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileText, ImageUp, Loader2, Palette, RotateCcw, Settings2 } from 'lucide-react';
import DataImport from './components/DataImport';
import CourseSections from './components/CourseSections';
import PdfPreview from './components/PdfPreview';
import { useToast } from './components/Toaster';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  ColumnSelect,
  Field,
  Input,
  NumberField,
} from './components/ui';
import {
  DEFAULT_SETTINGS,
  buildGraduationListPages,
  groupGraduationStudentsByCourse,
  normalizePositiveInteger,
  orderCourseSections,
  pdfFilename,
} from './lib/graduationList';
import { createGraduationListPdf } from './lib/graduationListPdf';
import { fetchDefaultLogo, loadLogoAsset, readFileAsDataUrl } from './lib/images';

const STORAGE = {
  settings: 'grad_list_settings',
  order: 'grad_list_course_order',
  locked: 'grad_list_order_locked',
};

function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Persistence is a convenience; ignore storage failures.
  }
}

function createPdf(sections, settings, logo) {
  return createGraduationListPdf({
    sections,
    settings,
    logoDataUrl: logo?.dataUrl,
    logoAspectRatio: logo?.aspectRatio,
  });
}

export default function App() {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [sourceName, setSourceName] = useState('');
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readStored(STORAGE.settings, {}),
  }));
  const [courseOrder, setCourseOrder] = useState(() => {
    const saved = readStored(STORAGE.order, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [isOrderLocked, setIsOrderLocked] = useState(() => readStored(STORAGE.locked, false) === true);
  const [defaultLogo, setDefaultLogo] = useState(null);
  const [customLogo, setCustomLogo] = useState(null);
  const [customLogoName, setCustomLogoName] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewError, setPreviewError] = useState(null);
  const logoInputRef = useRef(null);

  const discoveredSections = useMemo(() => groupGraduationStudentsByCourse(students), [students]);
  const sections = useMemo(
    () => orderCourseSections(discoveredSections, courseOrder),
    [discoveredSections, courseOrder],
  );
  const pages = useMemo(() => buildGraduationListPages(sections, settings), [sections, settings]);
  const pageCounts = useMemo(() => {
    const counts = new Map();
    pages.forEach((page) => counts.set(page.courseName, (counts.get(page.courseName) ?? 0) + 1));
    return counts;
  }, [pages]);
  const totalNames = sections.reduce((sum, section) => sum + section.students.length, 0);
  const currentLogo = customLogo ?? defaultLogo;

  useEffect(() => {
    let mounted = true;
    fetchDefaultLogo()
      .then((logo) => mounted && setDefaultLogo(logo))
      .catch(() => mounted && setDefaultLogo({}));
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => writeStored(STORAGE.settings, settings), [settings]);
  useEffect(() => {
    if (courseOrder.length > 0) writeStored(STORAGE.order, courseOrder);
  }, [courseOrder]);

  // Revoke stale blob URLs once a newer preview replaces them.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Debounced live preview: rebuild the real PDF whenever inputs change.
  useEffect(() => {
    if (sections.length === 0 || defaultLogo === null) {
      setIsPreviewing(false);
      setPreviewError(null);
      setPreviewUrl(null);
      return undefined;
    }

    let cancelled = false;
    setIsPreviewing(true);
    setPreviewError(null);

    const timer = window.setTimeout(() => {
      try {
        const blob = createPdf(sections, settings, currentLogo).output('blob');
        if (!cancelled) setPreviewUrl(URL.createObjectURL(blob));
      } catch (err) {
        if (!cancelled) setPreviewError(err?.message || 'The live PDF preview could not be generated.');
      } finally {
        if (!cancelled) setIsPreviewing(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [sections, settings, currentLogo, defaultLogo]);

  const handleDataLoaded = (rows, filename) => {
    setStudents(rows);
    setSourceName(filename);
  };

  const updateSetting = (key, value) => setSettings((current) => ({ ...current, [key]: value }));

  const updateNumberSetting = (key, value, min = 1) =>
    updateSetting(key, normalizePositiveInteger(Number(value), DEFAULT_SETTINGS[key], min));

  const handleLogoUpload = async (event) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Logo must be an image file', variant: 'destructive' });
      return;
    }
    setCustomLogo(await loadLogoAsset(await readFileAsDataUrl(file)));
    setCustomLogoName(file.name);
  };

  const resetLogo = () => {
    setCustomLogo(null);
    setCustomLogoName('');
  };

  const handleToggleLock = (checked) => {
    setIsOrderLocked(checked);
    writeStored(STORAGE.locked, checked);
    toast({
      title: checked ? 'Course arrangement locked' : 'Course arrangement unlocked',
      description: checked
        ? 'Course sequence is locked and preserved for document generation.'
        : 'You can now reorder course sections by dragging or with the arrows.',
    });
  };

  // Reorders the visible sections while keeping saved positions of courses not in this roster.
  const commitVisibleOrder = (visibleOrder) => {
    setCourseOrder((current) => [
      ...visibleOrder,
      ...current.filter((name) => !visibleOrder.includes(name)),
    ]);
  };

  const moveCourse = (courseName, direction) => {
    if (isOrderLocked) return;
    const order = sections.map((section) => section.courseName);
    const from = order.indexOf(courseName);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= order.length) return;
    [order[from], order[to]] = [order[to], order[from]];
    commitVisibleOrder(order);
  };

  const reorderCourse = (source, target) => {
    if (isOrderLocked || source === target) return;
    const order = sections.map((section) => section.courseName);
    const from = order.indexOf(source);
    const to = order.indexOf(target);
    if (from < 0 || to < 0) return;
    const [moved] = order.splice(from, 1);
    order.splice(to, 0, moved);
    commitVisibleOrder(order);
  };

  const handleDownload = () => {
    if (sections.length === 0) {
      toast({
        title: 'No names available',
        description: 'Import a roster with student names before downloading.',
        variant: 'destructive',
      });
      return;
    }
    setIsGenerating(true);
    try {
      createPdf(sections, settings, currentLogo).save(pdfFilename(settings));
      toast({
        title: 'Graduation list generated',
        description: `${totalNames} names across ${sections.length} course sections.`,
      });
    } catch (err) {
      toast({
        title: 'Failed to generate PDF',
        description: err?.message || 'An unexpected error occurred while creating the PDF.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Graduation List Generator
          </h1>
          <p className="mt-1 text-sm text-muted">
            Generate final graduation-list PDFs grouped by course from a student roster.
          </p>
        </div>
        <Button onClick={handleDownload} disabled={isGenerating || sections.length === 0}>
          {isGenerating ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          Download PDF
        </Button>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <SummaryTile label="Course sections" value={sections.length} />
        <SummaryTile label="Names included" value={totalNames.toLocaleString()} />
        <SummaryTile label="PDF pages" value={pages.length} />
        <SummaryTile label="Roster" value={sourceName || 'None'} small />
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <DataImport onDataLoaded={handleDataLoaded} activeSource={sourceName} />

          <CourseSections
            sections={sections}
            pageCounts={pageCounts}
            isLocked={isOrderLocked}
            onToggleLock={handleToggleLock}
            onMove={moveCourse}
            onReorder={reorderCourse}
          />

          <Card>
            <CardHeader icon={Settings2} title="Basic Settings" />
            <CardBody className="space-y-4">
              <Field id="school-name" label="School Name">
                <Input
                  id="school-name"
                  value={settings.schoolName}
                  onChange={(event) => updateSetting('schoolName', event.target.value)}
                />
              </Field>
              <Field id="event-title" label="Event Title">
                <Input
                  id="event-title"
                  value={settings.eventTitle}
                  onChange={(event) => updateSetting('eventTitle', event.target.value)}
                />
              </Field>
              <Field id="ceremony-subtitle" label="Ceremony Date / Subtitle">
                <Input
                  id="ceremony-subtitle"
                  value={settings.ceremonySubtitle}
                  onChange={(event) => updateSetting('ceremonySubtitle', event.target.value)}
                />
              </Field>
              <Field id="custom-logo" label="Logo">
                <div className="flex items-center gap-3 rounded-lg border border-line p-2">
                  <div className="flex h-10 w-20 flex-shrink-0 items-center justify-center rounded bg-canvas p-1">
                    {currentLogo?.dataUrl ? (
                      <img src={currentLogo.dataUrl} alt="" className="max-h-full max-w-full object-contain" />
                    ) : null}
                  </div>
                  <span className="min-w-0 flex-1 truncate text-xs text-muted">
                    {customLogoName || 'Default Moringa logo'}
                  </span>
                  {customLogo ? (
                    <button
                      type="button"
                      onClick={resetLogo}
                      className="text-muted hover:text-ink"
                      aria-label="Use default logo"
                      title="Use default logo"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  ) : null}
                  <Button variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => logoInputRef.current?.click()}>
                    <ImageUp className="h-3.5 w-3.5" aria-hidden="true" />
                    Change
                  </Button>
                  <input
                    ref={logoInputRef}
                    id="custom-logo"
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <NumberField
                  id="font-size"
                  label="Font Size (px)"
                  value={settings.fontSizePx}
                  min={6}
                  onChange={(value) => updateNumberSetting('fontSizePx', value, 6)}
                />
                <NumberField
                  id="line-spacing"
                  label="Line Spacing (px)"
                  value={settings.lineSpacingPx}
                  min={0}
                  onChange={(value) => updateNumberSetting('lineSpacingPx', value, 0)}
                />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader icon={FileText} title="Page 1 Settings" />
            <CardBody className="grid grid-cols-2 gap-4">
              <NumberField
                id="page1-names"
                label="Names per Page 1"
                value={settings.page1NamesPerPage}
                min={1}
                onChange={(value) => updateNumberSetting('page1NamesPerPage', value)}
              />
              <ColumnSelect
                id="page1-columns"
                label="Columns on Page 1"
                value={settings.page1Columns}
                onChange={(value) => updateSetting('page1Columns', value)}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader icon={Palette} title="Page 2+ Settings" />
            <CardBody className="grid grid-cols-2 gap-4">
              <NumberField
                id="page2-names"
                label="Names per Page 2+"
                value={settings.page2NamesPerPage}
                min={1}
                onChange={(value) => updateNumberSetting('page2NamesPerPage', value)}
              />
              <ColumnSelect
                id="page2-columns"
                label="Columns on Page 2+"
                value={settings.page2Columns}
                onChange={(value) => updateSetting('page2Columns', value)}
              />
            </CardBody>
          </Card>

          <button
            type="button"
            onClick={() => setSettings(DEFAULT_SETTINGS)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset settings to defaults
          </button>
        </div>

        <div>
          <PdfPreview
            url={previewUrl}
            isUpdating={isPreviewing}
            error={previewError}
            hasData={students.length > 0}
            logoDataUrl={currentLogo?.dataUrl}
          />
        </div>
      </div>
    </div>
  );
}

function SummaryTile({ label, value, small = false }) {
  return (
    <Card className="px-4 py-3.5">
      <div className="text-xs text-muted">{label}</div>
      <div
        className={`mt-1 truncate font-bold tabular-nums text-ink ${small ? 'text-base leading-8' : 'text-2xl'}`}
        title={String(value)}
      >
        {value}
      </div>
    </Card>
  );
}
