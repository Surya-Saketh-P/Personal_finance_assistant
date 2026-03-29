function isPdf(file) {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
}

function isTextFile(file) {
  const n = file.name.toLowerCase()
  return file.type.startsWith('text/') || n.endsWith('.txt') || n.endsWith('.text')
}

async function extractPdfText(file) {
  const pdfjs = await import('pdfjs-dist')
  const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default

  const buf = await file.arrayBuffer()
  const pdf = await pdfjs.getDocument({ data: buf }).promise
  const parts = []
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p)
    const content = await page.getTextContent()
    const line = content.items.map((item) => ('str' in item ? item.str : '')).join(' ')
    parts.push(line)
  }
  return parts.join('\n\n').trim()
}

export async function extractFileText(file) {
  if (isPdf(file)) {
    return extractPdfText(file)
  }

  if (isTextFile(file)) {
    return file.text()
  }

  throw new Error('Unsupported file type. Use plain text or PDF.')
}
