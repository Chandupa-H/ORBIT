export interface ApodRawItem {
  date: string;
  post_id: number;
  title: string;
  permalink: string;
  media_type: string;
  explanation: string;
  credit?: string | null;
  copyright?: string | null;
  alt?: string | null;
  url?: string | null;
  hdurl?: string | null;
  basic_html_url?: string | null;
  basic_html?: string | null;
}

export interface ApodItem {
  date: string;
  postId: number;
  title: string;
  permalink: string;
  mediaType: 'image' | 'video' | string;
  explanation: string;
  credit: string | null;
  copyright: string | null;
  alt: string | null;
  imageUrl: string | null;
  hdUrl: string | null;
  mediaUrl: string | null;
}
