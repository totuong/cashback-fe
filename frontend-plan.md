# Frontend Implementation Plan — Nuxt 4 + TypeScript + TailwindCSS

Mục tiêu: Lên kế hoạch triển khai giao diện SPA bằng Nuxt 4 (TypeScript) + TailwindCSS và kết nối tới API backend hiện có (Spring Boot). Tài liệu này là checklist triển khai, cấu trúc pages/components, các hợp đồng API (TypeScript interfaces), flow xác thực (email verify + Google OAuth), checklist kiểm thử và lệnh khởi tạo nhanh.

---

## Tổng quan ngắn
- Framework: Nuxt 4 (Nitro) với TypeScript
- Styling: TailwindCSS
- HTTP client: axios hoặc $fetch / useFetch (nuxt) — dùng wrapper để parse `ApiResponse<T>` chuẩn từ backend
- Auth: hỗn hợp OAuth2 (Google) và local login/register. Backend hiện hỗ trợ httpBasic, OAuth2, tokenless sessions — ưu tiên dùng OAuth2 cho Google login và triển khai token (JWT) sau này nếu cần.

---

## Checklist triển khai (high-level)
- [ ] Khởi tạo project Nuxt 4 + TypeScript + TailwindCSS.
- [ ] Tạo cấu trúc pages chính và components reusable.
- [ ] Tạo HTTP client wrapper xử lý `ApiResponse<T>` (success / error meta).
- [ ] Implement Auth pages: Register, Login, Verify email (link), Forgot/Reset password, Google OAuth entry.
- [ ] Implement User pages: Dashboard (wallet), Orders, Transactions, Withdrawals, Bank accounts, Affiliate tools.
- [ ] Implement Admin pages (ROLE_ADMIN): Summary, Users list, Orders list, Withdrawals summary.
- [ ] Add role-based route protection (middleware). Admin routes protected by check role via backend (call `/api/auth/me` or check JWT/claim).
- [ ] Testing: manual flows + a few integration tests (playwright / cypress optional).
- [ ] CI/CD: build and deploy to target (Netlify/Vercel/VPS). Ensure environment vars set (API_BASE_URL, GOOGLE_CLIENT_ID).

---

## NPM / Nuxt Init (quick start)
Windows (cmd.exe):

```bat
:: tạo project nuxt (lấy bản Nuxt 4 hiện tại)
npm create nuxt@latest frontend
cd frontend
:: cài đặt deps
npm install
:: cài tailwind
npx tailwindcss init -p
npm i -D tailwindcss postcss autoprefixer
```

Lưu ý: `npm create nuxt@latest` sẽ khởi tạo project với phiên bản Nuxt mới nhất (nếu bạn muốn chuẩn Nuxt 4, xác nhận phiên bản được tạo là Nuxt 4). Sau đó cấu hình `nuxt.config.ts` với Tailwind và TypeScript theo hướng dẫn Nuxt 4.

Starter scripts (package.json):
```json
"scripts": {
  "dev": "nuxt dev",
  "build": "nuxt build",
  "start": "nuxt start"
}
```

---

## Environment variables
- `API_BASE_URL` (ví dụ `http://localhost:8080`) — dùng để gọi các endpoint backend.
- `GOOGLE_CLIENT_ID` — để khởi tạo nút đăng nhập OAuth client-side (redirect sẽ dùng backend `/login/oauth2/code/google`).
- `APP_ORIGIN` — frontend origin (ví dụ `http://localhost:3000`) để backend redirect nếu cần.

---

## Pages & Components (recommended)
- pages/
  - /auth/register.vue
  - /auth/login.vue
  - /auth/verify.vue (redirect from backend verify link or show success)
  - /auth/forgot.vue
  - /auth/reset.vue
  - /dashboard/index.vue (user dashboard: wallet summary)
  - /orders/index.vue (user orders list)
  - /withdraw/index.vue (bank accounts + request)
  - /affiliate/index.vue (generate link + referrals)
  - /admin/index.vue (admin dashboard)
  - /admin/users.vue
  - /admin/orders.vue

- components/
  - AuthForm, RegisterForm, LoginForm
  - OrderList, OrderItem
  - WalletCard, TransactionList
  - BankAccountForm, WithdrawalForm
  - ReferralTree, GenerateLinkForm
  - AdminSummaryCard, Chart components

---

## Route protection / middleware
- Create Nuxt route middleware `auth.ts` that checks current user by calling `GET ${API_BASE_URL}/api/auth/me` (returns ApiResponse<ProfileResponse>). Store user in Nuxt state (Pinia or useState).
- Admin middleware `admin.ts` ensures `user.status`/roles contain admin (or call `/api/auth/me` and check role). If unauthorized, redirect to /auth/login.

---

## API Contracts (TypeScript interfaces)
Backend returns a standardized `ApiResponse<T>` shape. Implement a shared interface and DTOs below.

