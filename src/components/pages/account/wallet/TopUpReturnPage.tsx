import { useEffect, useState } from "react";
import { useWallet } from "@/hooks/useWallet";
import { useNavigate } from "react-router-dom";

export const TopUpReturnPage: React.FC = () => {
  const { wallet, refetch } = useWallet();
  const navigate = useNavigate();
  const [polling, setPolling] = useState(true);
  const [initialCash, setInitialCash] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (wallet) setInitialCash(wallet.cashPoints);
  }, [wallet]);

  useEffect(() => {
    if (!polling) return;
    const timer = setTimeout(async () => {
      await refetch();
      setElapsed((e) => e + 2500);
      // Check if balance increased
      if (wallet && initialCash !== null && wallet.cashPoints > initialCash) {
        setPolling(false);
        setTimeout(() => navigate("/account?tab=wallet"), 1000);
      } else if (elapsed >= 30000) {
        setPolling(false);
        setError("Payment is processing. Your points will appear shortly.");
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [polling, refetch, wallet, initialCash, elapsed, navigate]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => navigate("/account?tab=wallet")}
            className="mt-4 rounded-full bg-indigo-600 px-4 py-2 text-white"
          >
            Back to Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm border border-gray-200 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mx-auto" />
        <h2 className="mt-4 text-lg font-semibold text-gray-900">Verifying Payment</h2>
        <p className="mt-2 text-sm text-gray-500">
          We're checking if your payment was successful. This may take up to 30 seconds.
        </p>
        <p className="mt-2 text-xs text-gray-400">Elapsed: {elapsed}s / 30s</p>
      </div>
    </div>
  );
};

export default TopUpReturnPage;