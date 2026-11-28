import { useState, useCallback, useEffect } from "react";
import {
  WalletResponseDTO,
  WalletTransactionResponseDTO,
  PointType,
  TopUpResponseDTO,
} from "@/dto/wallet";
import {
  getWallet,
  getWalletTransactions,
  getWalletTopUps,
  cancelTopUp as cancelTopUpApi,
  refreshTopUpStatus as refreshTopUpStatusApi,
} from "@/api/wallet";

export interface UseWalletResult {
  wallet: WalletResponseDTO | null;
  loading: boolean;
  error: string | null;
  notFound: boolean;
  refetch: () => Promise<void>;
}

export const useWallet = (): UseWalletResult => {
  const [wallet, setWallet] = useState<WalletResponseDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState<boolean>(false);

  const fetchWallet = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const data = await getWallet();
      if (data) {
        setWallet(data);
        setNotFound(false);
      } else {
        setWallet(null);
        setNotFound(true);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
      setNotFound(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  return { wallet, loading, error, notFound, refetch: fetchWallet };
};

export interface UseTransactionsResult {
  transactions: WalletTransactionResponseDTO[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  refetch: () => Promise<void>;
  setPointType: (pt: PointType | undefined) => void;
  pointType: PointType | undefined;
}

export const useTransactions = (): UseTransactionsResult => {
  const [transactions, setTransactions] = useState<WalletTransactionResponseDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [pointType, setPointTypeState] = useState<PointType | undefined>(undefined);

  const fetchPage = useCallback(
    async (before?: string, append = false) => {
      setLoading(true);
      setError(null);
      try {
        const data = await getWalletTransactions(before, pointType, 20);
        if (append) {
          setTransactions((prev) => [...prev, ...data]);
        } else {
          setTransactions(data);
        }
        setHasMore(data.length === 20);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    },
    [pointType]
  );

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    const last = transactions[transactions.length - 1];
    await fetchPage(last?.createdAt, true);
  }, [loading, hasMore, transactions, fetchPage]);

  const refetch = useCallback(async () => {
    await fetchPage(undefined, false);
  }, [fetchPage]);

  const setPointType = useCallback((pt: PointType | undefined) => {
    setPointTypeState(pt);
  }, []);

  useEffect(() => {
    fetchPage(undefined, false);
  }, [fetchPage]);

  return {
    transactions,
    loading,
    error,
    hasMore,
    loadMore,
    refetch,
    setPointType,
    pointType,
  };
};

export interface UseTopUpsResult {
  topUps: TopUpResponseDTO[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  cancelTopUp: (id: string) => Promise<void>;
  refreshTopUp: (id: string) => Promise<void>;
}

export const useTopUps = (): UseTopUpsResult => {
  const [topUps, setTopUps] = useState<TopUpResponseDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTopUps = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getWalletTopUps();
      setTopUps(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTopUps();
  }, [fetchTopUps]);

  const cancelTopUp = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const ok = await cancelTopUpApi(id);
      if (ok) {
        setTopUps((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to cancel");
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshTopUp = useCallback(async (topUpId: string) => {
    setLoading(true);
    try {
      const refreshed = await refreshTopUpStatusApi(topUpId);
      if (refreshed) {
        setTopUps((prev) => prev.map((t) => (t.id === topUpId ? refreshed : t)));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to refresh");
    } finally {
      setLoading(false);
    }
  }, []);

  return { topUps, loading, error, refetch: fetchTopUps, cancelTopUp, refreshTopUp };
};