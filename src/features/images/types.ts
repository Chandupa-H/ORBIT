export interface NasaImageData {
  nasa_id: string;
  title: string;
  description?: string;
  date_created?: string;
  media_type: string;
  center?: string;
  photographer?: string;
  secondary_creator?: string;
  keywords?: string[];
}

export interface NasaImageLink {
  href: string;
  rel: string;
  render?: string;
}

export interface NasaImageItem {
  href: string;
  data: NasaImageData[];
  links?: NasaImageLink[];
}

export interface NasaImageSearchResponse {
  collection: {
    items: NasaImageItem[];
    metadata?: {
      total_hits?: number;
    };
    links?: {
      rel: string;
      prompt: string;
      href: string;
    }[];
  };
}

export interface NasaAssetManifestResponse {
  collection: {
    items: { href: string }[];
  };
}
