import { useTransactions } from "@/hooks/useWallet";
import { WalletTransactionType } from "@/dto/wallet";
import { Link } from "react-router-dom";

const BOND_TYPES = [
  WalletTransactionType.ReservationHold,
  WalletTransactionType.ReservationRelease,
  WalletTransactionType.ReservationForfeit,
];

interface BondHistoryListProps {
  limit?: number;
}

export const BondHistoryList: React.FC<BondHistoryListProps> = ({
  limit = 5,
}) => {
  const { transactions, loading, error } = useTransactions();

  const bondTxns = transactions
    .filter((t) => BOND_TYPES.includes(t.type))
    .slice(0, limit);

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-3/4" />
      </div>
    );
  }

  if (bondTxns.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Bond History</h3>
        <p className="text-xs text-gray-500">No bond transactions yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Bond History</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs text-gray-500 pb-2 font-medium">Date</th>
              <th className="text-left text-xs text-gray-500 pb-2 font-medium">Type</th>
              <th className="text-right text-xs text-gray-500 pb-2 font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {bondTxns.map((t) => (
              <tr key={t.id} className="border-b border-gray-100 last:border-0">
                <td className="text-gray-600 py-2">
                  {new Date(t.createdAt).toLocaleDateString()}
                </td>
                <td className="text-gray-700 py-2">{t.typeName}</td>
                <td className="text-right font-mono text-gray-900 py-2">
                  {t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Link to="/account?tab=wallet" className="text-sm text-indigo-600 hover:text-indigo-800 m-2 block text-center">
          Show more transaction
        </Link>
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
};

export default BondHistoryList;
