export type ContentProvider = 'nasa' | 'snapi' | 'll2';

export type ContentType =
  | 'apod'
  | 'article'
  | 'blog'
  | 'report'
  | 'launch'
  | 'image'
  | 'asteroid';

export interface FavouriteItem {
  id: string;
  provider: ContentProvider;
  type: ContentType;
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
  date?: string;
  savedAt: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender?: string;
  image?: string;
}
