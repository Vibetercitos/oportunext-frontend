import { suggestSkills, type SkillSuggestion } from './suggest-skills'

export type CvSuggestionResult =
  | { status: 'ok'; suggestions: SkillSuggestion[] }
  | { status: 'not_pdf' }
  | { status: 'no_text' }
  | { status: 'error' }

/** Fewer letters than this means a scanned CV (an image) or an empty PDF. */
const MIN_TEXT_LENGTH = 40

/** Reads the text of a PDF in the browser. pdf.js loads only when needed. */
export async function extractPdfText(file: Blob): Promise<string> {
  const { extractText, getDocumentProxy } = await import('unpdf')
  const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()))
  const { text } = await extractText(pdf, { mergePages: true })
  return text
}

/**
 * Suggests skills from a CV without uploading it: everything runs in the
 * browser. Never throws, so the component needs no try/catch.
 */
export async function suggestSkillsFromCv(file: File, existingSkills: readonly string[]): Promise<CvSuggestionResult> {
  if (file.type !== 'application/pdf') return { status: 'not_pdf' }
  let text: string
  try {
    text = await extractPdfText(file)
  } catch {
    return { status: 'error' }
  }
  if (text.replace(/\s+/g, '').length < MIN_TEXT_LENGTH) return { status: 'no_text' }
  return { status: 'ok', suggestions: suggestSkills(text, existingSkills) }
}
