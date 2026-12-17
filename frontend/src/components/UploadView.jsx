import { useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Code2,
  Link as LinkIcon,
} from 'lucide-react';

const PROCESSING_STEPS = [
  'Uploading PDF',
  'Extracting Text',
  'Structuring Profile',
  'Generating Portfolio',
];

const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export default function UploadView({ onFileSelect, onDriveUrlSubmit, onTrySample, isProcessing, activeStep, error }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState('');
  const [driveUrl, setDriveUrl] = useState('');

  const displayError = localError || error;

  const validateAndSubmit = (file) => {
    setLocalError('');
    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setLocalError('Invalid file format. Please upload a .pdf resume file.');
      return;
    }

    if (file.size === 0) {
      setLocalError('The selected PDF file is empty.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setLocalError('File exceeds the 10 MB size limit. Please upload a smaller PDF.');
      return;
    }

    onFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    const droppedFile = e.dataTransfer.files?.[0];
    validateAndSubmit(droppedFile);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Subtle grid & glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[44rem] rounded-full bg-indigo-600/15 blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <Code2 className="w-4 h-4" />
            </div>
            <span className="font-semibold tracking-tight text-slate-100">Resume2Portfolio</span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl space-y-8">
          {/* Hero Copy */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
              Turn your PDF resume into a{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-300">
                live portfolio
              </span>
            </h1>
            <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto">
              Upload any PDF resume. We extract your experience, projects, skills, and education—with zero manual
              entry—and export a standalone <code className="text-slate-200">.html</code> site.
            </p>
          </div>

          {/* Upload Zone or Processing Stepper */}
          {isProcessing ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">Building your portfolio...</h2>
                <span className="text-xs text-indigo-300 font-medium">
                  Step {Math.min(activeStep + 1, PROCESSING_STEPS.length)} of {PROCESSING_STEPS.length}
                </span>
              </div>

              <div className="space-y-3">
                {PROCESSING_STEPS.map((label, idx) => {
                  const isDone = idx < activeStep;
                  const isCurrent = idx === activeStep;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-3.5 px-4 py-3 rounded-xl border transition-all ${
                        isCurrent
                          ? 'bg-indigo-500/10 border-indigo-500/40 text-white'
                          : isDone
                          ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300'
                          : 'bg-slate-950/50 border-slate-800/70 text-slate-500'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : isCurrent ? (
                        <Loader2 className="w-5 h-5 text-indigo-400 animate-spin shrink-0" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-slate-700 shrink-0" />
                      )}
                      <span className="text-sm font-medium">{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                role="button"
                tabIndex={0}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`group cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
                  isDragging
                    ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01]'
                    : 'border-slate-700/80 bg-slate-900/50 hover:border-indigo-500/60 hover:bg-slate-900/80'
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    validateAndSubmit(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <p className="text-base font-semibold text-white">
                  Drag &amp; drop your resume PDF here, or{' '}
                  <span className="text-indigo-400 underline underline-offset-4">browse</span>
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Text-based <code className="text-slate-300">.pdf</code> files only &bull; Max 10 MB
                </p>
              </div>

              {displayError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                >
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <span>{displayError}</span>
                </div>
              )}

              {/* Google Drive PDF Import */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = driveUrl.trim();
                  if (!trimmed) {
                    setLocalError('Please paste a shareable Google Drive PDF link.');
                    return;
                  }
                  setLocalError('');
                  onDriveUrlSubmit(trimmed);
                }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5"
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="h-9 w-9 rounded-lg bg-slate-800 flex items-center justify-center text-indigo-300 shrink-0">
                    <LinkIcon className="w-4 h-4" />
                  </div>
                  <input
                    type="url"
                    value={driveUrl}
                    onChange={(e) => setDriveUrl(e.target.value)}
                    placeholder="Paste Google Drive PDF link (Anyone with the link)..."
                    aria-label="Google Drive PDF link"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/15 hover:bg-indigo-500/25 px-4 py-2 text-sm font-semibold text-indigo-200 transition-colors cursor-pointer shrink-0"
                >
                  Import from Google Drive
                </button>
              </form>

              {/* Sample Resume CTA */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/60 px-5 py-4">
                <div className="flex items-center gap-3 text-left">
                  <div className="h-9 w-9 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300 shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">Don&apos;t have a PDF handy?</p>
                    <p className="text-xs text-slate-400">Test the full pipeline with our synthetic sample resume.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLocalError('');
                    onTrySample();
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer shrink-0"
                >
                  Try with Sample Resume
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
