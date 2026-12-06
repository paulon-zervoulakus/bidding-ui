import { useState, useEffect } from "react";
import { PointType } from "@/dto/wallet";
import { BidBondResponseDTO, BondStatusResponseDTO } from "@/dto/auctionRoom";

const POINT_TYPE_OPTIONS: { value: PointType; label: string }[] = [
  { value: PointType.Cash, label: "Cash Points" },
  { value: PointType.Merit, label: "Merit Points" },
];

const REQUIRED_BOND_MIN = 0.01;

interface BondDepositFormProps {
  deposit: (amount: number, pointType: PointType) => Promise<BidBondResponseDTO | null>
  loading: boolean;
  refetch: () => Promise<void>;
  status: BondStatusResponseDTO | null;
}

export const BondDepositForm: React.FC<BondDepositFormProps> = ({ deposit, loading, refetch, status }) => {
  const [amount, setAmount] = useState("");
  const [pointType, setPointType] = useState<PointType>(PointType.Cash);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status?.requiredType) setPointType(status.requiredType);
  }, [status?.requiredType]);

  const requiredAmount = status?.requiredAmount ?? REQUIRED_BOND_MIN;
  const minAmount = Math.max(REQUIRED_BOND_MIN, requiredAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = Number(amount);
    if (!Number.isFinite(num) || num < minAmount) {
      setError(`Amount must be at least ₱${minAmount.toFixed(2)}.`);
      return;
    }
    const result = await deposit(num, pointType);
    if (!result) {
      setError("Deposit failed. Please try again.");
    }
  };

  const isMerit = pointType === PointType.Merit;
  const meritEquivalent = isMerit ? (requiredAmount * 10).toFixed(0) : "—";

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <h3 className="text-sm font-semibold text-gray-900">Deposit Bond</h3>
      <p className="text-xs text-gray-500">
        Your bond must be at least <strong>₱{requiredAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong> - {pointType === PointType.Cash ? "cash points" : "merit points"} to bid in this room.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Bond type
          </label>
          <div className="grid grid-cols-2 gap-2">
            {POINT_TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPointType(opt.value)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium ${pointType === opt.value
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Amount ({isMerit ? "merit points" : "cash points"})
          </label>
          <input
            type="number"
            min={minAmount}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder={`Min ₱${minAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          />
        </div>

        {isMerit && requiredAmount > 0 && (
          <p className="text-xs text-gray-500">
            ≈ ₱{requiredAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} cash value ({meritEquivalent} merit pts)
          </p>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading || !amount}
          className="w-full rounded-full bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-50 hover:bg-indigo-700"
        >
          {loading ? "Depositing..." : "Deposit Bond"}
        </button>
      </form>

      <button
        onClick={refetch}
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs text-gray-600 hover:bg-gray-50"
      >
        Refresh status
      </button>
    </div>
  );
};

export default BondDepositForm;