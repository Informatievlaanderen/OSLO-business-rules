<template>
  <vl-action-group mod-collapse-s>
    <slot />
    <vl-button @click="() => openSource(`${basePath}.ttl`)" mod-secondary mod-small>
      <vl-icon icon="download-harddisk" mod-before></vl-icon>
      .ttl
    </vl-button>
    <vl-button @click="() => openSource(`${basePath}.jsonld`)" mod-secondary mod-small>
      <vl-icon icon="download-harddisk" mod-before></vl-icon>
      .jsonld
    </vl-button>
    <vl-button @click="() => openSource(`${basePath}.trig`)" mod-secondary mod-small>
      <vl-icon icon="download-harddisk" mod-before></vl-icon>
      .trig
    </vl-button>
    <vl-button @click="() => openSource(`${basePath}.n3`)" mod-secondary mod-small>
      <vl-icon icon="download-harddisk" mod-before></vl-icon>
      .n3
    </vl-button>
    <vl-button @click="() => openSource(`${basePath}.bal`)" mod-secondary mod-small>
      <vl-icon icon="download-harddisk" mod-before></vl-icon>
      .bal
    </vl-button>
  </vl-action-group>
</template>

<script setup lang="ts" name="actionButtons">
import { openSource } from '~/utils/utils'

const route = useRoute()
const basePath = computed(() => `/regels/${route.params.slug}`)
</script>
