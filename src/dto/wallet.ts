export enum PointType {
  Cash = 1,
  Merit = 2,
  Reward = 3,
}

export enum WalletTransactionType {
  TopUp = 1,
  Withdrawal = 2,
  WithdrawalRefund = 3,
  ReservationHold = 4,
  ReservationRelease = 5,
  ReservationForfeit = 6,
  MeritEarned = 7,
  MeritExpired = 8,
  Adjustment = 9,
}

export enum TransactionStatus {
  Pending = 1,
  Completed = 2,
  Failed = 3,
  Reversed = 4,
}

export enum TopUpStatus {
  Pending = 1,
  Paid = 2,
  Expired = 3,
  Failed = 4,
}

export enum WithdrawalStatus {
  Pending = 1,
  Processing = 2,
  Completed = 3,
  Failed = 4,
  Cancelled = 5,
}

export interface WalletResponseDTO {
  id: string;
  userId: number;
  cashPoints: number;
  meritPoints: number;
  meritRatio: number;
  currency: string;
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WalletTransactionResponseDTO {
  id: string;
  walletId: string;
  type: WalletTransactionType;
  typeName: string;
  pointType: PointType;
  pointTypeName: string;
  status: TransactionStatus;
  statusName: string;
  amount: number;
  balanceAfter: number;
  referenceType?: string | null;
  referenceId?: string | null;
  description?: string | null;
  createdAt: string;
  // Backend model has meritRate and cashEquivalent but DTO doesn't include them yet
  meritRate?: number | null;
  cashEquivalent?: number | null;
}

export interface TopUpResponseDTO {
  id: string;
  walletId: string;
  amount: number;
  fee: number;
  xenditReferenceId: string;
  checkoutUrl: string | null;
  status: TopUpStatus;
  statusName: string;
  paymentMethod?: string | null;
  paidAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
}

export interface TopUpRequestDTO {
  amount: number;
  paymentMethod?: string | null;
}

export interface WithdrawalResponseDTO {
  id: string;
  walletId: string;
  amount: number;
  fee: number;
  netAmount: number;
  channelCode: string;
  accountHolderName: string;
  status: WithdrawalStatus;
  statusName: string;
  failureReason?: string | null;
  processedAt?: string | null;
  createdAt: string;
}

export interface WithdrawalRequestDTO {
  amount: number;
  channelCode: string;
  accountHolderName: string;
  accountNumber: string;
}

export interface WalletBalanceCheckDTO {
  canAfford: boolean;
  cashPoints: number;
  meritPoints: number;
  requiredCash: number;
  requiredMerit: number;
  shortfallReason?: string | null;
}

// Helper: human-readable labels for transaction types
export const TRANSACTION_TYPE_LABELS: Record<WalletTransactionType, string> = {
  [WalletTransactionType.TopUp]: "Top Up",
  [WalletTransactionType.Withdrawal]: "Withdrawal",
  [WalletTransactionType.WithdrawalRefund]: "Withdrawal Refund",
  [WalletTransactionType.ReservationHold]: "Reservation Hold",
  [WalletTransactionType.ReservationRelease]: "Reservation Release",
  [WalletTransactionType.ReservationForfeit]: "Reservation Forfeit",
  [WalletTransactionType.MeritEarned]: "Merit Earned",
  [WalletTransactionType.MeritExpired]: "Merit Expired",
  [WalletTransactionType.Adjustment]: "Adjustment",
};

export const POINT_TYPE_LABELS: Record<PointType, string> = {
  [PointType.Cash]: "Cash Points",
  [PointType.Merit]: "Merit Points",
  [PointType.Reward]: "Reward Points",
};