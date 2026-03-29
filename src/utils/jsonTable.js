function serializeCell(v) {
  if (v === undefined) return ''
  if (v === null) return 'null'
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

export function jsonToTableModel(data) {
  if (data === null || data === undefined) {
    return {
      shape: { kind: 'primitive' },
      model: { columns: ['value'], rows: [['']] },
    }
  }

  if (typeof data === 'object' && !Array.isArray(data)) {
    const o = data
    return {
      shape: { kind: 'keyValue' },
      model: {
        columns: ['key', 'value'],
        rows: Object.entries(o).map(([k, v]) => [k, serializeCell(v)]),
      },
    }
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return {
        shape: { kind: 'arrayOfPrimitives' },
        model: { columns: ['value'], rows: [] },
      }
    }
    const first = data[0]
    if (typeof first === 'object' && first !== null && !Array.isArray(first)) {
      const keys = new Set()
      for (const row of data) {
        if (typeof row === 'object' && row !== null && !Array.isArray(row)) {
          Object.keys(row).forEach((k) => keys.add(k))
        }
      }
      const columns = [...keys].sort()
      const rows = data.map((row) => {
        if (typeof row === 'object' && row !== null && !Array.isArray(row)) {
          const r = row
          return columns.map((c) => serializeCell(r[c]))
        }
        return columns.map(() => '')
      })
      return {
        shape: { kind: 'arrayOfObjects', columns },
        model: { columns, rows },
      }
    }
    return {
      shape: { kind: 'arrayOfPrimitives' },
      model: {
        columns: ['value'],
        rows: data.map((v) => [serializeCell(v)]),
      },
    }
  }

  return {
    shape: { kind: 'primitive' },
    model: { columns: ['value'], rows: [[serializeCell(data)]] },
  }
}

function parseCell(s) {
  const t = s.trim()
  if (t === '') return ''
  if (t === 'null') return null
  if (t === 'true') return true
  if (t === 'false') return false
  if (t.startsWith('{') || t.startsWith('[')) {
    try {
      return JSON.parse(t)
    } catch {
      return s
    }
  }
  const n = Number(t)
  if (!Number.isNaN(n) && Number.isFinite(n) && t === String(n)) return n
  return s
}

export function tableModelToJson(shape, model) {
  const { rows } = model

  switch (shape.kind) {
    case 'primitive': {
      const v = rows[0]?.[0] ?? ''
      return parseCell(v)
    }
    case 'keyValue': {
      const o = {}
      for (const row of rows) {
        const k = row[0]?.trim() ?? ''
        if (!k) continue
        o[k] = parseCell(row[1] ?? '')
      }
      return o
    }
    case 'arrayOfPrimitives':
      return rows.map((row) => parseCell(row[0] ?? ''))
    case 'arrayOfObjects':
      return rows.map((row) => {
        const obj = {}
        shape.columns.forEach((col, i) => {
          obj[col] = parseCell(row[i] ?? '')
        })
        return obj
      })
    default:
      return null
  }
}
