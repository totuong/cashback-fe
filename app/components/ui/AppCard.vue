<template>
  <div :class="['glass rounded-2xl p-6 fade-in', glow ? 'glow-pulse' : '']">
    <div v-if="title || $slots.header" class="flex items-center justify-between mb-5">
      <div>
        <h3 v-if="title" class="text-base font-semibold text-slate-100">{{ title }}</h3>
        <p v-if="subtitle" class="text-xs text-slate-400 mt-0.5">{{ subtitle }}</p>
      </div>
      <slot name="header" />
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  subtitle?: string
  glow?: boolean
}>(), { glow: false })
</script>
