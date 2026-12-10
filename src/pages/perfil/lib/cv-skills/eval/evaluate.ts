import { suggestSkills } from '../suggest-skills'
import type { LabeledCv } from './cv-dataset'

export interface CvEvaluation {
  id: string
  truePositives: string[]
  falsePositives: string[]
  falseNegatives: string[]
}

export interface EvaluationReport {
  /** Micro-averaged over every suggestion of the set. */
  precision: number
  recall: number
  f1: number
  perCv: CvEvaluation[]
}

export function evaluate(dataset: readonly LabeledCv[]): EvaluationReport {
  const perCv = dataset.map(({ id, text, expected }) => {
    const suggested = suggestSkills(text).map((s) => s.label)
    return {
      id,
      truePositives: suggested.filter((label) => expected.includes(label)),
      falsePositives: suggested.filter((label) => !expected.includes(label)),
      falseNegatives: expected.filter((label) => !suggested.includes(label)),
    }
  })
  const tp = perCv.reduce((n, cv) => n + cv.truePositives.length, 0)
  const fp = perCv.reduce((n, cv) => n + cv.falsePositives.length, 0)
  const fn = perCv.reduce((n, cv) => n + cv.falseNegatives.length, 0)
  const precision = tp + fp ? tp / (tp + fp) : 0
  const recall = tp + fn ? tp / (tp + fn) : 0
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0
  return { precision, recall, f1, perCv }
}
