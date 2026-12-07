<template>
  <content-header
    title="Business rules"
    href="https://www.vlaanderen.be/digitaal-vlaanderen"
    :background="{
      src: 'https://assets.vlaanderen.be/image/upload/v1590772805/AIV_OVE_computer-2_jhgsfq.jpg',
      alt: 'Business rules',
    }"
  />
  <vl-layout>
    <vl-region>
      <vl-grid mod-v-center mod-center mod-stacked>
        <vl-column width="12">
          <vl-title mod-no-space-bottom tag-name="h1">
            Business rules
          </vl-title>
          <p>
            Dit platform publiceert beslissingsregels van de Vlaamse overheid
            volgens de
            <a href="https://www.pieter.pm/voorstudie-generieke-regels/"
              >specificatie generieke regels</a
            >. Elke regel is beschikbaar in RDF, met uitdrukkingen in meerdere
            regeltalen, en kan via content-negotiation worden opgevraagd in
            verschillende formaten.
          </p>
          <p>
            De regels beschrijven <em>wat</em> een beslissing nodig heeft en
            <em>waarop</em> ze steunt: de juridische basis, de geldigheid in de
            tijd, de invoer als SHACL-shapes, de vertrouwensbasis van elk
            gegeven, en de uitvoer. Hoe ze beslist, staat in een aparte
            uitdrukking in een uitvoerbare regeltaal.
          </p>
        </vl-column>

        <vl-column width="12">
          <vl-form-group>
            <vl-input-field
              v-model="searchQuery"
              placeholder="Zoek op titel of beschrijving..."
              mod-block
            >
              <vl-icon slot="before" icon="search"></vl-icon>
            </vl-input-field>
          </vl-form-group>
        </vl-column>

        <vl-column>
          <vl-data-table>
            <thead>
              <tr>
                <th>Titel</th>
                <th>Beslissende dienst</th>
                <th>Geldig vanaf</th>
                <th>Regeltaal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-if="filteredRegels.length"
                v-for="regel in filteredRegels"
                :key="regel.slug"
              >
                <td>
                  <strong>{{ regel.title }}</strong>
                  <br />
                  <span class="vl-u-text--muted">{{ regel.description }}</span>
                </td>
                <td>{{ regel.beslissendeDienst ?? '—' }}</td>
                <td>{{ regel.geldigVanaf ?? '—' }}</td>
                <td>{{ regel.regeltaal ?? '—' }}</td>
                <td>
                  <vl-link :href="`/regels/${regel.slug}`">
                    Bekijk details
                  </vl-link>
                </td>
              </tr>
              <tr v-else>
                <td colspan="5" class="vl-u-align-center">
                  <span v-if="isLoading">Regels inladen...</span>
                  <span v-else>Geen regels gevonden</span>
                </td>
              </tr>
            </tbody>
          </vl-data-table>
        </vl-column>
      </vl-grid>
    </vl-region>
  </vl-layout>

  <content-footer />
</template>

<script setup lang="ts">
import type { RegelOverzicht } from '~/types/regelOverzicht'

const searchQuery = ref('')
const isLoading = ref(false)
const allRegels = ref<RegelOverzicht[]>([])

await useAsyncData('regels', async () => {
  isLoading.value = true
  try {
    const response = await $fetch<{ total: number; items: RegelOverzicht[] }>(
      '/api/regels',
    )
    allRegels.value = response.items ?? []
  } catch (err) {
    console.error('Error loading regels:', err)
  } finally {
    isLoading.value = false
  }
})

const filteredRegels = computed(() => {
  if (!searchQuery.value) return allRegels.value
  const q = searchQuery.value.toLowerCase()
  return allRegels.value.filter(
    (r) =>
      r.title?.toLowerCase().includes(q) ||
      r.description?.toLowerCase().includes(q) ||
      r.beslissendeDienst?.toLowerCase().includes(q),
  )
})
</script>
