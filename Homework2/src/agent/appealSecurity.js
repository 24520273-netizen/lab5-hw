const forbiddenSchemes = /^(javascript|data|vbscript|file):/i

export function isAllowedSourceReference(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return false
  }

  const normalized = [...value.normalize('NFKC')]
    .filter(character => {
      const codePoint = character.codePointAt(0)
      return codePoint > 0x20 && codePoint !== 0x7f
    })
    .join('')

  return !forbiddenSchemes.test(normalized)
}
