export type Operation = 'add' | 'subtract' | 'multiply' | 'divide' | 'power' | 'sqrt' | 'percentage'

export function validNumber(input: string) {
  const value = Number(input)
  return (
    /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(input.trim()) &&
    Number.isFinite(value) &&
    // A nonzero significand that parsed as zero underflowed.
    (value !== 0 || !/[1-9]/.test(input.split(/e/i)[0]))
  )
}

export async function calculate(operation: Operation, a: string, b: string, signal: AbortSignal) {
  const res = await fetch('/api/v1/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      operation,
      a: Number(a),
      b: operation === 'sqrt' ? undefined : Number(b),
    }),
    signal,
  })
  const data = await res.json()
  if (!res.ok && typeof data?.error?.message === 'string') return { error: data.error.message }
  if (!res.ok || !Number.isFinite(data?.result)) throw new Error('Unexpected response')
  return { result: String(data.result) }
}
