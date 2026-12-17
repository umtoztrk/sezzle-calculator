import { useEffect, useState } from 'react'
import { Check, CircleAlert, Copy } from 'lucide-react'
import { validNumber } from './api'

type Feedback = { value: string; success: boolean }

export default function CopyButton({ value, busy }: { value: string; busy: boolean }) {
  const [feedback, setFeedback] = useState<Feedback>()
  const disabled = busy || !validNumber(value)
  const outcome = feedback?.value === value ? feedback : undefined
  const Icon = !outcome ? Copy : outcome.success ? Check : CircleAlert

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(undefined), 1500)
    return () => window.clearTimeout(timer)
  }, [feedback])

  async function copy() {
    if (disabled) return
    try {
      await navigator.clipboard.writeText(value)
      setFeedback({ value, success: true })
    } catch {
      setFeedback({ value, success: false })
    }
  }

  return (
    <>
      <button
        type="button"
        className="copy"
        aria-label="Copy result"
        aria-disabled={disabled}
        data-busy={busy}
        onClick={(event) => {
          if (event.detail) event.currentTarget.blur()
          void copy()
        }}
      >
        <Icon size={16} />
      </button>
      <span role="status" className="sr-only">
        {outcome && (outcome.success ? 'Result copied' : "Couldn't copy the result")}
      </span>
    </>
  )
}
