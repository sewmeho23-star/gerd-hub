import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Info,
  Pause,
  Play,
  Quote,
  RotateCcw,
  Scissors,
  Sliders,
  Sparkles,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  Wand2,
  Zap,
} from 'lucide-react';
import { AppLanguage } from '../types';
import { pickLangText } from '../utils/localize';

export type FreeToolId =
  | 'ai-prompt-generator'
  | 'study-timer'
  | 'word-counter'
  | 'text-summarizer'
  | 'ai-background-remover';

interface FreeToolsHubProps {
  lang: AppLanguage;
  activeToolId: FreeToolId;
  onSelectTool: (toolId: FreeToolId) => void;
  onLaunchBgRemover: () => void;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}

// ---------------------------------------------------------------------------
// Audio Chime (Web Audio API - Zero External Files)
// ---------------------------------------------------------------------------
function playWebAudioChime(): void {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Harmonic 1: E5 (659.25 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, now);
    gain1.gain.setValueAtTime(0.2, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.9);

    // Harmonic 2: A5 (880 Hz) - Soft Bell
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.16);
    gain2.gain.setValueAtTime(0.25, now + 0.16);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.16);
    osc2.stop(now + 1.45);
  } catch (e) {
    console.warn('Web Audio chime not supported or blocked:', e);
  }
}

// ---------------------------------------------------------------------------
// TOOL 1: AI Prompt Optimizer & Generator
// ---------------------------------------------------------------------------
type TargetModel = 'chatgpt' | 'claude' | 'gemini' | 'midjourney' | 'deepseek';
type PromptTone = 'academic' | 'professional' | 'creative' | 'simple' | 'technical';
type PromptOutputFormat = 'essay' | 'bullets' | 'steps' | 'code' | 'table';

const PROMPT_SAMPLE_TOPICS = [
  {
    label: 'Academic Research Analysis',
    topic: 'Analyze the architectural trade-offs between microservices and modular monoliths in high-concurrency fintech platforms.',
    model: 'claude' as TargetModel,
    tone: 'academic' as PromptTone,
    format: 'essay' as PromptOutputFormat,
  },
  {
    label: 'Full-Stack REST Architecture',
    topic: 'Design a high-performance Node.js & TypeScript caching layer using Redis for real-time mobile push notifications.',
    model: 'chatgpt' as TargetModel,
    tone: 'technical' as PromptTone,
    format: 'code' as PromptOutputFormat,
  },
  {
    label: 'Study Guide & Spaced Repetition',
    topic: 'Create an intensive 7-day study curriculum for database normalization, indexing strategies, and ACID transaction isolation levels.',
    model: 'gemini' as TargetModel,
    tone: 'simple' as PromptTone,
    format: 'steps' as PromptOutputFormat,
  },
  {
    label: 'Photorealistic Cinematic Image',
    topic: 'Futuristic Ethiopian high-tech solar research institute in the Simien mountains at dawn, architectural photography, volumetric golden sunlight.',
    model: 'midjourney' as TargetModel,
    tone: 'creative' as PromptTone,
    format: 'bullets' as PromptOutputFormat,
  },
];

