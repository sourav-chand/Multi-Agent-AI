import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView, useScroll, useTransform, AnimatePresence } from 'motion/react'
import {
  ArrowRight, Sparkles, MessageSquare, Code2, FileText, Presentation,
  Image as ImageIcon, Globe, BrainCircuit, Zap, Shield,
  ChevronDown, Star, Check, Play, Menu, X, ArrowUpRight,
  ScanSearch, Wand2, FileSearch, ImagePlus, PanelRight, CreditCard,
  Lock, Gauge, MousePointerClick, GitBranch, Terminal, Download,
  Columns2, Eye, Pencil, RotateCcw
} from 'lucide-react'

/* ---------- animation helpers ---------- */
const ease = [0.22, 1, 0.36, 1]

function Reveal({ children, className, delay = 0, y = 28 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.75, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

/* ---------- data (real, from codebase) ---------- */
const AGENTS = [
  { id: 'chat',    icon: MessageSquare, label: 'Chat',    color: '#a78bfa', desc: 'Clear answers, explanations, and brainstorming for anything you\'re working on.' },
  { id: 'coding',  icon: Code2,         label: 'Coding',  color: '#60a5fa', desc: 'Generate full projects with HTML, CSS & JS — edit the code and watch the live preview update.' },
  { id: 'search',  icon: Globe,         label: 'Search',  color: '#34d399', desc: 'Pulls fresh information from the web so your answers are current, not stale.' },
  { id: 'pdf',     icon: FileText,      label: 'PDF',     color: '#f472b6', desc: 'Create polished PDF documents, or ask questions about the PDFs you upload.' },
  { id: 'ppt',     icon: Presentation,  label: 'PPT',     color: '#fb923c', desc: 'Turn ideas into structured presentations, ready to download and share.' },
  { id: 'vision',  icon: ImageIcon,     label: 'Vision',  color: '#22d3ee', desc: 'Generate striking images from a prompt, stored and ready to download.' },
  { id: 'analyze', icon: ScanSearch,    label: 'Analyze', color: '#c084fc', desc: 'Drop in an image or a PDF and get intelligent, context-aware analysis instantly.' },
]

const CAPABILITIES = [
  {
    icon: BrainCircuit,
    title: 'It picks the right agent for you',
    desc: 'Auto mode reads your request and routes it to the specialist that fits — chat, code, search, document, or vision. You just ask.',
    accent: '#8b5cf6'
  },
  {
    icon: Code2,
    title: 'Code you can edit and see',
    desc: 'When you ask for a project, the coding agent builds real files you can edit right in the workspace. Every change shows up in the live preview instantly.',
    accent: '#60a5fa'
  },
  {
    icon: FileSearch,
    title: 'Understands your files',
    desc: 'Upload a PDF or an image and talk to it. The platform reads your document and answers with full context — not generic guesses.',
    accent: '#f472b6'
  },
  {
    icon: Globe,
    title: 'Grounded in the real world',
    desc: 'The search agent reaches the web for current events and fresh facts, so you get answers that reflect what\'s true right now.',
    accent: '#34d399'
  },
  {
    icon: ImagePlus,
    title: 'Ideas, visualized',
    desc: 'Describe an image and the vision agent crafts a detailed prompt and generates it for you — ready to view and download.',
    accent: '#22d3ee'
  },
  {
    icon: Shield,
    title: 'Built around your account',
    desc: 'Sign in with Google, keep your conversations, track credits, and pick a plan that fits. Your workspace, your history.',
    accent: '#f59e8c'
  },
]

const STEPS = [
  {
    num: '01',
    icon: MousePointerClick,
    title: 'Ask in plain language',
    desc: 'Type a question, drop a file, or describe what you want to build. No special syntax, no setup.'
  },
  {
    num: '02',
    icon: GitBranch,
    title: 'The right agent takes over',
    desc: 'Multi Agent AI reads your intent and routes the job to the specialist built for it — automatically.'
  },
  {
    num: '03',
    icon: Sparkles,
    title: 'Get something you can use',
    desc: 'An answer, a live preview, a document, an image — delivered in one clean workspace, ready to go.'
  },
]

const FAQS = [
  {
    q: 'What is Multi Agent AI?',
    a: 'Multi Agent AI is a single workspace that brings together specialized AI agents. Instead of one general chatbot, you get dedicated agents for conversation, coding, web search, PDF creation & analysis, presentations, and image generation — all in one place.'
  },
  {
    q: 'Do I have to pick an agent myself?',
    a: 'No. Leave it on Auto and the platform figures out which agent fits your request. If you prefer control, you can pick a specific agent from the input bar at any time.'
  },
  {
    q: 'What can the coding agent actually build?',
    a: 'It generates complete, responsive projects using HTML, CSS, and JavaScript. The result opens in an editable code editor with a live preview, so you can tweak the HTML, CSS, or JS and see your changes right away — then copy or reset the files anytime.'
  },
  {
    q: 'Can I work with my own files?',
    a: 'Yes. You can upload a PDF to ask questions about its contents or generate a new document, and you can upload an image for intelligent analysis — all inside the same chat.'
  },
  {
    q: 'How do credits and plans work?',
    a: 'Every account starts on the Free plan with 100 credits. When you need more, you can upgrade to Starter (500 credits) or Pro (1000 credits) right from the workspace. Plans and credit usage are visible in your billing panel.'
  },
  {
    q: 'How do I sign in?',
    a: 'Sign-in is handled securely with your Google account. One click, no new password to remember.'
  },
]

/* ---------- small UI pieces ---------- */
function AgentPill({ icon: Icon, label, color, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-4 py-2.5 rounded-full text-[13px] font-medium transition-all duration-300 border"
      style={{
        background: active ? `${color}18` : 'rgba(255,255,255,0.03)',
        borderColor: active ? `${color}55` : 'rgba(255,255,255,0.07)',
        color: active ? '#f1f4fb' : '#8a95a8',
        boxShadow: active ? `0 0 0 1px ${color}22, 0 8px 24px ${color}18` : 'none',
        transform: active ? 'translateY(-1px)' : 'none'
      }}
    >
      <Icon size={14} style={{ color: active ? color : '#7b8699' }} />
      <span>{label}</span>
    </button>
  )
}

function FaqItem({ q, a, isOpen, onToggle }) {
  return (
    <div className="faq-item">
      <button
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-6 py-6 text-left bg-transparent border-none cursor-pointer group"
        aria-expanded={isOpen}
      >
        <span className="font-display text-[17px] md:text-[19px] font-medium text-[#eef2fb] group-hover:text-white transition-colors pr-2 leading-snug">
          {q}
        </span>
        <span
          className="mt-1 flex-shrink-0 w-7 h-7 rounded-full border border-white/10 flex items-center justify-center text-[#9aa6bd] transition-all duration-300"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', background: isOpen ? 'rgba(139,92,246,0.15)' : 'transparent', borderColor: isOpen ? 'rgba(139,92,246,0.35)' : 'rgba(255,255,255,0.1)' }}
        >
          <ChevronDown size={15} />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease }}
            className="overflow-hidden"
          >
            <p className="pb-7 pr-10 text-[15px] leading-[1.8] text-[#9aa6bd] max-w-3xl">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- hero visual: product mock ---------- */
function HeroMock() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % 4), 2600)
    return () => clearInterval(t)
  }, [])
  const tabs = [
    { icon: MessageSquare, label: 'Chat', color: '#a78bfa' },
    { icon: Code2, label: 'Coding', color: '#60a5fa' },
    { icon: Globe, label: 'Search', color: '#34d399' },
    { icon: ImageIcon, label: 'Vision', color: '#22d3ee' },
  ]

  return (
    <div className="relative w-full max-w-[620px] mx-auto perspective-[1200px]">
      {/* glow behind */}
      <div className="absolute -inset-10 bg-gradient-to-tr from-violet-600/25 via-indigo-500/10 to-cyan-400/20 blur-3xl rounded-full animate-pulse-glow pointer-events-none" />

      <motion.div
        className="relative glass-strong rounded-2xl overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.06)]"
        initial={{ opacity: 0, y: 40, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1, delay: 0.25, ease }}
        style={{ transformOrigin: 'center bottom' }}
      >
        {/* window chrome */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-[#0f1320]/80">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff6b6b]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#34d399]/80" />
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#8a95a8] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Multi Agent AI workspace
          </div>
          <div className="w-12" />
        </div>

        <div className="flex min-h-[340px] md:min-h-[400px]">
          {/* mini sidebar */}
          <div className="hidden sm:flex w-[150px] border-r border-white/[0.06] bg-[#0b0e17]/70 p-3 flex-col gap-2">
            <div className="flex items-center gap-2 px-2 py-2 mb-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                <Zap size={12} className="text-white" />
              </div>
              <span className="text-[11px] font-semibold text-[#d7dcea] font-display tracking-tight">Multi Agent</span>
            </div>
            <div className="text-[9px] uppercase tracking-[0.14em] text-[#5f6b82] px-2 mb-1 font-semibold">Recents</div>
            {['Product landing page', 'Summarize report.pdf', 'Travel poster idea'].map((t, i) => (
              <div key={t} className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-[10px] ${i === 0 ? 'bg-violet-500/12 text-[#dcd4ff] border border-violet-500/20' : 'text-[#7f8aa0]'}`}>
                <MessageSquare size={10} className={i === 0 ? 'text-violet-400' : 'text-[#5f6b82]'} />
                <span className="truncate">{t}</span>
              </div>
            ))}
            <div className="mt-auto px-2 py-2 flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-[9px] font-bold text-white">Y</div>
              <div>
                <div className="text-[10px] text-[#cfd6e6] font-medium">You</div>
                <div className="text-[8px] text-[#6f7b92]">free plan</div>
              </div>
            </div>
          </div>

          {/* main chat */}
          <div className="flex-1 flex flex-col bg-[#0c1018]">
            <div className="px-4 py-3 border-b border-white/[0.05] flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                <MessageSquare size={11} className="text-violet-400" />
              </div>
              <span className="text-[12px] font-medium text-[#d9deea]">Product landing page</span>
              <span className="ml-auto text-[9px] px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06] text-[#7f8aa0]">3 messages</span>
            </div>

            <div className="flex-1 p-4 space-y-4 overflow-hidden">
              {/* user msg */}
              <div className="flex justify-end">
                <div className="max-w-[78%] px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-gradient-to-br from-indigo-500 to-violet-600 text-[11px] leading-relaxed text-white shadow-lg shadow-indigo-500/20">
                  Build a clean landing page for a coffee shop with a hero, menu, and contact section.
                </div>
              </div>
              {/* assistant msg */}
              <div className="flex justify-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500/30 to-indigo-500/30 border border-violet-400/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Sparkles size={10} className="text-violet-300" />
                </div>
                <div className="max-w-[82%] space-y-2.5">
                  <p className="text-[11px] leading-relaxed text-[#c9d2e3]">
                    I built your coffee shop landing page — a warm hero, a featured menu, and a contact section. Edit any file and watch the live preview update.
                  </p>
                  <div className="rounded-xl border border-white/[0.08] bg-[#111624] overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.06] bg-[#0f1420]">
                      <div className="flex items-center gap-2">
                        <Code2 size={10} className="text-indigo-400" />
                        <span className="text-[9px] text-[#aeb8cc] font-medium">coffee-landing</span>
                      </div>
                      <div className="flex gap-1">
                        <span className="text-[8px] px-2 py-0.5 rounded bg-indigo-500 text-white">Code</span>
                        <span className="text-[8px] px-2 py-0.5 rounded text-[#7f8aa0]">Preview</span>
                      </div>
                    </div>
                    <div className="p-3 font-mono text-[9px] leading-[1.7] text-[#8ea0bf]">
                      <div><span className="text-[#c792ea]">const</span> <span className="text-[#82aaff]">hero</span> <span className="text-[#89ddff]">=</span> <span className="text-[#c3e88d]">"Brewed fresh, every day."</span></div>
                      <div><span className="text-[#c792ea]">const</span> <span className="text-[#82aaff]">menu</span> <span className="text-[#89ddff]">=</span> [<span className="text-[#c3e88d]">"Espresso"</span>, <span className="text-[#c3e88d]">"Latte"</span>, <span className="text-[#c3e88d]">"Cappuccino"</span>]</div>
                      <div className="text-[#5f6f89]">{'// responsive · animated · ready to ship'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* input bar */}
            <div className="p-3 border-t border-white/[0.06] bg-[#0d111a]">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
                <div className="flex gap-1.5 mb-2.5 flex-wrap">
                  {tabs.map((t, i) => {
                    const Icon = t.icon
                    const on = i === active
                    return (
                      <span key={t.label} className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-medium border transition-all duration-500" style={{ background: on ? `${t.color}20` : 'transparent', borderColor: on ? `${t.color}50` : 'rgba(255,255,255,0.06)', color: on ? '#eef2fb' : '#6f7b92' }}>
                        <Icon size={9} style={{ color: on ? t.color : '#6f7b92' }} />{t.label}
                      </span>
                    )
                  })}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[#5f6b82]">Ask anything...</span>
                  <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                    <ArrowRight size={10} className="text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* floating badges */}
      <motion.div className="absolute -left-6 md:-left-10 top-16 glass rounded-xl px-3 py-2.5 shadow-xl hidden md:flex items-center gap-2.5 animate-float"
        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9, duration: 0.7 }}>
        <div className="w-8 h-8 rounded-lg bg-emerald-400/15 flex items-center justify-center">
          <Globe size={15} className="text-emerald-400" />
        </div>
        <div>
          <div className="text-[10px] font-semibold text-[#eef2fb]">Live web search</div>
          <div className="text-[9px] text-[#7f8da3]">Fresh, grounded answers</div>
        </div>
      </motion.div>

      <motion.div className="absolute -right-4 md:-right-8 bottom-24 glass rounded-xl px-3 py-2.5 shadow-xl hidden md:flex items-center gap-2.5 animate-float-slow"
        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1, duration: 0.7 }}>
        <div className="w-8 h-8 rounded-lg bg-violet-400/15 flex items-center justify-center">
          <Code2 size={15} className="text-violet-400" />
        </div>
        <div>
          <div className="text-[10px] font-semibold text-[#eef2fb]">Editable code + live preview</div>
          <div className="text-[9px] text-[#7f8da3]">Changes appear as you type</div>
        </div>
      </motion.div>
    </div>
  )
}

/* ---------- interactive demo: editable generated code + live preview ---------- */
const DEMO_FILES = {
  'index.html': `<section class="hero">
  <span class="badge">Roasted daily</span>
  <h1>Brewed fresh, every day.</h1>
  <p>Specialty coffee, made with care.</p>
  <button id="orderBtn" class="btn">Explore the menu</button>
</section>`,
  'style.css': `* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #1b1410;
  color: #f6efe6;
  text-align: center;
}
.hero { padding: 32px 20px; }
.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(229, 184, 124, .18);
  color: #e5b87c;
  font-size: 11px;
  letter-spacing: .08em;
  text-transform: uppercase;
}
h1 { font-size: 28px; margin: 14px 0 8px; }
p { color: #c4b3a3; font-size: 14px; margin: 0 0 18px; }
.btn {
  border: 0;
  border-radius: 10px;
  padding: 10px 18px;
  background: #e5b87c;
  color: #1b1410;
  font-weight: 600;
  cursor: pointer;
}
.btn:hover { background: #f3ca93; }`,
  'script.js': `const btn = document.getElementById('orderBtn')
btn.addEventListener('click', () => {
  btn.textContent = 'See you at the counter!'
})`
}

const DEMO_VIEWS = [
  { id: 'code', label: 'Code', icon: Code2 },
  { id: 'split', label: 'Split', icon: Columns2 },
  { id: 'preview', label: 'Preview', icon: Eye },
]

function GeneratedProjectDemo() {
  const [files, setFiles] = useState(DEMO_FILES)
  const [activeFile, setActiveFile] = useState('index.html')
  const [view, setView] = useState('split')

  const previewDoc = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${files['style.css']}</style>
</head>
<body>
  ${files['index.html']}
  <script>${files['script.js']}</script>
</body>
</html>`

  const isModified = Object.keys(DEMO_FILES).some(name => files[name] !== DEMO_FILES[name])
  const updateActiveFile = (content) => {
    setFiles(prev => ({ ...prev, [activeFile]: content }))
  }

  return (
    <div className="relative">
      <div className="absolute -inset-6 bg-gradient-to-tr from-violet-600/15 via-transparent to-cyan-400/10 blur-3xl rounded-full pointer-events-none" />
      <div className="relative glass-strong rounded-2xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/[0.07] bg-[#0f1320]/80">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-md bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0"><Code2 size={11} className="text-indigo-400" /></div>
            <span className="text-[12px] font-medium text-[#d9deea] truncate">Generated project</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[9px] font-medium text-violet-300 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full shrink-0">
              <Pencil size={9} /> Editable
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {isModified && (
              <button
                onClick={() => setFiles(DEMO_FILES)}
                title="Reset to original code"
                className="w-6 h-6 rounded-md flex items-center justify-center text-[#9aa6bd] hover:text-white hover:bg-white/[0.06] bg-transparent border-none cursor-pointer"
              >
                <RotateCcw size={11} />
              </button>
            )}
            <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg">
              {DEMO_VIEWS.map(v => {
                const Icon = v.icon
                return (
                  <button
                    key={v.id}
                    onClick={() => setView(v.id)}
                    className={`flex items-center gap-1 px-2 py-1 text-[10px] font-medium rounded-md border-none cursor-pointer transition-colors ${view === v.id ? 'bg-indigo-500 text-white' : 'bg-transparent text-[#7f8aa0] hover:text-white'}`}
                  >
                    <Icon size={10} />{v.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {view !== 'preview' && (
          <div className="flex items-center gap-1 px-3 py-2 border-b border-white/[0.06] bg-[#0b0e17]/70 overflow-x-auto">
            {Object.keys(DEMO_FILES).map(name => (
              <button
                key={name}
                onClick={() => setActiveFile(name)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono border-none cursor-pointer transition-colors ${activeFile === name ? 'bg-violet-500/15 text-[#dcd4ff] border border-violet-500/25' : 'bg-transparent text-[#7f8aa0] hover:text-[#d9deea]'}`}
              >
                {name}
                {files[name] !== DEMO_FILES[name] && <span className="w-1 h-1 rounded-full bg-violet-400" />}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col bg-[#0c1018]">
          {view !== 'preview' && (
            <div className={`overflow-hidden ${view === 'split' ? 'h-[175px] border-b border-white/[0.08]' : 'h-[290px]'}`}>
              <textarea
                aria-label={`Edit ${activeFile}`}
                spellCheck={false}
                value={files[activeFile]}
                onChange={(e) => updateActiveFile(e.target.value)}
                className="w-full h-full resize-none bg-transparent outline-none p-4 font-mono text-[11px] leading-[1.7] text-[#c9d6ee] placeholder:text-[#5f6f89]"
              />
            </div>
          )}
          {view !== 'code' && (
            <div className={view === 'split' ? 'h-[195px] bg-white' : 'h-[290px] bg-white'}>
              <iframe
                title="Editable project preview"
                srcDoc={previewDoc}
                sandbox="allow-scripts"
                className="w-full h-full border-0"
              />
            </div>
          )}
        </div>

        <div className="px-4 py-3 border-t border-white/[0.06] bg-[#0b0f18] flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-[10px] text-[#7f8ca3]">
            <span className="flex items-center gap-1.5"><Terminal size={11} className="text-violet-400" /> Editable files</span>
            <span className="flex items-center gap-1.5"><Play size={11} className="text-emerald-400" /> Live preview</span>
          </div>
          <span className="text-[10px] text-violet-300 whitespace-nowrap">Try editing the heading or colors</span>
        </div>
      </div>
    </div>
  )
}

/* ---------- main landing page ---------- */
export default function LandingPage({ onGetStarted, onLogin }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [activeAgent, setActiveAgent] = useState('coding')
  const [openFaq, setOpenFaq] = useState(0)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 180])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'Agents', href: '#agents' },
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ]

  const go = (fn) => { setMobileNav(false); fn && fn() }
  const scrollTo = (href) => {
    setMobileNav(false)
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const activeAgentData = AGENTS.find(a => a.id === activeAgent) || AGENTS[1]

  return (
    <div className="min-h-screen bg-[#07090f] text-[#eef2fb] overflow-x-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* ==================== NAV ==================== */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass-strong shadow-[0_8px_32px_rgba(0,0,0,0.35)]' : 'bg-transparent'}`}>
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex items-center justify-between h-[72px]">
            <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="flex items-center gap-3 no-underline">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-[0_8px_24px_rgba(124,92,255,0.45)]">
                <Zap size={18} className="text-white" />
                <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/20" />
              </div>
              <span className="font-display font-700 text-[18px] tracking-tight text-white">Multi Agent <span className="text-[#a78bfa]">AI</span></span>
            </a>

            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map(l => (
                <button key={l.href} onClick={() => scrollTo(l.href)} className="bg-transparent border-none text-[14px] text-[#9aa6bd] hover:text-white transition-colors cursor-pointer font-medium">
                  {l.label}
                </button>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-3">
              <button onClick={onLogin} className="bg-transparent border-none text-[14px] text-[#d7dcea] hover:text-white transition-colors cursor-pointer font-medium px-4 py-2">
                Sign in
              </button>
              <button onClick={onGetStarted} className="btn-primary !py-2.5 !px-5 !text-[14px]">
                Get started <ArrowRight size={15} />
              </button>
            </div>

            <button onClick={() => setMobileNav(!mobileNav)} className="lg:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.05] border border-white/[0.08] text-[#d7dcea] cursor-pointer" aria-label="Toggle menu">
              {mobileNav ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileNav && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="lg:hidden border-t border-white/[0.06] glass-strong overflow-hidden">
              <div className="px-5 py-5 flex flex-col gap-1">
                {navLinks.map(l => (
                  <button key={l.href} onClick={() => scrollTo(l.href)} className="text-left px-3 py-3 rounded-lg text-[15px] text-[#cfd6e6] hover:bg-white/[0.05] bg-transparent border-none cursor-pointer">
                    {l.label}
                  </button>
                ))}
                <div className="h-px bg-white/[0.06] my-2" />
                <button onClick={() => go(onLogin)} className="text-left px-3 py-3 rounded-lg text-[15px] text-[#cfd6e6] hover:bg-white/[0.05] bg-transparent border-none cursor-pointer">Sign in</button>
                <button onClick={() => go(onGetStarted)} className="btn-primary mt-2 justify-center">Get started <ArrowRight size={16} /></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ==================== HERO ==================== */}
      <section ref={heroRef} id="top" className="relative min-h-[100vh] pt-28 md:pt-32 pb-10 overflow-hidden noise">
        {/* background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[55vw] h-[55vw] max-w-[800px] max-h-[800px] rounded-full bg-violet-600/20 blur-[120px] animate-pulse-glow" />
          <div className="absolute top-[20%] right-[-5%] w-[40vw] h-[40vw] max-w-[600px] max-h-[600px] rounded-full bg-indigo-500/15 blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[30%] w-[35vw] h-[35vw] max-w-[500px] max-h-[500px] rounded-full bg-cyan-400/10 blur-[120px]" />
          {/* grid */}
          <div className="absolute inset-0 opacity-[0.35]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)', backgroundSize: '72px 72px' }} />
          {/* orbital rings */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] max-w-[120vw] max-h-[120vw] hide-mobile">
            <div className="absolute inset-0 rounded-full border border-white/[0.04] animate-spin-slow" />
            <div className="absolute inset-[12%] rounded-full border border-violet-400/[0.06] animate-spin-reverse" />
            <div className="absolute inset-[26%] rounded-full border border-white/[0.035]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_16px_rgba(167,139,250,0.9)]" />
            <div className="absolute bottom-[12%] right-[8%] w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(103,232,249,0.9)]" />
          </div>
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center min-h-[calc(100vh-140px)]">
            <div className="pt-6 lg:pt-0">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full glass mb-8">
                <span className="relative flex w-2 h-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <span className="text-[12px] font-medium text-[#cfd7ea] tracking-wide">One workspace. A whole team of AI agents.</span>
              </motion.div>

              <motion.h1 initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.08, ease }} className="font-display text-[44px] sm:text-[56px] lg:text-[68px] xl:text-[74px] font-[800] leading-[1.04] tracking-[-0.035em] text-white">
                Your AI team,
                <span className="block gradient-text">in one workspace.</span>
              </motion.h1>

              <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.18, ease }} className="mt-7 text-[17px] sm:text-[19px] leading-[1.8] text-[#9aa6bd] max-w-[560px]">
                Multi Agent AI brings specialized agents together — to chat, write code, search the web, craft documents, and generate images. You ask. The right agent delivers.
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.28, ease }} className="mt-10 flex flex-wrap items-center gap-4">
                <button onClick={onGetStarted} className="btn-primary">
                  Start creating <ArrowRight size={17} />
                </button>
                <button onClick={() => scrollTo('#agents')} className="btn-secondary">
                  <Play size={16} className="text-violet-300" />
                  See the agents
                </button>
              </motion.div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.5 }} className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 text-[13px] text-[#8491a8]">
                <span className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-violet-400" />7 specialized agents</span>
                <span className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-violet-400" />Editable live preview</span>
                <span className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-violet-400" />PDF & image understanding</span>
              </motion.div>
            </div>

            <div className="relative lg:pl-4">
              <HeroMock />
            </div>
          </div>
        </motion.div>

        {/* scroll hint */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 1 }} className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 text-[#6b7a93]">
          <span className="text-[10px] tracking-[0.25em] uppercase font-medium">Scroll</span>
          <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
            <ChevronDown size={16} />
          </motion.span>
        </motion.div>
      </section>

      {/* ==================== TRUST / CAPABILITY STRIP ==================== */}
      <section className="relative py-10 border-y border-white/[0.06] bg-[#0a0d14]/60">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <p className="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#6f7c93] shrink-0">Built to handle</p>
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {[
                { icon: MessageSquare, label: 'Conversations & research' },
                { icon: Code2, label: 'Full project generation' },
                { icon: FileText, label: 'PDFs & presentations' },
                { icon: ImageIcon, label: 'Image creation' },
                { icon: ScanSearch, label: 'File & image analysis' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2.5 text-[14px] text-[#aab4c8]">
                  <Icon size={15} className="text-violet-400/90" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FEATURES BENTO ==================== */}
      <section id="features" className="relative py-24 md:py-32 noise">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-violet-600/10 blur-[120px]" />
        </div>
        <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="section-label">Why it feels different</span>
              <h2 className="font-display mt-6 text-[36px] sm:text-[46px] md:text-[54px] font-[750] leading-[1.1] tracking-[-0.03em] text-white">
                Not one chatbot.
                <span className="block text-[#9aa6bd]">A team that knows its craft.</span>
              </h2>
              <p className="mt-6 text-[17px] leading-[1.8] text-[#9aa6bd] max-w-[640px]">
                Every task gets the specialist it deserves. Multi Agent AI routes your request to the right agent, keeps your context, and gives you work you can actually use.
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CAPABILITIES.map((c, i) => {
              const Icon = c.icon
              return (
                <Reveal key={c.title} delay={i * 0.06}>
                  <div className="feature-card h-full group">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110" style={{ background: `${c.accent}18`, border: `1px solid ${c.accent}30` }}>
                      <Icon size={20} style={{ color: c.accent }} />
                    </div>
                    <h3 className="font-display text-[20px] font-semibold text-white tracking-tight mb-3">{c.title}</h3>
                    <p className="text-[14px] leading-[1.8] text-[#97a3b9]">{c.desc}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ==================== AGENTS SHOWCASE ==================== */}
      <section id="agents" className="relative py-24 md:py-32 bg-[#0a0d15] border-y border-white/[0.05] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[900px] h-[500px] bg-violet-600/10 blur-[140px] rounded-full" />
        </div>
        <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
          <Reveal className="text-center max-w-3xl mx-auto">
            <span className="section-label justify-center before:hidden after:content-[''] after:w-[28px] after:h-px after:bg-gradient-to-l after:from-violet-500 after:to-transparent">
              Meet the agents
            </span>
            <h2 className="font-display mt-6 text-[36px] sm:text-[46px] md:text-[54px] font-[750] leading-[1.1] tracking-[-0.03em] text-white">
              Seven specialists.
              <span className="block gradient-text-warm">One natural conversation.</span>
            </h2>
            <p className="mt-6 text-[17px] leading-[1.8] text-[#9aa6bd]">
              Pick an agent yourself, or let Auto mode decide. Either way, you get the right kind of help — without switching tools.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-12 flex flex-wrap justify-center gap-2.5">
            {AGENTS.map(a => (
              <AgentPill key={a.id} icon={a.icon} label={a.label} color={a.color} active={activeAgent === a.id} onClick={() => setActiveAgent(a.id)} />
            ))}
          </Reveal>

          <div className="mt-12 grid lg:grid-cols-2 gap-8 items-stretch">
            <Reveal delay={0.1} className="bento-card p-8 md:p-10 flex flex-col justify-center min-h-[320px]">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: `${activeAgentData.color}18`, border: `1px solid ${activeAgentData.color}30` }}>
                  {React.createElement(activeAgentData.icon, { size: 26, style: { color: activeAgentData.color } })}
                </div>
                <div>
                  <p className="text-[12px] font-semibold tracking-[0.16em] uppercase" style={{ color: activeAgentData.color }}>Agent</p>
                  <h3 className="font-display text-[28px] font-semibold text-white tracking-tight">{activeAgentData.label}</h3>
                </div>
              </div>
              <p className="text-[17px] leading-[1.9] text-[#a8b3c9] max-w-[480px]">{activeAgentData.desc}</p>
              <div className="mt-8 flex items-center gap-3 text-[13px] text-[#7f8ca3]">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.07]">
                  <Zap size={12} className="text-violet-400" /> Available in Auto mode
                </span>
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.07]">
                  <MousePointerClick size={12} className="text-violet-400" /> Or pick manually
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.18} className="bento-card p-6 md:p-8 relative overflow-hidden min-h-[320px]">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-[80px] pointer-events-none" style={{ background: `${activeAgentData.color}18` }} />
              <div className="relative h-full flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[12px] font-medium text-[#7f8ca3]">What it feels like</span>
                  <span className="text-[11px] px-2.5 py-1 rounded-full border" style={{ color: activeAgentData.color, borderColor: `${activeAgentData.color}35`, background: `${activeAgentData.color}10` }}>{activeAgentData.label} agent</span>
                </div>

                <div className="flex-1 flex flex-col gap-4 justify-center">
                  <div className="self-end max-w-[85%] px-4 py-3 rounded-2xl rounded-tr-sm bg-gradient-to-br from-indigo-500/90 to-violet-600/90 text-[13px] leading-relaxed text-white shadow-lg">
                    {activeAgent === 'coding' && 'Build a modern portfolio website with smooth animations.'}
                    {activeAgent === 'chat' && 'Explain how microservices talk to each other, simply.'}
                    {activeAgent === 'search' && 'What are the biggest AI developments this week?'}
                    {activeAgent === 'pdf' && 'Turn my project notes into a clean, shareable PDF.'}
                    {activeAgent === 'ppt' && 'Create a pitch deck outline for a productivity app.'}
                    {activeAgent === 'vision' && 'Generate a cinematic poster of a futuristic city at dusk.'}
                    {activeAgent === 'analyze' && 'Summarize the key points from this document I uploaded.'}
                  </div>
                  <div className="flex gap-3">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `${activeAgentData.color}20`, border: `1px solid ${activeAgentData.color}30` }}>
                      {React.createElement(activeAgentData.icon, { size: 13, style: { color: activeAgentData.color } })}
                    </div>
                    <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white/[0.05] border border-white/[0.07] text-[13px] leading-relaxed text-[#c9d2e3] max-w-[85%]">
                      {activeAgent === 'coding' && <><span className="text-[#d7dff0]">Done — your portfolio is ready.</span> I generated a responsive layout with animations, a projects grid, and a contact section. Open the live preview to see it in action.</>}
                      {activeAgent === 'chat' && <><span className="text-[#d7dff0]">Think of it like a team of specialists.</span> Each service owns one job and they talk through clear APIs — so one can change without breaking the others.</>}
                      {activeAgent === 'search' && <><span className="text-[#d7dff0]">Here’s what’s current.</span> I pulled fresh sources from the web and summarized the key developments, with links you can verify.</>}
                      {activeAgent === 'pdf' && <><span className="text-[#d7dff0]">Your PDF is ready.</span> I structured your notes into a clean document with clear headings and a summary — ready to download.</>}
                      {activeAgent === 'ppt' && <><span className="text-[#d7dff0]">Your presentation is set.</span> I built a structured deck with a clear story arc, slide titles, and speaker-ready points.</>}
                      {activeAgent === 'vision' && <><span className="text-[#d7dff0]">Here’s your image.</span> I crafted a detailed cinematic prompt and generated a high-quality visual — ready to view and download.</>}
                      {activeAgent === 'analyze' && <><span className="text-[#d7dff0]">I’ve read your document.</span> Here are the main takeaways, the important details, and a quick summary you can act on.</>}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-white/[0.06] flex items-center gap-3 text-[11px] text-[#6f7c93]">
                  <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Routed to the right specialist</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ==================== PRODUCT SHOWCASE ==================== */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <Reveal>
              <div>
                <span className="section-label">Built for real output</span>
                <h2 className="font-display mt-6 text-[36px] sm:text-[46px] font-[750] leading-[1.1] tracking-[-0.03em] text-white">
                  More than an answer.
                  <span className="block text-[#9aa6bd]">Work you can ship.</span>
                </h2>
                <p className="mt-6 text-[17px] leading-[1.8] text-[#9aa6bd] max-w-[540px]">
                  Multi Agent AI doesn’t stop at text. It generates projects you can preview, documents you can download, images you can use, and answers grounded in what’s current.
                </p>

                <div className="mt-10 space-y-5">
                  {[
                    { icon: PanelRight, title: 'Editable code & live preview', desc: 'Generated projects open in an editor you can actually edit — change HTML, CSS, or JS and watch the preview update in real time.', color: '#60a5fa' },
                    { icon: FileText, title: 'Documents & presentations', desc: 'Ask for a PDF or a PPT and get a ready-to-download file, created right inside the conversation.', color: '#f472b6' },
                    { icon: Download, title: 'Images you can keep', desc: 'Vision generations come back as downloadable visuals, so your ideas don’t stay stuck in the chat.', color: '#22d3ee' },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <div key={item.title} className="flex gap-4">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5" style={{ background: `${item.color}14`, border: `1px solid ${item.color}28` }}>
                          <Icon size={18} style={{ color: item.color }} />
                        </div>
                        <div>
                          <h3 className="font-display text-[16px] font-semibold text-[#eef2fb] mb-1.5">{item.title}</h3>
                          <p className="text-[14px] leading-[1.75] text-[#95a2b8]">{item.desc}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <GeneratedProjectDemo />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS ==================== */}
      <section id="how-it-works" className="relative py-24 md:py-32 bg-[#0a0d15] border-y border-white/[0.05]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <span className="section-label">How it works</span>
            <h2 className="font-display mt-6 text-[36px] sm:text-[46px] md:text-[54px] font-[750] leading-[1.1] tracking-[-0.03em] text-white">
              Simple on the surface.
              <span className="block text-[#9aa6bd]">Smart underneath.</span>
            </h2>
            <p className="mt-6 text-[17px] leading-[1.8] text-[#9aa6bd] max-w-[620px]">
              You don’t need to learn a complex workflow. Ask for what you want — the platform handles the routing, the tools, and the output.
            </p>
          </Reveal>

          <div className="mt-14 grid md:grid-cols-3 gap-6">
            {STEPS.map((s, i) => {
              const Icon = s.icon
              return (
                <Reveal key={s.num} delay={i * 0.1}>
                  <div className="relative h-full p-7 rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.035] to-transparent hover:border-violet-500/25 transition-colors duration-300">
                    <div className="flex items-start justify-between mb-8">
                      <div className="w-12 h-12 rounded-xl bg-violet-500/12 border border-violet-500/25 flex items-center justify-center">
                        <Icon size={22} className="text-violet-300" />
                      </div>
                      <span className="font-display text-[42px] font-[800] leading-none text-white/[0.06]">{s.num}</span>
                    </div>
                    <h3 className="font-display text-[22px] font-semibold text-white tracking-tight mb-3">{s.title}</h3>
                    <p className="text-[14px] leading-[1.8] text-[#97a3b9]">{s.desc}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ==================== USE CASES / BENEFITS ==================== */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-0 left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-[130px]" />
        </div>
        <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-start">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <span className="section-label">Made for builders</span>
                <h2 className="font-display mt-6 text-[36px] sm:text-[46px] font-[750] leading-[1.1] tracking-[-0.03em] text-white">
                  One place for the work
                  <span className="block gradient-text-warm">you actually do.</span>
                </h2>
                <p className="mt-6 text-[17px] leading-[1.8] text-[#9aa6bd] max-w-[520px]">
                  Whether you’re exploring an idea, shipping a feature, or making sense of a file — Multi Agent AI keeps the whole flow in one calm workspace.
                </p>
                <div className="mt-10">
                  <button onClick={onGetStarted} className="btn-primary">
                    Try it yourself <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-4">
              {[
                { icon: Terminal, title: 'Build & prototype faster', desc: 'Describe what you need and get working code with a live preview — perfect for landing pages, tools, and quick ideas.', color: '#60a5fa' },
                { icon: Globe, title: 'Research with confidence', desc: 'Use the search agent for up-to-date information instead of relying on guesswork.', color: '#34d399' },
                { icon: FileSearch, title: 'Make sense of documents', desc: 'Upload a PDF or image and get clear answers, summaries, and insights from your own content.', color: '#f472b6' },
                { icon: Wand2, title: 'Create visuals & decks', desc: 'Generate images and presentations from a simple prompt when words alone aren’t enough.', color: '#fb923c' },
              ].map((u, i) => {
                const Icon = u.icon
                return (
                  <Reveal key={u.title} delay={i * 0.06}>
                    <div className="flex gap-4 p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.035] hover:border-white/[0.1] transition-all duration-300">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${u.color}14`, border: `1px solid ${u.color}28` }}>
                        <Icon size={20} style={{ color: u.color }} />
                      </div>
                      <div>
                        <h3 className="font-display text-[17px] font-semibold text-[#eef2fb] mb-1.5">{u.title}</h3>
                        <p className="text-[14px] leading-[1.75] text-[#95a2b8]">{u.desc}</p>
                      </div>
                    </div>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== PRICING ==================== */}
      <section id="pricing" className="relative py-24 md:py-32 bg-[#0a0d15] border-y border-white/[0.05] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-violet-600/10 blur-[140px] rounded-full" />
        </div>
        <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
          <Reveal className="text-center max-w-2xl mx-auto">
            <span className="section-label justify-center before:hidden after:content-[''] after:w-[28px] after:h-px after:bg-gradient-to-l after:from-violet-500 after:to-transparent">Simple pricing</span>
            <h2 className="font-display mt-6 text-[36px] sm:text-[46px] md:text-[54px] font-[750] leading-[1.1] tracking-[-0.03em] text-white">
              Start free.
              <span className="block text-[#9aa6bd]">Upgrade when you need more.</span>
            </h2>
            <p className="mt-6 text-[17px] leading-[1.8] text-[#9aa6bd]">
              Clear plans, real credits. No confusing tiers — just pick the level that matches how much you create.
            </p>
          </Reveal>

          <div className="mt-14 grid md:grid-cols-3 gap-6 max-w-[1100px] mx-auto">
            {/* Free */}
            <Reveal delay={0.02}>
              <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.025] p-7 flex flex-col">
                <div className="mb-6">
                  <p className="text-[13px] font-semibold tracking-[0.12em] uppercase text-[#8f9aaf] mb-3">Free</p>
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-[44px] font-[800] text-white">₹0</span>
                    <span className="text-[#7f8ca3] text-[14px]">/ forever</span>
                  </div>
                  <p className="mt-3 text-[14px] text-[#97a3b9] leading-relaxed">Everything you need to explore the workspace.</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] mb-6">
                  <Zap size={15} className="text-violet-400" />
                  <span className="text-[14px] text-[#d7dcea]"><span className="font-semibold text-white">100</span> credits included</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {['Access to all agents', 'Chat, code, search & vision', 'PDF & image uploads', 'Conversation history', 'Google sign-in'].map(f => (
                    <li key={f} className="flex items-start gap-3 text-[14px] text-[#aab4c8]">
                      <Check size={16} className="text-violet-400 mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button onClick={onGetStarted} className="btn-secondary w-full justify-center">Start for free</button>
              </div>
            </Reveal>

            {/* Starter */}
            <Reveal delay={0.08}>
              <div className="h-full rounded-2xl border border-violet-500/35 bg-gradient-to-b from-violet-500/[0.10] to-white/[0.02] p-7 flex flex-col relative shadow-[0_20px_60px_rgba(124,92,255,0.18)]">
                <div className="absolute -top-3 left-7">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500 text-white text-[11px] font-semibold tracking-wide shadow-lg shadow-violet-500/30">
                    <Star size={10} fill="currentColor" /> Popular
                  </span>
                </div>
                <div className="mb-6">
                  <p className="text-[13px] font-semibold tracking-[0.12em] uppercase text-[#c4b5fd] mb-3">Starter</p>
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-[44px] font-[800] text-white">₹199</span>
                    <span className="text-[#9aa6bd] text-[14px]">/ month</span>
                  </div>
                  <p className="mt-3 text-[14px] text-[#aab4c8] leading-relaxed">For regular creators who want more room.</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20 mb-6">
                  <Zap size={15} className="text-violet-300" />
                  <span className="text-[14px] text-[#e6e1ff]"><span className="font-semibold text-white">500</span> credits included</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {['Everything in Free', '5× more credits', 'Great for daily projects', 'Code, docs & image generation', 'Upgrade anytime from workspace'].map(f => (
                    <li key={f} className="flex items-start gap-3 text-[14px] text-[#cfd6e6]">
                      <Check size={16} className="text-violet-300 mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button onClick={onGetStarted} className="btn-primary w-full justify-center">Get Starter</button>
              </div>
            </Reveal>

            {/* Pro */}
            <Reveal delay={0.14}>
              <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.025] p-7 flex flex-col">
                <div className="mb-6">
                  <p className="text-[13px] font-semibold tracking-[0.12em] uppercase text-[#8f9aaf] mb-3">Pro</p>
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-[44px] font-[800] text-white">₹499</span>
                    <span className="text-[#7f8ca3] text-[14px]">/ month</span>
                  </div>
                  <p className="mt-3 text-[14px] text-[#97a3b9] leading-relaxed">For power users building every day.</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] mb-6">
                  <Zap size={15} className="text-violet-400" />
                  <span className="text-[14px] text-[#d7dcea]"><span className="font-semibold text-white">1000</span> credits included</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {['Everything in Starter', '10× the free credits', 'Built for heavy daily use', 'Big projects, more generations', 'Priority room to create'].map(f => (
                    <li key={f} className="flex items-start gap-3 text-[14px] text-[#aab4c8]">
                      <Check size={16} className="text-violet-400 mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button onClick={onGetStarted} className="btn-secondary w-full justify-center">Go Pro</button>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[13px] text-[#7f8ca3]">
            <span className="flex items-center gap-2"><CreditCard size={14} className="text-violet-400" /> Secure checkout with Razorpay</span>
            <span className="flex items-center gap-2"><Lock size={14} className="text-violet-400" /> Google sign-in</span>
            <span className="flex items-center gap-2"><Gauge size={14} className="text-violet-400" /> Credits tracked in your workspace</span>
          </Reveal>
        </div>
      </section>

      {/* ==================== FAQ ==================== */}
      <section id="faq" className="relative py-24 md:py-32">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid lg:grid-cols-12 gap-12">
            <Reveal className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <span className="section-label">Questions & answers</span>
                <h2 className="font-display mt-6 text-[36px] sm:text-[44px] font-[750] leading-[1.1] tracking-[-0.03em] text-white">
                  A few good things
                  <span className="block text-[#9aa6bd]">to know.</span>
                </h2>
                <p className="mt-6 text-[16px] leading-[1.8] text-[#9aa6bd] max-w-[360px]">
                  The essentials, upfront. If you’re curious about anything else, the best way to learn is to try it.
                </p>
                <button onClick={onGetStarted} className="mt-8 inline-flex items-center gap-2 text-[14px] font-medium text-violet-300 hover:text-violet-200 transition-colors bg-transparent border-none cursor-pointer">
                  Start a conversation <ArrowUpRight size={15} />
                </button>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-8" delay={0.08}>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-6 md:px-8">
                {FAQS.map((f, i) => (
                  <FaqItem key={i} q={f.q} a={f.a} isOpen={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? -1 : i)} />
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ==================== FINAL CTA ==================== */}
      <section className="relative py-20 md:py-28 px-5 sm:px-8">
        <div className="mx-auto max-w-[1280px]">
          <Reveal>
            <div className="relative overflow-hidden rounded-[28px] border border-violet-400/20 bg-gradient-to-br from-[#1a1430] via-[#121326] to-[#0f1726] px-8 py-16 md:px-16 md:py-20 text-center">
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-violet-500/20 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-20%] right-[-5%] w-[400px] h-[400px] bg-cyan-400/10 blur-[120px] rounded-full" />
                <div className="absolute inset-0 opacity-[0.25]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
              </div>
              <div className="relative">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.06] border border-white/[0.1] text-[12px] font-medium text-[#d7dcea] mb-8">
                  <Sparkles size={13} className="text-violet-300" />
                  Your AI workspace is ready
                </span>
                <h2 className="font-display text-[38px] sm:text-[50px] md:text-[60px] font-[800] leading-[1.08] tracking-[-0.035em] text-white max-w-4xl mx-auto">
                  Bring your ideas.
                  <span className="block gradient-text">We’ll bring the agents.</span>
                </h2>
                <p className="mt-7 text-[17px] md:text-[19px] leading-[1.8] text-[#aab4c8] max-w-2xl mx-auto">
                  One workspace for chat, code, search, documents, and images. Start free and see what a team of AI agents can do for you.
                </p>
                <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                  <button onClick={onGetStarted} className="btn-primary !px-8 !py-4 text-[16px]">
                    Get started free <ArrowRight size={18} />
                  </button>
                  <button onClick={() => scrollTo('#features')} className="btn-secondary !px-8 !py-4 text-[16px]">
                    Explore features
                  </button>
                </div>
                <p className="mt-6 text-[13px] text-[#7f8ca3]">Free plan · 100 credits · Sign in with Google</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="border-t border-white/[0.07] bg-[#06080d]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-14">
          <div className="grid md:grid-cols-12 gap-10">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-[0_8px_24px_rgba(124,92,255,0.35)]">
                  <Zap size={18} className="text-white" />
                </div>
                <span className="font-display font-700 text-[18px] tracking-tight text-white">Multi Agent <span className="text-[#a78bfa]">AI</span></span>
              </div>
              <p className="mt-5 text-[14px] leading-[1.8] text-[#8a95a8] max-w-[340px]">
                A multi-agent AI workspace that helps you chat, code, search, create documents, and generate images — all in one place.
              </p>
              <div className="mt-6 flex items-center gap-2 text-[12px] text-[#6f7c93]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                All systems running
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="text-[12px] font-semibold tracking-[0.16em] uppercase text-[#8f9aaf] mb-4">Product</p>
              <ul className="space-y-3">
                {[
                  { label: 'Features', href: '#features' },
                  { label: 'Agents', href: '#agents' },
                  { label: 'How it works', href: '#how-it-works' },
                  { label: 'Pricing', href: '#pricing' },
                  { label: 'FAQ', href: '#faq' },
                ].map(l => (
                  <li key={l.href}>
                    <button onClick={() => scrollTo(l.href)} className="text-[14px] text-[#8f9aaf] hover:text-[#e6eaf3] transition-colors bg-transparent border-none cursor-pointer p-0">
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="text-[12px] font-semibold tracking-[0.16em] uppercase text-[#8f9aaf] mb-4">Get started</p>
              <p className="text-[14px] leading-[1.8] text-[#8f9aaf] mb-5 max-w-[280px]">
                Sign in with Google and start creating with 100 free credits.
              </p>
              <button onClick={onGetStarted} className="inline-flex items-center gap-2 text-[14px] font-semibold text-white bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] px-4 py-2.5 rounded-lg transition-all cursor-pointer">
                Open workspace <ArrowRight size={14} className="text-violet-300" />
              </button>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-[13px] text-[#6b778d]">© {new Date().getFullYear()} Multi Agent AI. All rights reserved.</p>
            <p className="text-[13px] text-[#6b778d]">Built for people who make things.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
