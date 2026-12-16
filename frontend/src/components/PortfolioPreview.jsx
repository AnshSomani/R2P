import { useState } from 'react';
import {
  Download,
  Monitor,
  Smartphone,
  Upload,
  Braces,
  Sparkles,
  X,
  Check,
} from 'lucide-react';

export default function PortfolioPreview({ result, onReset }) {
  const [viewport, setViewport] = useState('desktop'); // 'desktop' | 'mobile'
  const [showJson, setShowJson] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const { data, html, meta } = result;

  const handleDownload = () => {
    const slug = (data?.name || 'portfolio')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'portfolio'}-portfolio.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Control Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Candidate & Parser Info */}
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold text-sm">
              {(data?.name || 'P').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold text-white">{data?.name || 'Generated Portfolio'}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                  <Sparkles className="w-3 h-3" />
                  {meta?.extractionMethod?.startsWith('gemini') ? meta.extractionMethod : 'Heuristic Parser'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {meta?.numPages ? `${meta.numPages} page PDF` : 'Resume'} &bull; {meta?.extractedChars || 0} chars extracted
              </p>
            </div>
          </div>

          {/* Center: Viewport Switcher */}
          <div className="flex items-center rounded-lg border border-slate-700/80 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewport === 'desktop'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewport === 'mobile'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile
            </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowJson((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
            >
              <Braces className="w-3.5 h-3.5" />
              {showJson ? 'Hide JSON' : 'View JSON'}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {downloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              {downloaded ? 'Downloaded!' : 'Download Portfolio (.html)'}
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Another Resume
            </button>
          </div>
        </div>
      </header>

      {/* Main Preview Area */}
      <main className="flex-1 flex flex-col items-center justify-start p-4 sm:p-6 bg-slate-950 overflow-hidden">
        {meta?.warning && (
          <div className="w-full max-w-6xl mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
            {meta.warning}
          </div>
        )}

        <div className="w-full max-w-7xl flex-1 flex gap-6 items-stretch justify-center">
          {/* Live Responsive Iframe */}
          <div
            className={`transition-all duration-300 flex flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden ${
              viewport === 'mobile' ? 'w-[390px] max-w-full h-[780px]' : 'w-full h-[calc(100vh-120px)]'
            }`}
          >
            {/* Browser Chrome */}
            <div className="h-9 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
              </div>
              <span className="text-[11px] text-slate-500 font-mono truncate max-w-[260px]">
                {(data?.name || 'portfolio').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html
              </span>
              <span className="text-[11px] text-slate-500">{viewport === 'mobile' ? '390px' : '100%'}</span>
            </div>

            <iframe
              title="Generated Portfolio Preview"
              srcDoc={html}
              className="w-full flex-1 bg-slate-950 border-0"
              sandbox="allow-scripts allow-same-origin allow-popups"
            />
          </div>

          {/* Optional Extracted JSON Inspector */}
          {showJson && (
            <aside className="hidden lg:flex flex-col w-[400px] shrink-0 rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden h-[calc(100vh-120px)]">
              <div className="h-10 px-4 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">Extracted Portfolio JSON</span>
                <button
                  type="button"
                  onClick={() => setShowJson(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <pre className="flex-1 overflow-auto p-4 text-xs font-mono text-indigo-200 leading-relaxed">
                {JSON.stringify(data, null, 2)}
              </pre>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
