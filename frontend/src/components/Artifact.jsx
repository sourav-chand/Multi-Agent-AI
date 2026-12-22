import { Check, Code2, Columns2, Copy, Eye, PanelRightClose, PanelRightOpen, Pencil, RotateCcw, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AnimatePresence, motion } from "motion/react"
import Editor from "@monaco-editor/react"
import { updateArtifactFile } from '../redux/messageSlice'

const getPreviewImageUrl = (query = "food") => {
  const normalized = String(query).toLowerCase()

  if (normalized.includes("pizza")) {
    return "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80"
  }

  if (normalized.includes("burger")) {
    return "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80"
  }

  if (normalized.includes("pasta")) {
    return "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=80"
  }

  if (normalized.includes("salad") || normalized.includes("healthy") || normalized.includes("veggie")) {
    return "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80"
  }

  return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80"
}

const cleanHtml = (html = "") => {
  return html
    // Remove external CSS & JS (they are injected inline into the preview document)
    .replace(/<link[^>]+href=["']style\.css["'][^>]*>/gi, "")
    .replace(/<script[^>]+src=["']script\.js["'][^>]*><\/script>/gi, "")

    // Replace placeholder URLs with stable Unsplash images so previews load reliably.
    .replace(
      /<img\s+([^>]*?)src=["']https?:\/\/(?:via\.placeholder\.com|placeholder\.com|placehold\.co|dummyimage\.com)[^"'\s>]*["']([^>]*?)>/gi,
      (match, beforeSrc, afterSrc) => {
        const fullTag = `${beforeSrc} ${afterSrc}`
        const altMatch = fullTag.match(/alt=["']([^"']+)["']/i)
        const query = altMatch ? altMatch[1] : "food"
        const dynamicSrc = getPreviewImageUrl(query)

        return `<img ${beforeSrc}src="${dynamicSrc}"${afterSrc}>`
      }
    )
}

const detectLanguage = (fileName = "") => {
  const name = fileName.toLowerCase()

  if (name.endsWith(".html")) return "html"
  if (name.endsWith(".css")) return "css"
  if (name.endsWith(".js")) return "javascript"
  if (name.endsWith(".jsx")) return "javascript"
  if (name.endsWith(".ts")) return "typescript"
  if (name.endsWith(".tsx")) return "typescript"
  if (name.endsWith(".json")) return "json"
  if (name.endsWith(".md")) return "markdown"
  if (name.endsWith(".py")) return "python"
  if (name.endsWith(".java")) return "java"
  if (name.endsWith(".cpp")) return "cpp"
  if (name.endsWith(".c")) return "c"
  if (name.endsWith(".sql")) return "sql"
  if (name.endsWith(".xml")) return "xml"
  if (name.endsWith(".yaml") || name.endsWith(".yml")) return "yaml"

  return "plaintext"
}

const Artifact = () => {
  const [collapsed, setCollapsed] = useState(false)
  const { artifacts } = useSelector(state => state.message)
  const dispatch = useDispatch()
  const [tab, setTab] = useState("code")
  const [activeFile, setActiveFile] = useState(0)
  const [copied, setCopied] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [panelWidth, setPanelWidth] = useState(400)
  const [isDragging, setIsDragging] = useState(false)
  const dragRef = useRef({ active: false, startX: 0, startWidth: 400 })

  const artifact = artifacts[0]
  const files = useMemo(() => artifact?.files || [], [artifact?.files])
  const fileIndex = Math.min(activeFile, Math.max(0, files.length - 1))
  const file = files[fileIndex]
  const htmlFile = files.find(f => f.name === "index.html")
  const cssFile = files.find(f => f.name === "style.css")
  const jsFile = files.find(f => f.name === "script.js")
  const canPreview = Boolean(htmlFile)
  const effectiveTab = !canPreview && tab !== "code" ? "code" : tab

  const isFileEdited = (f) =>
    f?.originalContent !== undefined && f.originalContent !== (f.content ?? "")

  const isFileModified = Boolean(file && isFileEdited(file))

  // Recomputed whenever the user edits HTML, CSS or JS, so the preview updates live.
  const previewDoc = useMemo(() => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <style>
    ${cssFile?.content || ""}
  </style>
</head>

<body>
  ${cleanHtml(htmlFile?.content || "")}

  <script>
    ${jsFile?.content || ""}
  </script>
</body>
</html>
`, [htmlFile?.content, cssFile?.content, jsFile?.content])

  const handleCodeChange = (value) => {
    if (!file?.name) return
    dispatch(updateArtifactFile({
      artifactIndex: 0,
      fileName: file.name,
      content: value ?? ""
    }))
  }

  const handleReset = () => {
    if (!file?.name || file.originalContent === undefined) return
    dispatch(updateArtifactFile({
      artifactIndex: 0,
      fileName: file.name,
      content: file.originalContent
    }))
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(file?.content || "")
    setCopied(true)
    setTimeout(() => {
      setCopied(false)
    }, 2000)
  }

  const handleResizeStart = (e) => {
    if (collapsed) return
    e.preventDefault()
    dragRef.current = { active: true, startX: e.clientX, startWidth: panelWidth }
    setIsDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'col-resize'
  }

  const handleResizeMove = (e) => {
    if (!dragRef.current.active) return
    const delta = dragRef.current.startX - e.clientX
    // Leave room for the 270px sidebar and at least 360px for the chat area.
    const maxWidth = Math.min(900, Math.max(280, window.innerWidth - 270 - 360))
    const next = Math.min(maxWidth, Math.max(280, dragRef.current.startWidth + delta))
    setPanelWidth(next)
  }

  const handleResizeEnd = (e) => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setIsDragging(false)
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    document.body.style.userSelect = ''
    document.body.style.cursor = ''
  }

  if (artifacts.length == 0) return null

  // Rendered as a function (not a nested component) so Monaco keeps focus while typing.
  const renderPanelContent = (onClose) => {
    const editorNode = (
      <Editor
        key={artifact?.id ?? "artifact"}
        theme='vs-dark'
        path={file?.name}
        language={detectLanguage(file?.name)}
        value={file?.content ?? ""}
        onChange={handleCodeChange}
        options={{
          readOnly: false,
          minimap: { enabled: false },
          fontSize: 13,
          wordWrap: "on",
          automaticLayout: true,
          scrollBeyondLastLine: false,
          padding: { top: 16 },
          lineNumbers: "on",
          renderLineHighlight: "line",
          tabSize: 2,
          smoothScrolling: true
        }}
      />
    )

    const previewNode = (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className='w-full h-full'
      >
        <iframe
          title='preview'
          srcDoc={previewDoc}
          sandbox='allow-scripts'
          className='w-full h-full bg-white'
        />
      </motion.div>
    )

    return (
      <>
        {!collapsed ? (
          <div className='flex flex-col h-full bg-[#0d0f14]'>
            <div className='h-14 px-4 border-b border-white/[0.06] flex items-center gap-3 shrink-0'>
              <button
                className='flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0'
                onClick={onClose || (() => setCollapsed(true))}
              >
                {onClose ? <X size={15} /> : <PanelRightClose size={16} />}
              </button>
              <div className='flex items-center gap-2 flex-1 min-w-0'>
                <div className='flex items-center justify-center w-6 h-6 rounded-md bg-indigo-500/10 border border-indigo-500/20 shrink-0'>
                  <Code2 className='text-indigo-400' size={12} />
                </div>
                <div className='text-[13px] font-medium text-slate-200 truncate'>{artifact?.title}</div>
              </div>

              <div className='flex items-center gap-1 shrink-0'>
                <span
                  title='You can edit this code'
                  className='hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-1 rounded-md'
                >
                  <Pencil size={10} /> Editable
                </span>
                {isFileModified && (
                  <button
                    onClick={handleReset}
                    title='Reset this file to the AI-generated version'
                    className='flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer'
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
                <button
                  onClick={handleCopy}
                  title='Copy current file'
                  className='flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] rounded-lg transition-colors duration-150 bg-transparent border-none cursor-pointer'
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>

              {canPreview && (
                <div className='flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg shrink-0'>
                  <button
                    onClick={() => setTab("code")}
                    title='Edit code'
                    className={`flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 cursor-pointer border-none ${effectiveTab === "code" ? "bg-indigo-500 text-white" : "bg-transparent text-slate-500 hover:text-slate-200"}`}
                  >
                    <Code2 size={11} />Code
                  </button>
                  <button
                    onClick={() => setTab("split")}
                    title='Edit code and see the live preview at the same time'
                    className={`flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 cursor-pointer border-none ${effectiveTab === "split" ? "bg-indigo-500 text-white" : "bg-transparent text-slate-500 hover:text-slate-200"}`}
                  >
                    <Columns2 size={11} />Split
                  </button>
                  <button
                    onClick={() => setTab("preview")}
                    title='Live preview'
                    className={`flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 cursor-pointer border-none ${effectiveTab === "preview" ? "bg-indigo-500 text-white" : "bg-transparent text-slate-500 hover:text-slate-200"}`}
                  >
                    <Eye size={11} />Preview
                  </button>
                </div>
              )}
            </div>

            {effectiveTab !== "preview" && (
              <div className='flex h-auto border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0'>
                {files.map((f, index) => (
                  <button
                    key={f.name}
                    onClick={() => setActiveFile(index)}
                    className={`flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 border-r border-white/[0.05] relative cursor-pointer bg-transparent ${fileIndex === index ? "text-indigo-400" : "text-slate-500 hover:text-slate-300"}`}
                  >
                    {f?.name}
                    {isFileEdited(f) && <span className='w-1.5 h-1.5 rounded-full bg-indigo-400' title='Edited' />}
                    {fileIndex === index && <div className='absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-500 rounded-t-full'></div>}
                  </button>
                ))}
              </div>
            )}

            <div className='flex-1 overflow-hidden'>
              {effectiveTab === "preview" ? previewNode : effectiveTab === "split" ? (
                <div className='flex flex-col w-full h-full'>
                  <div className='h-1/2 min-h-0 border-b border-white/[0.08]'>{editorNode}</div>
                  <div className='h-1/2 min-h-0'>{previewNode}</div>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className='w-full h-full'
                >
                  {editorNode}
                </motion.div>
              )}
            </div>
          </div>
        ) : (
          <div className='hidden lg:flex h-full border-1 border-white/[0.06] bg-[#0d0f14] flex-col items-center py-4 gap-3 shrink-0'>
            <button
              className='flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0'
              onClick={() => setCollapsed(false)}
            >
              <PanelRightOpen size={16} />
            </button>
            <div className='flex items-center gap-2 flex-1 min-w-0'>
              <div
                className='text-[10px] font-medium text-slate-600 tracking-widest uppercase whitespace-nowrap'
                style={{ writingMode: "vertical-lr", transform: "rotate(180deg)" }}
              >{artifact?.title}</div>
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className='lg:hidden fixed bottom-24 right-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] font-medium shadow-lg shadow-indigo-500/20 border-none cursor-pointer transition-colors duration-150'
      >
        <Code2 size={13} />
        Edit Code
      </button>

      <AnimatePresence>
        {mobileOpen && <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            className='fixed inset-0 z-50 bg-black/60 backdrop-blur-sm'
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className='lg:hidden fixed inset-y-0 right-0 z-50 w-[88vw] max-w-[420px] border-1 border-white/[0.06] overflow-hidden'
          >
            {renderPanelContent(() => setMobileOpen(false))}
          </motion.div>
        </>}
      </AnimatePresence>

      <div
        style={{ width: collapsed ? 48 : panelWidth }}
        className={`hidden lg:flex h-full border-l border-white/[0.06] bg-[#0d0f14] flex-col overflow-hidden shrink-0 relative ${isDragging ? '' : 'transition-[width] duration-200 ease-out'}`}
      >
        {!collapsed && (
          <div
            role='separator'
            aria-orientation='vertical'
            aria-label='Resize code editor panel'
            title='Drag to resize · double-click to reset'
            onPointerDown={handleResizeStart}
            onPointerMove={handleResizeMove}
            onPointerUp={handleResizeEnd}
            onPointerCancel={handleResizeEnd}
            onDoubleClick={() => setPanelWidth(400)}
            className={`absolute left-0 top-0 bottom-0 z-30 w-1.5 cursor-col-resize group ${isDragging ? 'bg-indigo-500/60' : 'hover:bg-indigo-500/40'}`}
          >
            <div
              className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-10 rounded-full transition-colors ${isDragging ? 'bg-indigo-400' : 'bg-white/[0.08] group-hover:bg-indigo-400/70'}`}
            />
          </div>
        )}
        {renderPanelContent()}
      </div>
    </>
  )
}

export default Artifact
