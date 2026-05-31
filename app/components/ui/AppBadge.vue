<template>
  <span :class="['inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium', colorClasses]">
    <span v-if="dot" class="w-1.5 h-1.5 rounded-full bg-current" />
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  label?: string
  variant?: 'success' | 'error' | 'warning' | 'info' | 'default' | 'pending'
  dot?: boolean
}>(), { variant: 'default', dot: false })

const colorClasses = computed(() => ({
  success: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
  error: 'bg-red-500/15 text-red-400 border border-red-500/20',
  warning: 'bg-amber-500/15 text-amber-400 border border-amber-500/20',
  info: 'bg-blue-500/15 text-blue-400 border border-blue-500/20',
  pending: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20',
  default: 'bg-slate-500/15 text-slate-400 border border-slate-500/20',
}[props.variant]))
</script>
