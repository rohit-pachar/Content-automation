import { useState } from 'react';
import { Clock, Send } from 'lucide-react';
import type { Account } from '../types';

interface ScheduleFormProps {
  accounts: Account[];
  loading?: boolean;
  onSubmit: (data: {
    caption: string;
    accountIds: string[];
    scheduledAt?: string;
  }) => void;
}

export default function ScheduleForm({
  accounts,
  loading = false,
  onSubmit,
}: ScheduleFormProps) {
  const [caption, setCaption] = useState('');
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [scheduleMode, setScheduleMode] = useState<'now' | 'schedule'>('now');
  const [scheduledAt, setScheduledAt] = useState('');

  const toggleAccount = (id: string) => {
    setSelectedAccountIds((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      caption,
      accountIds: selectedAccountIds,
      scheduledAt: scheduleMode === 'schedule' ? scheduledAt : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Caption */}
      <div>
        <label
          htmlFor="caption"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Caption
        </label>
        <textarea
          id="caption"
          rows={4}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Write your post caption..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Account selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Post to Accounts
        </label>
        {accounts.length === 0 ? (
          <p className="text-sm text-gray-400 italic">
            No accounts connected. Go to Accounts to connect one.
          </p>
        ) : (
          <div className="space-y-2">
            {accounts.map((account) => (
              <label
                key={account._id}
                className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedAccountIds.includes(account._id)}
                  onChange={() => toggleAccount(account._id)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <div className="flex items-center gap-2">
                  {account.profile_picture_url ? (
                    <img
                      src={account.profile_picture_url}
                      alt=""
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-gray-200" />
                  )}
                  <span className="text-sm font-medium text-gray-800">
                    @{account.ig_username}
                  </span>
                </div>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Schedule toggle */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Timing
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setScheduleMode('now')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              scheduleMode === 'now'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Send className="w-4 h-4" />
            Post Now
          </button>
          <button
            type="button"
            onClick={() => setScheduleMode('schedule')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              scheduleMode === 'schedule'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            Schedule
          </button>
        </div>
      </div>

      {/* Schedule datetime */}
      {scheduleMode === 'schedule' && (
        <div>
          <label
            htmlFor="scheduled-at"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Schedule Date & Time
          </label>
          <input
            id="scheduled-at"
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || selectedAccountIds.length === 0}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            {scheduleMode === 'schedule' ? 'Schedule Post' : 'Upload & Post'}
          </>
        )}
      </button>
    </form>
  );
}
