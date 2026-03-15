import { format } from 'date-fns';
import { Play, Trash2, Video } from 'lucide-react';
import type { Post } from '../types';
import StatusBadge from './StatusBadge';

interface PostCardProps {
  post: Post;
  onPublish: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function PostCard({ post, onPublish, onDelete }: PostCardProps) {
  const canPublish = post.status === 'pending' || post.status === 'scheduled';

  const sourceLabel = post.source === 'google_drive' ? 'Google Drive' : 'Local Upload';

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      onDelete(post._id);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Video thumbnail area */}
      <div className="relative bg-gray-900 aspect-video flex items-center justify-center">
        {post.video_path ? (
          <video
            src={`/uploads/${post.video_path}`}
            className="w-full h-full object-cover"
            muted
            preload="metadata"
          />
        ) : (
          <Video className="w-12 h-12 text-gray-600" />
        )}
        <div className="absolute top-2 right-2">
          <StatusBadge status={post.status} />
        </div>
      </div>

      {/* Card body */}
      <div className="p-4 space-y-3">
        {/* Caption */}
        <p className="text-sm text-gray-700 line-clamp-2 min-h-[2.5rem]">
          {post.caption || 'No caption'}
        </p>

        {/* Meta info */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 rounded-md">
            {sourceLabel}
          </span>
          <span>
            {post.scheduled_at
              ? `Scheduled: ${format(new Date(post.scheduled_at), 'MMM d, yyyy h:mm a')}`
              : post.published_at
                ? `Published: ${format(new Date(post.published_at), 'MMM d, yyyy h:mm a')}`
                : `Created: ${format(new Date(post.created_at), 'MMM d, yyyy')}`}
          </span>
        </div>

        {/* Account IDs */}
        {post.account_ids.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {post.account_ids.map((accountId) => (
              <span
                key={accountId}
                className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium"
              >
                {accountId.slice(-6)}
              </span>
            ))}
          </div>
        )}

        {/* Error message */}
        {post.error_message && (
          <p className="text-xs text-red-600 bg-red-50 rounded-md px-2 py-1">
            {post.error_message}
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          {canPublish && (
            <button
              onClick={() => onPublish(post._id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              Publish Now
            </button>
          )}
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-red-600 text-xs font-medium rounded-lg border border-red-200 hover:bg-red-50 transition-colors ml-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
