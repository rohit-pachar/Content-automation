import client from './client';
import type { Post } from '../types';

export async function getPosts(params?: {
  status?: string;
  skip?: number;
  limit?: number;
}): Promise<Post[]> {
  const response = await client.get<Post[]>('/posts', { params });
  return response.data;
}

export async function uploadPost(
  file: File,
  caption: string,
  accountIds: string[],
  scheduledAt?: string
): Promise<Post> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('caption', caption);
  formData.append('account_ids', accountIds.join(','));
  if (scheduledAt) {
    formData.append('scheduled_at', scheduledAt);
  }

  const response = await client.post<Post>('/posts/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function drivePost(
  fileId: string,
  accessToken: string,
  caption: string,
  accountIds: string[],
  scheduledAt?: string
): Promise<Post> {
  const response = await client.post<Post>('/posts/drive', {
    file_id: fileId,
    access_token: accessToken,
    caption,
    account_ids: accountIds,
    scheduled_at: scheduledAt || null,
  });
  return response.data;
}

export async function publishPost(id: string): Promise<Post> {
  const response = await client.post<Post>(`/posts/${id}/publish`);
  return response.data;
}

export async function deletePost(id: string): Promise<void> {
  await client.delete(`/posts/${id}`);
}
