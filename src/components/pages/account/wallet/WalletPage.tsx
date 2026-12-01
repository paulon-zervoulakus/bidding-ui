import { useState } from "react";
import { useWallet, useTopUps } from "@/hooks/useWallet";
import TransactionList from "./TransactionList";
import TopUpModal from "./TopUpModal";
import WithdrawalModal from "./WithdrawalModal";
import { createWallet } from "@/api/wallet";

export const BalanceCard: React.FC<{
  title: string;
  amount: number;
  ratio?: number;
  withdrawable: boolean;
  loading?: boolean;
}> = ({ title, amount, ratio, withdrawable, loading }) => {
  if (loading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
        <div className="mt-4 h-8 w-32 animate-pulse rounded bg-gray-200" />
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums text-gray-900">
        {amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        {withdrawable ? "Withdrawable" : "Not withdrawable"}
      </p>
      {!withdrawable && ratio && (
        <p className="mt-1 text-xs text-gray-500">
          ≈ {(amount / ratio).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} cash points
        </p>
      )}
    </div>
  );
};

export const LockedBanner: React.FC = () => (
  <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
    <strong>Wallet Locked</strong> — Money actions are disabled. Contact support if you believe this is an error.
  </div>
);

const WalletPage: React.FC = () => {
  const { wallet, loading, error, notFound, refetch } = useWallet();
  const { topUps, loading: topUpsLoading, error: topUpsError, refetch: refetchTopUps, cancelTopUp, refreshTopUp } = useTopUps();
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [activeTab, setActiveTab] = useState<"transactions" | "topups">("transactions");

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="h-32 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-32 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="p-6 text-center">
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-6">
          <h2 className="text-lg font-semibold text-amber-800">No Wallet Found</h2>
          <p className="mt-2 text-sm text-amber-700">
            You don't have a wallet yet. Create one to start using Cash Points and Merit Points.
          </p>
          <button
            onClick={async () => {
              setCreating(true);
              const newWallet = await createWallet();
              if (newWallet) {
                refetch();
              }
              setCreating(false);
            }}
            disabled={creating}
            className="mt-4 rounded-full bg-indigo-600 px-6 py-2 text-white disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Wallet"}
          </button>
        </div>
      </div>
    );
  }

  if (error || !wallet) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-600">{error || "Failed to load wallet"}</p>
        <button onClick={refetch} className="mt-4 rounded bg-indigo-600 px-4 py-2 text-white">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900">Wallet</h1>
      <p className="text-sm text-gray-500">Currency: {wallet.currency}</p>

      {wallet.isLocked && <LockedBanner />}

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <BalanceCard
          title="Cash Points"
          amount={wallet.cashPoints}
          withdrawable={true}
        />
        <BalanceCard
          title="Merit Points"
          amount={wallet.meritPoints}
          ratio={wallet.meritRatio}
          withdrawable={false}
        />
      </div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={() => setTopUpOpen(true)}
          disabled={wallet.isLocked}
          className="rounded-full bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Top Up
        </button>
        <button
          onClick={() => setWithdrawOpen(true)}
          disabled={wallet.isLocked}
          className="rounded-full border border-indigo-600 px-4 py-2 text-indigo-600 disabled:opacity-50"
        >
          Withdraw
        </button>
      </div>

      <div className="mt-8">
        <div className="flex gap-4 mb-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("transactions")}
            className={`pb-2 text-sm font-medium border-b-2 ${activeTab === "transactions" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
          >
            Transactions
          </button>
          <button
            onClick={() => setActiveTab("topups")}
            className={`pb-2 text-sm font-medium border-b-2 ${activeTab === "topups" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
          >
            Top-ups
            {topUps.filter(t => t.status === 1).length > 0 && (
              <span className="ml-2 px-1.5 py-0.5 text-xs rounded-full bg-amber-100 text-amber-800">
                {topUps.filter(t => t.status === 1).length}
              </span>
            )}
          </button>
        </div>

        {activeTab === "transactions" && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Transaction History</h2>
            <TransactionList />
          </div>
        )}

        {activeTab === "topups" && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Top-ups</h2>
            <TopUpListInternal
              topUps={topUps}
              loading={topUpsLoading}
              error={topUpsError}
              refetch={refetchTopUps}
              cancelTopUp={cancelTopUp}
              refreshTopUp={refreshTopUp}
            />
          </div>
        )}
      </div>

      <TopUpModal open={topUpOpen} onClose={() => setTopUpOpen(false)} />
      <WithdrawalModal open={withdrawOpen} onClose={() => setWithdrawOpen(false)} availableCash={wallet.cashPoints} onRefresh={(success) => {
        if (success) {
          refetchTopUps();
        }
      }} />
    </div>
  );
};

