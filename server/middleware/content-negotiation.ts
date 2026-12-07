import {
  SUPPORTED_EXTENSIONS,
  SUPPORTED_FORMATS,
} from '~/constants/constants'

export default defineEventHandler(async (event) => {
  const url: string = getRequestURL(event).pathname

  // Skip middleware for API routes to prevent double execution
  if (url.includes('/api/')) {
    return
  }

  const acceptHeader: string | undefined = getRequestHeader(event, 'accept')

  // Check if URL ends with any supported extension
  let extension: string | undefined = SUPPORTED_EXTENSIONS.find((ext: string) =>
    url.endsWith(ext),
  )

  const supportsFormat =
    extension ||
    (acceptHeader &&
      Object.values(SUPPORTED_FORMATS).some((fmt) =>
        acceptHeader.includes(fmt),
      ))

  if (!supportsFormat) {
    return
  }

  // If no extension in URL, derive it from accept header
  if (!extension && acceptHeader) {
    for (const [key, mimeType] of Object.entries(SUPPORTED_FORMATS)) {
      if (acceptHeader.includes(mimeType)) {
        extension = `.${key}`
        break
      }
    }
  }

  const contentType: string =
    SUPPORTED_FORMATS[(extension ?? '.ttl')?.replace('.', '')]

  if (extension || acceptHeader) {
    let apiPath: string | null = null

    // Remove any supported extension if present for matching
    let cleanPath = url
    for (const ext of SUPPORTED_EXTENSIONS) {
      if (cleanPath.endsWith(ext)) {
        cleanPath = cleanPath.slice(0, -ext.length)
        break
      }
    }

    // Match paths for business rules
    const regelsMatch = cleanPath.match(/^\/regels\/(.+)$/)

    if (regelsMatch) {
      apiPath = `/api/regels/${regelsMatch[1]}${extension}`
    }

    if (!apiPath) {
      return
    }

    try {
      const content = await $fetch<string>(apiPath, {
        headers: {
          Accept: contentType,
        },
      })

      setHeader(event, 'Content-Type', `${contentType}; charset=utf-8`)
      setResponseStatus(event, 200)

      return content
    } catch (err) {
      // Don't throw, let it fall through to the Vue page
      return
    }
  }
})
