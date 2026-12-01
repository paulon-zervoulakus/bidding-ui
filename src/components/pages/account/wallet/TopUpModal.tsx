import { useState } from "react";
import { createTopUp } from "@/api/wallet";

interface TopUpModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESETS = [100, 500, 1000, 2000];

export const TopUpModal: React.FC<TopUpModalProps> = ({ open, onClose }) => {
  const [amount, setAmount] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num < 100) {
      setError("Minimum amount is ₱100.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await createTopUp({ amount: num });
      if (result && result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
      } else {
        setError("Failed to create top-up. Please try again.");
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Top Up</h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setAmount(String(p))}
                className={`rounded-full px-3 py-1 text-sm ${amount === String(p) ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-700"}`}
              >
                ₱{p}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₱)</label>
            <input
              type="number"
              min={100}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="Enter amount"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {loading ? "Processing..." : "Proceed to Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TopUpModal;