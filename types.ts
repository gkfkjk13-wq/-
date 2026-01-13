
export interface VideoData {
  id: string;
  title: string;
  thumbnail: string;
  channelId: string;
  channelTitle: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  duration: string;
  subscriberCount: number;
  ratio: number; // View to Sub ratio
  isShort: boolean;
  videoUrl: string;
  channelCountry?: string; // 추가된 국적 정보
}

export enum RegionFilter {
  GLOBAL = 'GLOBAL',
  KOREA = 'KR'
}

export enum ContentType {
  ALL = 'ALL',
  LONG = 'LONG',
  SHORT = 'SHORT'
}

export enum DateFilter {
  ALL = 'all',
  TODAY = 'today',
  WEEK = 'week',
  MONTH = 'month'
}

export type ViewMode = 'grid' | 'table';

export interface SearchConfig {
  apiKey: string;
  keyword: string;
  region: RegionFilter;
  contentType: ContentType;
  dateFilter: DateFilter;
  maxResults: number;
}