export const PromptGeneratorTool: React.FC<{
  lang: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}> = ({ lang, onToast }) => {
  const [topic, setTopic] = useState('');
  const [model, setModel] = useState<TargetModel>('chatgpt');
  const [tone, setTone] = useState<PromptTone>('academic');
  const [format, setFormat] = useState<PromptOutputFormat>('essay');
  const [includeChainOfThought, setIncludeChainOfThought] = useState(true);
  const [forbidFiller, setForbidFiller] = useState(true);
  const [includeAssumptions, setIncludeAssumptions] = useState(true);

  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [hasCopied, setHasCopied] = useState(false);

  const handleGenerate = useCallback(() => {
    const rawTopic = topic.trim();
    if (!rawTopic) {
      onToast(
        pickLangText(
          lang,
          'Please enter a topic or task first.',
          'እባክዎ መጀመሪያ ርዕስ ወይም ተግባር ያስገቡ።',
          'يرجى إدخال موضوع أو مهمة أولاً.',
          'Mee dura mata duree ykn hojii galchaa.',
          'በጃኹም ቅድም ኣርእስቲ ወይ ዕማም ኣእትዉ።'
        ),
        'warning'
      );
      return;
    }

    let roleDescription = '';
    let guardrails = [
      forbidFiller ? 'Eliminate all generic conversational filler, preambles, and apologies.' : '',
      includeChainOfThought ? 'Demonstrate rigorous step-by-step reasoning before stating definitive conclusions.' : '',
      includeAssumptions ? 'Explicitly declare underlying technical assumptions, constraints, and edge cases.' : '',
    ].filter(Boolean);

    let formatInstruction = '';
    switch (format) {
      case 'essay':
        formatInstruction = 'Structured scholarly essay with an executive abstract, structured headings, analytical synthesis, and actionable takeaways.';
        break;
      case 'bullets':
        formatInstruction = 'Executive briefing format with scannable bullet points, bolded key insights, and high-impact conclusions.';
        break;
      case 'steps':
        formatInstruction = 'Sequential numbered guide (Step 1, Step 2, ...) with prerequisites, concrete execution steps, and verification checkpoints.';
        break;
      case 'code':
        formatInstruction = 'Production-grade, strongly typed code blocks with inline architecture comments, error handling, and complexity notes.';
        break;
      case 'table':
        formatInstruction = 'Clean Markdown comparison matrix with clear headers, quantitative rating benchmarks, and summary trade-off notes.';
        break;
    }

    let toneDescription = '';
    switch (tone) {
      case 'academic':
        toneDescription = 'Scholarly, authoritative, and analytical with rigorous precision and neutral objectivity.';
        break;
      case 'professional':
        toneDescription = 'Concise, executive-level, clear, and business-driven with prioritized impact metrics.';
        break;
      case 'creative':
        toneDescription = 'Evocative, original, narrative-rich, and stylistically vivid with dynamic rhythm.';
        break;
      case 'simple':
        toneDescription = 'Accessible, plain-language, jargon-free (ELI5 standard) using intuitive analogies and concrete examples.';
        break;
      case 'technical':
        toneDescription = 'Deeply technical, system-oriented, rigorous on protocols, memory models, and algorithmic complexity.';
        break;
    }

    let result = '';

    if (model === 'midjourney') {
      result = `/imagine prompt: ${rawTopic}, ${tone === 'creative' ? 'masterpiece fine art award-winning composition' : 'cinematic studio photography'}, 8k resolution, shot on 35mm Hasselblad H6D-100c, f/2.8 lens, natural volumetric lighting, photorealistic textures, hyper-detailed, octane render style --ar 16:9 --style raw --v 6.1 --q 2`;
    } else if (model === 'claude') {
      roleDescription = `You are a world-class principal domain authority and analytical researcher specializing in ${toneDescription}`;
      result = `<system_role>
${roleDescription}
</system_role>

<context>
The user needs a high-fidelity, comprehensive analysis of the following task:
"${rawTopic}"
</context>

<instructions>
1. Deconstruct the primary challenge from first principles.
2. Adhere strictly to tone: ${toneDescription}
3. Structure output strictly according to format: ${formatInstruction}
</instructions>

<constraints>
${guardrails.map((g) => `- ${g}`).join('\n')}
</constraints>

<output_format>
Deliver the complete result directly inside clean, structured markdown.
</output_format>`;
    } else {
      // ChatGPT / Gemini / DeepSeek
      const modelName =
        model === 'chatgpt' ? 'OpenAI GPT-4o' : model === 'gemini' ? 'Google Gemini 2.5 Pro' : 'DeepSeek-R1';
      roleDescription = `Act as an elite principal specialist and master consultant tailored for ${modelName}.`;

      result = `[ROLE]
${roleDescription}

[OBJECTIVE & CONTEXT]
Execute the following prompt with maximum intellectual depth and precision:
"${rawTopic}"

[TONE SPECIFICATION]
Tone: ${toneDescription}

[OUTPUT FORMAT & STRUCTURE]
Format: ${formatInstruction}

[CONSTRAINTS & GUARDRAILS]
${guardrails.map((g, i) => `${i + 1}. ${g}`).join('\n')}

[EXECUTION DIRECTIVE]
Proceed directly to the response. Begin immediately without repeating these system instructions.`;
    }

    setGeneratedPrompt(result);
    onToast(
      pickLangText(
        lang,
        'Pro prompt generated successfully!',
        'የባለሙያ መጠይቅ (Prompt) በተሳካ ሁኔታ ተዘጋጅቷል!',
        'تم إنشاء الأمر الاحترافي بنجاح!',
        'Ajajni ogummaa milkaa’inaan qophaa’eera!',
        'ናይ ሞያ ሕቶ (Prompt) ብዓወት ተዳልዩ!'
      ),
      'success'
    );
  }, [
    topic,
    model,
    tone,
    format,
    forbidFiller,
    includeChainOfThought,
    includeAssumptions,
    lang,
    onToast,
  ]);

  const handleCopy = useCallback(() => {
    if (!generatedPrompt) return;
    navigator.clipboard.writeText(generatedPrompt).then(() => {
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2400);
      onToast(
        pickLangText(
          lang,
          'Copied to clipboard!',
          'ወደ ቅንጥብ ሰሌዳ ተቀድቷል!',
          'تم النسخ إلى الحافظة!',
          'Gara waraabduutti garagalffameera!',
          'ናብ ቅዳሕ ሰሌዳ ተቐዲሑ!'
        ),
        'success'
      );
    });
  }, [generatedPrompt, lang, onToast]);

  return (
    <div className="space-y-8">
      {/* Tool Workspace Card */}
      <div className="rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">
                {pickLangText(
                  lang,
                  'AI Prompt Optimizer & Generator',
                  'የ AI መጠይቅ ማሻሻያ እና ማመንጫ',
                  'مُحسّن ومولّد أوامر الذكاء الاصطناعي',
                  'Fooyyessaa fi Maddisiisaa Ajaja AI',
                  'መመሓየሺን መመንጨውን ናይ AI ሕቶታት'
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pickLangText(
                  lang,
                  'Turn rough ideas into structured, zero-hallucination prompts for ChatGPT, Claude, and Gemini.',
                  'ተራ ሐሳቦችን ወደ ጥራት ያለው የተዋቀረ የ AI መጠይቅ ይቀይሩ።',
                  'حوّل أفكارك البسيطة إلى أوامر احترافية مهيكلة لـ ChatGPT و Claude و Gemini.',
                  'Yaadawwan salphaa gara ajaja AI sadarkaa olaanaatti jijjiiraa.',
                  'ተራ ሓሳባትኩም ናብ ዝተዋደደ ብሉጽ ናይ AI ሕቶታት ቀይሩ።'
                )}
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            100% Free · Zero API Cost
          </span>
        </div>

        {/* Quick Sample Presets */}
        <div className="pt-5">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
            {pickLangText(
              lang,
              'Quick Starter Presets:',
              'ፈጣን ምሳሌዎች፦',
              'نماذج سريعة جاهزة:',
              'Fakkeenyaawwan Qophaa’an:',
              'ቅልጡፋት ኣብነታት፦'
            )}
          </label>
          <div className="flex flex-wrap gap-2">
            {PROMPT_SAMPLE_TOPICS.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setTopic(item.topic);
                  setModel(item.model);
                  setTone(item.tone);
                  setFormat(item.format);
                }}
                className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
          {/* Target Model */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {pickLangText(lang, 'Target AI Model', 'የ AI ሞዴል', 'نموذج الذكاء الاصطناعي', 'Moodeela AI', 'ሞዴል AI')}
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value as TargetModel)}
              className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="chatgpt">ChatGPT (GPT-4o / o1 / o3)</option>
              <option value="claude">Anthropic Claude (3.7 Sonnet / XML)</option>
              <option value="gemini">Google Gemini (2.5 Pro / Flash)</option>
              <option value="deepseek">DeepSeek (R1 / V3 Reasoning)</option>
              <option value="midjourney">Midjourney (v6.1 Photography)</option>
            </select>
          </div>

          {/* Tone */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {pickLangText(lang, 'Tone & Persona', 'የአነጋገር ዘይቤ', 'نبرة الأسلوب', 'Haala Dubbii', 'ቅዲ ኣዘራርባ')}
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as PromptTone)}
              className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="academic">Academic & Analytical (Scholarly)</option>
              <option value="professional">Professional & Executive (Concise)</option>
              <option value="technical">Technical & Architectural (System-level)</option>
              <option value="simple">Simple & Clear (ELI5 Analogies)</option>
              <option value="creative">Creative & Narrative (Vivid)</option>
            </select>
          </div>

          {/* Output Format */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {pickLangText(lang, 'Output Format', 'የውጤት ቅርጸት', 'صيغة المخرجات', 'Bifa Bu’aa', 'ቅርጺ ውጽኢት')}
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as PromptOutputFormat)}
              className="w-full h-11 px-3 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="essay">Structured Essay / Research Paper</option>
              <option value="bullets">Bullet Points & Executive Brief</option>
              <option value="steps">Step-by-Step Implementation Guide</option>
              <option value="code">Production Code with Explanations</option>
              <option value="table">Markdown Comparison Matrix</option>
            </select>
          </div>
        </div>

        {/* Task Textarea */}
        <div className="pt-4">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {pickLangText(lang, 'Topic, Task or Draft Idea', 'ርዕስ፣ ተግባር ወይም ረቂቅ ሐሳብ', 'الموضوع أو المهمة المطلوبة', 'Mata duree ykn hojii', 'ኣርእስቲ ወይ ዕማም')}
            </label>
            {topic && (
              <button
                type="button"
                onClick={() => setTopic('')}
                className="text-[11px] text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                {pickLangText(lang, 'Clear', 'አጽዳ', 'مسح', 'Haqi', 'ኣጽሪ')}
              </button>
            )}
          </div>
          <textarea
            rows={4}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={pickLangText(
              lang,
              'e.g., Explain quantum encryption key distribution protocols, contrast with RSA 4096-bit, and illustrate a Python proof-of-concept...',
              'ለምሳሌ፦ የኳንተም ቁልፍ ሥርጭት ፕሮቶኮሎችን አብራራ፣ ከ RSA 4096 ጋር አወዳድር...',
              'مثال: اشرح بروتوكولات توزيع المفاتيح الكمومية وقارنها مع تشفير RSA...',
              'Fkn: Pirootookoolii qodinsa furtuu kuwaantamii ibsaa...',
              'ንኣብነት፡ ብዛዕባ ኳንተም ቁልፊ ምዝርጋሕ ፕሮቶኮላት ኣብራህርህ...'
            )}
            className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        {/* Constraints Checkboxes */}
        <div className="pt-3 flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-400">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={forbidFiller}
              onChange={(e) => setForbidFiller(e.target.checked)}
              className="rounded accent-emerald-500"
            />
            <span>{pickLangText(lang, 'No polite filler/fluff', 'ያለ አላስፈላጊ ቃላት', 'بدون مقدمات غير ضرورية', 'Jecha dheeraa malee', 'ዘየድልዩ ቃላት ዘይብሉ')}</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={includeChainOfThought}
              onChange={(e) => setIncludeChainOfThought(e.target.checked)}
              className="rounded accent-emerald-500"
            />
            <span>{pickLangText(lang, 'Chain-of-thought reasoning', 'ደረጃ በደረጃ ማሰብ', 'تفكير منطقي تدريجي', 'Yaada tartiibaan', 'ደረጃ ብደረጃ ምሕሳብ')}</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAssumptions}
              onChange={(e) => setIncludeAssumptions(e.target.checked)}
              className="rounded accent-emerald-500"
            />
            <span>{pickLangText(lang, 'Declare assumptions & edge cases', 'ግምቶችንና ጠርዝ ሁኔታዎችን ጥቀስ', 'توضيح الافتراضات والحالات الخاصة', 'Tilmaamota ibsi', 'ግምታትን ጫፋት ኩነታትን ግለጽ')}</span>
          </label>
        </div>

        {/* Action Button */}
        <div className="pt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={handleGenerate}
            className="h-11 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {pickLangText(
                lang,
                'Generate Pro Prompt',
                'የባለሙያ መጠይቅ አዘጋጅ',
                'توليد الأمر الاحترافي',
                'Ajaja Ogummaa Maddisiisi',
                'ናይ ሞያ ሕቶ ኣዳልው'
              )}
            </span>
          </button>
        </div>

        {/* Generated Output Preview */}
        {generatedPrompt && (
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {pickLangText(
                  lang,
                  'Optimized Prompt Ready to Paste into AI',
                  'የተመቻቸ መጠይቅ ዝግጁ ነው',
                  'الأمر المحسّن جاهز للنسخ في الذكاء الاصطناعي',
                  'Ajajni qophaa’e qophiidha',
                  'ዝተመሓየሸ ሕቶ ድሉው ኣሎ'
                )}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  hasCopied
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-slate-200'
                }`}
              >
                {hasCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{hasCopied ? pickLangText(lang, 'Copied! ✓', 'ተቀድቷል! ✓', 'تم النسخ! ✓', 'Garagalffameera! ✓', 'ተቐዲሑ! ✓') : pickLangText(lang, 'Copy Prompt', 'መጠይቁን ቅዳ', 'نسخ الأمر', 'Ajaja Garagalchi', 'ሕቶ ቅዳሕ')}</span>
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed border border-slate-800 max-h-96 overflow-y-auto selection:bg-emerald-500/30">
              {generatedPrompt}
            </pre>
          </div>
        )}
      </div>

      {/* 300+ Word SEO Educational Guide */}
      <article className="rounded-[24px] bg-slate-50 dark:bg-[#121826]/60 border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-4 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs tracking-wider uppercase">
          <BookOpen className="w-4 h-4" />
          <span>SEO Knowledge Base · Prompt Engineering</span>
        </div>
        <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
          The Engineering of Effective AI Prompts: A Comprehensive Guide for ChatGPT, Claude, and Gemini
        </h3>
        <p>
          Prompt engineering is the systematic practice of structuring human intent into precise lexical instructions that maximize reasoning depth and eliminate stochastic drift in Large Language Models (LLMs). While casual users query frontier models with single-sentence prompts, high-performance academic and engineering workflows rely on five structural pillars: <strong>Role Attribution</strong>, <strong>Contextual Delimitation</strong>, <strong>Procedural Instructions</strong>, <strong>Negative Constraints (Guardrails)</strong>, and <strong>Output Schemas</strong>.
        </p>
        <p>
          Assigning a distinguished persona anchors the model’s latent attention heads in specialized semantic clusters. When instructing an LLM to act as a <em>Principal Systems Architect</em> or <em>Senior Peer Reviewer</em>, the statistical probability of receiving high-density, accurate nomenclature escalates dramatically. Furthermore, utilizing boundary delimiters such as XML tags in Anthropic’s Claude (e.g., <code>&lt;context&gt;</code> and <code>&lt;instructions&gt;</code>) or clear Markdown section headers in OpenAI’s GPT-4o and Google’s Gemini prevents adversarial context leakage and prompt injection.
        </p>
        <p>
          Negative constraints are equally vital. By explicitly prohibiting generic conversational intros, boilerplate apologies, and unwarranted generalizations, you conserve valuable context tokens and force the model to allocate compute directly toward substantive analysis. When paired with few-shot exemplars and explicit step-by-step chain-of-thought instructions, modern reasoning models provide near-deterministic, verifiable answers ideal for academic dissertations, full-stack software codebases, and executive decision matrices.
        </p>
      </article>
    </div>
  );
};

// ---------------------------------------------------------------------------
// TOOL 2: Smart Study & Exam Pomodoro Timer
// ---------------------------------------------------------------------------
type TimerMode = 'focus25' | 'deep50' | 'break5' | 'break15';

interface ExamGoal {
  name: string;
  targetDate: string; // ISO date string YYYY-MM-DD
}

const TIMER_PRESETS: Record<TimerMode, { label: string; minutes: number }> = {
  focus25: { label: '25m Focus', minutes: 25 },
  deep50: { label: '50m Deep Study', minutes: 50 },
  break5: { label: '5m Short Break', minutes: 5 },
  break15: { label: '15m Long Break', minutes: 15 },
};

const EXAM_STORAGE_KEY = 'gerd_exam_goal_v1';
const SESSIONS_DATE_KEY = 'gerd_study_sessions_date_v1';
const SESSIONS_COUNT_KEY = 'gerd_study_sessions_count_v1';

export const StudyTimerTool: React.FC<{
  lang: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}> = ({ lang, onToast }) => {
  const [mode, setMode] = useState<TimerMode>('focus25');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Daily Completed Sessions Counter
  const [sessionsCompletedToday, setSessionsCompletedToday] = useState<number>(() => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const savedDate = localStorage.getItem(SESSIONS_DATE_KEY);
      if (savedDate === today) {
        const count = parseInt(localStorage.getItem(SESSIONS_COUNT_KEY) || '0', 10);
        return Number.isFinite(count) ? count : 0;
      }
      return 0;
    } catch {
      return 0;
    }
  });

  // Exam Countdown Goal
  const [examGoal, setExamGoal] = useState<ExamGoal>(() => {
    try {
      const saved = localStorage.getItem(EXAM_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return { name: '', targetDate: '' };
  });
  const [isEditingExam, setIsEditingExam] = useState<boolean>(false);
  const [tempExamName, setTempExamName] = useState(examGoal.name);
  const [tempExamDate, setTempExamDate] = useState(examGoal.targetDate);

  // Save Exam Goal
  const handleSaveExam = useCallback(() => {
    const updated: ExamGoal = {
      name: tempExamName.trim(),
      targetDate: tempExamDate.trim(),
    };
    setExamGoal(updated);
    try {
      localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
    setIsEditingExam(false);
    onToast(
      pickLangText(
        lang,
        'Exam goal saved successfully!',
        'የፈተና ግብ በተሳካ ሁኔታ ተቀምጧል!',
        'تم حفظ موعد الامتحان بنجاح!',
        'Galmi qormaataa olkaa’ameera!',
        'ናይ ፈተና ሸቶ ተዓቒቡ!'
      ),
      'success'
    );
  }, [tempExamName, tempExamDate, lang, onToast]);

  // Exam Days Remaining Calculation
  const daysUntilExam = useMemo(() => {
    if (!examGoal.targetDate) return null;
    const target = new Date(examGoal.targetDate).getTime();
    const now = Date.now();
    const diffMs = target - now;
    if (diffMs < 0) return 0;
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }, [examGoal.targetDate]);

  // Switch Timer Mode
  const handleSelectMode = useCallback((newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsRemaining(TIMER_PRESETS[newMode].minutes * 60);
  }, []);

  // Timer Tick Effect
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);

          if (soundEnabled) {
            playWebAudioChime();
          }

          // Increment daily focus sessions if this was a focus session
          if (mode === 'focus25' || mode === 'deep50') {
            const today = new Date().toISOString().split('T')[0];
            const newCount = sessionsCompletedToday + 1;
            setSessionsCompletedToday(newCount);
            try {
              localStorage.setItem(SESSIONS_DATE_KEY, today);
              localStorage.setItem(SESSIONS_COUNT_KEY, String(newCount));
            } catch {}

            onToast(
              pickLangText(
                lang,
                'Outstanding! Study session complete. Take a well-deserved break! 🎉',
                'ድንቅ ሥራ! የጥናት ክፍለ ጊዜ ተጠናቋል። አጭር እረፍት ይውሰዱ! 🎉',
                'عمل رائع! اكتملت جلسة الدراسة بنجاح. خذ استراحة مستحقة! 🎉',
                'Hojii gaarii! Yeroon qo’annoo xumurameera. Boqonnaa fudhadhaa! 🎉',
                'ብሉጽ ስራሕ! ናይ መጽናዕቲ ግዜ ተዛዚሙ። ዕረፍቲ ውሰዱ! 🎉'
              ),
              'success'
            );
          } else {
            onToast(
              pickLangText(
                lang,
                'Break finished! Ready to begin your next focus sprint? 🚀',
                'እረፍትዎ ተጠናቋል! ወደ ቀጣዩ ጥናት ለመግባት ዝግጁ ነዎት? 🚀',
                'انتهت الاستراحة! هل أنت مستعد للتركيز من جديد؟ 🚀',
                'Boqonnaan xumurameera! Qophiidhaa? 🚀',
                'ዕረፍቲ ተዛዚሙ! ድሉው ዲኹም? 🚀'
              ),
              'info'
            );
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, soundEnabled, mode, sessionsCompletedToday, lang, onToast]);

  const totalModeSeconds = TIMER_PRESETS[mode].minutes * 60;
  const progressPercent = Math.min(
    100,
    Math.max(0, ((totalModeSeconds - secondsRemaining) / totalModeSeconds) * 100)
  );

  const displayMinutes = String(Math.floor(secondsRemaining / 60)).padStart(2, '0');
  const displaySeconds = String(secondsRemaining % 60).padStart(2, '0');

  return (
    <div className="space-y-8">
      {/* Timer Card */}
      <div className="rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">
                {pickLangText(
                  lang,
                  'Smart Study & Exam Pomodoro Timer',
                  'ዘመናዊ የጥናት እና የፈተና ፖሞዶሮ ቆጣሪ',
                  'مؤقت بومودورو الذكي للمذاكرة والامتحانات',
                  'Sa’aatii Qorannoo fi Qormaataa Pomodoro',
                  'ናይ መጽናዕትን ፈተናን ፖሞዶሮ ቆጻሪ'
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pickLangText(
                  lang,
                  'Ultradian focus cycles, Web Audio chimes, and exam countdowns with zero installation.',
                  'የትኩረት ዑደቶች፣ የድምፅ ማሳወቂያ እና የፈተና ቆጣሪ ያለ ምንም መተግበሪያ።',
                  'دورات تركيز علمية وتنبيه صوتي سلس وتتبع لمواعيد الامتحانات.',
                  'Yeroo xiyyeeffannoo fi lakkoofsa qormaataa sagalee wajjin.',
                  'ናይ ትኹረት ዑደትን ድምጻዊ ምልክትን ዘጠቓለለ።'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSoundEnabled(!soundEnabled);
                if (!soundEnabled) playWebAudioChime();
              }}
              title={soundEnabled ? 'Mute Chime' : 'Enable Chime'}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer hover:border-emerald-500"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-500" />
                  <span>Chime On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-400" />
                  <span>Chime Off</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => playWebAudioChime()}
              className="text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-emerald-500 cursor-pointer"
            >
              Test Chime
            </button>
          </div>
        </div>

        {/* Exam Countdown Banner */}
        <div className="mt-5 p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-sky-500/10 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              {examGoal.name ? (
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                    {examGoal.name}:
                  </span>
                  <span className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400">
                    {daysUntilExam !== null ? (
                      daysUntilExam === 0 ? (
                        'Exam Day Today! 🎯'
                      ) : (
                        `${daysUntilExam} Days Remaining`
                      )
                    ) : (
                      'Set Date'
                    )}
                  </span>
                </div>
              ) : (
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {pickLangText(
                    lang,
                    'Set your upcoming Exam or Milestone to keep daily focus sharp.',
                    'ትኩረትዎን ለመጠበቅ መጪውን የፈተና ቀን ያዘጋጁ።',
                    'حدد موعد امتحانك القادم للحفاظ على تركيزك اليومي.',
                    'Guyyaa qormaata keessanii qopheessaa.',
                    'መዓልቲ ፈተናኹም ብምምዳብ ትኹረትኩም ኣዕብዩ።'
                  )}
                </span>
              )}
              {examGoal.targetDate && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Target Date: {examGoal.targetDate}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingExam(!isEditingExam)}
            className="self-start sm:self-auto text-xs px-3 py-1.5 rounded-xl border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 font-semibold cursor-pointer shrink-0"
          >
            {examGoal.name ? 'Edit Exam Goal' : '+ Set Exam Goal'}
          </button>
        </div>

        {/* Exam Goal Editor Modal / Dropdown */}
        {isEditingExam && (
          <div className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Exam / Certification Name
                </label>
                <input
                  type="text"
                  value={tempExamName}
                  onChange={(e) => setTempExamName(e.target.value)}
                  placeholder="e.g. Computer Science Finals, Medical Licensing..."
                  className="w-full h-10 px-3 rounded-lg bg-white dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Exam Date
                </label>
                <input
                  type="date"
                  value={tempExamDate}
                  onChange={(e) => setTempExamDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-white dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditingExam(false)}
                className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveExam}
                className="text-xs px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold shadow-sm"
              >
                Save Exam
              </button>
            </div>
          </div>
        )}

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-6">
          {(Object.keys(TIMER_PRESETS) as TimerMode[]).map((key) => {
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectMode(key)}
                className={`py-3 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  active
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/25 scale-[1.02]'
                    : 'bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10'
                }`}
              >
                <span>{TIMER_PRESETS[key].label}</span>
                <span className={`text-[10px] ${active ? 'text-emerald-100' : 'text-slate-400'}`}>
                  {key.includes('break') ? 'Recovery' : 'Deep Work'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Central Timer Display */}
        <div className="py-8 sm:py-12 flex flex-col items-center justify-center">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            {/* SVG Circular Progress Track */}
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="44"
                className="text-slate-100 dark:text-white/[0.06] stroke-current"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="44"
                className="text-emerald-500 stroke-current transition-all duration-300 ease-out"
                strokeWidth="6"
                strokeDasharray={276.46}
                strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            {/* Inner Digits */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-5xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums">
                {displayMinutes}:{displaySeconds}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest">
                {TIMER_PRESETS[mode].label}
              </span>
            </div>
          </div>

          {/* Timer Action Controls */}
          <div className="flex items-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => setIsRunning(!isRunning)}
              className={`h-12 px-7 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-lg active:scale-95 transition-all cursor-pointer ${
                isRunning
                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/25'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/30'
              }`}
            >
              {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsRemaining(TIMER_PRESETS[mode].minutes * 60);
              }}
              title="Reset Timer"
              className="h-12 w-12 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSecondsRemaining((s) => s + 300)}
              title="Add 5 Minutes"
              className="h-12 px-3.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            >
              +5 Min
            </button>
          </div>
        </div>

        {/* Daily Completed Sessions Metric */}
        <div className="pt-6 border-t border-slate-100 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <span>
              Daily Sessions Completed Today:{' '}
              <strong className="font-bold text-slate-900 dark:text-slate-100">
                {sessionsCompletedToday}
              </strong>{' '}
              ({sessionsCompletedToday * 25} minutes focused)
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const next = sessionsCompletedToday + 1;
                setSessionsCompletedToday(next);
                localStorage.setItem(SESSIONS_COUNT_KEY, String(next));
              }}
              className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold cursor-pointer"
            >
              + Log 1 Session
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                setSessionsCompletedToday(0);
                localStorage.setItem(SESSIONS_COUNT_KEY, '0');
              }}
              className="text-slate-400 hover:text-rose-500 cursor-pointer"
            >
              Reset Today
            </button>
          </div>
        </div>
      </div>

      {/* 300+ Word SEO Educational Study Guide */}
      <article className="rounded-[24px] bg-slate-50 dark:bg-[#121826]/60 border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-4 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs tracking-wider uppercase">
          <BookOpen className="w-4 h-4" />
          <span>SEO Knowledge Base · Cognitive Science</span>
        </div>
        <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
          The Science of Focused Studying: Maximizing Exam Retention with Pomodoro and Spaced Repetition
        </h3>
        <p>
          Cognitive load theory reveals that the human prefrontal cortex cannot sustain peak synaptic synthesis indefinitely. After approximately 45 to 50 minutes of deep intellectual absorption, working memory experiences rapid fatigue, leading to cognitive drift and micro-distractions. Francesco Cirillo’s classical <strong>Pomodoro Technique</strong>—comprising structured 25-minute sprints separated by 5-minute restorative intervals—leverages <em>Ultradian Rhythms</em> to maintain unwavering vigilance throughout multi-hour study days.
        </p>
        <p>
          The critical mechanism occurs during the short break. Far from being empty downtime, stepping away from screens initiates the brain’s <em>Default Mode Network (DMN)</em>. This sub-conscious state synthesizes recently acquired neural connections, transforming transient working memory into resilient long-term engrams. Furthermore, imposing an artificial countdown eliminates <strong>Parkinson’s Law</strong> (the psychological tendency for a task to swell to fill whatever timeframe is allotted to it).
        </p>
        <p>
          When preparing for high-stakes university finals, medical licensing examinations, or technical engineering certifications, combining structured Pomodoro blocks with <strong>Active Recall</strong> (testing yourself without notes during breaks) produces statistically superior retention compared to passive rereading. By setting an explicit exam countdown date and tracking completed daily sessions, students build neurological momentum and conquer exam anxiety through consistent, measurable habit loops.
        </p>
      </article>
    </div>
  );
};

// ---------------------------------------------------------------------------
// TOOL 3: Academic Word Counter & Citation Formatter
// ---------------------------------------------------------------------------
type CitationStyle = 'apa' | 'mla' | 'chicago';

export const WordCounterTool: React.FC<{
  lang: AppLanguage;
  onToast: (message: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}> = ({ lang, onToast }) => {
  const [text, setText] = useState('');

  // Citation Generator Fields
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState('');
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [url, setUrl] = useState('');
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('apa');
  const [hasCopiedCitation, setHasCopiedCitation] = useState(false);

  // Text Stats Computation
  const stats = useMemo(() => {
    const raw = text.trim();
    if (!raw) {
      return {
        words: 0,
        charsWithSpaces: 0,
        charsNoSpaces: 0,
        sentences: 0,
        paragraphs: 0,
        readingTimeMin: 0,
        speakingTimeMin: 0,
      };
    }

    const wordsArray = raw.match(/[\w\u00C0-\u024F\u1200-\u137F\u0600-\u06FF'-]+/g) || [];
    const words = wordsArray.length;
    const charsWithSpaces = text.length;
    const charsNoSpaces = text.replace(/\s+/g, '').length;

    // Sentence splitting by punctuation followed by space or end of text
    const sentences = (raw.match(/[^.!?]+[.!?]+(?:\s+|$)/g) || [raw]).length;

    // Paragraph splitting by newlines
    const paragraphs = raw.split(/\n+/).filter((p) => p.trim().length > 0).length;

    // Estimated Reading (200 WPM) and Speaking (130 WPM)
    const readingTimeMin = Math.ceil(words / 200);
    const speakingTimeMin = Math.ceil(words / 130);

    return {
      words,
      charsWithSpaces,
      charsNoSpaces,
      sentences,
      paragraphs,
      readingTimeMin,
      speakingTimeMin,
    };
  }, [text]);

  // Generate Citation
  const formattedCitation = useMemo(() => {
    const cleanAuthor = author.trim() || 'Author, A. A.';
    const cleanYear = year.trim() || '2024';
    const cleanTitle = title.trim() || 'Title of Document';
    const cleanSource = source.trim() || 'Publisher / Journal Name';
    const cleanUrl = url.trim();

    if (citationStyle === 'apa') {
      // APA 7th: Author, A. A. (Year). Title of document. Source. URL
      return `${cleanAuthor} (${cleanYear}). ${cleanTitle}. ${cleanSource}.${cleanUrl ? ` ${cleanUrl}` : ''}`;
    } else if (citationStyle === 'mla') {
      // MLA 9th: Author, First. "Title of Document." Source, Year, URL.
      return `${cleanAuthor}. "${cleanTitle}." ${cleanSource}, ${cleanYear}${cleanUrl ? `, ${cleanUrl}` : ''}.`;
    } else {
      // Chicago 17th: Author. Year. "Title of Document." Source. URL.
      return `${cleanAuthor}. ${cleanYear}. "${cleanTitle}." ${cleanSource}.${cleanUrl ? ` ${cleanUrl}` : ''}`;
    }
  }, [author, year, title, source, url, citationStyle]);

  const handleCopyCitation = useCallback(() => {
    if (!formattedCitation) return;
    navigator.clipboard.writeText(formattedCitation).then(() => {
      setHasCopiedCitation(true);
      setTimeout(() => setHasCopiedCitation(false), 2200);
      onToast(
        pickLangText(
          lang,
          'Citation copied to clipboard!',
          'ጥቅስ ወደ ቅንጥብ ሰሌዳ ተቀድቷል!',
          'تم نسخ الاقتباس إلى الحافظة!',
          'Wabeffannaan garagalffameera!',
          'ጥቕሲ ተቐዲሑ!'
        ),
        'success'
      );
    });
  }, [formattedCitation, lang, onToast]);

  const handleInsertSample = useCallback(() => {
    setText(
      `Distributed computing architectures have redefined fault tolerance, low-latency consensus, and data replication in high-throughput cloud environments. By partitioning relational workloads across geographically isolated micro-datacenters, modern software systems mitigate localized network degradation while maintaining cryptographic ledger guarantees.

