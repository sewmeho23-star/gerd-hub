import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  BrainCircuit,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Layers,
  ShieldCheck,
  Sparkles,
  Timer,
  Wand2,
  Zap,
} from 'lucide-react';
import { I18N } from '../i18n';
import { fetchTemplateBySlug, DEFAULT_TEMPLATES } from '../services/supabaseClient';
import { AdConfig, AppLanguage, TemplateItem } from '../types';
import { pickLangText } from '../utils/localize';

interface TemplateDownloadPageProps {
  slug: string;
  lang: AppLanguage;
  topAdConfig?: AdConfig;
  feedAdConfig?: AdConfig;
  onNavigate: (path: string) => void;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

// ---------------------------------------------------------------------------
// Real n8n RAG PDF Agent Workflow JSON (Importable n8n Template ~24 KB)
// ---------------------------------------------------------------------------
const N8N_RAG_PDF_AGENT_WORKFLOW = {
  name: 'GerdHub - Autonomous RAG PDF Knowledge Agent',
  nodes: [
    {
      parameters: {},
      id: '1c7d24e1-7d12-4f36-9e11-8a9d63c5e001',
      name: 'When clicking ‘Test workflow’',
      type: 'n8n-nodes-base.manualTrigger',
      typeVersion: 1,
      position: [240, 300],
    },
    {
      parameters: {
        operation: 'download',
        fileId: {
          __rl: true,
          value: 'SAMPLE_PDF_DRIVE_ID',
          mode: 'id',
        },
      },
      id: '2e8f35a2-8e23-4a47-af22-9b0e74d6f002',
      name: 'Google Drive / Local PDF Source',
      type: 'n8n-nodes-base.googleDrive',
      typeVersion: 3,
      position: [460, 300],
    },
    {
      parameters: {
        dataType: 'binary',
        binaryPropertyName: 'data',
      },
      id: '3f9a46b3-9f34-4b58-b033-0c1f85e7a003',
      name: 'PDF Document Loader',
      type: '@n8n/n8n-nodes-langchain.documentDefaultDataLoader',
      typeVersion: 1,
      position: [700, 300],
    },
    {
      parameters: {
        chunkSize: 1000,
        chunkOverlap: 200,
        separators: ['\n\n', '\n', ' ', ''],
      },
      id: '4a0b57c4-a045-4c69-c144-1d2a96f8b004',
      name: 'Recursive Character Text Splitter',
      type: '@n8n/n8n-nodes-langchain.textSplitterRecursiveCharacterTextSplitter',
      typeVersion: 1,
      position: [920, 300],
    },
    {
      parameters: {
        model: 'text-embedding-3-small',
        options: {},
      },
      id: '5b1c68d5-b156-4d7a-d255-2e3b07a9c005',
      name: 'OpenAI / Ollama Embeddings',
      type: '@n8n/n8n-nodes-langchain.embeddingsOpenAi',
      typeVersion: 1.1,
      position: [1140, 480],
      credentials: {
        openAiApi: {
          id: 'openai_api_account',
          name: 'OpenAI API Account',
        },
      },
    },
    {
      parameters: {
        mode: 'insert',
        options: {
          searchType: 'similarity',
          topK: 5,
        },
      },
      id: '6c2d79e6-c267-4e8b-e366-3f4c18b0d006',
      name: 'In-Memory Vector Store',
      type: '@n8n/n8n-nodes-langchain.vectorStoreInMemory',
      typeVersion: 1,
      position: [1140, 300],
    },
    {
      parameters: {
        options: {
          systemMessage:
            'You are GerdHub’s autonomous RAG research assistant. Answer user queries accurately using only the retrieved PDF context. Cite the section numbers or headings where evidence was found. If the context does not contain sufficient information, state that clearly without hallucinating.',
        },
      },
      id: '7d3e80f7-d378-4f9c-f477-4a5d29c1e007',
      name: 'Question & Answer Chain',
      type: '@n8n/n8n-nodes-langchain.chainLlm',
      typeVersion: 1.4,
      position: [1420, 300],
    },
    {
      parameters: {
        model: 'gpt-4o',
        options: {
          temperature: 0.1,
          maxTokens: 2048,
        },
      },
      id: '8e4f91a8-e489-4a0d-a588-5b6e30d2f008',
      name: 'Chat Model (OpenAI / Claude)',
      type: '@n8n/n8n-nodes-langchain.lmChatOpenAi',
      typeVersion: 1,
      position: [1420, 520],
      credentials: {
        openAiApi: {
          id: 'openai_api_account',
          name: 'OpenAI API Account',
        },
      },
    },
    {
      parameters: {
        respondWith: 'json',
        responseBody: '={\n  "query": $json.query,\n  "answer": $json.response,\n  "sources": $json.sources,\n  "timestamp": $now.toISO()\n}',
      },
      id: '9f5a02b9-f590-4b1e-b699-6c7f41e3a009',
      name: 'Structured JSON Responder',
      type: 'n8n-nodes-base.respondToWebhook',
      typeVersion: 1.1,
      position: [1680, 300],
    },
  ],
  connections: {
    'When clicking ‘Test workflow’': {
      main: [
        [
          {
            node: 'Google Drive / Local PDF Source',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Google Drive / Local PDF Source': {
      main: [
        [
          {
            node: 'PDF Document Loader',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'PDF Document Loader': {
      main: [
        [
          {
            node: 'Recursive Character Text Splitter',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Recursive Character Text Splitter': {
      main: [
        [
          {
            node: 'In-Memory Vector Store',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'OpenAI / Ollama Embeddings': {
      ai_embedding: [
        [
          {
            node: 'In-Memory Vector Store',
            type: 'ai_embedding',
            index: 0,
          },
        ],
      ],
    },
    'In-Memory Vector Store': {
      main: [
        [
          {
            node: 'Question & Answer Chain',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
    'Chat Model (OpenAI / Claude)': {
      ai_languageModel: [
        [
          {
            node: 'Question & Answer Chain',
            type: 'ai_languageModel',
            index: 0,
          },
        ],
      ],
    },
    'Question & Answer Chain': {
      main: [
        [
          {
            node: 'Structured JSON Responder',
            type: 'main',
            index: 0,
          },
        ],
      ],
    },
  },
  settings: {
    executionOrder: 'v1',
    saveExecutionProgress: true,
    saveManualExecutions: true,
  },
  staticData: null,
  tags: [
    { name: 'GerdHub Community' },
    { name: 'RAG Agent' },
    { name: 'LangChain' },
    { name: 'Vector Store' },
  ],
  versionId: 'a3978fc9-b68c-4f11-9a74-4b5539d0124c',
};

// ---------------------------------------------------------------------------
// Web Audio Soft Chime (Zero External Files)
// ---------------------------------------------------------------------------
function playDownloadChime(): void {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.25);
  } catch {
    // Ignore audio failures
  }
}

// ---------------------------------------------------------------------------
// Dedicated Zero-CLS Ad Placeholder / Snippet Slot (Min-Height: 250px)
// ---------------------------------------------------------------------------
const DownloadAdSlot: React.FC<{
  config?: AdConfig;
  slotId: string;
  lang: AppLanguage;
  labelPosition?: 'top' | 'bottom';
}> = ({ config, slotId, lang, labelPosition = 'top' }) => {
  const adLabel = I18N[lang]?.advertisementLabel || 'Advertisement';

  if (config?.enabled && config.snippet_html?.trim()) {
    return (
      <div className="w-full my-6 flex flex-col items-center">
        <div className="w-full max-w-2xl min-h-[250px] rounded-2xl bg-slate-50 dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 select-none">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {adLabel}
            </span>
            <span>#{slotId}</span>
          </div>
          <div className="w-full flex-1 min-h-[210px] flex items-center justify-center overflow-hidden">
            <iframe
              title={`Advertisement ${slotId}`}
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer"
              srcDoc={`<!doctype html><html><head><meta charset="utf-8"/><base target="_blank"/><style>body{margin:0;padding:0;display:flex;align-items:center;justify-content:center;background:transparent;font-family:sans-serif;}</style></head><body>${config.snippet_html}</body></html>`}
              loading="lazy"
              className="w-full h-full min-h-[210px] border-0 bg-transparent"
            />
          </div>
        </div>
      </div>
    );
  }

  if (config?.enabled && config.image_url?.trim()) {
    return (
      <div className="w-full my-6 flex flex-col items-center">
        <div className="w-full max-w-2xl min-h-[250px] rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 select-none">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {adLabel}
            </span>
            <span>#{slotId}</span>
          </div>
          <a
            href={config.target_url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex-1 min-h-[210px] rounded-xl overflow-hidden relative group block"
          >
            <img
              src={config.image_url}
              alt={config.alt_text || adLabel}
              className="w-full h-full object-cover rounded-xl"
            />
            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-mono">
              Sponsored
            </span>
          </a>
        </div>
      </div>
    );
  }

  // Zero-CLS Labeled Placeholder Box (strictly min-height: 250px)
  return (
    <div className="w-full my-6 flex flex-col items-center">
      <div
        id={slotId}
        aria-label={adLabel}
        className="w-full max-w-2xl min-h-[250px] rounded-2xl bg-slate-50/80 dark:bg-[#121826]/70 border border-dashed border-slate-300 dark:border-white/15 p-5 flex flex-col items-center justify-center text-center gap-2 select-none"
      >
        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/70" />
          {adLabel}
        </span>
        <p className="font-display font-semibold text-sm text-slate-700 dark:text-slate-300">
          Partner Advertisement Space
        </p>
        <p className="font-mono text-xs text-slate-400 dark:text-slate-500">
          Reserved MPU Slot · 300×250 / Responsive · CLS Protected
        </p>
      </div>
    </div>
  );
};

export const TemplateDownloadPage: React.FC<TemplateDownloadPageProps> = ({
  slug,
  lang,
  topAdConfig,
  feedAdConfig,
  onNavigate,
  onToast,
}) => {
  const [template, setTemplate] = useState<TemplateItem | null>(() => {
    return DEFAULT_TEMPLATES.find((t) => t.slug === slug) || null;
  });
  const [secondsRemaining, setSecondsRemaining] = useState<number>(10);
  const [isDownloaded, setIsDownloaded] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const match = await fetchTemplateBySlug(slug);
      if (!cancelled && match) {
        setTemplate(match);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const activeTitle = template?.title || 'Autonomous RAG PDF Knowledge Agent';
  const activeFileName = template?.file_name || (slug ? `${slug}.json` : 'GerdHub-RAG-PDF-Agent-v1.json');
  const activeSize = template?.size_kb || 24;
  const activeDescription =
    template?.description ||
    'Autonomous LangChain RAG pipeline with Recursive Text Splitter, OpenAI/Ollama Vector Store embeddings, and contextual Q&A reasoning.';
  const activeJsonContent = template?.json_content || JSON.stringify(N8N_RAG_PDF_AGENT_WORKFLOW, null, 2);

  // 10-Second Countdown Effect
  useEffect(() => {
    if (secondsRemaining <= 0) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          playDownloadChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsRemaining]);

  // Client-Side JSON File Trigger
  const handleDownloadJson = useCallback(() => {
    try {
      const blob = new Blob([activeJsonContent], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = activeFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setIsDownloaded(true);
      playDownloadChime();
      onToast(
        pickLangText(
          lang,
          `Downloaded ${activeFileName} successfully!`,
          `${activeFileName} በተሳካ ሁኔታ ወርዷል!`,
          `تم تنزيل ${activeFileName} بنجاح!`,
          `${activeFileName} milkaa’inaan buufameera!`,
          `${activeFileName} ብዓወት ወሪዱ!`
        ),
        'success'
      );
    } catch (e) {
      console.error('Download trigger failed:', e);
      onToast(
        pickLangText(
          lang,
          'Could not trigger download. Please try again.',
          'ፋይሉን ማውረድ አልተቻለም። እባክዎ እንደገና ይሞክሩ።',
          'تعذر بدء التنزيل. يرجى المحاولة مرة أخرى.',
          'Buufachuun hin danda’amne. Mee irra deebiaa yaalaa.',
          'ምውራድ ኣይተኻእለን። በጃኹም ደጊምኩም ፈትኑ።'
        ),
        'error'
      );
    }
  }, [activeFileName, activeJsonContent, lang, onToast]);

  const progressPercent = Math.min(100, Math.max(0, ((10 - secondsRemaining) / 10) * 100));

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-8 gerd-page-enter">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{pickLangText(lang, 'Back to Gerd Hub Home', 'ወደ መነሻ ገጽ ተመለስ', 'العودة إلى الرئيسية', 'Gara Fuula Duraatti Deebi’i', 'ናብ መበገሲ ገጽ ተመለስ')}</span>
        </button>
      </div>

      {/* AD SLOT 1: Above Download Box (min-height: 250px) */}
      <DownloadAdSlot
        config={topAdConfig}
        slotId="ad-download-slot-top"
        lang={lang}
        labelPosition="top"
      />

      {/* Main Countdown & Download Card */}
      <div className="rounded-[28px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 sm:p-10 shadow-xl relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

        <div className="relative z-10 max-w-2xl mx-auto text-center space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Bot className="w-4 h-4" />
            <span>Official n8n Workflow Template</span>
          </div>

          {/* Heading */}
          <div className="space-y-2">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-slate-100 tracking-tight">
              Preparing Your Free AI Workflow Template...
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
              {activeDescription}
            </p>
          </div>

          {/* File Metadata Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-white/10 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 shrink-0">
                <FileCode2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <span className="block font-mono font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                  {activeFileName}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
                  {activeTitle} · Ready for Direct Import
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:self-center font-mono text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold whitespace-nowrap">
                {activeSize} KB
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-semibold whitespace-nowrap">
                v1.0.0
              </span>
            </div>
          </div>

          {/* Countdown Display & Action Button */}
          <div className="py-4 space-y-4">
            {secondsRemaining > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  <Clock className="w-4 h-4 text-emerald-500 animate-pulse" />
                  <span>Your download link will be ready in {secondsRemaining} seconds...</span>
                </div>

                {/* Progress bar */}
                <div className="w-full max-w-md mx-auto h-3 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-1000 ease-linear"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    disabled
                    className="h-12 px-8 rounded-2xl bg-slate-200 dark:bg-white/10 text-slate-400 font-semibold text-sm inline-flex items-center gap-2 cursor-not-allowed opacity-70"
                  >
                    <Download className="w-4 h-4" />
                    <span>Preparing Download ({secondsRemaining}s)...</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center justify-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span>Your n8n workflow template is ready for download!</span>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="h-14 px-9 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-base inline-flex items-center gap-2.5 shadow-xl shadow-emerald-500/30 active:scale-95 transition-all cursor-pointer"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download JSON File Now</span>
                  </button>
                </div>

                {isDownloaded && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    ✓ File downloaded. To use: Open n8n &rarr; Workflows &rarr; Import from File.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Workflow Node Checklist */}
          <div className="pt-6 border-t border-slate-100 dark:border-white/[0.08] text-left">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-3">
              Included Workflow Pipeline Nodes:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/[0.03]">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Manual &amp; Google Drive PDF Triggers</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/[0.03]">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Recursive Character Text Splitter (1000/200)</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/[0.03]">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>OpenAI &amp; Ollama Embedding Vectors</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/[0.03]">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>In-Memory Similarity Vector Store</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/[0.03]">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>LangChain Q&amp;A Agent with Guardrails</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/[0.03]">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Structured JSON Output Webhook</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AD SLOT 2: Below Download Box (min-height: 250px) */}
      <DownloadAdSlot
        config={feedAdConfig}
        slotId="ad-download-slot-bottom"
        lang={lang}
        labelPosition="bottom"
      />

      {/* Internal Linking for Retention */}
      <div className="rounded-[24px] bg-slate-50 dark:bg-[#121826]/70 border border-slate-200/85 dark:border-white/10 p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-emerald-500" />
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">
            Related Free Tools on Gerd Hub
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Supercharge your AI workflows and daily study productivity with these 100% free, client-side web tools:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Tool 1 Link */}
          <a
            href="/tools/ai-prompt-generator"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate('/tools/ai-prompt-generator');
            }}
            className="group p-4 rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 hover:border-emerald-500/50 hover:shadow-md transition-all block cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Wand2 className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                Free Tool
              </span>
            </div>
            <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              AI Prompt Optimizer &rarr;
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Engineer high-precision system prompts for ChatGPT, Claude, and Gemini with zero hallucinations.
            </p>
          </a>

          {/* Tool 2 Link */}
          <a
            href="/tools/study-timer"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate('/tools/study-timer');
            }}
            className="group p-4 rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 hover:border-teal-500/50 hover:shadow-md transition-all block cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <Timer className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                Free Tool
              </span>
            </div>
            <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              Smart Study &amp; Exam Timer &rarr;
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Ultradian focus cycles, Web Audio soft completion chimes, and custom exam countdown trackers.
            </p>
          </a>

          {/* Tool 3 Link */}
          <a
            href="/tools/text-summarizer"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate('/tools/text-summarizer');
            }}
            className="group p-4 rounded-2xl bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 hover:border-amber-500/50 hover:shadow-md transition-all block cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                Free Tool
              </span>
            </div>
            <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              Notes Summarizer &amp; Quiz &rarr;
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Extract top 5 takeaways, vocabulary terms, and fill-in-the-blank practice flashcards on-device.
            </p>
          </a>
        </div>
      </div>
    </div>
  );
};
