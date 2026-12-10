import ocrWorker from 'tesseract.js/dist/worker.min.js?url'

export async function recognizePoster(file: File) {
  // Normalize browser-supported formats (including WebP) and bound OCR work.
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const maxSide = Math.max(bitmap.width, bitmap.height)
  const smallPoster = maxSide < 1000
  try {
    const scale = Math.min(2400 / maxSide, smallPoster ? Math.min(3, 1450 / maxSide) : 1)
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d', { alpha: false })!
    context.fillStyle = 'white'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  } finally {
    bitmap.close()
  }
  const { createWorker, PSM } = await import('tesseract.js')
  const worker = await new Promise<Awaited<ReturnType<typeof createWorker>>>((resolve, reject) => {
    void createWorker('spa', 1, {
      workerPath: ocrWorker,
      workerBlobURL: false,
      errorHandler: reject,
    }).then(resolve, reject)
  })
  try {
    if (smallPoster) await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO })
    const { data } = await worker.recognize(canvas)
    return data.text.trim()
  } finally {
    await worker.terminate()
  }
}

async function loadNer() {
  const [{ env, pipeline }, { default: mjs }, { default: wasm }] = await Promise.all([
    import('@huggingface/transformers'),
    import('onnxruntime-web/ort-wasm-simd-threaded.mjs?url'),
    import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url'),
  ])
  env.allowLocalModels = false
  env.useWasmCache = false // The assets are served by this app; no blob scripts needed.
  env.backends.onnx.wasm!.numThreads = 1
  env.backends.onnx.wasm!.wasmPaths = { mjs, wasm }
  return pipeline('token-classification', 'Xenova/distilbert-base-multilingual-cased-ner-hrl', {
    revision: 'c2a4dbf593c57f47004c5bc2d3770d311aee9c43',
    dtype: 'int8',
    device: 'wasm',
  })
}

let ner: ReturnType<typeof loadNer> | undefined

export async function recognizePlace(text: string) {
  ner ??= loadNer().catch((error: unknown) => {
    ner = undefined
    throw error
  })
  const classify = await ner
  // Stay below the model's token limit, including text with many subword tokens.
  const chunks = text.replace(/\s+/g, ' ').match(/.{1,350}(?:\s+|$)|.{1,350}/gu) ?? []
  const places = new Map<string, string>()
  for (const chunk of chunks) {
    for (const entity of await classify(chunk, { aggregation_strategy: 'simple' })) {
      const name = entity.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      // Reject partial subwords, e.g. “Are” detected inside “Arequipa”.
      if (entity.entity_group === 'LOC' && entity.score >= 0.65 && new RegExp(`(?<![\\p{L}\\p{M}])${name}(?![\\p{L}\\p{M}])`, 'iu').test(chunk)) {
        places.set(entity.word.toLowerCase(), entity.word)
      }
    }
    if (places.size > 1) return undefined
  }
  return places.values().next().value
}