```ts
// api/types.ts
export interface ApiMeta {
  success: boolean;
  message: string;
  code: number;
  timestamp: number;
  extras?: Record<string, any> | null;
}
export interface ApiResponse<T> {
  meta: ApiMeta;
  data: T | null;
}

// Auth responses
export interface RegisterResponse { referralCode: string }
export interface LoginResponse { username: string; email: string; referralCode: string }
export interface ProfileResponse { id: string; username: string; email: string; fullName: string; referralCode: string; referrer: string; status: string }

// Order
export interface OrderResponse {
  id: string;
  platform: string;
  platformOrderId: string;
  productId: string;
  productName: string;
  totalSalesAmount: number;
  totalPlatformCommission: number;
  userCashbackAmount: number;
  referralCommissionAmount: number;
  status: string;
  clickTime?: string;
  orderTime?: string;
  createdAt?: string;
}

// Wallet, Transaction, Withdrawal, Affiliate, Admin types
export interface WalletDashboard { totalEarned: number; balance: number; pendingBalance: number; totalWithdrawn: number }
export interface TransactionItem { id: string; amount:number; balanceType:string; transactionType:string; referenceId:string; description:string; createdAt?:string }
export interface BankAccountResponse { id:string; bankName:string; bankCode:string; accountNumber:string; accountName:string }
export interface WithdrawalRequestResponse { id:string; amount:number; bankName:string; bankAccountNumber:string; bankAccountName:string; status:string; adminNote:string; createdAt?:string; updatedAt?:string }
export interface ReferralItem { id:string; username:string; email:string; fullName:string; status:string; createdAt?:string }
export interface AdminSummary { totalUsers:number; activeUsers:number; pendingUsers:number; ordersToday:number; totalSalesToday:number }
```

Use these interfaces in services and components.

---

## HTTP client wrapper (example)
Create `composables/useApi.ts` or a plugin. Example with axios:

```ts
import axios from 'axios'
import type { ApiResponse } from '~/api/types'

const api = axios.create({ baseURL: process.env.API_BASE_URL || 'http://localhost:8080', withCredentials: true })

export async function apiGet<T>(url: string) {
  const res = await api.get<ApiResponse<T>>(url)
  if (!res.data.meta.success) throw new Error(res.data.meta.message || 'API error')
  return res.data.data as T
}

export async function apiPost<T, B = any>(url: string, body?: B) {
  const res = await api.post<ApiResponse<T>>(url, body)
  if (!res.data.meta.success) throw new Error(res.data.meta.message || 'API error')
  return res.data.data as T
}
```

Notes:
- `withCredentials: true` if server uses session cookies. If you use JWT, adjust headers accordingly.
- Always check `meta.code` and `meta.message` for error flows.

---

## Auth flows
1. Register: POST `/api/auth/register` → backend sends verification email. After clicking link, user is ACTIVE.
2. Login (local): POST `/api/auth/login` (mock, backend returns basic user info). For full auth, implement token flow later.
3. Google OAuth: Redirect user to `/oauth2/authorization/google` (backend-managed). Backend `OAuth2LoginSuccessHandler` returns ApiResponse with user info — decide to issue JWT or set cookie for session.
4. Forgot/Reset: frontend calls `/api/auth/forgot-password` then `/reset-password`.

UI details:
- After register, show message "Check your email" and optionally a button "Resend verification" (call endpoint you may add later).
- After OAuth success, backend currently returns JSON; better redirect to frontend route `/auth/oauth-callback` and store token/cookie there.

---

## Admin dashboard specifics
- Endpoint used: `GET /api/admin/summary` (requires ROLE_ADMIN).
- Show cards: Total Users, Active Users, Pending Users, Orders Today, Total Sales Today.
- Also add links to: Users list page (GET users, implement server pagination endpoint later), Orders list (filter by date/status), Withdrawals pending.

UX notes:
- Add time-range filters (Today / 7 days / custom range). For range, backend endpoints will be needed (we added count/sum between dates for orders).
- Use charts (chart.js or apollo charts) for trends.

---

## Error handling & UX
- For API errors, display `meta.message` to user-friendly text. For validation errors, backend returns details in validation handler — show inline form errors.
- Global error handling: create `errorBoundary` or Nuxt plugin to catch unhandled exceptions and show fallback.

---

## Testing & QA
- Manual flows: registration -> verify -> login -> order list -> withdraw flow.
- E2E: add Cypress or Playwright tests for critical flows (register/login/google flow (integration with Google may be mocked), admin summary visible to admin only).

---

## Deployment notes
- Ensure `API_BASE_URL` points to production backend.
- If using OAuth, set authorized redirect URI in Google Console to `https://your-domain.com/login/oauth2/code/google`.
- Set `APP_ADMIN_EMAILS` (or `app.admin.emails`) in production env so admin role is assigned.

---

## Timeline (suggested, 2-week sprint)
- Day 1: Project init, Tailwind, base layout, header/footer, auth pages skeleton.
- Day 2-3: Implement register/login/verify/forgot/reset flows + API wrapper.
- Day 4-6: User dashboard, orders, wallet, transactions, withdrawals.
- Day 7: Affiliate pages (generate link + referrals view).
- Day 8-9: Admin pages: summary, users, orders.
- Day 10: UI polish, mobile responsive (Tailwind), animations.
- Day 11-12: Tests (E2E), bug fixes.
- Day 13-14: Deployment, environment setup, monitoring.

---

Nếu bạn muốn, tôi sẽ: 
- Sinh sẵn `composables/useApi.ts` và `types.ts` file theo cấu trúc trên, hoặc
- Tạo sẵn scaffold `pages/` + `components/` templates (nuxt) với routing và middleware.

Bạn muốn tôi tiếp tục với việc nào: (A) Tạo project Nuxt scaffold + files (B) Tạo `composables/useApi.ts` + `types.ts` (C) Tạo template pages cho Auth và Admin? Chọn một và tôi sẽ tự động tạo file/ code mẫu trong repo.
