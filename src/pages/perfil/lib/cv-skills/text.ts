/** Lowercase without accents: "Programación" -> "programacion". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

/** Spanish (and a few English) words that never start or end a keyword. */
export const STOPWORDS = new Set(
  [
    'a', 'al', 'algo', 'algun', 'alguna', 'algunas', 'alguno', 'algunos', 'ante', 'antes', 'asi', 'aun', 'bajo',
    'bien', 'cada', 'casi', 'como', 'con', 'contra', 'cual', 'cuales', 'cuando', 'de', 'del', 'desde', 'donde',
    'dos', 'durante', 'e', 'el', 'ella', 'ellas', 'ellos', 'en', 'entre', 'era', 'eran', 'es', 'esa', 'esas',
    'ese', 'eso', 'esos', 'esta', 'estan', 'estas', 'este', 'esto', 'estos', 'estoy', 'fue', 'fueron', 'ha',
    'han', 'hasta', 'hay', 'he', 'la', 'las', 'le', 'les', 'lo', 'los', 'mas', 'me', 'mi', 'mis', 'muy', 'nada',
    'ni', 'no', 'nos', 'nuestra', 'nuestro', 'o', 'otra', 'otras', 'otro', 'otros', 'para', 'pero', 'poco',
    'por', 'porque', 'que', 'quien', 'se', 'segun', 'ser', 'si', 'sin', 'sobre', 'solo', 'son', 'soy', 'su',
    'sus', 'tambien', 'tan', 'te', 'tener', 'tengo', 'todo', 'todos', 'tras', 'tu', 'tus', 'u', 'un', 'una',
    'unas', 'uno', 'unos', 'y', 'ya', 'yo', 'actualidad', 'actual', 'ano', 'anos', 'mes', 'meses', 'enero',
    'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'septiembre', 'octubre',
    'noviembre', 'diciembre', 'presente', 'nivel', 'and', 'of', 'the', 'in', 'to', 'for', 'with',
  ],
)

export function isStopword(token: string): boolean {
  return STOPWORDS.has(normalize(token))
}

/** Sentences, split on end punctuation, bullets and line breaks (CVs are mostly lists). */
export function splitSentences(text: string): string[] {
  return text
    .split(/[.!?;:\n\r•●▪·|]+/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

/** Word tokens keep letters, digits and the symbols of names like C++, C# or Node.js. */
export function tokenize(sentence: string): string[] {
  return sentence.match(/[\p{L}\p{N}][\p{L}\p{N}+#.\-']*[\p{L}\p{N}+#]|[\p{L}\p{N}]/gu) ?? []
}
