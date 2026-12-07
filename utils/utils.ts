export const openSource = (source: string) => {
  if (!source) return
  window.open(source, '_blank')
}