import { useState, useEffect } from "react";
import { useTransactions } from "@/hooks/useWallet";
import { TRANSACTION_TYPE_LABELS, PointType, WalletTransactionResponseDTO, WalletTransactionType } from "@/dto/wallet";

const TX_LABELS = TRANSACTION_TYPE_LABELS;

export const TransactionList: React.FC = () => {
  const { transactions, loading, error, hasMore, loadMore, refetch, setPointType } = useTransactions();
  const [filter, setFilter] = useState<PointType | undefined>(undefined);

  useEffect(() => {
    setPointType(filter);
  }, [filter, setPointType]);

  const handleFilter = (pt: PointType | undefined) => {
    setFilter(pt);
  };

  if (loading && transactions.length === 0) {
    return (
      <div className="space-y-2 p-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded bg-gray-200" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center">
        <p className="text-red-600">{error}</p>
        <button onClick={refetch} className="mt-2 text-indigo-600">Retry</button>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">No transactions yet.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => handleFilter(undefined)}
          className={`rounded-full px-3 py-1 text-sm ${filter === undefined ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-700"}`}
        >
          All
        </button>
        <button
          onClick={() => handleFilter(PointType.Cash)}
          className={`rounded-full px-3 py-1 text-sm ${filter === PointType.Cash ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-700"}`}
        >
          Cash
        </button>
        <button
          onClick={() => handleFilter(PointType.Merit)}
          className={`rounded-full px-3 py-1 text-sm ${filter === PointType.Merit ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-700"}`}
        >
          Merit
        </button>
      </div>

      <div className="divide-y divide-gray-100">
        {transactions.map((tx: WalletTransactionResponseDTO) => (
          <div key={tx.id} className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">
                {TX_LABELS[tx.type as WalletTransactionType] ?? tx.typeName}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(tx.createdAt).toLocaleString("en-PH")}
              </p>
            </div>
            <div className="text-right">
              <p className={`text-sm font-medium tabular-nums ${tx.amount >= 0 ? "text-green-600" : "text-red-600"}`}>
                {tx.amount >= 0 ? "+" : ""}{tx.amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-gray-500">
                Balance: {tx.balanceAfter.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="mt-4 text-center">
          <button
            onClick={loadMore}
            disabled={loading}
            className="rounded-full border border-indigo-600 px-4 py-2 text-indigo-600 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
};

export default TransactionList;