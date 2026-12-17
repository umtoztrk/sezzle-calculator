import { validNumber, type Operation } from './api'

type Binary = Exclude<Operation, 'sqrt' | 'percentage'>
type Pending = { left: string; op: Binary }
type Repeat = { op: Binary; right: string }

export type Display = {
  value: string
  expression: string
  mode: 'ready' | 'entry' | 'operator' | 'result'
  error?: { message: string; expression: string; key?: string }
  pending?: Pending
  repeat?: Repeat
}
export const initial: Display = { value: '0', expression: '', mode: 'ready' }

// The keypad only describes a request. Its result comes from the Go API.
export type Calculation = {
  operation: Operation
  a: string
  b: string
  expression: string
  finish: (result: string) => Display
}

export const shortcuts: Record<string, Binary> = {
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  '/': 'divide',
  '^': 'power',
}

export function format(raw: string) {
  const value = Number(raw)
  if (Number.isInteger(value) && Math.abs(value) <= 9_007_199_254_740_992) return String(value)
  const rounded = Number(value.toPrecision(15))
  return Number.isFinite(rounded) ? String(rounded) : raw
}

function prefix(pending?: Pending) {
  if (!pending) return ''
  const symbols = { add: '+', subtract: '−', multiply: '×', divide: '÷', power: '^' }
  return format(pending.left) + ' ' + symbols[pending.op]
}

function entry(value: string, pending?: Pending): Display {
  return { value, pending, expression: prefix(pending), mode: 'entry' }
}

function choose(left: string, op: Binary): Display {
  const pending = { left, op }
  return { value: left, expression: prefix(pending), mode: 'operator', pending }
}

function typeDigit(state: Display, key: string): Display {
  const value = state.mode === 'entry' ? state.value : '0'
  if (key === '.' && /[.e]/i.test(value)) return state
  if (key === 'e' && (state.mode !== 'entry' || /e/i.test(value) || !validNumber(value)))
    return state
  const text = /^-?0$/.test(value) && /\d/.test(key) ? value.slice(0, -1) + key : value + key
  return text.length > 24 ? state : entry(text, state.pending)
}

function transform(state: Display, key: string): Calculation {
  const { value, pending } = state
  const relative = pending && (pending.op === 'add' || pending.op === 'subtract')
  const operation = key === '%' ? 'percentage' : key === 'square' ? 'power' : 'sqrt'
  const b = key === 'square' ? '2' : relative ? pending.left : '1'
  const shown = format(value)
  const label =
    key === '%' ? shown + '%' : key === 'square' ? '(' + shown + ')²' : '√(' + shown + ')'
  const expression = pending ? prefix(pending) + ' ' + label : label
  return {
    expression,
    operation,
    a: value,
    b,
    finish: (result) => ({
      value: result,
      pending,
      mode: 'result',
      expression: pending ? expression : label + ' =',
    }),
  }
}

function invalid(state: Display): Display {
  const expression = [prefix(state.pending), state.value].filter(Boolean).join(' ')
  return { ...state, error: { message: 'Enter a valid number, such as 1000.5.', expression } }
}

export function press(state: Display, key: string): Display | Calculation {
  const failed = state.error?.key
  if (failed) {
    if (key === '=') key = failed
    else if (/^[0-9.]$/.test(key)) return typeDigit(initial, key)
    else if (key !== 'Backspace') return state
    state = { ...state, error: undefined }
  }

  const { value, mode, pending, repeat } = state
  if (/^[0-9.,e]$/.test(key)) {
    const next = typeDigit(state, key)
    if (!state.error || validNumber(next.value)) return next
    return invalid(next)
  }
  if (key === 'Backspace') {
    if (mode === 'operator') return { value, expression: '', mode: 'result' }
    if (mode !== 'entry') return state
    const shorter = value.slice(0, -1)
    return entry(!shorter || shorter === '-' ? '0' : shorter, pending)
  }
  if (mode === 'entry' && /e$/i.test(value) && (key === '+' || key === '-'))
    return value.length < 24 ? entry(value + key, pending) : state
  if (key === 'sign' || (key === '-' && mode === 'ready')) {
    const current = mode === 'operator' ? '0' : value
    const signed = current.startsWith('-') ? current.slice(1) : '-' + current
    if (mode === 'result')
      return {
        ...state,
        value: signed,
        expression: pending ? prefix(pending) + ' ' + format(signed) : '',
      }
    return signed.length <= 24 ? entry(signed, pending) : state
  }
  if (!validNumber(value)) return invalid(state)
  if (key === '%' && mode === 'operator') return state
  if (key === '%' || key === 'square' || key === 'sqrt') return transform(state, key)

  const next = shortcuts[key]
  if (next && (!pending || mode === 'operator')) return choose(value, next)
  if (!pending && !repeat) return state

  // A second operator resolves the previous pair immediately, as on a desk calculator.
  const left = pending?.left ?? value
  const op = pending?.op ?? repeat!.op
  const right = pending ? value : repeat!.right
  const expression =
    pending && mode === 'result' ? state.expression : prefix({ left, op }) + ' ' + format(right)
  return {
    expression,
    operation: op,
    a: left,
    b: right,
    finish: (result) =>
      next
        ? choose(result, next)
        : {
            value: result,
            expression: expression + ' =',
            mode: 'result',
            repeat: { op, right },
          },
  }
}
