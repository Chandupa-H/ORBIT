export interface SnapiAuthor {
  name: string;
  socials?: Record<string, string | null> | null;
}

export interface SnapiLaunchRef {
  launch_id: string;
  provider: string;
}

export interface SnapiEventRef {
  event_id: number;
  provider: string;
}

export interface SnapiArticle {
  id: number;
  title: string;
  authors: SnapiAuthor[];
  url: string;
  image_url: string | null;
  news_site: string;
  summary: string;
  published_at: string;
  updated_at: string;
  featured?: boolean;
  launches?: SnapiLaunchRef[];
  events?: SnapiEventRef[];
}

export interface SnapiPaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
