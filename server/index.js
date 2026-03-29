import express from 'express'
import OpenAI from 'openai'
import dotenv from 'dotenv'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: join(__dirname, '..', '.env') })

const PORT = Number(process.env.PORT) || 3000

const SYSTEM_PROMPT = `You extract financial transactions from raw text (bank statements, exports, pasted lines).

Return ONLY valid JSON with this exact shape (no markdown, no commentary):
{
  "transactions": [
    {
      "date": "<string>",
      "amount": <number>,
      "category": "<string>",
      "requires_review": <boolean>
    }
  ]
}

Rules:
- date: Prefer ISO 8601 (YYYY-MM-DD). If only month/year or ambiguous, keep a clear string and set requires_review to true.
- amount: Use negative numbers for debits/charges and positive for credits/deposits when the text implies direction. If unclear, use 0 and requires_review true.
- category: Short label (e.g. groceries, salary, transfer, fees).
- requires_review: true if date, amount, or payee is missing or ambiguous.

If there are no transactions, return { "transactions": [] }.`

const INSIGHTS_SYSTEM_PROMPT = `You are a concise financial education assistant (not a licensed advisor).

Given a stock or ETF name and an amount invested (USD), respond with exactly one key risk and one practical suggestion.

Return ONLY valid JSON (no markdown):
{
  "risk": "<one sentence, specific to this holding/amount>",
  "suggestion": "<one sentence, actionable next step or habit>"
}

Keep both under 220 characters. Avoid hype; note uncertainty and diversification where relevant.`

const app = express()
app.use(express.json({ limit: '15mb' }))

function parseJsonFromModelText(text) {
  const t = text.trim()
  const block = /^```(?:json)?\s*([\s\S]*?)```$/m.exec(t)
  const jsonStr = block ? block[1].trim() : t
  return JSON.parse(jsonStr)
}

function normalizeToTransactionArray(parsed) {
  if (Array.isArray(parsed)) return parsed
  if (
    parsed &&
    typeof parsed === 'object' &&
    Array.isArray(parsed.transactions)
  ) {
    return parsed.transactions
  }
  throw new Error('Model response must be a JSON array or { transactions: [] }')
}

app.post('/api/ingest', async (req, res) => {
  try {
    const content = req.body?.content
    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        message: 'Missing or invalid "content" (non-empty string required)',
      })
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        message: 'OPENAI_API_KEY is not set. Add it to your .env file.',
      })
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content:
            (req.body?.filename ? `Filename: ${req.body.filename}\n\n` : '') +
            content,
        },
      ],
    })

    const raw = completion.choices[0]?.message?.content
    if (!raw) {
      return res.status(502).json({ message: 'Empty response from model' })
    }

    let parsed
    try {
      parsed = parseJsonFromModelText(raw)
    } catch (e) {
      return res.status(502).json({
        message: `Could not parse model JSON: ${e instanceof Error ? e.message : String(e)}`,
      })
    }

    const transactions = normalizeToTransactionArray(parsed)
    res.json(transactions)
  } catch (e) {
    console.error(e)
    const msg = e instanceof Error ? e.message : 'Ingest failed'
    const status = msg.includes('API key') ? 401 : 500
    res.status(status).json({ message: msg })
  }
})

app.post('/api/insights', async (req, res) => {
  try {
    const stockName = req.body?.stockName
    const amountInvested = req.body?.amountInvested

    if (typeof stockName !== 'string' || !stockName.trim()) {
      return res.status(400).json({
        message: 'Missing or invalid "stockName" (non-empty string required)',
      })
    }

    if (
      typeof amountInvested !== 'number' ||
      !Number.isFinite(amountInvested) ||
      amountInvested < 0
    ) {
      return res.status(400).json({
        message: 'Missing or invalid "amountInvested" (non-negative number required)',
      })
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        message: 'OPENAI_API_KEY is not set. Add it to your .env file.',
      })
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.35,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: INSIGHTS_SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Stock / ETF: ${stockName.trim()}\nAmount invested (USD): ${amountInvested}`,
        },
      ],
    })

    const raw = completion.choices[0]?.message?.content
    if (!raw) {
      return res.status(502).json({ message: 'Empty response from model' })
    }

    let parsed
    try {
      parsed = parseJsonFromModelText(raw)
    } catch (e) {
      return res.status(502).json({
        message: `Could not parse model JSON: ${e instanceof Error ? e.message : String(e)}`,
      })
    }

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.risk !== 'string' ||
      typeof parsed.suggestion !== 'string'
    ) {
      return res.status(502).json({ message: 'Invalid insights shape from model' })
    }

    res.json({
      risk: parsed.risk.trim(),
      suggestion: parsed.suggestion.trim(),
    })
  } catch (e) {
    console.error(e)
    const msg = e instanceof Error ? e.message : 'Insights failed'
    const status = msg.includes('API key') ? 401 : 500
    res.status(status).json({ message: msg })
  }
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.listen(PORT, () => {
  console.log(`API listening on http://127.0.0.1:${PORT}`)
})
