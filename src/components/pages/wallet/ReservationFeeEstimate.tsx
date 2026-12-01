import { useMemo } from "react";
import { WalletResponseDTO } from "@/dto/wallet";

interface ReservationFeeEstimateProps {
  feeCashPoints: number;
  wallet: WalletResponseDTO | null | undefined;
  onTopUp: () => void;
}

export const ReservationFeeEstimate: React.FC<ReservationFeeEstimateProps> = ({
  feeCashPoints,
  wallet,
  onTopUp,
}) => {
  const { meritAmount, cashAmount, canAfford } = useMemo(() => {
    if (!wallet) return { meritAmount: 0, cashAmount: feeCashPoints, canAfford: false };
    const ratio = wallet.meritRatio || 10;
    const totalMeritNeeded = feeCashPoints * ratio;
    const meritAvailable = wallet.meritPoints;
    const meritToUse = Math.min(meritAvailable, totalMeritNeeded);
    const meritAmount = meritToUse;
    const cashAmount = feeCashPoints - meritToUse / ratio;
    const canAfford = wallet.cashPoints >= cashAmount && wallet.meritPoints >= meritAmount;
    return { meritAmount, cashAmount, canAfford };
  }, [feeCashPoints, wallet]);

  return (
    <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-amber-800">Estimated Payment Split</span>
        <span className="rounded-full bg-amber-200 text-amber-800 text-xs px-2 py-0.5">Estimate</span>
      </div>
      <div className="space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-amber-700">Merit Points</span>
          <span className="tabular-nums font-medium text-amber-900">
            {meritAmount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            {' '}
            (≈ {(meritAmount / (wallet?.meritRatio || 10)).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} cash)
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">Cash Points</span>
          <span className="tabular-nums font-medium text-gray-900">
            {cashAmount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="border-t border-amber-200 pt-1 flex justify-between font-semibold">
          <span className="text-gray-900">Total</span>
          <span className="tabular-nums text-gray-900">{feeCashPoints.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} cash points</span>
        </div>
      </div>

      {!canAfford && wallet && (
        <div className="mt-3 p-3 rounded bg-red-50 border border-red-200">
          <p className="text-sm text-red-700">Insufficient funds for this reservation.</p>
          <button
            onClick={onTopUp}
            className="mt-2 rounded-full bg-red-600 px-3 py-1.5 text-xs text-white"
          >
            Top Up Cash Points
          </button>
        </div>
      )}
    </div>
  );
};

export default ReservationFeeEstimate;