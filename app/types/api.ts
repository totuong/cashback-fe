// API Meta & Response wrapper
export interface ApiMeta {
  success: boolean
  message: string
  code: number
  timestamp: number
  extras?: Record<string, any> | null
}

export interface ApiResponse<T> {
  meta: ApiMeta
  data: T | null
}

// Auth
export interface RegisterRequest {
  username: string
  email: string
  password: string
  fullName: string
  referralCode?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterResponse {
  referralCode: string
}

export interface LoginResponse {
  username: string
  email: string
  referralCode: string
}

export interface ProfileResponse {
  id: string
  username: string
  email: string
  fullName: string
  referralCode: string
  referrer: string
  status: string
  roles?: string[]
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  token: string
  newPassword: string
}

// Order
export interface OrderResponse {
  id: string
  platform: string
  platformOrderId: string
  productId: string
  productName: string
  totalSalesAmount: number
  totalPlatformCommission: number
  userCashbackAmount: number
  referralCommissionAmount: number
  status: string
  clickTime?: string
  orderTime?: string
  createdAt?: string
}

// Wallet
export interface WalletDashboard {
  totalEarned: number
  balance: number
  pendingBalance: number
  totalWithdrawn: number
}

// Transaction
export interface TransactionItem {
  id: string
  amount: number
  balanceType: string
  transactionType: string
  referenceId: string
  description: string
  createdAt?: string
}

// Bank Account
export interface BankAccountResponse {
  id: string
  bankName: string
  bankCode: string
  accountNumber: string
  accountName: string
}

export interface BankAccountRequest {
  bankName: string
  bankCode: string
  accountNumber: string
  accountName: string
}

// Withdrawal
export interface WithdrawalRequestResponse {
  id: string
  amount: number
  bankName: string
  bankAccountNumber: string
  bankAccountName: string
  status: string
  adminNote: string
  createdAt?: string
  updatedAt?: string
}

export interface WithdrawalCreateRequest {
  bankAccountId: string
  amount: number
}

// Affiliate
export interface ReferralItem {
  id: string
  username: string
  email: string
  fullName: string
  status: string
  createdAt?: string
}

// Admin
export interface AdminSummary {
  totalUsers: number
  activeUsers: number
  pendingUsers: number
  ordersToday: number
  totalSalesToday: number
}

export interface AdminUserItem {
  id: string
  username: string
  email: string
  fullName: string
  status: string
  referralCode: string
  createdAt?: string
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
