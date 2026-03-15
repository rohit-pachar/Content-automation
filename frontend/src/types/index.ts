export interface Account {
  _id: string;
  ig_user_id: string;
  ig_username: string;
  profile_picture_url: string;
  connected_at: string;
}

export type PostStatus = 'pending' | 'scheduled' | 'publishing' | 'published' | 'failed';
export type PostSource = 'local_upload' | 'google_drive';

export interface Post {
  _id: string;
  caption: string;
  video_path: string;
  source: PostSource;
  status: PostStatus;
  account_ids: string[];
  scheduled_at: string | null;
  published_at: string | null;
  error_message: string | null;
  created_at: string;
}
