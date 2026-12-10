import { describe, expect, it } from 'vitest'
import { jaroWinkler } from './jaro-winkler'
import { extractPdfText, suggestSkillsFromCv } from './suggest-from-cv'
import { suggestSkills } from './suggest-skills'
import { makePdf } from './testing/make-pdf'
import { extractKeywords } from './yake'

describe('Jaro-Winkler', () => {
  it('vale 1 con textos iguales y 0 sin letras en común', () => {
    expect(jaroWinkler('python', 'python')).toBe(1)
    expect(jaroWinkler('abc', 'xyz')).toBe(0)
  })

  it('da los valores de referencia de Winkler', () => {
    expect(jaroWinkler('martha', 'marhta')).toBeCloseTo(0.961, 3)
    expect(jaroWinkler('dwayne', 'duane')).toBeCloseTo(0.84, 2)
  })

  it('tolera plurales y errores de tipeo', () => {
    expect(jaroWinkler('fotografia', 'fotografias')).toBeGreaterThan(0.93)
    expect(jaroWinkler('programacion', 'programcion')).toBeGreaterThan(0.93)
  })
})

describe('YAKE', () => {
  it('pone primero los términos que caracterizan el documento', () => {
    const text = `Voluntaria en albergue de rescate animal.
Cuidado de perros rescatados y campañas de adopción.
Rescate animal en Lima y campañas de esterilización.`
    const top = extractKeywords(text, { top: 5 }).map((keyword) => keyword.normalized)
    expect(top).toContain('rescate animal')
  })

  it('no propone palabras vacías al inicio ni al final', () => {
    const keywords = extractKeywords('Trabajo con niños de la comunidad y con sus familias.')
    for (const { normalized } of keywords) {
      expect(normalized).not.toMatch(/^(de|la|con|y|sus)\b|\b(de|la|con|y|sus)$/)
    }
  })

  it('devuelve una lista vacía con un texto vacío', () => {
    expect(extractKeywords('   ')).toEqual([])
  })
})

describe('Sugerencia de habilidades', () => {
  it('normaliza sinónimos y herramientas al catálogo, con su evidencia', () => {
    const suggestions = suggestSkills('Desarrollo de APIs en Python.\nDocente de reforzamiento escolar.')
    const byLabel = new Map(suggestions.map((s) => [s.label, s]))
    expect(byLabel.get('Programación')?.evidence).toMatch(/Python/)
    expect(byLabel.has('Enseñanza')).toBe(true)
    expect(byLabel.has('Tutoría')).toBe(true)
  })

  it('omite las habilidades que el perfil ya tiene', () => {
    const labels = suggestSkills('Programador Python. Fotografía de eventos.', ['programación']).map((s) => s.label)
    expect(labels).not.toContain('Programación')
    expect(labels).toContain('Fotografía')
  })

  it('no confunde palabras cortas parecidas', () => {
    expect(suggestSkills('Manejo de SQL y Git.').map((s) => s.label)).toContain('Programación')
    expect(suggestSkills('Viaje a Sevilla con amigos.').map((s) => s.label)).not.toContain('Programación')
  })
})

describe('Lectura del PDF en el navegador', () => {
  it('extrae el texto de un PDF', async () => {
    const text = await extractPdfText(makePdf(['Programador Python', 'Docente de ingles']))
    expect(text).toContain('Programador Python')
  })

  it('sugiere habilidades a partir del archivo', async () => {
    const result = await suggestSkillsFromCv(
      makePdf(['Luis Ramirez', 'Experiencia: programador Python y JavaScript.', 'Voluntario: clases de reforzamiento para escolares.']),
      [],
    )
    expect(result.status).toBe('ok')
    const labels = result.status === 'ok' ? result.suggestions.map((s) => s.label) : []
    expect(labels).toEqual(expect.arrayContaining(['Programación', 'Tutoría']))
  })

  it('avisa cuando el PDF no tiene texto', async () => {
    expect(await suggestSkillsFromCv(makePdf([]), [])).toEqual({ status: 'no_text' })
  })

  it('rechaza archivos que no son PDF sin leerlos', async () => {
    const file = new File(['hola'], 'cv.txt', { type: 'text/plain' })
    expect(await suggestSkillsFromCv(file, [])).toEqual({ status: 'not_pdf' })
  })

  it('informa un error si el PDF está dañado', async () => {
    const file = new File(['%PDF-1.4 dañado'], 'cv.pdf', { type: 'application/pdf' })
    expect(await suggestSkillsFromCv(file, [])).toEqual({ status: 'error' })
  })
})
