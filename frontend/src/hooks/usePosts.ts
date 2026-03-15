import { useState, useEffect, useCallback } from 'react';
import type { Post } from '../types';
import { getPosts } from '../api/posts';

interface UsePostsReturn {
  posts: Post[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function usePosts(status?: string): UsePostsReturn {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = status && status !== 'all' ? { status } : undefined;
      const data = await getPosts(params);
      setPosts(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to fetch posts';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return { posts, loading, error, refetch: fetchPosts };
}
