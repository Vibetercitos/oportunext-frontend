import { describe, expect, it } from 'vitest'
import { CV_DATASET } from './eval/cv-dataset'
import { evaluate } from './eval/evaluate'

/**
 * Evaluation of technique 4 (skills from the CV): precision and recall of the
 * suggested skills against hand-labeled CVs. The floors guard against
 * regressions; the measured values are printed in the test log.
 */
describe('Evaluación: habilidades desde el CV', () => {
  it(`precisión y recall sobre ${CV_DATASET.length} CV etiquetados`, () => {
    const report = evaluate(CV_DATASET)
    const pct = (value: number) => `${(value * 100).toFixed(1)} %`
    console.info(
      `[cv-skills] CV: ${CV_DATASET.length} · precisión: ${pct(report.precision)} · recall: ${pct(report.recall)} · F1: ${pct(report.f1)}`,
    )
    for (const cv of report.perCv) {
      if (cv.falsePositives.length || cv.falseNegatives.length) {
        console.info(`[cv-skills] ${cv.id} · sobran: ${cv.falsePositives.join(', ') || '—'} · faltan: ${cv.falseNegatives.join(', ') || '—'}`)
      }
    }

    expect(report.precision).toBeGreaterThanOrEqual(0.8)
    expect(report.recall).toBeGreaterThanOrEqual(0.7)
  })
})
