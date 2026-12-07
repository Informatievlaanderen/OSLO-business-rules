<template>
  <content-header
    title="OSLO"
    href="https://www.vlaanderen.be/digitaal-vlaanderen"
    subtitle="Business rules"
    :background="{
      src: 'https://assets.vlaanderen.be/image/upload/v1590772805/AIV_OVE_computer-2_jhgsfq.jpg',
      alt: 'Business rules',
    }"
  />

  <vl-layout>
    <vl-region>
      <vl-grid mod-v-center mod-stacked>
        <vl-column width="12">
          <div class="h1-sublink">
            <vl-title mod-no-space-bottom tag-name="h1">
              {{ regel?.title }}
            </vl-title>
          </div>
          <p v-if="regel?.description" class="vl-u-text--lead">
            {{ regel.description }}
          </p>
        </vl-column>

        <vl-column width="12">
          <action-buttons>
            <vl-button type="button" @click="navigateTo('/')">
              Terug naar overzicht
            </vl-button>
          </action-buttons>
        </vl-column>

        <vl-column width="12">
          <vl-title tag-name="h2" mod-h3>Eigenschappen</vl-title>
          <vl-data-table>
            <tbody>
              <tr>
                <td>
                  <vl-link href="http://www.w3.org/2004/02/skos/core#prefLabel" external>
                    Label
                  </vl-link>
                </td>
                <td>{{ regel.naamInUitdrukking ?? 'Niet beschikbaar' }}</td>
              </tr>
              <tr>
                <td>Juridische basis</td>
                <td>
                  <a
                    v-if="regel.juridischeBasis"
                    :href="regel.juridischeBasis"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ regel.juridischeBasis }}
                  </a>
                  <span v-else>Niet beschikbaar</span>
                </td>
              </tr>
              <tr>
                <td>Beslissende dienst</td>
                <td>{{ regel.beslissendeDienst ?? 'Niet beschikbaar' }}</td>
              </tr>
              <tr>
                <td>Geldig vanaf</td>
                <td>{{ regel.geldigVanaf ?? 'Niet beschikbaar' }}</td>
              </tr>
              <tr>
                <td>Regeltaal</td>
                <td>{{ regel.regeltaal ?? 'Niet beschikbaar' }}</td>
              </tr>
            </tbody>
          </vl-data-table>
        </vl-column>

        <vl-column width="12">
          <vl-typography>
            <div class="content-body" v-html="renderedBody" />
          </vl-typography>
        </vl-column>
      </vl-grid>
    </vl-region>
  </vl-layout>

  <content-footer />
</template>

<script setup lang="ts">
import type { RegelDetail } from '~/types/regelDetail'

const route = useRoute()
const slug = route.params.slug as string

const { data: regel } = await useAsyncData<RegelDetail | null>(
  `regel-${slug}`,
  async () => {
    try {
      return await $fetch(`/api/regels/${slug}`)
    } catch (err) {
      console.error('Error loading regel:', err)
      return null
    }
  },
)

if (!regel.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Regel niet gevonden',
  })
}

function renderMarkdown(md: string): string {
  let html = md
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\|(.+)\|/g, (match) => {
      if (match.includes('---')) return ''
      const cells = match.split('|').filter(c => c.trim())
      return `<tr>${cells.map(c => `<td>${c.trim()}</td>`).join('')}</tr>`
    })
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    .replace(/\n\n/g, '</p><p>')

  html = html.replace(/(<tr>.*<\/tr>)/g, '<table>$1</table>')
  html = html.replace(/(<li>.*<\/li>)/gs, (match) => {
    if (!match.startsWith('<ul>')) return `<ul>${match}</ul>`
    return match
  })

  return `<p>${html}</p>`
}

const renderedBody = computed(() => {
  if (!regel.value?.body) return ''
  return renderMarkdown(regel.value.body)
})

</script>
