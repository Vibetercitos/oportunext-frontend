import { jaroWinkler } from './jaro-winkler'
import { CATALOG_VARIANTS } from './skill-catalog'
import { normalize } from './text'
import { extractKeywords } from './yake'

export interface SkillSuggestion {
  /** Skill label of the profile catalog. */
  label: string
  /** CV text that backs the suggestion. */
  evidence: string
  /** Jaro-Winkler similarity between the evidence and the catalog variant, in [0, 1]. */
  similarity: number
}

/** Below this similarity two words are not the same skill. */
export const SIMILARITY_THRESHOLD = 0.93
/** Short words (sql, rcp, git) only match exactly: Jaro-Winkler is too lenient with them. */
const EXACT_ONLY_LENGTH = 4
const MAX_SUGGESTIONS = 10
/** How many YAKE keywords are compared with the catalog. */
const KEYWORDS_CONSIDERED = 80

function tokenSimilarity(a: string, b: string): number {
  if (a === b) return 1
  if (a.length < EXACT_ONLY_LENGTH || b.length < EXACT_ONLY_LENGTH) return 0
  return jaroWinkler(a, b)
}

/** Best similarity of a catalog variant within a keyword: compares every window of the variant's length. */
function variantSimilarity(keywordTokens: string[], variantTokens: string[]): number {
  let best = 0
  for (let start = 0; start + variantTokens.length <= keywordTokens.length; start++) {
    let worst = 1
    for (let i = 0; i < variantTokens.length && worst >= SIMILARITY_THRESHOLD; i++) {
      worst = Math.min(worst, tokenSimilarity(keywordTokens[start + i]!, variantTokens[i]!))
    }
    best = Math.max(best, worst)
  }
  return best
}

/**
 * Suggests catalog skills found in a CV: YAKE keywords, then fuzzy matching
 * (Jaro-Winkler) of each keyword against the catalog and its variants. Skills
 * already in the profile are left out. Ordered by keyword relevance.
 */
export function suggestSkills(cvText: string, existingSkills: readonly string[] = []): SkillSuggestion[] {
  const existing = new Set(existingSkills.map(normalize))
  const found = new Map<string, SkillSuggestion>()

  for (const keyword of extractKeywords(cvText, { top: KEYWORDS_CONSIDERED })) {
    const keywordTokens = keyword.normalized.split(' ')
    for (const variant of CATALOG_VARIANTS) {
      if (found.has(variant.skill) || existing.has(normalize(variant.skill))) continue
      const similarity = variantSimilarity(keywordTokens, variant.tokens)
      if (similarity >= SIMILARITY_THRESHOLD) {
        found.set(variant.skill, { label: variant.skill, evidence: keyword.text, similarity })
      }
    }
    if (found.size >= MAX_SUGGESTIONS) break
  }

  return [...found.values()]
}
