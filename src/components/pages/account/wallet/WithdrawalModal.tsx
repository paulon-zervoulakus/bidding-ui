import { useState } from "react";
import { createWithdrawal } from "@/api/wallet";
import { WithdrawalResponseDTO } from "@/dto/wallet";

interface WithdrawalModalProps {
  open: boolean;
  availableCash: number;
  onClose: () => void;
  onRefresh: (success: boolean) => void;
}

const CHANNELS = ["GCASH", "MAYA", "BANK"]; // TODO: fetch from API when available

export const WithdrawalModal: React.FC<WithdrawalModalProps> = ({ open, availableCash, onClose, onRefresh }) => {
  const [step, setStep] = useState(1);
  const [channel, setChannel] = useState(CHANNELS[0]);
  const [accountHolder, setAccountHolder] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WithdrawalResponseDTO | null>(null);

  if (!open) return null;

  const feePercent = 2; // TODO: from backend config
  const minAmount = 100; // TODO: from backend config
  const numAmount = Number(amount);
  const fee = numAmount * feePercent / 100;
  const net = numAmount - fee;

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (numAmount < minAmount) {
      setError(`Minimum withdrawal is ₱${minAmount}.`);
      return;
    }
    if (numAmount > availableCash) {
      setError("Insufficient cash points.");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await createWithdrawal({
        amount: numAmount,
        channelCode: channel,
        accountHolderName: accountHolder,
        accountNumber,
      });
      if (res) {
        setResult(res);
        setStep(3);
        onRefresh(true);
      } else {
        setError("Withdrawal failed. Please try again.");
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setAmount("");
    setAccountHolder("");
    setAccountNumber("");
    setError(null);
    setResult(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Withdraw</h2>

        {step === 1 && (
          <form onSubmit={handleNext} className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Channel</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              >
                {CHANNELS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Account Holder Name</label>
              <input
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₱)</label>
              <input
                type="number"
                min={minAmount}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">
                Cancel
              </button>
              <button type="submit" className="rounded-full bg-indigo-600 px-4 py-2 text-sm text-white">
                Next
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg bg-gray-50 p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Amount</span>
                <span className="tabular-nums">₱{numAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Fee ({feePercent}%)</span>
                <span className="tabular-nums">₱{fee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold">
                <span>Net Amount</span>
                <span className="tabular-nums">₱{net.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Account</span>
                <span className="tabular-nums">{accountNumber.slice(-4).padStart(accountNumber.length, "*")}</span>
              </div>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-3">
              <button onClick={() => setStep(1)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">
                Back
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="rounded-full bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                {loading ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        )}

        {step === 3 && result && (
          <div className="mt-4 space-y-4 text-center">
            <p className="text-green-600 font-medium">Withdrawal submitted!</p>
            <p className="text-sm text-gray-500">
              Status: {result.statusName || result.statusName || "Pending"}
            </p>
            <button onClick={reset} className="rounded-full bg-indigo-600 px-4 py-2 text-sm text-white">
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WithdrawalModal;