import { useState, useCallback, useEffect } from "react";
import {
  BondStatusResponseDTO,
  DepositBondRequestDTO,
  BidBondResponseDTO,
} from "@/dto/auctionRoom";
import { PointType, WalletResponseDTO } from "@/dto/wallet";
import {
  depositBond,
  withdrawBond,
  getBondStatus,
} from "@/api/bond";

export interface UseBondDepositResult {
  status: BondStatusResponseDTO | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  deposit: (amount: number, pointType: PointType) => Promise<BidBondResponseDTO | null>;
  withdraw: () => Promise<BidBondResponseDTO | null>;
  wallet: WalletResponseDTO | null;
}

export const useBondDeposit = (roomId: number): UseBondDepositResult => {
  const [status, setStatus] = useState<BondStatusResponseDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [wallet, setWallet] = useState<WalletResponseDTO | null>(null);

  const fetchStatus = useCallback(
    async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getBondStatus(roomId);
        setStatus(data ?? null);
        setWallet(data?.wallet ?? null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load bond status");
        setStatus(null);
      } finally {
        setLoading(false);
      }
    }, [roomId]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const deposit = useCallback(
    async (amount: number, pointType: PointType) => {
      setLoading(true);
      setError(null);
      try {
        const dto: DepositBondRequestDTO = { amount, pointType };
        const result = await depositBond(roomId, dto);
        if (result) {
          await fetchStatus();
        }
        return result;
      } catch (e) {
        setError(e instanceof Error ? e.message : "Deposit failed");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [roomId, fetchStatus]
  );

  const withdraw = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await withdrawBond(roomId);
      if (result) {
        await fetchStatus();
      }
      return result;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Withdrawal failed");
      return null;
    } finally {
      setLoading(false);
    }
  }, [roomId, fetchStatus]);

  const refetch = useCallback(async () => {
    await fetchStatus();
  }, [fetchStatus]);

  // const wallet = useCallback(async () => {
  //   // Implementation for fetching wallet information
  //   return new WalletResponseDTO; // Replace with actual API call to fetch wallet data
  // }, []);

  return { status, loading, error, refetch, deposit, withdraw, wallet };
};
