export const SUPPORTED_FORMATS: Record<string, string> = {
  ttl: 'text/turtle',
  jsonld: 'application/ld+json',
  trig: 'application/trig',
  n3: 'text/n3',
  bal: 'text/vnd.ibm.odm',
}

export const SUPPORTED_EXTENSIONS = Object.keys(SUPPORTED_FORMATS).map(
  (ext) => `.${ext}`,
)
