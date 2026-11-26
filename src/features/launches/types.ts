export interface Ll2Status {
  id: number;
  name: string;
  abbrev: string;
  description?: string;
}

export interface Ll2Image {
  id: number;
  name?: string;
  image_url: string | null;
  thumbnail_url: string | null;
  credit?: string | null;
}

export interface Ll2Agency {
  id: number;
  url: string;
  name: string;
  abbrev?: string;
  type?: { id: number; name: string };
}

export interface Ll2Mission {
  id: number;
  name: string;
  type?: string;
  description?: string | null;
  orbit?: {
    id: number;
    name: string;
    abbrev: string;
  } | null;
}

export interface Ll2Pad {
  id: number;
  name: string;
  location?: {
    id: number;
    name: string;
    country?: {
      name: string;
      alpha_2_code?: string;
    };
  };
}

export interface Ll2Rocket {
  id: number;
  configuration?: {
    id: number;
    name: string;
    full_name?: string;
    variant?: string;
  };
}

export interface Ll2Launch {
  id: string;
  url: string;
  name: string;
  slug?: string;
  status: Ll2Status;
  net: string;
  window_start?: string | null;
  window_end?: string | null;
  image?: Ll2Image | null;
  webcast_live?: boolean;
  launch_service_provider?: Ll2Agency | null;
  rocket?: Ll2Rocket | null;
  mission?: Ll2Mission | null;
  pad?: Ll2Pad | null;
  last_updated?: string;
}

export interface Ll2Event {
  id: number;
  url: string;
  name: string;
  slug?: string;
  type?: { id: number; name: string };
  description?: string | null;
  location?: string | null;
  news_url?: string | null;
  video_url?: string | null;
  image?: Ll2Image | null;
  date: string;
  webcast_live?: boolean;
}

export interface Ll2PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
