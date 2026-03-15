import { format } from 'date-fns';
import { UserCircle, Unlink } from 'lucide-react';
import type { Account } from '../types';

interface AccountCardProps {
  account: Account;
  onDisconnect: (id: string) => void;
}

export default function AccountCard({ account, onDisconnect }: AccountCardProps) {
  const handleDisconnect = () => {
    if (
      window.confirm(
        `Are you sure you want to disconnect @${account.ig_username}?`
      )
    ) {
      onDisconnect(account._id);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        {/* Profile picture */}
        <div className="shrink-0">
          {account.profile_picture_url ? (
            <img
              src={account.profile_picture_url}
              alt={account.ig_username}
              className="w-14 h-14 rounded-full object-cover border-2 border-gray-100"
            />
          ) : (
            <UserCircle className="w-14 h-14 text-gray-300" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-gray-900 truncate">
            @{account.ig_username}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            ID: {account.ig_user_id}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Connected {format(new Date(account.connected_at), 'MMM d, yyyy')}
          </p>
        </div>
      </div>

      {/* Disconnect button */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={handleDisconnect}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors w-full justify-center"
        >
          <Unlink className="w-3.5 h-3.5" />
          Disconnect Account
        </button>
      </div>
    </div>
  );
}
