import { FileText, Loader2 } from 'lucide-react';

export default function PdfPreview({ url, isUpdating, error, hasData, logoDataUrl }) {
  return (
    <section className="overflow-hidden rounded-xl bg-stage shadow-card xl:sticky xl:top-6">
      <header className="flex items-center justify-between px-5 py-3.5 text-white">
        <h2 className="text-sm font-semibold">Full PDF Preview</h2>
        {isUpdating ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-white/70">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Updating…
          </span>
        ) : url ? (
          <span className="text-xs text-white/50">Live</span>
        ) : null}
      </header>
      <div className="px-4 pb-4">
        {url ? (
          <iframe
            title="Graduation list PDF preview"
            src={url}
            className="h-[calc(100vh-11rem)] min-h-[560px] w-full rounded-md border border-white/15 bg-white"
          />
        ) : (
          <div className="flex min-h-[560px] flex-col items-center justify-center rounded-md border border-dashed border-white/20 px-6 text-center text-white">
            <div className="mb-5 flex h-16 w-40 items-center justify-center rounded-md bg-white p-3">
              {logoDataUrl ? (
                <img src={logoDataUrl} alt="" className="max-h-full max-w-full object-contain" />
              ) : (
                <FileText className="h-6 w-6 text-brand" aria-hidden="true" />
              )}
            </div>
            {isUpdating ? (
              <>
                <Loader2 className="mb-3 h-5 w-5 animate-spin text-brand" aria-hidden="true" />
                <p className="text-base font-semibold">Preparing live preview</p>
              </>
            ) : (
              <>
                <p className="text-base font-semibold">
                  {error || 'Your graduation list will appear here'}
                </p>
                <p className="mt-2 max-w-sm text-sm text-white/60">
                  {hasData
                    ? 'The imported roster has no names that can be placed on the list.'
                    : 'Upload a student roster to build the preview. It updates as you change settings.'}
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
