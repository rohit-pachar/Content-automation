import { useState } from 'react';
import { Link2, Loader2, AlertTriangle, Users } from 'lucide-react';
import { useAccounts } from '../hooks/useAccounts';
import AccountCard from '../components/AccountCard';
import { getConnectUrl, deleteAccount } from '../api/accounts';

export default function Accounts() {
  const { accounts, loading, error, refetch } = useAccounts();
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);

  const handleConnect = async () => {
    setConnecting(true);
    setConnectError(null);
    try {
      const url = await getConnectUrl();
      window.location.href = url;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to start connection. Please try again.';
      setConnectError(message);
      setConnecting(false);
    }
  };

  const handleDisconnect = async (id: string) => {
    try {
      await deleteAccount(id);
      refetch();
    } catch {
      // Error is logged by the interceptor
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Accounts</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your connected Instagram accounts
          </p>
        </div>
        <button
          onClick={handleConnect}
          disabled={connecting}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          {connecting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Link2 className="w-4 h-4" />
              Connect Instagram
            </>
          )}
        </button>
      </div>

      {/* Connection error */}
      {connectError && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm bg-red-50 text-red-700 border border-red-200">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {connectError}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <p className="text-sm text-red-600">{error}</p>
          <button
            onClick={refetch}
            className="mt-3 text-sm text-indigo-600 hover:underline"
          >
            Try again
          </button>
        </div>
      ) : accounts.length === 0 ? (
        <div className="text-center py-20">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No accounts connected</p>
          <p className="text-gray-400 text-xs mt-1">
            Click "Connect Instagram" to link your first account.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {accounts.map((account) => (
            <AccountCard
              key={account._id}
              account={account}
              onDisconnect={handleDisconnect}
            />
          ))}
        </div>
      )}
    </div>
  );
}
