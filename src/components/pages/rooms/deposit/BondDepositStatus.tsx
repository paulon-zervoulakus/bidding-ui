import { PointType } from "@/dto/wallet";
import { BidBondResponseDTO, BondStatusResponseDTO } from "@/dto/auctionRoom";

interface BondDepositStatusProps {
  loading: boolean;
  status: BondStatusResponseDTO | null;
  error: string | null;
  withdraw: () => Promise<BidBondResponseDTO | null>;
}

export const BondDepositStatus: React.FC<BondDepositStatusProps> = ({ loading, status, error, withdraw }) => {

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-2/3" />
      </div>
    );
  }

  const pointTypeLabel = (pt: PointType | undefined) => {
    if (pt === PointType.Cash) return "Cash";
    if (pt === PointType.Merit) return "Merit";
    return "—";
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">

      <div className="flex items-baseline gap-2">
        <h3 className="text-sm font-semibold text-gray-900">Bond Deposit</h3>
        <span className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full border border-gray-200 text-gray-600">
          {status?.hasBond ? "Active" : "None"}
        </span>
      </div>

      {status?.hasBond ? (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Amount</p>
            <p className="font-medium text-gray-900">₱{status.amount?.toLocaleString(undefined, { minimumFractionDigits: 2 }) ?? "0.00"}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Type</p>
            <p className="font-medium text-gray-900">{pointTypeLabel(status.pointType)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Status</p>
            <p className={`font-medium text-sm ${status.status === "Held" ? "text-green-700" : "text-gray-700"}`}>
              {status.status}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Required</p>
            <p className="font-medium text-gray-900">₱{status.requiredAmount.toFixed(2)}</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>No active bond.</span>
          <span className="text-xs">Minimum: ₱{status?.requiredAmount.toLocaleString(undefined, { minimumFractionDigits: 2 }) ?? "0.00"}</span>
        </div>
      )}

      {status?.hasBond && (
        <button
          onClick={withdraw}
          disabled={loading}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 disabled:opacity-50 hover:bg-gray-50"
        >
          {loading ? "Withdrawing..." : "Withdraw Bond"}
        </button>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default BondDepositStatus;
