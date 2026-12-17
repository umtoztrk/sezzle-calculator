import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { Delete, Keyboard, X } from 'lucide-react'
import CopyButton from './CopyButton'
import { calculate } from './api'
import { format, initial, press, shortcuts } from './keypad'

const keys = [
  ['sqrt', '√x', 'Square root', 'aux'],
  ['square', 'x²', 'Square', 'aux'],
  ['^', 'xʸ', 'Power', 'aux'],
  ['%', '%', 'Percent', 'aux'],
  ['AC', 'AC', 'Clear all', 'utility clear'],
  ['sign', '±', 'Change sign', 'utility'],
  ['Backspace', <Delete size={24} />, 'Backspace', 'utility'],
  ['/', '÷', 'Divide', 'operator'],
  ['7'],
  ['8'],
  ['9'],
  ['*', '×', 'Multiply', 'operator'],
  ['4'],
  ['5'],
  ['6'],
  ['-', '−', 'Subtract', 'operator'],
  ['1'],
  ['2'],
  ['3'],
  ['+', '+', 'Add', 'operator'],
  ['0', '0', '0', 'wide'],
  ['.'],
  ['=', '=', 'Calculate', 'equals'],
] as const

export default function App() {
  const [screen, setScreen] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [pressed, setPressed] = useState<string>()
  const help = useRef<HTMLDialogElement>(null)
  const request = useRef<AbortController | null>(null)
  const queue = useRef<string[]>([])
  const current = useRef(initial)

  function show(next: typeof initial) {
    current.current = next
    setScreen(next)
  }

  function clear() {
    queue.current = []
    request.current?.abort()
    request.current = null
    setBusy(false)
    show(initial)
  }

  async function input(key: string) {
    if (key === 'AC') return clear()
    queue.current.push(key)
    if (request.current) return
    while (queue.current.length) {
      const token = queue.current.shift()!
      const state = current.current
      const step = press(state, token)
      if (!('operation' in step)) {
        show(step)
        if (step.error) queue.current = []
        continue
      }

      function fail(message: string) {
        queue.current = []
        show({
          ...state,
          error: { message, expression: step.expression, key: state.error?.key ?? token },
        })
      }

      const controller = new AbortController()
      request.current = controller
      setBusy(true)
      const timer = window.setTimeout(() => controller.abort(), 5000)
      try {
        const response = await calculate(step.operation, step.a, step.b, controller.signal)
        if (request.current !== controller) return
        if (response.result === undefined) {
          fail(response.error)
          return
        }
        show(step.finish(response.result))
      } catch {
        if (request.current !== controller) return
        fail(
          controller.signal.aborted
            ? 'Request timed out. Try again.'
            : 'Couldn’t reach the calculator. Try again.',
        )
        return
      } finally {
        window.clearTimeout(timer)
        if (request.current === controller) {
          request.current = null
          setBusy(false)
        }
      }
    }
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (help.current?.open || event.altKey || event.metaKey || event.ctrlKey || event.isComposing)
        return
      if (event.repeat && (event.key === 'Enter' || event.key === '=')) {
        event.preventDefault()
        return
      }
      if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) {
        setPressed(event.target.dataset.key)
        return
      }
      const aliases: Record<string, string> = {
        Enter: '=',
        Escape: 'AC',
        Delete: 'AC',
        E: 'e',
      }
      const key = event.code === 'NumpadDecimal' ? '.' : (aliases[event.key] ?? event.key)
      if (!/^[0-9.,e+*/^%=-]$/.test(key) && key !== 'AC' && key !== 'Backspace') return
      event.preventDefault()
      setPressed(key)
      void input(key)
    }
    const release = () => setPressed(undefined)
    window.addEventListener('keydown', keydown)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', release)
    return () => {
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', release)
      request.current?.abort()
      request.current = null
    }
  }, [])

  const error = busy ? undefined : screen.error
  const value = screen.mode === 'entry' ? screen.value : format(screen.value)
  const expression = error?.expression ?? screen.expression
  return (
    <main>
      <form aria-label="Calculator">
        <h1 className="sr-only">Calculator</h1>
        <div className="solar" aria-hidden="true" />
        <section className="screen" aria-label="Display">
          <div className="screen-top">
            <CopyButton value={error ? '' : value} busy={busy} />
            <div
              className="expression"
              role="group"
              aria-label="Expression"
              style={{ '--length': expression.length } as CSSProperties}
            >
              {expression}
            </div>
          </div>
          <div className="readout">
            {error ? (
              <div role="alert" id="error">
                {error.message}
              </div>
            ) : (
              <output
                aria-label="Result"
                aria-busy={busy}
                style={{ '--digits': value.length } as CSSProperties}
              >
                {value}
              </output>
            )}
          </div>
        </section>
        <div
          className="keys"
          onClickCapture={(event) => {
            if (event.detail && document.activeElement instanceof HTMLButtonElement)
              document.activeElement.blur()
          }}
        >
          {keys.map(([key, symbol, name, style]) => (
            <button
              type="button"
              key={key}
              data-key={key}
              data-held={pressed === key}
              className={style}
              aria-label={name ?? key}
              title={name}
              aria-pressed={shortcuts[key] ? screen.pending?.op === shortcuts[key] : undefined}
              onClick={() => void input(key)}
            >
              {symbol ?? key}
            </button>
          ))}
        </div>
      </form>
      <button
        className="help"
        onClick={(event) => {
          if (event.detail > 0) event.currentTarget.blur()
          help.current?.showModal()
        }}
      >
        <Keyboard size={19} /> Keyboard shortcuts
      </button>
      <dialog ref={help} aria-labelledby="shortcuts">
        <button aria-label="Close" onClick={() => help.current?.close()}>
          <X />
        </button>
        <h2 id="shortcuts">Keyboard shortcuts</h2>
        <p>
          Enter a number, choose an operation and enter the next number. Press = again to repeat the
          last operation.
        </p>
        <dl>
          <dt>Basic operations</dt>
          <dd>+ − * /</dd>
          <dt>Power, percent</dt>
          <dd>^ %</dd>
          <dt>Scientific notation</dt>
          <dd>e</dd>
          <dt>Calculate</dt>
          <dd>Enter or =</dd>
          <dt>Remove last digit</dt>
          <dd>Backspace</dd>
          <dt>Clear all</dt>
          <dd>Esc or Delete</dd>
        </dl>
        <p>
          Use % after a number. For example, 200 + 10 % = 220. For a negative second number, use ±.
        </p>
      </dialog>
    </main>
  )
}
