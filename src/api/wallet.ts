import {
  WalletResponseDTO,
  WalletTransactionResponseDTO,
  TopUpRequestDTO,
  TopUpResponseDTO,
  WithdrawalRequestDTO,
  WithdrawalResponseDTO,
  PointType,
} from "../dto/wallet";

const API_URL = __API_URL__;

const authHeaders = {
  "Content-Type": "application/json",
};

export const getWallet = async (): Promise<WalletResponseDTO | null> => {
  try {
    const res = await fetch(`${API_URL}/api/Wallet`, {
      method: "GET",
      credentials: "include",
      headers: authHeaders,
    });
    if (!res.ok) return null;
    return (await res.json()) as WalletResponseDTO;
  } catch {
    return null;
  }
};

export const getWalletTransactions = async (
  before?: string,
  pointType?: PointType,
  limit: number = 20
): Promise<WalletTransactionResponseDTO[]> => {
  try {
    const params = new URLSearchParams();
    if (before) params.set("before", before);
    if (pointType !== undefined) params.set("pointType", String(pointType));
    params.set("limit", String(limit));

    const res = await fetch(`${API_URL}/api/wallet/transactions?${params.toString()}`, {
      method: "GET",
      credentials: "include",
      headers: authHeaders,
    });
    if (!res.ok) return [];
    const data = await res.json();
    // Backend wraps in { transactions: [...] } or returns array directly
    if (Array.isArray(data)) return data as WalletTransactionResponseDTO[];
    if (data && Array.isArray(data.transactions)) return data.transactions as WalletTransactionResponseDTO[];
    return [];
  } catch {
    return [];
  }
};

export const createTopUp = async (
  dto: TopUpRequestDTO
): Promise<TopUpResponseDTO | null> => {
  try {
    const res = await fetch(`${API_URL}/api/wallet/topup`, {
      method: "POST",
      credentials: "include",
      headers: authHeaders,
      body: JSON.stringify(dto),
    });
    if (!res.ok) return null;
    return (await res.json()) as TopUpResponseDTO;
  } catch {
    return null;
  }
};

export const createWithdrawal = async (
  dto: WithdrawalRequestDTO
): Promise<WithdrawalResponseDTO | null> => {
  try {
    const res = await fetch(`${API_URL}/api/wallet/withdraw`, {
      method: "POST",
      credentials: "include",
      headers: authHeaders,
      body: JSON.stringify(dto),
    });
    if (!res.ok) return null;
    return (await res.json()) as WithdrawalResponseDTO;
  } catch {
    return null;
  }
};

export const createWallet = async (): Promise<WalletResponseDTO | null> => {
  try {
    const res = await fetch(`${API_URL}/api/wallet`, {
      method: "POST",
      credentials: "include",
      headers: authHeaders,
    });
    if (!res.ok) return null;
    return (await res.json()) as WalletResponseDTO;
  } catch {
    return null;
  }
};

export const getWalletTopUps = async (): Promise<TopUpResponseDTO[]> => {
  try {
    const res = await fetch(`${API_URL}/api/wallet/topups`, {
      method: "GET",
      credentials: "include",
      headers: authHeaders,
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (Array.isArray(data)) return data as TopUpResponseDTO[];
    return [];
  } catch {
    return [];
  }
};
// TODO: missing endpoint
export const cancelTopUp = async (topUpId: string): Promise<boolean> => {
  try {
    const res = await fetch(`${API_URL}/api/wallet/topups/${topUpId}/cancel`, {
      method: "POST",
      credentials: "include",
      headers: authHeaders,
    });
    return res.ok;
  } catch {
    return false;
  }
};

export const refreshTopUpStatus = async (topUpId: string): Promise<TopUpResponseDTO | null> => {
  try {
    const res = await fetch(`${API_URL}/api/wallet/topups/${topUpId}/verify`, {
      method: "POST",
      credentials: "include",
      headers: authHeaders,
    });
    if (!res.ok) return null;
    return (await res.json()) as TopUpResponseDTO;
  } catch {
    return null;
  }
};