/**
 * Offset-preserving mask for Markdown code regions (fenced blocks, indented
 * code blocks, and inline backtick spans). Newlines stay intact so match
 * indices still map directly back to the original text.
 */
export function maskCodeSpans(text: string): string {
  const masked = text.split('')
  const blank = (start: number, end: number): void => {
    for (let i = start; i < end && i < masked.length; i += 1) {
      if (masked[i] !== '\n' && masked[i] !== '\r') masked[i] = ' '
    }
  }

  const lines = text.split('\n')
  const lineMask: boolean[] = Array.from({ length: lines.length }, () => false)
  let fence: { char: string; length: number } | null = null
  let indented = false
  let previousBlank = true

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!
    const syntax = line.endsWith('\r') ? line.slice(0, -1) : line
    if (fence) {
      lineMask[i] = true
      const close = /^[ \t]{0,3}(`{3,}|~{3,})[ \t]*$/.exec(syntax)
      if (close && close[1]![0] === fence.char && close[1]!.length >= fence.length) {
        fence = null
        indented = false
        previousBlank = true
      } else {
        previousBlank = false
      }
      continue
    }

    const open = /^[ \t]{0,3}(`{3,}|~{3,})(.*)$/.exec(syntax)
    if (open && !(open[1]![0] === '`' && open[2]!.includes('`'))) {
      fence = { char: open[1]![0]!, length: open[1]!.length }
      lineMask[i] = true
      indented = false
      previousBlank = false
      continue
    }

    if (line.trim() === '') {
      previousBlank = true
      continue
    }

    if (/^[ \t]{0,3}#{1,6}(?:[ \t]|$)/.test(syntax)) {
      indented = false
      previousBlank = true
      continue
    }

    const startsIndented = /^(?: {4}|[ \t]*\t)/.test(line)
    if (startsIndented && (indented || previousBlank)) {
      indented = true
      lineMask[i] = true
    } else {
      indented = false
    }
    previousBlank = false
  }

  let offset = 0
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!
    if (lineMask[i]) blank(offset, offset + line.length)
    offset += line.length + 1
  }

  const runs = [...masked.join('').matchAll(/`+/g)].map((m) => ({
    start: m.index ?? 0,
    length: m[0].length
  }))
  for (let i = 0; i < runs.length; i += 1) {
    const opener = runs[i]!
    if (masked[opener.start] !== '`') continue
    let close = i + 1
    while (
      close < runs.length &&
      (runs[close]!.length !== opener.length || masked[runs[close]!.start] !== '`')
    ) {
      close += 1
    }
    if (close >= runs.length) continue
    const closer = runs[close]!
    blank(opener.start, closer.start + closer.length)
    i = close
  }

  return masked.join('')
}
