import { BondDepositForm } from "./BondDepositForm";
import { BondHistoryList } from "./BondHistoryList";
import { useEffect, useState } from "react";
import { useBondDeposit } from "@/hooks/useBondDeposit";
import BondDepositStatus from "./BondDepositStatus";
import WalletBalanceCard from "./WalletBalanceCard";

interface BondDepositPageProps {
  open: boolean;
  roomId: number;
  onClose: () => void;
}
type Tab = "deposit & wallet" | "history";

export const BondDepositPage: React.FC<BondDepositPageProps> = ({ open, roomId, onClose }) => {
  const id = Number(roomId);
  const [activeTab, setActiveTab] = useState<Tab>("deposit & wallet");
  const [isLoading, setIsLoading] = useState(false);
  const {
    loading,
    status,
    error,
    deposit,
    refetch,
    withdraw,
    wallet
  } = useBondDeposit(roomId);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  if (!Number.isFinite(id) || id <= 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <p className="text-red-600 mb-4">Invalid room ID</p>
        </div>
      </div>
    );
  }
  const tabs: { id: Tab; label: string }[] = [
    { id: "deposit & wallet", label: "Bond Status & Wallet" },
    { id: "history", label: "History" },
  ];
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="flex max-h-full flex-col overflow-hidden rounded-xl bg-white shadow-xl"
      >
        <main className="bg-slate-50 py-6">
          <div className="mx-auto px-4 space-y-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-semibold text-gray-900">Bond Deposit</h1>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-row gap-4">
              <div>
                <BondDepositForm deposit={deposit} loading={loading} refetch={refetch} status={status} />
              </div>
              <div className="flex flex-col gap-4 w-3/5">
                <div className="border-b border-gray-200 flex gap-1">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="flex-1 overflow-y-auto p-1">
                  {activeTab === "deposit & wallet" && (
                    <div className="flex flex-col gap-4">
                      <BondDepositStatus loading={loading} status={status} error={error} withdraw={withdraw} />
                      <WalletBalanceCard wallet={wallet} loading={loading} error={error} />
                    </div>
                  )}
                  {activeTab === "history" && (
                    <BondHistoryList limit={5} />
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
            <button
              type="button"
              onClick={() => onClose()}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Close
            </button>

          </div>
        </main>
      </div>
    </div>
  );
};

export default BondDepositPage;