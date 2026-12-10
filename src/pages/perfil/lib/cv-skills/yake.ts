import { isStopword, normalize, splitSentences, tokenize } from './text'

/**
 * YAKE (Campos et al., 2020): unsupervised keyword extraction from a single
 * document, with statistical features of each word (casing, position,
 * frequency, context relatedness and spread across sentences). It needs no
 * training corpus nor model. A lower score means a more relevant keyword.
 */

export interface Keyword {
  /** Text as it appears in the document. */
  text: string
  /** Lowercase without accents, for matching. */
  normalized: string
  score: number
}

interface WordStats {
  tf: number
  tfUpper: number
  tfCapital: number
  sentences: Set<number>
  left: Map<string, number>
  right: Map<string, number>
}

const median = (values: number[]) => {
  const sorted = [...values].sort((x, y) => x - y)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2
}

function newStats(): WordStats {
  return { tf: 0, tfUpper: 0, tfCapital: 0, sentences: new Set(), left: new Map(), right: new Map() }
}

const isAcronym = (token: string) => token.length > 1 && token === token.toUpperCase() && /\p{L}/u.test(token)
const isCapitalized = (token: string) => /^\p{Lu}/u.test(token)

export function extractKeywords(text: string, { maxNgram = 3, top = 40, window = 1 } = {}): Keyword[] {
  const sentences = splitSentences(text).map(tokenize).filter((tokens) => tokens.length > 0)
  if (sentences.length === 0) return []

  // 1. Word statistics.
  const stats = new Map<string, WordStats>()
  sentences.forEach((tokens, sentenceIndex) => {
    const terms = tokens.map(normalize)
    terms.forEach((term, i) => {
      const word = stats.get(term) ?? newStats()
      stats.set(term, word)
      word.tf++
      word.sentences.add(sentenceIndex)
      const token = tokens[i]!
      if (isAcronym(token)) word.tfUpper++
      else if (i > 0 && isCapitalized(token)) word.tfCapital++
      if (isStopword(term)) return
      for (let w = 1; w <= window; w++) {
        const left = terms[i - w]
        const right = terms[i + w]
        if (left && !isStopword(left)) word.left.set(left, (word.left.get(left) ?? 0) + 1)
        if (right && !isStopword(right)) word.right.set(right, (word.right.get(right) ?? 0) + 1)
      }
    })
  })

  // 2. Word score: S(w) = Rel·Pos / (Case + Freq/Rel + Diff/Rel).
  const contentFrequencies = [...stats.entries()].filter(([term]) => !isStopword(term)).map(([, s]) => s.tf)
  const meanTf = contentFrequencies.reduce((sum, tf) => sum + tf, 0) / Math.max(1, contentFrequencies.length)
  const stdTf = Math.sqrt(
    contentFrequencies.reduce((sum, tf) => sum + (tf - meanTf) ** 2, 0) / Math.max(1, contentFrequencies.length),
  )
  const maxTf = Math.max(1, ...contentFrequencies)

  const wordScore = new Map<string, number>()
  for (const [term, s] of stats) {
    const casing = Math.max(s.tfUpper, s.tfCapital) / (1 + Math.log(s.tf))
    const position = Math.log(Math.log(3 + median([...s.sentences])))
    const frequency = s.tf / (meanTf + stdTf)
    const leftSum = [...s.left.values()].reduce((sum, n) => sum + n, 0)
    const rightSum = [...s.right.values()].reduce((sum, n) => sum + n, 0)
    const wl = leftSum ? s.left.size / leftSum : 0
    const wr = rightSum ? s.right.size / rightSum : 0
    const relatedness = 1 + (wl + wr) * (s.tf / maxTf)
    const spread = s.sentences.size / sentences.length
    wordScore.set(term, (relatedness * position) / (casing + frequency / relatedness + spread / relatedness))
  }

  // 3. Candidate n-grams that neither start nor end with a stopword.
  const candidates = new Map<string, { text: string; tf: number; terms: string[] }>()
  for (const tokens of sentences) {
    const terms = tokens.map(normalize)
    for (let start = 0; start < terms.length; start++) {
      for (let n = 1; n <= maxNgram && start + n <= terms.length; n++) {
        const gram = terms.slice(start, start + n)
        if (isStopword(gram[0]!) || isStopword(gram[n - 1]!)) continue
        if (gram.some((term) => term.length < 2 && !/\d/.test(term))) continue
        const key = gram.join(' ')
        const existing = candidates.get(key)
        if (existing) existing.tf++
        else candidates.set(key, { text: tokens.slice(start, start + n).join(' '), tf: 1, terms: gram })
      }
    }
  }

  // 4. Keyword score: S(kw) = ∏S(w) / (TF(kw)·(1 + ΣS(w))), over its content words.
  const scored: Keyword[] = []
  for (const [key, candidate] of candidates) {
    const content = candidate.terms.filter((term) => !isStopword(term))
    const scores = content.map((term) => wordScore.get(term) ?? 1)
    const product = scores.reduce((p, s) => p * s, 1)
    const sum = scores.reduce((total, s) => total + s, 0)
    scored.push({ text: candidate.text, normalized: key, score: product / (candidate.tf * (1 + sum)) })
  }
  return scored.sort((x, y) => x.score - y.score).slice(0, top)
}
