import { useCallback, useRef, useState } from 'react'
import { extractFileText } from '../utils/extractFileText.js'
import { jsonToTableModel, tableModelToJson } from '../utils/jsonTable.js'
import EditableJsonTable from './EditableJsonTable.jsx'

const INGEST_URL = '/api/ingest'

export default function FileIngestUpload() {
  const fileInputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [shape, setShape] = useState(null)
  const [tableModel, setTableModel] = useState(null)
  const [copyDone, setCopyDone] = useState(false)

  const processFile = useCallback(async (file) => {
    setError(null)
    setCopyDone(false)
    setBusy(true)
    try {
      const content = await extractFileText(file)
      const res = await fetch(INGEST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, filename: file.name }),
      })

      const text = await res.text()
      let data
      try {
        data = text ? JSON.parse(text) : null
      } catch {
        if (!res.ok) {
          throw new Error(text || `Request failed (${res.status})`)
        }
        throw new Error('Response was not valid JSON')
      }

      if (!res.ok) {
        const msg =
          typeof data === 'object' && data !== null && 'message' in data
            ? String(data.message)
            : `Request failed (${res.status})`
        throw new Error(msg)
      }

      const parsed = jsonToTableModel(data)
      setShape(parsed.shape)
      setTableModel(parsed.model)
    } catch (e) {
      setShape(null)
      setTableModel(null)
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }, [])

  const onDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) void processFile(f)
  }

  const onInputChange = (e) => {
    const f = e.target.files?.[0]
    if (f) void processFile(f)
    e.target.value = ''
  }

  const copyEditedJson = async () => {
    if (!shape || !tableModel) return
    const json = tableModelToJson(shape, tableModel)
    await navigator.clipboard.writeText(JSON.stringify(json, null, 2))
    setCopyDone(true)
    window.setTimeout(() => setCopyDone(false), 2000)
  }

  return (
    <div className="flex flex-col gap-8">
      <div
        className={`card-muted rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-300 sm:p-14 ${
          busy
            ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
            : 'hover:border-white/15 hover:bg-white/[0.03]'
        }`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] ring-1 ring-white/10">
          <svg
            className="h-8 w-8 text-emerald-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
            />
          </svg>
        </div>
        <p className="mt-6 text-base font-medium text-white">
          {busy ? 'Reading & ingesting…' : 'Drop a file here'}
        </p>
        <p className="mt-2 text-[14px] text-slate-500">
          Plain text (.txt) or PDF — content is read as text and sent to{' '}
          <code className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[12px] text-emerald-300/90">
            POST /api/ingest
          </code>
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,text/plain,application/pdf"
          className="sr-only"
          onChange={onInputChange}
          disabled={busy}
          aria-label="Choose text or PDF file"
        />
        <button
          type="button"
          className="btn-primary mt-8"
          disabled={busy}
          onClick={() => fileInputRef.current?.click()}
        >
          Choose file
        </button>
      </div>

      {error && (
        <div
          className="rounded-xl border border-rose-500/35 bg-rose-500/[0.08] px-4 py-3 text-[14px] text-rose-200"
          role="alert"
        >
          {error}
        </div>
      )}

      {tableModel && shape && (
        <div className="animate-fade-in-up space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Result</p>
              <h2 className="mt-1 text-lg font-semibold text-white">Ingest output</h2>
            </div>
            <button
              type="button"
              onClick={() => void copyEditedJson()}
              className="btn-secondary"
            >
              {copyDone ? 'Copied' : 'Copy edited JSON'}
            </button>
          </div>
          <p className="text-[13px] text-slate-500">
            Cells are editable. Copy exports the table back to JSON using the same structure as the
            response.
          </p>
          <EditableJsonTable model={tableModel} onChange={setTableModel} />
        </div>
      )}
    </div>
  )
}
