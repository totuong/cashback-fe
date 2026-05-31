<template>
  <div class="flex items-center justify-between gap-2 mt-4">
    <p class="text-xs text-slate-400">
      Hiển thị <span class="text-slate-200 font-medium">{{ from }}-{{ to }}</span>
      trong <span class="text-slate-200 font-medium">{{ total }}</span> kết quả
    </p>
    <div class="flex items-center gap-1">
      <button
        :disabled="currentPage <= 1"
        @click="$emit('change', currentPage - 1)"
        class="w-8 h-8 flex items-center justify-center rounded-lg glass glass-hover text-slate-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        v-for="page in pages"
        :key="page"
        @click="page !== '...' && $emit('change', Number(page))"
        :class="[
          'w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-all',
          page === currentPage
            ? 'gradient-bg text-white shadow-lg shadow-indigo-500/25'
            : page === '...'
              ? 'text-slate-500 cursor-default'
              : 'glass glass-hover text-slate-400 hover:text-white',
        ]"
      >
        {{ page }}
      </button>
      <button
        :disabled="currentPage >= totalPages"
        @click="$emit('change', currentPage + 1)"
        class="w-8 h-8 flex items-center justify-center rounded-lg glass glass-hover text-slate-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  currentPage: number
  totalPages: number
  total: number
  pageSize?: number
}>()
defineEmits<{ change: [page: number] }>()

const from = computed(() => (props.currentPage - 1) * (props.pageSize || 10) + 1)
const to = computed(() => Math.min(props.currentPage * (props.pageSize || 10), props.total))

const pages = computed(() => {
  const p: (number | '...')[] = []
  const total = props.totalPages
  if (total <= 7) {
    for (let i = 1; i <= total; i++) p.push(i)
  } else {
    p.push(1)
    if (props.currentPage > 3) p.push('...')
    for (let i = Math.max(2, props.currentPage - 1); i <= Math.min(total - 1, props.currentPage + 1); i++) p.push(i)
    if (props.currentPage < total - 2) p.push('...')
    p.push(total)
  }
  return p
})
</script>
