import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { validNumber } from './api'

const mockFetch = vi.fn<typeof fetch>()
const key = (name: string) => screen.getByRole('button', { name })
const display = () => screen.getByLabelText('Result').textContent?.trim().replaceAll('−', '-')
const expression = () => screen.getByLabelText('Expression').textContent

function press(...names: string[]) {
  for (const name of names) fireEvent.click(key(name))
}

function respond(...results: number[]) {
  for (const result of results) mockFetch.mockResolvedValueOnce(Response.json({ result }))
}

function requests() {
  return mockFetch.mock.calls.map(([, init]) => JSON.parse(init!.body as string))
}

async function expectResult(value: number) {
  await waitFor(() => expect(display()).toBe(String(value)))
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  mockFetch.mockReset()
})

it('accepts finite decimal syntax only', () => {
  for (const input of ['-1', '+.3', '1.', ' 1E-9 ', '0']) expect(validNumber(input)).toBe(true)
  for (const input of ['', ' ', '.', '0x10', '1,5', 'Infinity', 'NaN', '1e309', '1 2'])
    expect(validNumber(input)).toBe(false)
})

describe('classic keypad', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch)
    render(<App />)
  })

  it('starts at zero with a separate expression and no editable fields', () => {
    expect(screen.getByLabelText('Result').tagName).toBe('OUTPUT')
    expect(display()).toBe('0')
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.queryByRole('combobox')).toBeNull()
    press('8', 'Multiply')
    expect(expression()).toContain('8')
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('posts 8 × 7, repeats × 7 on equals and replaces the result on digit entry', async () => {
    respond(56, 392)
    press('8', 'Multiply', '7', 'Calculate')
    await expectResult(56)
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/calculate',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    press('Calculate')
    await expectResult(392)
    expect(requests()).toEqual([
      { operation: 'multiply', a: 8, b: 7 },
      { operation: 'multiply', a: 56, b: 7 },
    ])
    press('5')
    expect(display()).toBe('5')
  })

  it('evaluates 2 + 3 × 4 left to right through two server requests', async () => {
    respond(5, 20)
    press('2', 'Add', '3', 'Multiply')
    await expectResult(5)
    press('4', 'Calculate')
    await expectResult(20)
    expect(requests()).toEqual([
      { operation: 'add', a: 2, b: 3 },
      { operation: 'multiply', a: 5, b: 4 },
    ])
  })

  it('replaces a pending operator before the second operand is entered', async () => {
    respond(6)
    press('8', 'Add', 'Subtract', '2', 'Calculate')
    await expectResult(6)
    expect(requests()).toEqual([{ operation: 'subtract', a: 8, b: 2 }])
  })

  it('keeps fast inputs in order while the API resolves a percentage', async () => {
    respond(20, 180, 160)
    press('2', '0', '0', 'Subtract', '1', '0', 'Percent', 'Calculate', 'Calculate')
    await expectResult(160)
    expect(expression()).toBe('180 − 20 =')
    expect(requests()).toEqual([
      { operation: 'percentage', a: 10, b: 200 },
      { operation: 'subtract', a: 200, b: 20 },
      { operation: 'subtract', a: 180, b: 20 },
    ])
  })

  it('applies a percentage as a fraction when multiplying', async () => {
    respond(0.1, 20)
    press('2', '0', '0', 'Multiply', '1', '0', 'Percent', 'Calculate')
    await expectResult(20)
    expect(requests()[0]).toEqual({ operation: 'percentage', a: 10, b: 1 })
  })

  it('allows correcting an incomplete exponent before sending any arithmetic', async () => {
    const user = userEvent.setup()
    respond(-20)
    await user.keyboard('-2e+{Enter}')
    expect(screen.getByRole('alert').textContent).toMatch(/valid number/i)
    expect(mockFetch).not.toHaveBeenCalled()
    await user.keyboard('1*1{Enter}')
    await expectResult(-20)
    expect(requests()[0]).toEqual({ operation: 'multiply', a: -20, b: 1 })
  })

  it('distinguishes zero minus a number from entering a negative number', async () => {
    respond(-5)
    press('0', 'Subtract', '5', 'Calculate')
    await expectResult(-5)
    expect(requests()[0]).toEqual({ operation: 'subtract', a: 0, b: 5 })
  })

  it('lets backspace remove a pending operator and preserves fast chained entry', async () => {
    respond(5, 20)
    press('2', 'Divide', 'Backspace', 'Add', '3', 'Multiply', '4', 'Calculate')
    await expectResult(20)
    expect(requests()).toEqual([
      { operation: 'add', a: 2, b: 3 },
      { operation: 'multiply', a: 5, b: 4 },
    ])
  })

  it('leaves the keyboard shortcut dialog in control of its own input', async () => {
    // jsdom exposes the open property but does not implement the native dialog methods.
    const dialog = screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement
    dialog.showModal = () => {
      dialog.open = true
    }
    dialog.close = () => {
      dialog.open = false
    }
    const user = userEvent.setup()
    await user.click(key('Keyboard shortcuts'))
    expect(screen.getByRole('dialog')).toBeTruthy()
    await user.keyboard('3+5')
    await user.click(key('Close'))
    expect(dialog.open).toBe(false)
    expect(display()).toBe('0')
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('collapses duplicate decimals and formats a floating-point response', async () => {
    respond(0.30000000000000004)
    press('0', '.', '.', '1', '.')
    expect(display()).toBe('0.1')
    press('Add', '.', '2', 'Calculate')
    await expectResult(0.3)
    expect(requests()).toEqual([{ operation: 'add', a: 0.1, b: 0.2 }])
    respond(0.30000000000000004)
    type('*1=')
    await expectResult(0.3)
    expect(expression()).toBe('0.3 × 1 =')
    expect(requests()[1].a).toBe(0.30000000000000004)
  })

  it('toggles the sign and edits the current operand with backspace', async () => {
    respond(-4)
    press('8', '9', 'Backspace', 'Change sign')
    expect(display()).toBe('-8')
    press('Change sign')
    expect(display()).toBe('8')
    press('Divide', '2', 'Change sign', 'Calculate')
    await expectResult(-4)
    expect(requests()).toEqual([{ operation: 'divide', a: 8, b: -2 }])
  })

  it.each([
    { button: 'Square root', digits: '9', payload: { operation: 'sqrt', a: 9 }, result: 3 },
    { button: 'Square', digits: '6', payload: { operation: 'power', a: 6, b: 2 }, result: 36 },
    {
      button: 'Percent',
      digits: '25',
      payload: { operation: 'percentage', a: 25, b: 1 },
      result: 0.25,
    },
  ])(
    'applies $button immediately to the displayed number',
    async ({ button, digits, payload, result }) => {
      respond(result)
      press(...digits.split(''), button)
      await expectResult(result)
      expect(requests()).toEqual([payload])
    },
  )

  it('uses the first operand as the percentage base in 200 + 10 % =', async () => {
    respond(20, 220)
    press('2', '0', '0', 'Add', '1', '0', 'Percent')
    await expectResult(20)
    press('Calculate')
    await expectResult(220)
    expect(requests()).toEqual([
      { operation: 'percentage', a: 10, b: 200 },
      { operation: 'add', a: 200, b: 20 },
    ])
  })

  it('accepts keyboard operators, backspace, Enter, Escape and equals', async () => {
    const user = userEvent.setup()
    respond(2.5, 12)
    await user.keyboard('109{Backspace}/4{Enter}')
    await expectResult(2.5)
    await user.keyboard('{Escape}')
    expect(display()).toBe('0')
    await user.keyboard('3*4=')
    await expectResult(12)
    expect(requests()).toEqual([
      { operation: 'divide', a: 10, b: 4 },
      { operation: 'multiply', a: 3, b: 4 },
    ])
  })

  it.each([Number.MAX_VALUE, -Number.MAX_VALUE])(
    'preserves %s through multiplication by one',
    async (value) => {
      // Seed the display via the API without requiring exponent entry on the keypad.
      respond(value, value)
      press('2', 'Power', '3', 'Calculate')
      await expectResult(value)
      press('Multiply', '1')
      expect(display()).toBe('1')
      press('Calculate')
      await expectResult(value)
      expect(requests()).toEqual([
        { operation: 'power', a: 2, b: 3 },
        { operation: 'multiply', a: value, b: 1 },
      ])
    },
  )

  it('announces division by zero and allows a new calculation after clearing', async () => {
    mockFetch.mockResolvedValueOnce(
      Response.json(
        { error: { code: 'DIVISION_BY_ZERO', message: 'Cannot divide by zero.' } },
        { status: 422 },
      ),
    )
    respond(4)
    press('8', 'Divide', '0', 'Calculate')
    expect((await screen.findByRole('alert')).textContent).toContain('Cannot divide by zero.')
    press('Clear all')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(display()).toBe('0')
    press('8', 'Divide', '2', 'Calculate')
    await expectResult(4)
    expect(requests()).toEqual([
      { operation: 'divide', a: 8, b: 0 },
      { operation: 'divide', a: 8, b: 2 },
    ])
  })

  it.each(['offline', 'non-JSON', 'missing result'])('allows retry after %s', async (failure) => {
    if (failure === 'offline') mockFetch.mockRejectedValueOnce(new Error('offline'))
    else
      mockFetch.mockResolvedValueOnce(
        failure === 'non-JSON' ? new Response('html') : Response.json({}),
      )
    respond(12)
    press('3', 'Multiply', '4', 'Calculate')
    expect((await screen.findByRole('alert')).textContent).toMatch(/try again/i)
    press('Calculate')
    await expectResult(12)
    expect(screen.queryByRole('alert')).toBeNull()
    const payload = { operation: 'multiply', a: 3, b: 4 }
    expect(requests()).toEqual([payload, payload])
  })

  it('times out after five seconds and retries the same calculation', async () => {
    vi.useFakeTimers()
    mockFetch.mockImplementationOnce(
      (_url, init) =>
        new Promise<Response>((_, reject) => {
          init!.signal!.addEventListener('abort', () => reject(new Error('aborted')))
        }),
    )
    respond(-3)
    press('1', 'Subtract', '4', 'Calculate')
    await act(() => vi.advanceTimersByTimeAsync(5000))
    expect(screen.getByRole('alert').textContent).toMatch(/timed out/i)
    vi.useRealTimers()
    press('Calculate')
    await expectResult(-3)
    const payload = { operation: 'subtract', a: 1, b: 4 }
    expect(requests()).toEqual([payload, payload])
  })

  it('starts a fresh decimal after timeout', async () => {
    vi.useFakeTimers()
    mockFetch.mockImplementationOnce(
      (_url, init) =>
        new Promise<Response>((_, reject) => {
          init!.signal!.addEventListener('abort', () => reject(new Error('aborted')))
        }),
    )
    type('8*7=')
    await act(() => vi.advanceTimersByTimeAsync(5000))
    expect(screen.getByRole('alert').textContent).toMatch(/timed out/i)
    type('.5')
    expect(display()).toBe('0.5')
    expect(expression()).toBe('')
  })

  it.each(['Escape', 'Clear all'])(
    '%s cancels pending work and ignores late results',
    async (cancel) => {
      // Simulate a transport that completes even after receiving an abort signal.
      let finish!: (response: Response) => void
      mockFetch.mockReturnValueOnce(
        new Promise<Response>((resolve) => {
          finish = resolve
        }),
      )
      respond(12)
      press('8', 'Multiply', '7', 'Calculate', 'Calculate')
      expect(mockFetch).toHaveBeenCalledTimes(1)
      if (cancel === 'Escape') await userEvent.keyboard('{Escape}')
      else press('Clear all')
      expect(mockFetch.mock.calls[0][1]?.signal?.aborted).toBe(true)
      expect(display()).toBe('0')
      press('3', 'Multiply', '4', 'Calculate')
      await expectResult(12)
      const currentExpression = expression()
      await act(async () => finish(Response.json({ result: 56 })))
      expect(display()).toBe('12')
      expect(expression()).toBe(currentExpression)
      expect(screen.queryByRole('alert')).toBeNull()
    },
  )

  function type(keys: string) {
    for (const key of keys) fireEvent.keyDown(window, { key })
  }

  it.each([
    [1, 0.3333333333333333, '0.333333333333333'],
    [10, 3.3333333333333335, '3.33333333333333'],
  ] as const)('uses the raw quotient of %i / 3 in a chain', async (n, raw, shown) => {
    respond(raw, n)
    type(n + '/3*')
    await expectResult(Number(shown))
    expect(expression()).toBe(shown + ' ×')
    type('3=')
    await expectResult(n)
    expect(requests()[1]).toEqual({ operation: 'multiply', a: raw, b: 3 })
  })

  it('keeps raw unary and repeated operands', async () => {
    respond(1.4142135623730951, 2.0000000000000004)
    press('2', 'Square root', 'Square')
    await expectResult(2)
    expect(expression()).toBe('(1.4142135623731)² =')
    expect(requests()[1].a).toBe(1.4142135623730951)
    press('Clear all')
    respond(1.4142135623730951, 2.414213562373095, 3.82842712474619)
    type('1+2')
    press('Square root', 'Calculate', 'Calculate')
    await expectResult(3.82842712474619)
    expect(
      requests()
        .slice(-2)
        .map((r) => r.b),
    ).toEqual([1.4142135623730951, 1.4142135623730951])
  })

  it('shows exact integers through 2^53 and formats negative zero', async () => {
    type('--')
    expect(expression()).toBe('0 −')
    press('Clear all')
    respond(9007199254740992)
    type('2^53=')
    await expectResult(9007199254740992)
  })

  it.each([
    ['8/0=', '8 ÷ 0', 'Cannot divide by zero.'],
    ['10^400=', '10 ^ 400', 'Result is outside the supported range.'],
    ['9', '√(-9)', 'No real result for these inputs.'],
  ])('shows failed input and starts fresh after %s', async (keys, label, message) => {
    mockFetch.mockResolvedValueOnce(Response.json({ error: { message } }, { status: 422 }))
    type(keys)
    if (keys === '9') press('Change sign', 'Square root')
    expect((await screen.findByRole('alert')).textContent).toBe(message)
    expect(expression()).toBe(label)
    if (keys === '8/0=') {
      respond(7)
      type('3+4=')
      await expectResult(7)
      expect(requests()[1]).toEqual({ operation: 'add', a: 3, b: 4 })
    } else {
      type(keys === '9' ? '4' : '5')
      expect(display()).toBe(keys === '9' ? '4' : '5')
      expect(expression()).toBe('')
    }
  })

  it.each(['offline', 'malformed', '503'])('starts fresh after %s', async (failure) => {
    if (failure === 'offline') mockFetch.mockRejectedValueOnce(new Error())
    else
      mockFetch.mockResolvedValueOnce(
        new Response('oops', { status: failure === '503' ? 503 : 200 }),
      )
    type('8*7=')
    await screen.findByRole('alert')
    type(failure === 'offline' ? '5' : '.5')
    expect(display()).toBe(failure === 'offline' ? '5' : '0.5')
    expect(expression()).toBe('')
  })

  it.each([
    ['200+10', 'Percent', '200 + 10%', 20, '=', 220],
    ['9', 'Square root', '√(9)', 3, '+1=', 4],
    ['3', 'Square', '(3)²', 9, '+1=', 10],
    ['2+3', 'Multiply', '2 + 3', 5, '4=', 20],
  ] as const)(
    'retries the failed %s %s and drops queued keys',
    async (keys, button, label, first, rest, last) => {
      mockFetch.mockRejectedValueOnce(new Error())
      respond(first, last)
      type(keys)
      press(button, '7', 'Calculate')
      await screen.findByRole('alert')
      expect(expression()).toBe(label)
      type('=')
      await expectResult(first)
      expect(requests()).toHaveLength(2)
      expect(requests()[1]).toEqual(requests()[0])
      type(rest)
      await expectResult(last)
    },
  )

  it('keeps the original step across repeated failures and ignores replacement operators', async () => {
    mockFetch.mockRejectedValueOnce(new Error()).mockRejectedValueOnce(new Error())
    respond(20)
    type('200+10%')
    await screen.findByRole('alert')
    type('*')
    expect(screen.getByRole('alert')).toBeTruthy()
    type('=')
    await screen.findByRole('alert')
    type('=')
    await expectResult(20)
    expect(requests()).toEqual(Array(3).fill({ operation: 'percentage', a: 10, b: 200 }))
  })

  it('edits a failed operand with Backspace', async () => {
    mockFetch.mockRejectedValueOnce(new Error())
    type('8*72=')
    await screen.findByRole('alert')
    press('Backspace')
    expect(display()).toBe('7')
    respond(56)
    type('=')
    await expectResult(56)
    expect(requests()[1].b).toBe(7)
  })

  it('protects completed values and repeats after a sign change', async () => {
    respond(56, -392)
    type('8*7=')
    await expectResult(56)
    press('Backspace')
    type('e')
    expect(display()).toBe('56')
    press('Change sign', 'Calculate')
    await expectResult(-392)
    expect(requests()[1]).toEqual({ operation: 'multiply', a: -56, b: 7 })
    press('Clear all')
    respond(56)
    type('8*7=')
    await expectResult(56)
    press('Change sign', '5')
    expect(display()).toBe('5')
  })

  it.each(['12+', '5+3=+'])(
    'removes the operator after %s without reopening entry',
    async (keys) => {
      if (keys.startsWith('5')) respond(8)
      type(keys)
      press('Backspace')
      type('e')
      const digit = keys === '12+' ? '3' : '2'
      type(digit)
      await waitFor(() => expect(display()).toBe(digit))
      expect(expression()).toBe('')
    },
  )

  it.each([
    ['9+', 'Square root', 3, '=', 12, 3],
    ['3+', 'Square', 9, '=', 12, 9],
    ['5+', 'Square root', 2.23606797749979, '9=', 14, 9],
  ] as const)('keeps %s pending through %s', async (keys, button, unary, rest, result, b) => {
    respond(unary, result)
    type(keys)
    press(button)
    type(rest)
    await expectResult(result)
    expect(requests()[1]).toEqual({ operation: 'add', a: Number(keys[0]), b })
  })

  it('protects unary results and keeps the pending operation through sign changes', async () => {
    respond(16, -11)
    press('5', 'Add', '4', 'Square')
    await expectResult(16)
    press('Backspace')
    expect(display()).toBe('16')
    press('Change sign', 'Calculate')
    await expectResult(-11)
    expect(requests()[1]).toEqual({ operation: 'add', a: 5, b: -16 })
  })

  it('starts a negative second operand', async () => {
    respond(-4)
    press('8', 'Divide', 'Change sign', '2', 'Calculate')
    await expectResult(-4)
    expect(requests()[0].b).toBe(-2)
  })

  it.each(['+', '-', '*', '/', '^'])('ignores percent immediately after %s', async (op) => {
    type('200' + op)
    const before = expression()
    type('%')
    expect(mockFetch).not.toHaveBeenCalled()
    expect(expression()).toBe(before)
    expect(display()).toBe('200')
    if (op === '+') {
      respond(20, 220)
      type('10%=')
      await expectResult(220)
    }
  })

  it('subtracts a relative percentage', async () => {
    respond(20, 180)
    type('200-10%=')
    await expectResult(180)
    expect(expression()).toBe('200 − 10% =')
  })

  it('divides by a percentage and chains relative percentages', async () => {
    respond(0.1, 2000, 10, 110, 11, 121)
    type('200/10%=')
    await expectResult(2000)
    expect(requests()[1].b).toBe(0.1)
    type('100+10%+10%=')
    await expectResult(121)
    expect(requests()[4]).toEqual({ operation: 'percentage', a: 10, b: 110 })
  })

  it.each([false, true])('counts three equals presses with delay=%s', async (delayed) => {
    if (delayed)
      mockFetch.mockImplementationOnce(async () => {
        await new Promise((resolve) => setTimeout(resolve, 40))
        return Response.json({ result: 56 })
      })
    else respond(56)
    respond(392, 2744)
    type('8*7===')
    await expectResult(2744)
    expect(requests().map((r) => r.a)).toEqual([8, 56, 392])
  })

  it('suppresses held equals and Enter including native button activation', async () => {
    respond(56)
    type('8*7=')
    await expectResult(56)
    for (const key of ['=', 'Enter']) fireEvent.keyDown(window, { key, repeat: true })
    key('Calculate').focus()
    expect(fireEvent.keyDown(key('Calculate'), { key: 'Enter', repeat: true })).toBe(false)
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('keeps focus only for keyboard help and lists all shortcuts', async () => {
    const dialog = screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement
    const help = key('Keyboard shortcuts')
    let opener: HTMLElement | null = null
    dialog.showModal = () => {
      opener = document.activeElement as HTMLElement
      dialog.open = true
    }
    dialog.close = () => {
      key('Close').blur()
      dialog.open = false
      opener?.focus()
    }
    const user = userEvent.setup()
    await user.click(help)
    await user.click(key('Close'))
    respond(56)
    await user.keyboard('8*7{Enter}')
    await expectResult(56)
    help.focus()
    await user.keyboard('{Enter}')
    expect(dialog.open).toBe(true)
    expect(dialog.textContent).toMatch(/scientific notation/i)
    expect(dialog.textContent).toContain('Delete')
    await user.click(key('Close'))
    expect(document.activeElement).toBe(help)
    expect(screen.getByRole('group', { name: 'Expression' })).toBeTruthy()
  })

  it.each(['1,000', '1,5', '1e-400', '2e+'])(
    'shows invalid input %s without sending it',
    (value) => {
      type(value)
      expect(display()).toBe(value)
      type(value.includes(',') ? '+1' : '=')
      expect(screen.getByRole('alert').textContent).toBe('Enter a valid number, such as 1000.5.')
      expect(expression()).toContain(value)
      expect(mockFetch).not.toHaveBeenCalled()
      if (value === '2e+') {
        type('1')
        expect(display()).toBe('2e+1')
      }
    },
  )

  it('handles numpad decimals, Delete, valid zeroes and the entry limit', () => {
    for (const zero of ['0', '0.00', '0e5']) expect(validNumber(zero)).toBe(true)
    type('1')
    fireEvent.keyDown(window, { key: ',', code: 'NumpadDecimal' })
    type('5')
    expect(display()).toBe('1.5')
    fireEvent.keyDown(window, { key: 'Delete' })
    expect(display()).toBe('0')
    type('1'.repeat(25))
    expect(display()).toBe('1'.repeat(24))
  })

  describe('Copy result', () => {
    const writeText = vi.fn<Clipboard['writeText']>()
    const copy = () => key('Copy result')

    beforeEach(() => {
      writeText.mockReset().mockResolvedValue(undefined)
      vi.stubGlobal('navigator', { clipboard: { writeText } })
    })

    it('copies the rounded display and clears feedback on a new value', async () => {
      respond(0.30000000000000004)
      type('0.1+0.2=')
      await expectResult(0.3)
      fireEvent.click(copy())
      await screen.findByText('Result copied')
      expect(writeText).toHaveBeenCalledWith('0.3')
      type('4')
      expect(screen.queryByText('Result copied')).toBeNull()
    })

    it('clears feedback after 1.5 seconds', async () => {
      vi.useFakeTimers()
      await act(async () => {
        fireEvent.click(copy())
      })
      expect(screen.getByText('Result copied')).toBeTruthy()
      act(() => vi.advanceTimersByTime(1500))
      expect(screen.queryByText('Result copied')).toBeNull()
    })

    it.each(['rejected', 'missing'])('reports a %s clipboard without success', async (reason) => {
      if (reason === 'missing') vi.stubGlobal('navigator', {})
      else writeText.mockRejectedValueOnce(new Error('Denied'))
      fireEvent.click(copy())
      await screen.findByText("Couldn't copy the result")
      expect(copy().querySelector('.lucide-check')).toBeNull()
    })

    it('ignores a late clipboard response for a previous value', async () => {
      let finish!: () => void
      writeText.mockReturnValueOnce(new Promise((resolve) => {
        finish = resolve
      }))
      fireEvent.click(copy())
      type('9')
      await act(async () => finish())
      expect(copy().querySelector('.lucide-check')).toBeNull()
      expect(screen.queryByText('Result copied')).toBeNull()
    })

    it('keeps the number visible but refuses copy during a request and on error', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Offline'))
      type('2+3=')
      expect(display()).toBe('3')
      expect(screen.getByLabelText('Result').getAttribute('aria-busy')).toBe('true')
      copy().focus()
      fireEvent.click(copy())
      await screen.findByRole('alert')
      expect(document.activeElement).toBe(copy())
      fireEvent.click(copy())
      expect(writeText).not.toHaveBeenCalled()
    })

    it.each(['2e+', '1,000'])('refuses invalid entry %s', (entry) => {
      type(entry)
      expect(copy().getAttribute('aria-disabled')).toBe('true')
      fireEvent.click(copy())
      expect(writeText).not.toHaveBeenCalled()
    })

    it('lets Enter calculate after a pointer click', async () => {
      type('2+3')
      respond(5)
      await userEvent.click(copy())
      expect(writeText).toHaveBeenCalledWith('3')
      await userEvent.keyboard('{Enter}')
      await expectResult(5)
    })

    it('keeps focus and copies with Enter and Space without calculating', async () => {
      type('2+3')
      copy().focus()
      await userEvent.keyboard('{Enter} ')
      expect(document.activeElement).toBe(copy())
      expect(writeText).toHaveBeenCalledTimes(2)
      expect(mockFetch).not.toHaveBeenCalled()
    })
  })

  it('releases the matching key on keyup, early Shift release or window blur', () => {
    const held = (name: string) => key(name).dataset.held === 'true'
    for (const [input, name] of [
      ['Enter', 'Calculate'],
      ['=', 'Calculate'],
      ['Escape', 'Clear all'],
      ['Delete', 'Clear all'],
    ]) {
      fireEvent.keyDown(window, { key: input })
      expect(held(name)).toBe(true)
      fireEvent.keyUp(window, { key: input })
      expect(held(name)).toBe(false)
    }
    type('+')
    expect(held('Add')).toBe(true)
    fireEvent.keyUp(window, { key: 'Shift' })
    expect(held('Add')).toBe(false)
    key('7').focus()
    fireEvent.keyDown(key('7'), { key: 'Enter' })
    expect(held('7')).toBe(true)
    fireEvent.blur(window)
    expect(held('7')).toBe(false)
  })
})
