import { readFileSync, readdirSync, existsSync } from 'fs'
import { resolve } from 'path'
import type { RegelOverzicht } from '~/types/regelOverzicht'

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

    // Remove quotes
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }

    data[key] = value
  }

  return { data, body }
}

export default defineEventHandler(async () => {
  const regelsDir = resolve(process.cwd(), 'content', 'regels')

  if (!existsSync(regelsDir)) {
    return { total: 0, items: [] }
  }

  const files = readdirSync(regelsDir).filter((f) => f.endsWith('.md'))

  const items: RegelOverzicht[] = files.map((file) => {
    const content = readFileSync(resolve(regelsDir, file), 'utf-8')
    const { data } = parseFrontmatter(content)
    const slug = file.replace(/\.md$/, '')

    return {
      title: data.title ?? slug,
      description: data.description ?? '',
      slug,
      beslissendeDienst: data.beslissendeDienst,
      juridischeBasis: data.juridischeBasis,
      geldigVanaf: data.geldigVanaf,
      naamInUitdrukking: data.naamInUitdrukking,
      regeltaal: data.regeltaal,
    }
  })

  return { total: items.length, items }
})
