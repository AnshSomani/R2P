import { useState, useEffect } from 'react';
import {
  Download,
  Monitor,
  Smartphone,
  Upload,
  Braces,
  Sparkles,
  X,
  Check,
  Palette,
  Wand2,
  FileJson,
  Star,
  Loader2,
} from 'lucide-react';

export default function PortfolioPreview({ result, onUpdateResult, onReset }) {
  const [viewport, setViewport] = useState('desktop'); // 'desktop' | 'mobile'
  const [showJson, setShowJson] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [isApplyingStyle, setIsApplyingStyle] = useState(false);
  const [styleError, setStyleError] = useState('');
  const [downloadedHtml, setDownloadedHtml] = useState(false);
  const [downloadedJson, setDownloadedJson] = useState(false);
  const [embeddedAudioTracks, setEmbeddedAudioTracks] = useState([]);

  const { data, html, meta, designConfig, jsonResume } = result;

  useEffect(() => {
    const onMessage = (event) => {
      if (event?.data?.type === 'r2p-custom-track' && event.data.track) {
        setEmbeddedAudioTracks((prev) => [...prev, event.data.track]);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setTemplatesLoading(true);
    fetch('/api/templates')
      .then((res) => res.json())
      .then((payload) => {
        if (!cancelled && Array.isArray(payload?.templates)) {
          setTemplates(payload.templates);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setTemplatesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleApplyTemplate = async ({ templateId = null, surpriseMe = false }) => {
    setStyleError('');
    setIsApplyingStyle(true);
    try {
      const res = await fetch('/api/render-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data,
          templateId,
          surpriseMe,
          currentInspiration: designConfig?.inspirationSource || '',
          currentLayoutEngine: designConfig?.layoutEngine || '',
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.error || 'Failed to apply template.');
      }
      if (payload.html) {
        onUpdateResult((prev) => ({
          ...prev,
          html: payload.html,
          designConfig: { ...payload.designConfig },
          jsonResume: payload.jsonResume,
        }));
      }
    } catch (err) {
      setStyleError(err.message || 'Unable to switch template. Ensure the backend server is running.');
    } finally {
      setIsApplyingStyle(false);
    }
  };

  const handleDownloadHtml = () => {
    const slug = (data?.name || 'portfolio')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const exportHtml =
      embeddedAudioTracks.length > 0
        ? html.replace('const extra = [];', `const extra = ${JSON.stringify(embeddedAudioTracks)};`)
        : html;
    const blob = new Blob([exportHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'portfolio'}-portfolio.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloadedHtml(true);
    setTimeout(() => setDownloadedHtml(false), 2500);
  };

  const handleDownloadJsonResume = () => {
    const payload = jsonResume || data;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resume.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloadedJson(true);
    setTimeout(() => setDownloadedJson(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Control Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Candidate & Inspiration Info */}
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold text-sm">
              {(data?.name || 'P').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm font-semibold text-white">{data?.name || 'Generated Portfolio'}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                  <Sparkles className="w-3 h-3" />
                  {meta?.extractionMethod?.startsWith('gemini') ? meta.extractionMethod : 'Heuristic Parser'}
                </span>
                {designConfig?.inspirationSource && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 px-2 py-0.5 text-[11px] font-medium text-cyan-300">
                    <Palette className="w-3 h-3" />
                    {designConfig.inspirationSource}
                    {designConfig.layoutEngine ? ` (${designConfig.layoutEngine})` : ''}
                  </span>
                )}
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
                viewport === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewport === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile
            </button>
          </div>

          {/* Right: Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTemplates((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                showTemplates
                  ? 'border-indigo-500 bg-indigo-500/20 text-indigo-200'
                  : 'border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-slate-200'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              Templates
            </button>

            <button
              type="button"
              disabled={isApplyingStyle}
              onClick={() => handleApplyTemplate({ surpriseMe: true })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-2 text-xs font-medium text-cyan-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isApplyingStyle ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              Surprise Me (AI Style)
            </button>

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
              onClick={handleDownloadJsonResume}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
            >
              {downloadedJson ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <FileJson className="w-3.5 h-3.5" />}
              {downloadedJson ? 'Exported!' : 'Export resume.json'}
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {downloadedHtml ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              {downloadedHtml ? 'Downloaded!' : 'Download Portfolio (.html)'}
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

        {/* Template Gallery Bar */}
        {showTemplates && (
          <div className="border-t border-slate-800 bg-slate-950/90 px-4 sm:px-6 py-3">
            <div className="mx-auto max-w-7xl space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-300">
                  Template Gallery ({templates.length} Templates)
                </p>
                <button
                  type="button"
                  onClick={() => setShowTemplates(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {templatesLoading ? (
                <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Loading templates...
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 max-h-60 overflow-y-auto px-1.5 py-1.5">
                  {templates.map((tpl) => {
                    const isActive = designConfig?.inspirationSource === tpl.name;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        disabled={isApplyingStyle}
                        onClick={() => handleApplyTemplate({ templateId: tpl.id })}
                        className={`text-left rounded-xl border p-3 transition-all cursor-pointer disabled:opacity-50 ${
                          isActive
                            ? 'border-indigo-500 bg-indigo-500/15'
                            : 'border-slate-800 bg-slate-900/70 hover:border-slate-700 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold text-white truncate">{tpl.name}</span>
                          <span
                            className="h-3 w-3 rounded-full shrink-0 border border-white/20"
                            style={{ backgroundColor: tpl.styleCues?.accentColor || '#6366f1' }}
                          />
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{tpl.description}</p>
                        <div className="mt-2 flex items-center justify-between gap-1 text-[10px] text-slate-500">
                          <span className="truncate">{tpl.credit || (tpl.source === 'github' ? 'GitHub Template' : 'Built-in Preset')}</span>
                          {tpl.stars !== null && (
                            <span className="inline-flex items-center gap-0.5 text-amber-300/80 shrink-0">
                              <Star className="w-2.5 h-2.5" />
                              {tpl.stars}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Preview Area */}
      <main className="flex-1 flex flex-col items-center justify-start p-4 sm:p-6 bg-slate-950 overflow-hidden">
        {styleError && (
          <div className="w-full max-w-6xl mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {styleError}
          </div>
        )}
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
              key={`${designConfig?.inspirationSource || 'default'}-${designConfig?.layoutEngine || 'classic-top'}-${designConfig?.layoutStyle || 'modern-dark'}-${designConfig?.accentColor || '#6366f1'}-${designConfig?.themeMode || 'dark'}-${designConfig?.fontPairing || 'inter-mono'}`}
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
                <span className="text-xs font-semibold text-slate-200">Extracted Data &amp; Design Config</span>
                <button
                  type="button"
                  onClick={() => setShowJson(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <pre className="flex-1 overflow-auto p-4 text-xs font-mono text-indigo-200 leading-relaxed">
                {JSON.stringify({ designConfig, data }, null, 2)}
              </pre>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
