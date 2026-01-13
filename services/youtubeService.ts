
import { SearchConfig, VideoData, DateFilter, RegionFilter, ContentType } from '../types';

const BASE_URL = 'https://www.googleapis.com/youtube/v3';

export const fetchYouTubeData = async (config: SearchConfig): Promise<VideoData[]> => {
  const { apiKey, keyword, region, contentType, dateFilter, maxResults } = config;

  let publishedAfter = '';
  if (dateFilter !== DateFilter.ALL) {
    const date = new Date();
    if (dateFilter === DateFilter.TODAY) date.setHours(0, 0, 0, 0);
    else if (dateFilter === DateFilter.WEEK) date.setDate(date.getDate() - 7);
    else if (dateFilter === DateFilter.MONTH) date.setDate(date.getDate() - 30);
    publishedAfter = date.toISOString();
  }

  // 검색 파라미터 기초 설정
  const searchParams = new URLSearchParams({
    part: 'snippet',
    q: keyword,
    type: 'video',
    maxResults: (maxResults * 2).toString(), // 엄격한 필터링을 위해 더 많은 결과를 가져와서 거름
    key: apiKey,
    ...(publishedAfter && { publishedAfter }),
  });

  // 1차 필터링: API 수준에서의 지역 제한
  if (region === RegionFilter.KOREA) {
    searchParams.append('regionCode', 'KR');
    searchParams.append('relevanceLanguage', 'ko');
  } else {
    searchParams.append('relevanceLanguage', 'en'); 
  }

  const searchRes = await fetch(`${BASE_URL}/search?${searchParams}`);
  if (!searchRes.ok) {
    const err = await searchRes.json();
    throw new Error(err.error?.message || '유튜브 API 요청에 실패했습니다.');
  }
  const searchData = await searchRes.json();
  const videoIds = searchData.items.map((item: any) => item.id.videoId).join(',');

  if (!videoIds) return [];

  const videoParams = new URLSearchParams({
    part: 'statistics,contentDetails,snippet',
    id: videoIds,
    key: apiKey
  });

  const videoRes = await fetch(`${BASE_URL}/videos?${videoParams}`);
  const videoDetails = await videoRes.json();

  const channelIds = Array.from(new Set(videoDetails.items.map((v: any) => v.snippet.channelId))).join(',');
  const channelParams = new URLSearchParams({
    part: 'statistics,snippet',
    id: channelIds,
    key: apiKey
  });

  const channelRes = await fetch(`${BASE_URL}/channels?${channelParams}`);
  const channelDetails = await channelRes.json();
  
  const channelInfoMap: Record<string, { subs: number; country?: string }> = {};
  channelDetails.items.forEach((c: any) => {
    channelInfoMap[c.id] = {
      subs: parseInt(c.statistics.subscriberCount) || 1,
      country: c.snippet.country ? c.snippet.country.toUpperCase() : undefined
    };
  });

  let results: VideoData[] = videoDetails.items.map((item: any) => {
    const views = parseInt(item.statistics.viewCount) || 0;
    const channelInfo = channelInfoMap[item.snippet.channelId];
    const subs = channelInfo?.subs || 1;
    const durationStr = item.contentDetails.duration;
    const duration = parseDuration(durationStr);
    const isShort = checkIfShort(durationStr);
    
    return {
      id: item.id,
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails.high.url,
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
      viewCount: views,
      likeCount: parseInt(item.statistics.likeCount) || 0,
      duration: duration,
      subscriberCount: subs,
      ratio: (views / subs) * 100,
      isShort: isShort,
      videoUrl: `https://www.youtube.com/watch?v=${item.id}`,
      channelCountry: channelInfo?.country
    };
  });

  // 2차 필터링: 채널의 실제 국적 정보를 바탕으로 엄격하게 거름
  if (region === RegionFilter.KOREA) {
    // 국내 모드: 채널 국적이 정확히 'KR'인 경우만 포함
    results = results.filter(v => v.channelCountry === 'KR');
  } else {
    // 해외 모드: 채널 국적이 'KR'이 아니거나 정보가 없는(글로벌 타겟) 경우 포함
    results = results.filter(v => v.channelCountry !== 'KR');
  }

  // 3차 필터링: 1분 30초 기준 롱폼/숏폼 구분
  if (contentType === ContentType.LONG) {
    results = results.filter(v => !v.isShort);
  } else if (contentType === ContentType.SHORT) {
    results = results.filter(v => v.isShort);
  }

  // 최종 결과 개수를 사용자가 요청한 maxResults에 맞춤
  return results.slice(0, maxResults);
};

function parseDuration(duration: string): string {
  const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
  if (!match) return '0:00';
  const hours = (match[1] || '').replace('H', '');
  const minutes = (match[2] || '').replace('M', '');
  const seconds = (match[3] || '').replace('S', '');
  
  let result = '';
  if (hours) result += `${hours}:`;
  result += `${minutes.padStart(hours ? 2 : 1, '0') || '0'}:`;
  result += seconds.padStart(2, '0') || '00';
  return result;
}

function checkIfShort(duration: string): boolean {
  const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
  if (!match) return false;
  
  const hours = parseInt((match[1] || '0').replace('H', '')) || 0;
  const minutes = parseInt((match[2] || '0').replace('M', '')) || 0;
  const seconds = parseInt((match[3] || '0').replace('S', '')) || 0;
  
  const totalSeconds = (hours * 3600) + (minutes * 60) + seconds;
  return totalSeconds <= 90;
}
