import { PointType, WalletResponseDTO } from "@/dto/wallet";

interface WalletStatusProps {
  loading: boolean;
  error: string | null;
  wallet: WalletResponseDTO | null;
}

export const WalletBalanceCard: React.FC<WalletStatusProps> = ({ wallet, error, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-2/3" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <div className="flex items-baseline gap-2">
        <h3 className="text-sm font-semibold text-gray-900">Wallet Balance</h3>
        <span className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full border border-gray-200 text-gray-600">
          {wallet?.isLocked ? "Locked" : "Active"}
        </span>
      </div>

      {wallet ? (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Cash Point</p>
            <p className="font-medium text-gray-900">₱{wallet.cashPoints?.toLocaleString() ?? "0.00"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Merit Point</p>
            <p className="font-medium text-gray-900">{wallet.meritPoints?.toLocaleString() ?? "0.00"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Merit Rate</p>
            <p className="font-medium text-gray-900">{wallet.meritRatio?.toFixed(2) ?? "0.00"}</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>Wallet not Active.</span>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default WalletBalanceCard;
