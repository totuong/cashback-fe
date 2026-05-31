<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="inputId" class="text-sm font-medium text-slate-300">
      {{ label }}
      <span v-if="required" class="text-red-400 ml-0.5">*</span>
    </label>
    <div class="relative">
      <div v-if="$slots.prefix" class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
        <slot name="prefix" />
      </div>
      <input
        :id="inputId"
        v-bind="inputAttrs"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        :class="[
          'w-full glass rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500',
          'border transition-all duration-200 outline-none',
          error
            ? 'border-red-500/60 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
            : 'border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20',
          $slots.prefix ? 'pl-9' : 'pl-4',
          $slots.suffix ? 'pr-9' : 'pr-4',
          disabled ? 'opacity-50 cursor-not-allowed' : '',
        ]"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <div v-if="$slots.suffix" class="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
        <slot name="suffix" />
      </div>
    </div>
    <p v-if="error" class="text-xs text-red-400 flex items-center gap-1">
      <svg class="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
      </svg>
      {{ error }}
    </p>
    <p v-else-if="hint" class="text-xs text-slate-500">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  modelValue?: string | number
  label?: string
  type?: string
  placeholder?: string
  error?: string
  hint?: string
  disabled?: boolean
  required?: boolean
  id?: string
}>(), {
  type: 'text',
  disabled: false,
  required: false,
})

defineEmits(['update:modelValue'])

const attrs = useAttrs()
// Strip class from attrs to avoid double-applying
const inputAttrs = computed(() => {
  const { class: _, ...rest } = attrs as Record<string, any>
  return rest
})

const inputId = props.id || useId()
</script>