Rigorous academic benchmarking requires balancing ACID transaction serializability against Brewer's CAP theorem constraints. As latency budgets compress beneath twenty milliseconds for mobile edge clients, memory-mapped caching frameworks and event-driven architectures become indispensable cornerstones of modern enterprise software engineering.`
    );
    setAuthor('Tadesse, Bekele M. & Alemayehu, Sarah K.');
    setYear('2024');
    setTitle('Distributed Consensus Protocols in Modern African Mobile Cloud Networks');
    setSource('African Journal of Computing and Telecommunications, 14(2), 112-128');
    setUrl('https://doi.org/10.1016/j.ajct.2024.03.012');
  }, []);

  return (
    <div className="space-y-8">
      {/* Workspace Card */}
      <div className="rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">
                {pickLangText(
                  lang,
                  'Academic Word Counter & Citation Formatter',
                  'የአካዳሚክ ቃላት ቆጣሪ እና የጥቅስ ቅርጸት',
                  'عداد الكلمات الأكاديمي ومنسق المراجع والاقتباسات',
                  'Lakkooftuu Jechootaa fi Qindeessaa Wabii',
                  'ናይ ኣካዳሚክ ቃላት ቆጻርን ቅርጺ ጥቅስን'
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pickLangText(
                  lang,
                  'Real-time word, character, and sentence counts with instant APA 7th & MLA 9th bibliography generation.',
                  'የቃላት፣ ፊደላት እና ዓረፍተ ነገሮች ቆጠራ ከፈጣን APA 7 እና MLA 9 ጥቅስ አዘጋጅ ጋር።',
                  'تحليل فوري للنصوص مع عداد الكلمات وتوليد مراجع APA 7th و MLA 9th بنقرة واحدة.',
                  'Lakkoofsa jechootaa fi qindeessaa wabii APA/MLA battalatti.',
                  'ናይ ቃላትን ፊደላትን ቆጸራ ምስ ቅልጡፍ APAን MLAን ቅርጺ።'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleInsertSample}
              className="text-xs px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 hover:border-emerald-500 cursor-pointer"
            >
              Insert Academic Sample
            </button>
            {text && (
              <button
                type="button"
                onClick={() => setText('')}
                className="text-xs px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-5">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center">
            <span className="block font-mono font-bold text-2xl text-emerald-600 dark:text-emerald-400 tabular-nums">
              {stats.words.toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Words
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center">
            <span className="block font-mono font-bold text-2xl text-slate-900 dark:text-slate-100 tabular-nums">
              {stats.charsWithSpaces.toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Chars (Spaces)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center">
            <span className="block font-mono font-bold text-2xl text-slate-900 dark:text-slate-100 tabular-nums">
              {stats.charsNoSpaces.toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Chars (No Spaces)
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center">
            <span className="block font-mono font-bold text-2xl text-slate-900 dark:text-slate-100 tabular-nums">
              {stats.sentences.toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Sentences
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center">
            <span className="block font-mono font-bold text-2xl text-slate-900 dark:text-slate-100 tabular-nums">
              {stats.paragraphs.toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Paragraphs
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center">
            <span className="block font-mono font-bold text-2xl text-teal-600 dark:text-teal-400 tabular-nums">
              ~{stats.readingTimeMin}m
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Reading Time
            </span>
          </div>
        </div>

        {/* Text Input Area */}
        <div className="pt-5">
          <textarea
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={pickLangText(
              lang,
              'Paste or type your academic paper, essay, thesis abstract, or blog post here for instant live analysis...',
              'የእርስዎን ድርሰት፣ ጥናታዊ ጽሑፍ ወይም ጽሑፍ እዚህ ይለጥፉ...',
              'الصق أو اكتب بحثك أو مقالك هنا للحصول على تحليل فوري...',
              'Barreeffama keessan asitti maxxansaa...',
              'ጽሑፍኩም ኣብዚ ብምልጋብ ብቐጥታ ቃላት ቁጸሩ...'
            )}
            className="w-full p-4 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition-colors leading-relaxed selection:bg-emerald-500/25"
          />
        </div>

        {/* Built-in APA / MLA Citation Generator Section */}
        <div className="mt-8 pt-7 border-t border-slate-100 dark:border-white/[0.08]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Quote className="w-4 h-4 text-emerald-500" />
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
                {pickLangText(
                  lang,
                  'Instant Citation Generator (APA 7th & MLA 9th)',
                  'ፈጣን የጥቅስ ማመንጫ (APA 7ኛ እና MLA 9ኛ)',
                  'مولّد المراجع والاقتباسات الفوري (APA 7th & MLA 9th)',
                  'Maddisiisaa Wabii Battalaa (APA / MLA)',
                  'ቅልጡፍ መመንጨዊ ጥቕሲ (APA / MLA)'
                )}
              </h3>
            </div>

            {/* Citation Style Switcher */}
            <div className="flex rounded-xl bg-slate-100 dark:bg-white/[0.06] p-1">
              <button
                type="button"
                onClick={() => setCitationStyle('apa')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  citationStyle === 'apa'
                    ? 'bg-white dark:bg-[#121826] text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                APA 7th
              </button>
              <button
                type="button"
                onClick={() => setCitationStyle('mla')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  citationStyle === 'mla'
                    ? 'bg-white dark:bg-[#121826] text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                MLA 9th
              </button>
              <button
                type="button"
                onClick={() => setCitationStyle('chicago')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  citationStyle === 'chicago'
                    ? 'bg-white dark:bg-[#121826] text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Chicago 17th
              </button>
            </div>
          </div>

          {/* Form Inputs for Citation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Author(s) (Last, First M.)
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Smith, John A."
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Publication Year
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="e.g. 2024"
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Document / Article Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Principles of Neural Computation"
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Source / Journal / Publisher
              </label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g. MIT Press or Journal of AI, 12(3), 45-58"
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                DOI or URL (Optional)
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="e.g. https://doi.org/10.1016/j.ai.2024.01.002"
                className="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Formatted Citation Output Card */}
          <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed break-words">
              {formattedCitation}
            </div>
            <button
              type="button"
              onClick={handleCopyCitation}
              className={`h-9 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                hasCopiedCitation
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
              }`}
            >
              {hasCopiedCitation ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{hasCopiedCitation ? 'Copied! ✓' : 'Copy Citation'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 300+ Word SEO Educational Writing Guide */}
      <article className="rounded-[24px] bg-slate-50 dark:bg-[#121826]/60 border border-slate-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-4 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs tracking-wider uppercase">
          <BookOpen className="w-4 h-4" />
          <span>SEO Knowledge Base · Scholarly Publishing</span>
        </div>
        <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
          Academic Word Count Standards & Citation Formatting Guide (APA 7th vs. MLA 9th)
        </h3>
        <p>
          Adhering to strict word counts and precise bibliographic citation frameworks is a foundational prerequisite for scholarly peer review and university degree defense. Major academic publishing houses, including IEEE, Elsevier, Springer, and Nature, mandate strict length limits: standard research abstracts must remain between <strong>150 and 250 words</strong>, undergraduate essays range from <strong>1,500 to 3,000 words</strong>, and doctoral dissertations typically require <strong>60,000 to 80,000 words</strong>. Exceeding word caps risks automatic administrative desk rejection.
        </p>
        <p>
          Selecting the appropriate citation manual depends on the academic discipline. The <strong>American Psychological Association (APA 7th Edition)</strong> is universally applied across social sciences, psychology, computer science, and engineering. APA prioritizes temporal relevance through an author-date framework (e.g., <em>Smith, 2024</em>), requires sentence-case capitalization for book and article titles, and enforces standardized Digital Object Identifier (DOI) hyperlinks (<code>https://doi.org/...</code>).
        </p>
        <p>
          In contrast, the <strong>Modern Language Association (MLA 9th Edition)</strong> serves the humanities, literature, cultural studies, and linguistics. MLA emphasizes the creator-page dynamic for precise textual close-reading (e.g., <em>Smith 45</em>), employs title-case capitalization, and encloses short-form document titles in double quotation marks while italicizing the container journal or anthology. Utilizing automated text counters and citation generators guarantees that scholarly submissions remain concise, mathematically compliant, and ethically attributed.
        </p>
      </article>
    </div>
  );
};

// ---------------------------------------------------------------------------
// TOOL 4: Smart Notes Summarizer & Quiz Maker (100% Client-Side)
// ---------------------------------------------------------------------------
interface SummarizerResult {
  takeaways: string[];
  vocabulary: Array<{ term: string; count: number }>;
  questions: Array<{ question: string; answer: string; originalSentence: string }>;
  stats: {
    originalWords: number;
    summaryWords: number;
    reductionPercent: number;
  };
}

const SUMMARIZER_STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t',
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'can\'t', 'cannot', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing',
  'don\'t', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t',
  'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers',
  'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if', 'in',
  'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t',
  'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our',
  'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s',
  'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs',
  'them', 'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re',
  'they\'ve', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t',
  'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s',
  'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t',
  'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself',
  'yourselves', 'also', 'many', 'much', 'like', 'will', 'just', 'such', 'into', 'from', 'their', 'there'
]);

const INDICATOR_PHRASES = [
  'fundamental', 'essential', 'crucial', 'primary', 'important', 'significant',
  'therefore', 'conclude', 'result', 'finding', 'demonstrate', 'mechanism',
  'principle', 'core', 'key', 'impact', 'critical', 'vital', 'architecture', 'function'
];

const SUMMARIZER_PRESETS = [
  {
    label: 'Biology: Photosynthesis & Respiration',
    text: `Photosynthesis is the fundamental biological process by which green plants, algae, and cyanobacteria convert light energy into chemical energy stored in glucose. The process occurs inside specialized organelles called chloroplasts, specifically within the thylakoid membranes and the surrounding stroma. During the light-dependent reactions, chlorophyll pigments absorb photons, splitting water molecules into oxygen, protons, and high-energy electrons. This light-splitting reaction releases oxygen into the atmosphere as a vital byproduct. The energized electrons travel through an electron transport chain, generating ATP and NADPH. Subsequently, in the light-independent Calvin cycle, the enzyme RuBisCO fixes atmospheric carbon dioxide into organic glyceraldehyde 3-phosphate sugars. Cellular respiration is the complementary metabolic pathway where eukaryotic cells break down glucose to synthesize ATP within mitochondria. Together, photosynthesis and cellular respiration maintain the global planetary carbon-oxygen cycle essential for sustaining all terrestrial life.`,
  },
  {
    label: 'Computer Science: Distributed Systems & CAP',
    text: `Distributed systems consist of autonomous computing nodes that communicate over a network to achieve common processing objectives. The CAP theorem, formulated by Eric Brewer, establishes that any distributed data store can guarantee at most two out of three core properties: Consistency, Availability, and Partition Tolerance. In modern distributed cloud architectures, network partitions are mathematically inevitable due to physical link latency, packet loss, and hardware node failures. Consequently, software architects must trade off between strong data consistency and high system availability during partition events. Architectures prioritizing availability often adopt eventual consistency models, where all replicas eventually converge to the same state without demanding synchronized atomic coordination. Distributed consensus algorithms such as Paxos and Raft coordinate leader election, distributed state machines, and safe log replication across clusters. Fault tolerance, horizontal scalability, and disaster resilience represent the primary engineering benefits of distributed systems.`,
  },
  {
    label: 'Economics: Supply, Demand & Equilibrium',
    text: `Market equilibrium is the fundamental economic state where the quantity of a good supplied by producers exactly equals the quantity demanded by consumers at a clearing market price. The law of demand dictates an inverse relationship between price and quantity demanded: as price increases, consumer demand typically decreases due to budget constraints and substitution effects. Conversely, the law of supply establishes that suppliers are willing to produce larger quantities at higher market prices to maximize profitability. When market price sits above equilibrium, excess supply generates a surplus, exerting downward competitive pressure on prices. Conversely, if prices are artificially suppressed below equilibrium, excess demand produces a shortage, driving prices upward. Government interventions such as price ceilings and minimum price floors can distort natural equilibrium, often yielding deadweight economic losses. Understanding elasticity of demand is vital for predicting consumer responsiveness to price volatility.`,
  },
];

const TextSummarizerTool: React.FC<{
  lang: AppLanguage;
  onToast: (msg: string, variant?: 'info' | 'success' | 'warning' | 'error') => void;
}> = ({ lang, onToast }) => {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<SummarizerResult | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [copiedAll, setCopiedAll] = useState(false);

  // Extractive Summarization & Quiz Generation Engine
  const runSummarizer = useCallback((text: string) => {
    const cleanText = text.trim();
    if (!cleanText || cleanText.length < 50) {
      setResult(null);
      return;
    }

    // 1. Split into sentences
    const rawSentences = cleanText
      .replace(/\r\n/g, ' ')
      .replace(/\n+/g, ' ')
      .split(/(?<=[.?!])\s+(?=[A-Z0-9])/g)
      .map((s) => s.trim())
      .filter((s) => s.length >= 25 && s.split(/\s+/).length >= 5);

    if (rawSentences.length === 0) {
      setResult(null);
      return;
    }

    // 2. Tokenize words and calculate frequency of non-stop words
    const allWords = cleanText
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !SUMMARIZER_STOP_WORDS.has(w));

    const totalWordCount = cleanText.split(/\s+/).filter(Boolean).length;

    const wordFreq: Record<string, number> = {};
    for (const w of allWords) {
      wordFreq[w] = (wordFreq[w] || 0) + 1;
    }

    // 3. Sentence scoring
    const scoredSentences = rawSentences.map((sentence, index) => {
      const sentenceWords = sentence
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3);

      let score = 0;
      for (const w of sentenceWords) {
        if (wordFreq[w]) {
          score += wordFreq[w];
        }
      }

      // Bonus for indicator phrases
      const lower = sentence.toLowerCase();
      for (const phrase of INDICATOR_PHRASES) {
        if (lower.includes(phrase)) {
          score *= 1.25;
        }
      }

      // Sentence position bonus (first and last sentences)
      if (index === 0) score *= 1.35;
      else if (index === rawSentences.length - 1) score *= 1.2;

      // Normalize by word count to avoid run-on bias
      const lengthNorm = Math.max(1, Math.sqrt(sentenceWords.length));
      const finalScore = score / lengthNorm;

      return {
        sentence,
        index,
        score: finalScore,
      };
    });

    // 4. Select top 5 takeaways, preserving original text flow order
    const topCount = Math.min(5, Math.max(3, Math.round(rawSentences.length * 0.4)));
    const topTakeaways = [...scoredSentences]
      .sort((a, b) => b.score - a.score)
      .slice(0, topCount)
      .sort((a, b) => a.index - b.index)
      .map((item) => item.sentence);

    const summaryWordCount = topTakeaways
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
    const reductionPercent = Math.max(
      0,
      Math.round(((totalWordCount - summaryWordCount) / Math.max(1, totalWordCount)) * 100)
    );

    // 5. Extract top vocabulary keywords
    const sortedWords = Object.entries(wordFreq)
      .filter(([term]) => term.length >= 4 && !/^\d+$/.test(term))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([term, count]) => ({
        term: term.charAt(0).toUpperCase() + term.slice(1),
        count,
      }));

    // 6. Generate Fill-in-the-Blank Practice Quiz from top sentences
    const questions: SummarizerResult['questions'] = [];
    const usedTerms = new Set<string>();

    for (const sent of topTakeaways) {
      if (questions.length >= 5) break;

      // Find the most salient term in this sentence
      const sentWords = sent
        .replace(/[^a-zA-Z0-9\s-]/g, '')
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !SUMMARIZER_STOP_WORDS.has(w.toLowerCase()));

      let bestTerm = '';
      let highestFreq = -1;

      for (const w of sentWords) {
        const lower = w.toLowerCase();
        const freq = wordFreq[lower] || 0;
        if (freq > highestFreq && !usedTerms.has(lower)) {
          highestFreq = freq;
          bestTerm = w;
        }
      }

      if (bestTerm && bestTerm.length >= 4) {
        usedTerms.add(bestTerm.toLowerCase());
        // Replace with blank
        const regex = new RegExp(`\\b${bestTerm}\\b`, 'i');
        const blanked = sent.replace(regex, '【 ____________ 】');
        if (blanked !== sent) {
          questions.push({
            question: blanked,
            answer: bestTerm,
            originalSentence: sent,
          });
        }
      }
    }

    setResult({
      takeaways: topTakeaways,
      vocabulary: sortedWords,
      questions,
      stats: {
        originalWords: totalWordCount,
        summaryWords: summaryWordCount,
        reductionPercent,
      },
    });
    setRevealedAnswers({});
  }, []);

  const handleApplyPreset = (presetText: string) => {
    setInputText(presetText);
    runSummarizer(presetText);
  };

  const handleClear = () => {
    setInputText('');
    setResult(null);
    setRevealedAnswers({});
  };

  const toggleAnswer = (idx: number) => {
    setRevealedAnswers((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleCopyAll = () => {
    if (!result) return;
    const md = [
      '# Study Notes Summary & Quiz (Generated by Gerd Hub)',
      '',
      `**Summary Metrics:** ${result.stats.summaryWords} words (${result.stats.reductionPercent}% concise reduction from ${result.stats.originalWords} words)`,
      '',
      '## 📌 Top Key Takeaways',
      ...result.takeaways.map((t, i) => `${i + 1}. ${t}`),
      '',
      '## 🔑 Essential Vocabulary Terms',
      ...result.vocabulary.map((v) => `- **${v.term}** (Frequency: ${v.count}x)`),
      '',
      '## 📝 Active Recall Practice Quiz (Fill-in-the-Blank)',
      ...result.questions.map(
        (q, i) =>
          `**Q${i + 1}:** ${q.question}\n*Answer:* **${q.answer}**\n*Context:* ${q.originalSentence}\n`
      ),
      '',
      '---',
      'Generated with 100% client-side privacy on Gerd Hub (https://gerd-hub.pages.dev/tools/text-summarizer)',
    ].join('\n');

    void navigator.clipboard.writeText(md);
    setCopiedAll(true);
    onToast('Copied full summary, vocabulary & quiz to clipboard!', 'success');
    setTimeout(() => setCopiedAll(false), 2500);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Tool Header */}
      <div className="p-5 sm:p-7 rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>Smart Notes Summarizer & Quiz Maker</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  100% Client-Side
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Transform complex lectures, book chapters, and research notes into top key takeaways, core vocabulary, and interactive fill-in-the-blank practice cards.
              </p>
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="pt-2 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Sample Topics:
          </span>
          {SUMMARIZER_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => handleApplyPreset(p.text)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-white/5 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Section */}
      <div className="p-5 sm:p-7 rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <span>Paste Lecture Notes, Article Text or Book Excerpt</span>
            <span className="text-slate-400 font-normal">
              ({inputText.split(/\s+/).filter(Boolean).length} words)
            </span>
          </label>
          {inputText && (
            <button
              type="button"
              onClick={handleClear}
              className="text-xs text-slate-400 hover:text-rose-500 flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        <textarea
          rows={7}
          value={inputText}
          onChange={(e) => {
            const val = e.target.value;
            setInputText(val);
            if (val.trim().length > 60) {
              runSummarizer(val);
            } else {
              setResult(null);
            }
          }}
          placeholder="Paste paragraphs of study material, meeting transcripts, research articles, or lecture notes here. The algorithm will automatically score information-dense sentences and extract key concepts..."
          className="w-full p-4 rounded-2xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 leading-relaxed placeholder:text-slate-400"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            💡 <strong>Privacy Guarantee:</strong> Zero text is ever sent to external cloud APIs or servers. Everything is processed locally in your browser.
          </p>
          <button
            type="button"
            onClick={() => {
              if (!inputText.trim()) {
                onToast('Please paste or type text first', 'info');
                return;
              }
              runSummarizer(inputText);
              onToast('Generated takeaways & interactive quiz!', 'success');
            }}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 active:scale-95 transition-all shadow-md shadow-amber-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Summarize & Create Quiz
          </button>
        </div>
      </div>

      {/* Results View */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          {/* Metrics bar */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-wrap items-center justify-between gap-3 text-amber-700 dark:text-amber-300">
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span>Original: <strong>{result.stats.originalWords} words</strong></span>
              <span>•</span>
              <span>Summary: <strong>{result.stats.summaryWords} words</strong></span>
              <span>•</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-200">
                {result.stats.reductionPercent}% More Concise
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white transition-colors cursor-pointer shadow-sm"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAll ? 'Copied All!' : 'Copy Summary & Quiz'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top 5 Key Takeaways */}
            <div className="p-5 sm:p-6 rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
                <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  Top Key Takeaways
                </h3>
                <span className="text-xs text-slate-400">
                  {result.takeaways.length} Key Concepts
                </span>
              </div>

              <div className="space-y-3">
                {result.takeaways.map((takeaway, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/5 flex items-start gap-3"
                  >
                    <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {takeaway}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Core Vocabulary Terms */}
            <div className="p-5 sm:p-6 rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
                <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Important Vocabulary & Key Terms
                </h3>
                <span className="text-xs text-slate-400">
                  {result.vocabulary.length} High-Yield Terms
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {result.vocabulary.map((v, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 text-xs text-slate-800 dark:text-slate-200"
                  >
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      {v.term}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400 font-mono">
                      {v.count}x
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                💡 <strong>Exam Prep Tip:</strong> These vocabulary terms appear with highest thematic weight across the material. Build flashcards using these terms as test triggers.
              </div>
            </div>
          </div>

          {/* Interactive Practice Quiz (Active Recall) */}
          <div className="p-5 sm:p-7 rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-white/5 pb-4">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  Interactive Active Recall Quiz (Fill-in-the-Blank)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Test your comprehension before looking at the answers. Click "Reveal Answer" to check your memory.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const allRevealed = Object.keys(revealedAnswers).length === result.questions.length &&
                    Object.values(revealedAnswers).every(Boolean);
                  const nextState: Record<number, boolean> = {};
                  result.questions.forEach((_, i) => {
                    nextState[i] = !allRevealed;
                  });
                  setRevealedAnswers(nextState);
                }}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Toggle All Answers
              </button>
            </div>

            <div className="space-y-4">
              {result.questions.map((q, idx) => {
                const isRevealed = Boolean(revealedAnswers[idx]);
                return (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/5 space-y-3 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                          {q.question}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleAnswer(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                          isRevealed
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-emerald-500 hover:text-white'
                        }`}
                      >
                        {isRevealed ? 'Hide Answer' : 'Reveal Answer'}
                      </button>
                    </div>

                    {isRevealed && (
                      <div className="mt-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-1 animate-fadeIn">
                        <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
                          <Check className="w-3.5 h-3.5" />
                          <span>Correct Answer: {q.answer}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 italic">
                          "{q.originalSentence}"
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 300+ Word Educational SEO Guide on Active Recall & Extractive Summarization */}
      <article className="rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-6 sm:p-8 space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
          The Science of Active Recall & Extractive Summarization for High-Performance Learning
        </h3>
        <p>
          Passive reading and repetitive re-highlighting are among the least effective study methodologies according to cognitive psychology. Research spearheaded by cognitive scientists Dr. Henry Roediger and Dr. Mark McDaniel demonstrates that <strong>Active Recall</strong>—the rigorous cognitive effort to retrieve information from memory without looking at notes—produces up to <strong>300% greater long-term memory retention</strong> compared to passive rereading. When students force neural pathways to reconstruct concepts (such as solving fill-in-the-blank practice prompts), synaptic connections are physically fortified through neuroplastic consolidation.
        </p>
        <p>
          Unlike black-box generative AI models that risk inventing "hallucinations" or subtly distorting factual dates and scientific equations, <strong>extractive text summarization</strong> operates through mathematical sentence scoring. By analyzing word frequency distributions, phrase centrality, and positional importance, the algorithm extracts verbatim, high-salience propositions directly from your primary source text. This guarantees mathematical and factual accuracy—vital for rigorous disciplines such as medical anatomy, jurisprudence, organic chemistry, and computer science.
        </p>
        <p>
          To maximize academic performance, combine this tool with the <strong>Leitner Spaced Repetition Box</strong>: test yourself on the auto-generated practice quiz 24 hours after your lecture, then again on Day 3, Day 7, and Day 21. By converting passive lecture transcripts into actionable active-recall tests with zero data privacy concerns, Gerd Hub empowers students, researchers, and engineers worldwide to master complex knowledge domains with peak cognitive efficiency.
        </p>
      </article>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main FreeToolsHub Component with Navigation Tabs
// ---------------------------------------------------------------------------
export const FreeToolsHub: React.FC<FreeToolsHubProps> = ({
  lang,
  activeToolId,
  onSelectTool,
  onLaunchBgRemover,
  onToast,
}) => {
  const toolsList: Array<{
    id: FreeToolId;
    title: string;
    description: string;
    badge: string;
    icon: React.ReactNode;
  }> = useMemo(
    () => [
      {
        id: 'ai-prompt-generator',
        title: pickLangText(
          lang,
          'AI Prompt Optimizer',
          'የ AI መጠይቅ ማሻሻያ',
          'مُحسّن أوامر الذكاء الاصطناعي',
          'Fooyyessaa Ajaja AI',
          'መመሓየሺ ናይ AI ሕቶታት'
        ),
        description: pickLangText(
          lang,
          'Craft structured, elite prompts for ChatGPT, Claude & Gemini.',
          'ለ ChatGPT፣ Claude እና Gemini ጥራት ያላቸው መጠይቆችን ያዘጋጁ።',
          'أنشئ أوامر احترافية لـ ChatGPT و Claude و Gemini.',
          'Ajaja sadarkaa olaanaa ChatGPT fi Claude qopheessaa.',
          'ን ChatGPTን Claudeን ዝኸውን ብሉጽ ሕቶታት ኣዳልው።'
        ),
        badge: 'Zero Hallucinations',
        icon: <Wand2 className="w-5 h-5 text-emerald-500" />,
      },
      {
        id: 'study-timer',
        title: pickLangText(
          lang,
          'Smart Study & Exam Timer',
          'የጥናት እና ፈተና ፖሞዶሮ ቆጣሪ',
          'مؤقت بومودورو للمذاكرة والامتحانات',
          'Sa’aatii Qorannoo Pomodoro',
          'ናይ መጽናዕቲ ፖሞዶሮ ቆጻሪ'
        ),
        description: pickLangText(
          lang,
          'Ultradian Pomodoro cycles, Web Audio chimes & exam countdown.',
          'የትኩረት ዑደቶች፣ የድምፅ ማሳወቂያ እና የፈተና ቆጣሪ።',
          'دورات تركيز وتنبيه صوتي وتتبع مواعيد الامتحانات.',
          'Yeroo xiyyeeffannoo fi lakkoofsa guyyoota qormaataa.',
          'ናይ ትኹረት ዑደትን ናይ ፈተና መዓልቲ ቆጸራን።'
        ),
        badge: 'Web Audio Chime',
        icon: <Timer className="w-5 h-5 text-teal-500" />,
      },
      {
        id: 'word-counter',
        title: pickLangText(
          lang,
          'Word Counter & Citations',
          'የቃላት ቆጣሪ እና የጥቅስ አዘጋጅ',
          'عداد الكلمات ومنسق المراجع',
          'Lakkooftuu Jechootaa fi Wabii',
          'ናይ ቃላት ቆጻርን ጥቕስን'
        ),
        description: pickLangText(
          lang,
          'Live text analysis with APA 7th & MLA 9th citation formatting.',
          'የቀጥታ ጽሑፍ ትንተና ከ APA እና MLA ጥቅስ አዘጋጅ ጋር።',
          'تحليل فوري للنصوص وتوليد مراجع APA 7th و MLA 9th.',
          'Xiinxala barreeffamaa fi qindeessaa wabii APA/MLA.',
          'ናይ ጽሑፍ ትንተናን ናይ APA/MLA ጥቕሲ ምድላውን።'
        ),
        badge: 'APA 7th & MLA 9th',
        icon: <FileText className="w-5 h-5 text-sky-500" />,
      },
      {
        id: 'text-summarizer',
        title: pickLangText(
          lang,
          'Notes Summarizer & Quiz',
          'የማስታወሻ ማጠቃለያ እና ጥያቄዎች',
          'ملخص الملاحظات ومولد الاختبارات',
          'Cuunfaa Qabxii fi Gaaffilee',
          'መጠቃለሊ መዘክርን ሕቶታትን'
        ),
        description: pickLangText(
          lang,
          'Extractive sentence scoring, core vocabulary & active recall practice cards.',
          'አስፈላጊ ነጥቦችን ማውጣት፣ የቃላት ትንተና እና የፈተና ጥያቄዎች ማዘጋጃ።',
          'تلخيص استخراجي دقيق ومفردات أساسية وبطاقات أسئلة استرجاع نشط.',
          'Qabxiiwwan ijoo baasuu fi gaaffilee shaakalaa qopheessuu.',
          'ቀንዲ ነጥብታት ምውጻእን ናይ ልምምድ ሕቶታት ምድላውን።'
        ),
        badge: 'Active Recall',
        icon: <BookOpen className="w-5 h-5 text-amber-500" />,
      },
      {
        id: 'ai-background-remover',
        title: pickLangText(
          lang,
          'AI Photo Background Remover',
          'የፎቶ ጀርባ ማስወገጃ',
          'مزيل خلفية الصور بالذكاء الاصطناعي',
          'Dhabamsiisaa Duubbee Suuraa AI',
          'መወገዲ ድሕረ-ባይታ ስእሊ'
        ),
        description: pickLangText(
          lang,
          'Erase backgrounds 100% on your device with client-side WebAssembly.',
          'ፎቶዎችን ያለ ምንም አገልጋይ በቀጥታ በስልክዎ ላይ ያጽዱ።',
          'إزالة خلفيات الصور في متصفحك مباشرة بدون رفع إلى خوادم.',
          'Duubbee suuraa bilbila keessan irratti dhabamsiisaa.',
          'ድሕረ-ባይታ ስእሊ ብቐጥታ ኣብ መሳርሒኹም ኣጽርዩ።'
        ),
        badge: '100% Private WASM',
        icon: <Scissors className="w-5 h-5 text-indigo-500" />,
      },
    ],
    [lang]
  );

  return (
    <div className="space-y-6 sm:space-y-8 gerd-page-enter">
      {/* Hero Header */}
      <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-slate-900 via-[#0B0F19] to-slate-900 text-white p-6 sm:p-10 border border-slate-800 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gerd Hub Free Web Utilities</span>
          </div>

          <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-white">
            {pickLangText(
              lang,
              'Free Online Tools Hub',
              'ነጻ የመስመር ላይ መሣሪያዎች ማዕከል',
              'مركز الأدوات المجانية عبر الإنترنت',
              'Wiirtuu Meeshaalee Bilisaa Intarneetii',
              'ማእከል ናጻ ናይ ኢንተርነት መሳርሒታት'
            )}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {pickLangText(
              lang,
              'Zero account required. 100% client-side execution with complete privacy, zero API costs, and instant offline availability.',
              'ምንም መለያ ሳይጠይቅ በቀጥታ በስልክዎ ወይም በኮምፒውተርዎ ላይ የሚሰሩ ነጻ መሣሪያዎች።',
              'بدون تسجيل حساب. معالجة محلية بالكامل على جهازك لخصوصية مطلقة بدون أي تكاليف أو اشتراكات.',
              'Herrega tokko malee meeshaalee bilisaan bilbila keessan irratti hojjetan.',
              'ብዘይ ምዝገባ ብቐጥታ ኣብ መሳርሒኹም ዝሰርሑ ናጻ ናይ ኢንተርነት መሳርሒታት።'
            )}
          </p>
        </div>
      </div>

      {/* 5-Tool Switcher Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {toolsList.map((tool) => {
          const isActive = activeToolId === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => {
                if (tool.id === 'ai-background-remover') {
                  onSelectTool('ai-background-remover');
                  onLaunchBgRemover();
                } else {
                  onSelectTool(tool.id);
                }
              }}
              className={`p-4 rounded-2xl text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 border ${
                isActive
                  ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/40'
                  : 'bg-white dark:bg-[#121826] border-slate-200/85 dark:border-white/10 hover:border-emerald-500/50 hover:bg-slate-50 dark:hover:bg-white/[0.04]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-white/10'
                  }`}
                >
                  {tool.icon}
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-400">
                  {tool.badge}
                </span>
              </div>

              <div>
                <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                  {tool.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                  {tool.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Tool Viewport */}
      <div>
        {activeToolId === 'ai-prompt-generator' && (
          <PromptGeneratorTool lang={lang} onToast={onToast} />
        )}

        {activeToolId === 'study-timer' && (
          <StudyTimerTool lang={lang} onToast={onToast} />
        )}

        {activeToolId === 'word-counter' && (
          <WordCounterTool lang={lang} onToast={onToast} />
        )}

        {activeToolId === 'text-summarizer' && (
          <TextSummarizerTool lang={lang} onToast={onToast} />
        )}

        {activeToolId === 'ai-background-remover' && (
          <div className="rounded-[24px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-8 sm:p-12 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <Scissors className="w-8 h-8" />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-slate-100">
                {pickLangText(
                  lang,
                  'Browser AI Photo Background Remover',
                  'የፎቶ ጀርባ ማስወገጃ ስቱዲዮ',
                  'استوديو إزالة خلفيات الصور بالذكاء الاصطناعي',
                  'Istuudiyoo Duubbee Suuraa Dhabamsiisuu',
                  'ስቱድዮ መወገዲ ድሕረ-ባይታ ስእሊ'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {pickLangText(
                  lang,
                  'Client-side WebAssembly AI model running 100% inside your browser. No server uploads, crystal clear transparent cutouts, and instant passport ID color presets.',
                  'ምንም ዓይነት ፎቶ ወደ ሰርቨር ሳይላክ በስልክዎ ላይ በቀጥታ የሚሰራ የ AI ጀርባ ማስወገጃ።',
                  'معالجة سريعة وآمنة تماماً داخل متصفحك لخلفيات شفافة وصور جوازات سفر بيضاء وزرقاء.',
                  'Suuraa duubbee qulqulluu fi bifa paaspoortii qopheessaa.',
                  'ስእሊ ብዘይ ናብ ሰርቨር ምልኣኽ ብቐጥታ ድሕረ-ባይታኡ ኣጽርዩ።'
                )}
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onLaunchBgRemover}
                className="h-12 px-7 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm inline-flex items-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
              >
                <Scissors className="w-4 h-4" />
                <span>
                  {pickLangText(
                    lang,
                    'Launch Background Remover Studio',
                    'የጀርባ ማስወገጃውን ይክፈቱ',
                    'فتح استوديو إزالة الخلفيات',
                    'Istuudiyoo Bani',
                    'ስቱድዮ ክፈት'
                  )}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
