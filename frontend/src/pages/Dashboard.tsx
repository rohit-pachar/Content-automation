import { useState, useMemo } from 'react';
import {
  BarChart3,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FileVideo,
} from 'lucide-react';
import { usePosts } from '../hooks/usePosts';
import PostCard from '../components/PostCard';
import { publishPost, deletePost } from '../api/posts';
import type { PostStatus } from '../types';

const statusFilters: { label: string; value: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Published', value: 'published' },
  { label: 'Failed', value: 'failed' },
];

export default function Dashboard() {
  const [activeFilter, setActiveFilter] = useState('all');
  const { posts, loading, error, refetch } = usePosts(activeFilter);

  // Fetch all posts separately for stats (when filtering is active)
  const { posts: allPosts } = usePosts('all');

  const stats = useMemo(() => {
    return {
      total: allPosts.length,
      scheduled: allPosts.filter((p) => p.status === 'scheduled').length,
      published: allPosts.filter((p) => p.status === 'published').length,
      failed: allPosts.filter((p) => p.status === 'failed').length,
    };
  }, [allPosts]);

  const handlePublish = async (id: string) => {
    try {
      await publishPost(id);
      refetch();
    } catch {
      // Error is logged by the interceptor
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePost(id);
      refetch();
    } catch {
      // Error is logged by the interceptor
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage and monitor your content posts
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Posts"
          value={stats.total}
          icon={<BarChart3 className="w-5 h-5 text-indigo-600" />}
          bgColor="bg-indigo-50"
        />
        <StatCard
          label="Scheduled"
          value={stats.scheduled}
          icon={<Clock className="w-5 h-5 text-blue-600" />}
          bgColor="bg-blue-50"
        />
        <StatCard
          label="Published"
          value={stats.published}
          icon={<CheckCircle2 className="w-5 h-5 text-green-600" />}
          bgColor="bg-green-50"
        />
        <StatCard
          label="Failed"
          value={stats.failed}
          icon={<AlertTriangle className="w-5 h-5 text-red-600" />}
          bgColor="bg-red-50"
        />
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {statusFilters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setActiveFilter(filter.value)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeFilter === filter.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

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
      ) : posts.length === 0 ? (
        <div className="text-center py-20">
          <FileVideo className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No posts found</p>
          <p className="text-gray-400 text-xs mt-1">
            {activeFilter !== 'all'
              ? `No ${activeFilter} posts. Try a different filter.`
              : 'Upload your first video to get started.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onPublish={handlePublish}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  bgColor,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  bgColor: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 ${bgColor} rounded-lg flex items-center justify-center shrink-0`}
        >
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500">{label}</p>
        </div>
      </div>
    </div>
  );
}
