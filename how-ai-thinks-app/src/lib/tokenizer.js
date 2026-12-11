// A pretend tokenizer for teaching. Real tokenizers (like BPE) learn their pieces
// from data; this one uses simple rules that produce similar-looking results:
// common words stay whole, longer words are split into familiar chunks,
// punctuation and numbers become their own tokens, and spaces stick to the
// front of the next word.

const PREFIXES = ["un", "re", "pre", "dis", "over", "under"]
const SUFFIXES = ["ization", "ation", "tion", "ness", "ment", "able", "ible", "less", "ful", "ing", "est", "ous", "ive", "ed", "ly", "er", "s"]

function splitWord(word) {
  if (word.length <= 5) return [word]
  const pieces = []
  let rest = word
  const lower = () => rest.toLowerCase()

  const prefix = PREFIXES.find((p) => lower().startsWith(p) && rest.length - p.length >= 4)
  if (prefix) {
    pieces.push(rest.slice(0, prefix.length))
    rest = rest.slice(prefix.length)
  }

  let suffix = ""
  const sfx = SUFFIXES.find((s) => lower().endsWith(s) && rest.length - s.length >= 3)
  if (sfx) {
    suffix = rest.slice(rest.length - sfx.length)
    rest = rest.slice(0, rest.length - sfx.length)
  }

  // Very long stems get chopped into chunks of about four letters.
  while (rest.length > 8) {
    pieces.push(rest.slice(0, 4))
    rest = rest.slice(4)
  }
  if (rest) pieces.push(rest)
  if (suffix) pieces.push(suffix)
  return pieces
}

function hashId(text) {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619)
  return (h >>> 0) % 50257
}

/** @returns {{ text: string, id: number, leadingSpace: boolean }[]} */
export function tokenize(input) {
  const tokens = []
  const re = /(\s*)([A-Za-z']+|\d|[^\sA-Za-z\d])/g
  for (const [, space, chunk] of input.matchAll(re)) {
    const leadingSpace = space.length > 0
    const parts = /^[A-Za-z']+$/.test(chunk) ? splitWord(chunk) : [chunk]
    parts.forEach((part, i) => {
      const lead = leadingSpace && i === 0
      tokens.push({ text: part, leadingSpace: lead, id: hashId((lead ? " " : "") + part) })
    })
  }
  return tokens
}
