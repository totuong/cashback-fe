# Frontend Plan V2 — Nuxt 4 + TypeScript + TailwindCSS (Actionable)

Nhận nhiệm vụ: tạo file kế hoạch phiên bản 2 (gọn, hành động) để bạn triển khai nhanh frontend Nuxt 4 và kết nối API backend đã có JWT + refresh flow.

Ngắn gọn: dưới đây là checklist thực thi, contract TypeScript, flows auth/token, middleware, và các bước dev/test deploy.

---

Checklist (những bước tôi sẽ cover trong plan này)
- [ ] Chuẩn bị môi trường & khởi tạo project Nuxt 4 + Tailwind + TS
- [ ] Tạo `composables/useApi.ts` và `api/types.ts` (API wrapper + types)
- [ ] Implement auth composable `useAuth` (login/refresh/logout/me) theo cookie-based refresh pattern
- [ ] Pages cơ bản: auth (register/login/verify/forgot/reset), user (dashboard/orders/withdraw/affiliate), admin (summary/users/orders)
- [ ] Middleware: `auth` + `admin`
- [ ] Interceptor axios xử lý 401 -> refresh
- [ ] E2E smoke tests cho flows auth/token/admin

---

1) Project init (cmd.exe)

```bat
npm create nuxt@latest frontend
cd frontend
npm install
# Tailwind
npx tailwindcss init -p
npm i -D tailwindcss postcss autoprefixer
```

2) Environment (dev)
- `API_BASE_URL` = http://localhost:8080
- `GOOGLE_CLIENT_ID` (frontend) — optional
- If testing JWT flows locally: backend must have `APP_JWT_SECRET` set and token endpoints available.

3) API contracts (core types) — file: `frontend/api/types.ts`
- ApiResponse<T>, ApiMeta
- Auth types: RegisterResponse, LoginResponse, ProfileResponse
- TokenPair: { accessToken, refreshToken? }
- Order, Wallet, Transaction, Withdrawal, Affiliate, AdminSummary (same as V1 but keep minimal)

4) HTTP wrapper — file: `frontend/composables/useApi.ts`
- Single axios instance with baseURL = `process.env.API_BASE_URL`
- `withCredentials: true` if backend returns HttpOnly refresh cookie
- Request interceptor: attach Authorization Bearer from in-memory store
- Response interceptor: on 401 -> call refresh flow (once), retry queued requests
- Export helper: `api.get<T>(path)`, `api.post<T>(path, body)` returning `data` (typed)

5) Auth composable — file: `frontend/composables/useAuth.ts`
- State: `user` (ProfileResponse | null), `accessToken` (string | null)
- Methods:
  - `login(username, password)` -> POST `/api/auth/token` -> set accessToken in-memory; if backend sets cookie refresh, it's automatic
  - `logout()` -> POST `/api/auth/logout` -> clear state
  - `refresh()` -> POST `/api/auth/refresh` (no body if cookie-based) -> update accessToken
  - `me()` -> GET `/api/auth/me` -> populate `user`
- On app start (plugin): call `refresh()` then `me()` to hydrate state

6) Auth UX/flows (recommended)
- Use cookie-based refresh: backend sets HttpOnly refresh cookie on `POST /api/auth/token` (or via Set-Cookie when issuing tokens)
- Frontend stores access token only in-memory; on reload call `refresh()` (cookie sent automatically) to get new access
- On 401: axios interceptor triggers `refresh()`, retries original requests

7) Middleware & routing
- `middleware/auth.ts`: verify `useAuth().user` or call `me()`; if not authenticated -> redirect to `/auth/login`.
- `middleware/admin.ts`: check `user.status == 'ACTIVE' && roles include ADMIN` or call `me()` then check.

8) Pages & components minimum scaffold
- Auth pages: `/auth/login.vue`, `/auth/register.vue`, `/auth/verify.vue`, `/auth/forgot.vue`, `/auth/reset.vue`
- User pages: `/dashboard/index.vue`, `/orders/index.vue`, `/withdraw/index.vue`, `/affiliate/index.vue`
- Admin pages: `/admin/index.vue`, `/admin/users.vue`, `/admin/orders.vue`
- Components: `BaseButton`, `InputField`, `OrderTable`, `WalletSummaryCard`, `TransactionList`, `BankAccountForm`, `ReferralList`, `AdminCard`.

9) Admin specifics
- Endpoint used: `GET /api/admin/summary` (server-side protection). Frontend calls `/api/auth/me` to confirm roles; also can decode access token to show/hide UI.
- Provide filters/time-range; request server for aggregated numbers if needed.

10) Testing & QA
- Unit test: simple functions (API wrapper) if desired.
- E2E (recommended): Playwright/Cypress flows for register->verify->login->orders->admin access.
- Smoke tests for token flows: login->access protected endpoint -> expire token -> refresh -> retry works -> revoke -> 401.

11) Deployment notes
- Ensure `API_BASE_URL` points to prod backend and CORS allows frontend origin.
- Backend should set refresh cookie with `SameSite=Strict/Lax`, `Secure`, `HttpOnly` and appropriate domain/path.
- Use HTTPS in prod.

12) Security recommendations (brief)
- Store refresh tokens hashed server-side and rotate on refresh. Use HttpOnly cookie for refresh. Use short-lived access tokens.
- On sensitive events (password change), revoke refresh tokens.

13) Quick follow-up tasks I can do for you
- (A) Create `composables/useApi.ts` + `api/types.ts` in repo (recommended first step).  
- (B) Scaffold minimal Nuxt 4 pages + `useAuth` composable (login/register/me) in `frontend/` folder.  
- (C) Generate example axios interceptor code inside `composables/useApi.ts` and `useAuth.ts` and link to `docs/frontend-plan-v2.md`.

---

Tôi sẵn sàng bắt đầu với (A) để bạn có thể nhanh chóng kết nối frontend -> backend; chọn (A)/(B)/(C) hoặc nói rõ bạn muốn tôi tạo file vào folder `frontend/` hay trong `docs/` (mẫu code).
