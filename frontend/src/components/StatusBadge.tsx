import type { PostStatus } from '../types';

interface StatusBadgeProps {
  status: PostStatus;
}

const statusConfig: Record<PostStatus, { label: string; classes: string }> = {
  pending: {
    label: 'Pending',
    classes: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  },
  scheduled: {
    label: 'Scheduled',
    classes: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  publishing: {
    label: 'Publishing',
    classes: 'bg-orange-100 text-orange-800 border-orange-200',
  },
  published: {
    label: 'Published',
    classes: 'bg-green-100 text-green-800 border-green-200',
  },
  failed: {
    label: 'Failed',
    classes: 'bg-red-100 text-red-800 border-red-200',
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.classes}`}
    >
      {config.label}
    </span>
  );
}
