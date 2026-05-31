<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      
      <!-- Left side: Quick summary / Avatar card -->
      <div class="md:col-span-1 space-y-6">
        <AppCard class="text-center py-6 relative overflow-hidden">
          <div class="absolute -right-12 -top-12 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />
          <div class="relative z-10 flex flex-col items-center">
            <div class="w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-indigo-500/25 mb-4 select-none">
              {{ userInitial }}
            </div>
            <h3 class="text-lg font-bold text-slate-100">{{ authStore.user?.fullName || authStore.user?.username }}</h3>
            <p class="text-xs text-slate-500 mt-1">@{{ authStore.user?.username }}</p>
            
            <div class="mt-4 flex flex-wrap gap-2 justify-center">
              <AppBadge :variant="authStore.user?.status === 'ACTIVE' ? 'success' : 'warning'" dot>
                {{ authStore.user?.status === 'ACTIVE' ? 'Đã kích hoạt' : 'Chờ xác thực' }}
              </AppBadge>
              <AppBadge variant="info" v-if="authStore.isAdmin">Admin</AppBadge>
              <AppBadge variant="default" v-else>Thành viên</AppBadge>
            </div>
          </div>
        </AppCard>
        
        <!-- Referral Summary Box -->
        <AppCard title="Hệ thống giới thiệu">
          <div class="space-y-4 text-sm">
            <div>
              <p class="text-xs text-slate-500">Mã giới thiệu của bạn</p>
              <p class="font-mono font-bold text-lg text-slate-200 mt-0.5 tracking-wider">{{ authStore.user?.referralCode || 'Không có' }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500">Người giới thiệu bạn</p>
              <p class="text-slate-200 mt-0.5">{{ authStore.user?.referrer || 'Trực tiếp / Không có' }}</p>
            </div>
          </div>
        </AppCard>
      </div>

      <!-- Right side: Edit Forms -->
      <div class="md:col-span-2 space-y-6">
        
        <!-- Profile Info Edit -->
        <AppCard title="Thông tin cá nhân" subtitle="Chỉnh sửa thông tin liên hệ của bạn">
          <form @submit.prevent="handleUpdateProfile" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AppInput
                v-model="profileForm.fullName"
                label="Họ tên đầy đủ"
                placeholder="Nguyễn Văn A"
                required
              />
              <AppInput
                v-slot="{ id }"
                label="Tên đăng nhập (Username)"
                disabled
                hint="Không thể chỉnh sửa tên đăng nhập"
              >
                <input
                  :id="id"
                  v-model="profileForm.username"
                  disabled
                  class="w-full bg-white/4 border border-white/8 rounded-xl px-4 py-2.5 text-sm text-slate-400 cursor-not-allowed outline-none"
                />
              </AppInput>
            </div>
            
            <AppInput
              v-slot="{ id }"
              label="Địa chỉ Email"
              disabled
              hint="Email đã được xác thực"
            >
              <input
                :id="id"
                v-model="profileForm.email"
                disabled
                class="w-full bg-white/4 border border-white/8 rounded-xl px-4 py-2.5 text-sm text-slate-400 cursor-not-allowed outline-none"
              />
            </AppInput>
            
            <div class="flex justify-end pt-2">
              <AppButton type="submit" :loading="profileLoading" size="md">
                Lưu thay đổi
              </AppButton>
            </div>
          </form>
        </AppCard>

        <!-- Security / Password Update -->
        <AppCard title="Bảo mật & Mật khẩu" subtitle="Bổ sung hoặc thay đổi mật khẩu của bạn">
          <form @submit.prevent="handleUpdatePassword" class="space-y-4">
            <AppInput
              v-model="passwordForm.currentPassword"
              label="Mật khẩu hiện tại"
              type="password"
              placeholder="••••••••"
              hint="Để trống nếu tài khoản của bạn đăng ký qua Google OAuth và chưa có mật khẩu"
            />
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AppInput
                v-model="passwordForm.newPassword"
                label="Mật khẩu mới"
                type="password"
                placeholder="Tối thiểu 8 ký tự"
                required
              />
              <AppInput
                v-model="passwordForm.confirmPassword"
                label="Xác nhận mật khẩu mới"
                type="password"
                placeholder="••••••••"
                required
              />
            </div>

            <div class="flex justify-end pt-2">
              <AppButton type="submit" :loading="passwordLoading" variant="secondary" size="md">
                Cập nhật mật khẩu
              </AppButton>
            </div>
          </form>
        </AppCard>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import type { ProfileResponse } from '~/types/api'

definePageMeta({ middleware: 'auth' })

const authStore = useAuthStore()
const api = useApi()
const toast = useToast()

const profileLoading = ref(false)
const passwordLoading = ref(false)

const userInitial = computed(() => {
  const name = authStore.user?.fullName || authStore.user?.username || '?'
  return name.charAt(0).toUpperCase()
})

const profileForm = reactive({
  fullName: '',
  username: '',
  email: ''
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

onMounted(() => {
  syncProfileData()
})

function syncProfileData() {
  if (authStore.user) {
    profileForm.fullName = authStore.user.fullName || ''
    profileForm.username = authStore.user.username || ''
    profileForm.email = authStore.user.email || ''
  }
}

async function handleUpdateProfile() {
  if (!profileForm.fullName.trim()) {
    toast.error('Họ tên không được để trống')
    return
  }

  profileLoading.value = true
  try {
    const updatedUser = await api.put<ProfileResponse>('/api/auth/profile', {
      fullName: profileForm.fullName.trim()
    })
    authStore.setUser(updatedUser)
    toast.success('Cập nhật hồ sơ thành công!')
  } catch (e: any) {
    toast.error('Cập nhật hồ sơ thất bại', e.message || 'Lỗi hệ thống')
  } finally {
    profileLoading.value = false
  }
}

async function handleUpdatePassword() {
  if (passwordForm.newPassword.length < 8) {
    toast.error('Mật khẩu mới phải dài tối thiểu 8 ký tự')
    return
  }

  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    toast.error('Mật khẩu xác nhận không trùng khớp')
    return
  }

  passwordLoading.value = true
  try {
    await api.put('/api/auth/password', {
      currentPassword: passwordForm.currentPassword || undefined,
      newPassword: passwordForm.newPassword
    })
    
    // Clear password inputs
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    
    toast.success('Cập nhật mật khẩu thành công!')
  } catch (e: any) {
    toast.error('Cập nhật mật khẩu thất bại', e.message || 'Sai mật khẩu hiện tại hoặc lỗi hệ thống')
  } finally {
    passwordLoading.value = false
  }
}
</script>
