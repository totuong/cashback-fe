<template>
  <AppCard class="overflow-hidden border border-white/10 relative">
    <!-- Gradient background decoration -->
    <div class="absolute -right-16 -top-16 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
    <div class="absolute -left-16 -bottom-16 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

    <div class="relative z-10 space-y-5">
      <div>
        <h3 class="text-lg font-bold text-slate-100">Chuyển link mua sắm hoàn tiền</h3>
        <p class="text-sm text-slate-400 mt-1">Dán link sản phẩm Shopee hoặc TikTok Shop để nhận hoa hồng hoàn tiền</p>
      </div>

      <!-- Platform Selection -->
      <div class="grid grid-cols-2 gap-3">
        <button
          type="button"
          @click="form.platform = 'SHOPEE'"
          :class="[
            'flex items-center justify-center gap-3 py-3 rounded-xl border transition-all duration-300 font-semibold text-sm',
            form.platform === 'SHOPEE'
              ? 'bg-orange-500/20 border-orange-500/50 text-orange-400 shadow-lg shadow-orange-500/5'
              : 'glass border-white/5 text-slate-400 hover:border-white/10 hover:text-slate-300'
          ]"
        >
          <span class="text-base">🟠</span> Shopee
        </button>
        <button
          type="button"
          @click="form.platform = 'TIKTOK'"
          :class="[
            'flex items-center justify-center gap-3 py-3 rounded-xl border transition-all duration-300 font-semibold text-sm',
            form.platform === 'TIKTOK'
              ? 'bg-white/10 border-white/20 text-white shadow-lg'
              : 'glass border-white/5 text-slate-400 hover:border-white/10 hover:text-slate-300'
          ]"
        >
          <span class="text-base">⚫</span> TikTok Shop
        </button>
      </div>

      <!-- Input URL -->
      <div class="space-y-2">
        <label class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Link sản phẩm gốc</label>
        <div class="relative">
          <input
            v-model="form.originalUrl"
            type="url"
            placeholder="Dán link Shopee hoặc TikTok tại đây..."
            class="w-full bg-white/4 border border-white/8 rounded-xl px-4 py-3.5 pr-12 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all font-mono"
            @input="autoDetectPlatform"
          />
          <button
            v-if="form.originalUrl"
            type="button"
            @click="clearInput"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-1 transition-colors"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p v-if="error" class="text-xs text-rose-400 flex items-center gap-1.5">
          <span>⚠️</span> {{ error }}
        </p>
      </div>

      <!-- Submit Button -->
      <AppButton
        type="button"
        class="w-full text-sm font-semibold tracking-wide"
        size="lg"
        :loading="loading"
        :disabled="!form.originalUrl || !!error"
        @click="handleGenerate"
      >
        Tạo Link Hoàn Tiền
      </AppButton>

      <!-- Results Display -->
      <div v-if="result" class="fade-in mt-4 pt-4 border-t border-white/8 space-y-4">
        <div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Link hoàn tiền sẵn sàng!
            </span>
            <AppBadge :variant="result.platform === 'SHOPEE' ? 'warning' : 'default'">
              {{ result.platform }}
            </AppBadge>
          </div>

          <div class="flex gap-2">
            <input
              readonly
              :value="result.generatedLink"
              class="flex-1 bg-black/30 border border-white/5 rounded-xl px-3 py-2.5 text-xs text-emerald-300 font-mono select-all focus:outline-none"
              id="generated-link-input"
            />
            <button
              @click="copyResult"
              class="flex items-center justify-center w-11 h-11 bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 rounded-xl transition-all text-slate-200 hover:text-white shrink-0"
              title="Sao chép"
            >
              <svg v-if="!copied" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <svg v-else class="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </button>
          </div>
        </div>

        <div class="flex gap-3">
          <a
            :href="result.generatedLink"
            target="_blank"
            class="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 font-semibold text-sm text-white shadow-lg shadow-indigo-600/20 transition-all"
          >
            🚀 Mua sắm hoàn tiền
          </a>
          <button
            @click="resetForm"
            class="px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5 font-semibold text-sm text-slate-400 hover:text-slate-200 transition-all"
          >
            Tạo link mới
          </button>
        </div>
      </div>
    </div>
  </AppCard>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

interface GenerateLinkResponse {
  originalUrl: string
  platform: string
  generatedLink: string
}

const api = useApi()
const toast = useToast()

const loading = ref(false)
const copied = ref(false)
const error = ref('')

const form = reactive({
  originalUrl: '',
  platform: 'SHOPEE' as 'SHOPEE' | 'TIKTOK'
})

const result = ref<GenerateLinkResponse | null>(null)

function autoDetectPlatform() {
  error.value = ''
  const url = form.originalUrl.trim().toLowerCase()
  if (!url) return

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    // Basic validation
    return
  }

  if (url.includes('shopee') || url.includes('shp.ee')) {
    form.platform = 'SHOPEE'
  } else if (url.includes('tiktok') || url.includes('vt.tiktok.com')) {
    form.platform = 'TIKTOK'
  }
}

function clearInput() {
  form.originalUrl = ''
  error.value = ''
  result.value = null
}

function validateForm(): boolean {
  error.value = ''
  const url = form.originalUrl.trim()
  if (!url) {
    error.value = 'Vui lòng nhập đường dẫn'
    return false
  }

  try {
    new URL(url)
  } catch (e) {
    error.value = 'Định dạng link không hợp lệ (phải bắt đầu bằng http:// hoặc https://)'
    return false
  }

  const lowUrl = url.toLowerCase()
  if (form.platform === 'SHOPEE' && !lowUrl.includes('shopee') && !lowUrl.includes('shp.ee')) {
    error.value = 'Đường dẫn không giống link Shopee. Vui lòng kiểm tra lại.'
    return false
  }

  if (form.platform === 'TIKTOK' && !lowUrl.includes('tiktok')) {
    error.value = 'Đường dẫn không giống link TikTok. Vui lòng kiểm tra lại.'
    return false
  }

  return true
}

async function handleGenerate() {
  if (!validateForm()) return

  loading.value = true
  result.value = null
  
  try {
    const data = await api.post<GenerateLinkResponse>('/api/affiliate/generate', {
      originalUrl: form.originalUrl,
      platform: form.platform
    })
    result.value = data
    toast.success('Tạo link hoàn tiền thành công!')
  } catch (e: any) {
    toast.error('Tạo link thất bại', e.message || 'Có lỗi xảy ra trong quá trình tạo link')
  } finally {
    loading.value = false
  }
}

async function copyResult() {
  if (!result.value?.generatedLink) return
  try {
    await navigator.clipboard.writeText(result.value.generatedLink)
    copied.value = true
    toast.success('Đã sao chép link hoàn tiền!')
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (err) {
    toast.error('Không thể sao chép tự động')
  }
}

function resetForm() {
  form.originalUrl = ''
  result.value = null
  error.value = ''
}
</script>