const STATUS_LABELS: Record<number, string> = {
  1: "Pending",
  2: "Paid",
  3: "Expired",
  4: "Failed",
};

const STATUS_COLORS: Record<number, string> = {
  1: "bg-amber-100 text-amber-800",
  2: "bg-emerald-100 text-emerald-800",
  3: "bg-gray-100 text-gray-700",
  4: "bg-red-100 text-red-800",
};

const TopUpListInternal: React.FC<{
  topUps: import("@/dto/wallet").TopUpResponseDTO[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  cancelTopUp: (id: string) => void;
  refreshTopUp: (id: string) => void;
}> = ({ topUps, loading, error, refetch, cancelTopUp, refreshTopUp }) => {
  if (loading && topUps.length === 0) {
    return (
      <div className="space-y-2 p-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded bg-gray-200" />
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

  const pendingTopUps = topUps.filter((t) => t.status === 1);
  const completedTopUps = topUps.filter((t) => t.status !== 1);

  return (
    <div className="space-y-4">
      {pendingTopUps.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Pending</h3>
          <div className="divide-y divide-gray-100">
            {pendingTopUps.map((topUp) => (
              <div key={topUp.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    ₱{topUp.amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-gray-500">
                    Created:{new Date(topUp.createdAt).toLocaleString("en-PH")}
                    {topUp.paymentMethod && ` • ${topUp.paymentMethod}`}
                  </p>
                  {topUp.expiresAt && (
                    <p className="text-xs text-gray-500">
                      Expires: {new Date(topUp.expiresAt).toLocaleString("en-PH")}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_COLORS[topUp.status]}`}>
                    {STATUS_LABELS[topUp.status]}
                  </span>
                  {topUp.checkoutUrl && (
                    <a
                      href={topUp.checkoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-indigo-600 hover:underline"
                    >
                      Open Payment
                    </a>
                  )}
                  <button
                    onClick={() => refreshTopUp(topUp.id)}
                    className="text-sm text-indigo-600 hover:underline"
                    disabled={loading}
                  >
                    Check Status
                  </button>
                  <button
                    onClick={() => cancelTopUp(topUp.id)}
                    className="text-sm text-red-600 hover:underline"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {completedTopUps.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Completed</h3>
          <div className="divide-y divide-gray-100">
            {completedTopUps.map((topUp) => (
              <div key={topUp.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    ₱{topUp.amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(topUp.createdAt).toLocaleString("en-PH")}
                    {topUp.paymentMethod && ` • ${topUp.paymentMethod}`}
                    {topUp.paidAt && ` • Paid ${new Date(topUp.paidAt).toLocaleString("en-PH")}`}
                  </p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_COLORS[topUp.status]}`}>
                  {STATUS_LABELS[topUp.status]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {topUps.length === 0 && !loading && (
        <div className="p-8 text-center">
          <p className="text-gray-500">No top-ups yet.</p>
        </div>
      )}

      <div className="mt-4 text-center">
        <button onClick={refetch} disabled={loading} className="rounded-full border border-indigo-600 px-4 py-2 text-indigo-600 disabled:opacity-50">
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>
    </div>
  );
};

export default WalletPage;