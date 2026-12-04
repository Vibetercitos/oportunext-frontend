// Verifica que React Compiler optimice todos los componentes y hooks de src/.
// Cuando el compilador no entiende un componente, lo deja sin optimizar sin
// avisar en el build: este chequeo lo hace visible y falla el CI.
// Uso: npm run check:compiler
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { transformSync } from '@babel/core'
import reactCompiler from 'babel-plugin-react-compiler'

const root = fileURLToPath(new URL('..', import.meta.url))

/** Excepciones aceptadas, con su motivo. Quitar la entrada cuando el archivo compile. */
const ALLOWED = {
  'src/features/onboarding/ui/OnboardingPanel.tsx':
    'efecto de montaje intencional (eslint-disable) y función recursiva `run`; el compilador 1.0 no los soporta',
}

/** Cómo corregir los motivos más comunes de React Compiler 1.0. */
const HINTS = [
  [/finalizer/, 'saca el bloque finally: pon su código después del try/catch'],
  [/value blocks/, 'saca los ternarios, ?., ?? y && del try/catch: calcúlalos antes o en una función fuera del componente'],
  [/Import expressions|ImportExpression/, 'mueve el import() dinámico a una función fuera del componente'],
  [/optional.*logical test/, 'mueve la expresión con ?. a una función fuera del componente'],
  [/ESLint rules were disabled/, 'quita el eslint-disable de react-hooks (por ejemplo, con useEffectEvent)'],
]

function sources(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sources(path)
    return /\.tsx?$/.test(entry.name) && !/\.(test|spec)\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path] : []
  })
}

let compiled = 0
const failures = []
const stillAllowed = new Set()
for (const file of sources(join(root, 'src'))) {
  const name = relative(root, file)
  const events = []
  transformSync(readFileSync(file, 'utf8'), {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ['typescript', 'jsx'] },
    plugins: [[reactCompiler, { panicThreshold: 'none', logger: { logEvent: (_file, event) => events.push(event) } }]],
  })
  compiled += events.filter((event) => event.kind === 'CompileSuccess').length
  for (const event of events) {
    if (event.kind !== 'CompileError' && event.kind !== 'PipelineError') continue
    if (ALLOWED[name]) {
      stillAllowed.add(name)
      continue
    }
    const reason = event.detail?.reason ?? event.detail?.options?.reason ?? String(event.data ?? event.kind)
    const hint = HINTS.find(([pattern]) => pattern.test(reason))?.[1]
    failures.push(`${name}: ${reason}${hint ? `\n    Corrección: ${hint}.` : ''}`)
  }
}

console.log(`React Compiler: ${compiled} componentes y hooks optimizados.`)
for (const name of stillAllowed) console.log(`Excepción aceptada: ${name} (${ALLOWED[name]})`)
for (const name of Object.keys(ALLOWED).filter((name) => !stillAllowed.has(name))) {
  console.log(`Aviso: ${name} ya compila; quítalo de ALLOWED en scripts/react-compiler-check.mjs.`)
}
if (failures.length > 0) {
  console.error(`\n${failures.length} componente(s) sin optimizar:\n${failures.map((failure) => `  ${failure}`).join('\n')}`)
  process.exit(1)
}
