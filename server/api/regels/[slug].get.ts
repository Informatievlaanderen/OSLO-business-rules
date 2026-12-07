import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'
import type { RegelDetail } from '~/types/regelDetail'

const FORMAT_MAP: Record<string, string> = {
  ttl: 'text/turtle',
  jsonld: 'application/ld+json',
  trig: 'application/trig',
  n3: 'text/n3',
  bal: 'text/vnd.ibm.odm',
}

function parseFrontmatter(content: string): { data: Record<string, any>; body: string } {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) {
    return { data: {}, body: content }
  }

  const frontmatter = match[1]
  const body = match[2]
  const data: Record<string, any> = {}

  for (const line of frontmatter.split('\n')) {
    const colonIndex = line.indexOf(':')
    if (colonIndex === -1) continue
    const key = line.slice(0, colonIndex).trim()
    let value: any = line.slice(colonIndex + 1).trim()

    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }

    data[key] = value
  }

  return { data, body }
}

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Missing slug' })
  }

  // Check if the slug has a format extension (e.g. "parkeerkaart.ttl")
  const formatMatch = slug.match(/^(.+)\.(ttl|jsonld|trig|n3|bal)$/)
  if (formatMatch) {
    const baseSlug = formatMatch[1]
    const ext = formatMatch[2]

    // Try to serve the raw format file from content/regels/
    const filePath = resolve(process.cwd(), 'content', 'regels', `${baseSlug}.${ext}`)
    if (existsSync(filePath)) {
      const content = readFileSync(filePath, 'utf-8')
      setHeader(event, 'Content-Type', `${FORMAT_MAP[ext]}; charset=utf-8`)
      setResponseStatus(event, 200)
      return content
    }

    // Fallback: try the .md file and return its body as plain text
    const mdPath = resolve(process.cwd(), 'content', 'regels', `${baseSlug}.md`)
    if (existsSync(mdPath)) {
      const mdContent = readFileSync(mdPath, 'utf-8')
      const { body } = parseFrontmatter(mdContent)
      setHeader(event, 'Content-Type', `${FORMAT_MAP[ext]}; charset=utf-8`)
      setResponseStatus(event, 200)
      return body
    }

    throw createError({ statusCode: 404, statusMessage: 'Bestand niet gevonden' })
  }

  // No format extension: return JSON detail
  const filePath = resolve(process.cwd(), 'content', 'regels', `${slug}.md`)
  if (!existsSync(filePath)) {
    throw createError({ statusCode: 404, statusMessage: 'Regel niet gevonden' })
  }

  const content = readFileSync(filePath, 'utf-8')
  const { data, body } = parseFrontmatter(content)

  return {
    title: data.title ?? slug,
    description: data.description ?? '',
    slug,
    body,
    beslissendeDienst: data.beslissendeDienst,
    juridischeBasis: data.juridischeBasis,
    geldigVanaf: data.geldigVanaf,
    naamInUitdrukking: data.naamInUitdrukking,
    regeltaal: data.regeltaal,
  } as RegelDetail
})
