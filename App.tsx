
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Search, 
  Settings, 
  Download, 
  TrendingUp, 
  Globe, 
  Flag, 
  Video,
  ExternalLink,
  Loader2,
  BarChart3,
  LayoutGrid,
  List as ListIcon,
  X,
  ThumbsUp,
  Users,
  Eye,
  Calendar,
  Layers,
  Info,
  SearchX,
  Sparkles
} from 'lucide-react';
import { VideoData, RegionFilter, ContentType, DateFilter, SearchConfig, ViewMode } from './types';
import { fetchYouTubeData } from './services/youtubeService';

const App: React.FC = () => {
  const [config, setConfig] = useState<SearchConfig>({
    apiKey: localStorage.getItem('yt_api_key') || '',
    keyword: '',
    region: RegionFilter.KOREA,
    contentType: ContentType.ALL,
    dateFilter: DateFilter.MONTH,
    maxResults: 20
  });

  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<VideoData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'ratio' | 'viewCount' | 'publishedAt'>('ratio');
  const [showSettings, setShowSettings] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  const [selectedVideoInfo, setSelectedVideoInfo] = useState<VideoData | null>(null);

  useEffect(() => {
    localStorage.setItem('yt_api_key', config.apiKey);
  }, [config.apiKey]);

  // 테마 색상 결정 로직
  const theme = config.region === RegionFilter.KOREA 
    ? { primary: 'blue', color: 'text-blue-600', bg: 'bg-blue-50', btn: 'bg-blue-600 hover:bg-blue-700', shadow: 'shadow-blue-100', border: 'border-blue-100' }
    : { primary: 'purple', color: 'text-purple-600', bg: 'bg-purple-50', btn: 'bg-purple-600 hover:bg-purple-700', shadow: 'shadow-purple-100', border: 'border-purple-100' };

  const handleSearch = async () => {
    if (!config.apiKey) {
      setError('설정에서 유튜브 API 키를 먼저 입력해주세요 🍇');
      setShowSettings(true);
      return;
    }
    if (!config.keyword) {
      setError('검색할 키워드를 입력해주세요 🍇');
      return;
    }

    setIsLoading(true);
    setHasSearched(true);
    setError(null);
    try {
      const data = await fetchYouTubeData(config);
      setResults(data);
    } catch (err: any) {
      setError(err.message || '데이터를 가져오는데 실패했습니다. API 키를 확인해주세요.');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const sortedResults = useMemo(() => {
    return [...results].sort((a, b) => {
      if (sortBy === 'publishedAt') {
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      }
      return b[sortBy] - a[sortBy];
    });
  }, [results, sortBy]);

  const handleExport = () => {
    if (results.length === 0) return;
    
    const exportData = sortedResults.map(v => ({
      '영상 제목': v.title,
      '채널명': v.channelTitle,
      '채널 국적': v.channelCountry === 'KR' ? '대한민국' : 'Global',
      '조회수': v.viewCount,
      '좋아요': v.likeCount,
      '구독자 수': v.subscriberCount,
      '구독자 대비 조회수 (%)': v.ratio.toFixed(2),
      '형식': v.isShort ? '쇼츠' : '롱폼',
      '업로드일': new Date(v.publishedAt).toLocaleDateString(),
      '영상 링크': v.videoUrl
    }));

    const ws = (window as any).XLSX.utils.json_to_sheet(exportData);
    const wb = (window as any).XLSX.utils.book_new();
    (window as any).XLSX.utils.book_append_sheet(wb, ws, "분석결과");
    (window as any).XLSX.writeFile(wb, `블루베리튜브_${config.region === RegionFilter.KOREA ? '국내' : '해외'}_${config.keyword}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const onRightClickVideo = useCallback((e: React.MouseEvent, video: VideoData) => {
    e.preventDefault();
    setSelectedVideoInfo(video);
  }, []);

  const getCountryDisplay = (countryCode?: string) => {
    if (!countryCode) return 'Global 🌐';
    if (countryCode === 'KR') return '대한민국 🇰🇷';
    return 'Global 🌐';
  };

  return (
    <div className={`min-h-screen ${config.region === RegionFilter.KOREA ? 'bg-[#F2F8FF]' : 'bg-[#F9F7FF]'} text-slate-800 transition-colors duration-500`}>
      {/* 상세 정보 모달 */}
      {selectedVideoInfo && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
            <div className="relative h-48 sm:h-64 overflow-hidden">
              <img src={selectedVideoInfo.thumbnail} className="w-full h-full object-cover" alt="thumbnail" />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent"></div>
              <button 
                onClick={() => setSelectedVideoInfo(null)}
                className="absolute top-6 right-6 p-2 bg-white/80 backdrop-blur shadow-lg rounded-full hover:bg-white transition-all text-slate-500 hover:text-rose-600"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8 sm:p-10 -mt-16 relative bg-white rounded-t-[2.5rem]">
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${selectedVideoInfo.isShort ? 'bg-rose-500 text-white' : (config.region === RegionFilter.KOREA ? 'bg-blue-600' : 'bg-purple-600') + ' text-white'}`}>
                    {selectedVideoInfo.isShort ? 'Shorts' : 'Long-form'}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                    <Calendar size={12} /> {new Date(selectedVideoInfo.publishedAt).toLocaleDateString()}
                  </span>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${selectedVideoInfo.channelCountry === 'KR' ? 'text-blue-600 bg-blue-50 border border-blue-100' : 'text-purple-600 bg-purple-50 border border-purple-100'}`}>
                    {getCountryDisplay(selectedVideoInfo.channelCountry)}
                  </span>
                </div>
                <h2 className="text-2xl font-black text-slate-800 leading-tight mb-2 line-clamp-2">
                  {selectedVideoInfo.title}
                </h2>
                <p className={`${theme.color} font-bold text-lg flex items-center gap-2`}>
                  <span className={`w-8 h-8 rounded-full ${theme.bg} flex items-center justify-center`}>
                    <Video size={16} />
                  </span>
                  {selectedVideoInfo.channelTitle}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">조회수</p>
                  <p className="text-lg font-black text-slate-700">{selectedVideoInfo.viewCount.toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">좋아요</p>
                  <p className="text-lg font-black text-slate-700">{selectedVideoInfo.likeCount.toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">구독자</p>
                  <p className="text-lg font-black text-slate-700">{selectedVideoInfo.subscriberCount.toLocaleString()}</p>
                </div>
                <div className={`${theme.btn} p-4 rounded-3xl shadow-lg transition-colors`}>
                  <p className="text-[10px] font-bold text-white/70 uppercase mb-1">성공 지수</p>
                  <p className="text-lg font-black text-white">{selectedVideoInfo.ratio.toFixed(1)}%</p>
                </div>
              </div>

              <div className={`${theme.bg} p-6 rounded-[2rem] border ${theme.border} mb-8`}>
                <h4 className={`text-sm font-bold ${theme.color} mb-2 flex items-center gap-2`}>
                  <Sparkles size={16} /> 블루베리 인사이트
                </h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                  이 콘텐츠는 <strong>{selectedVideoInfo.channelCountry === 'KR' ? '국내(KR)' : '해외(Global)'}</strong> 시장을 타겟으로 하며, 구독자 대비 <strong>{selectedVideoInfo.ratio.toFixed(1)}%</strong>의 효율을 보입니다. 
                  {selectedVideoInfo.ratio > 50 ? ' 알고리즘의 강력한 선택을 받은 고효율 영상입니다!' : ' 타겟 시청자들에게 꾸준히 소비되고 있는 안정적인 콘텐츠입니다.'}
                </p>
              </div>

              <div className="flex gap-4">
                <a 
                  href={selectedVideoInfo.videoUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`flex-1 ${theme.btn} text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95`}
                >
                  <ExternalLink size={20} /> 유튜브로 이동
                </a>
                <button 
                  onClick={() => setSelectedVideoInfo(null)}
                  className="px-8 bg-slate-100 hover:bg-slate-200 text-slate-600 py-4 rounded-2xl font-bold transition-all"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 상단 네비게이션 */}
      <nav className={`sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b ${theme.border} px-4 py-3 md:px-8 flex justify-between items-center transition-colors duration-500`}>
        <div className="flex items-center gap-2">
          <div className={`w-10 h-10 ${theme.btn} rounded-xl flex items-center justify-center text-white shadow-lg transition-colors`}>
            <TrendingUp size={24} />
          </div>
          <div>
            <h1 className={`text-xl font-black ${theme.color} leading-tight`}>블루베리튜브</h1>
            <div className="flex items-center gap-1.5">
               <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">분석 스튜디오</span>
               <span className={`px-1.5 py-0.5 rounded text-[8px] font-black text-white uppercase ${config.region === RegionFilter.KOREA ? 'bg-blue-400' : 'bg-purple-400'}`}>
                 {config.region} MODE
               </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2.5 rounded-full hover:${theme.bg} ${theme.color} transition-colors`}
            title="설정"
          >
            <Settings size={22} />
          </button>
          <button 
            onClick={handleExport}
            disabled={results.length === 0}
            className={`hidden md:flex items-center gap-2 ${theme.btn} disabled:bg-slate-200 text-white px-5 py-2.5 rounded-full transition-all shadow-md active:scale-95`}
          >
            <Download size={18} />
            <span className="font-semibold">엑셀 다운로드</span>
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {/* 설정 패널 */}
        {showSettings && (
          <div className={`bg-white border ${theme.border} rounded-3xl p-6 shadow-sm animate-in fade-in slide-in-from-top-4 duration-300`}>
            <h3 className={`text-lg font-bold flex items-center gap-2 mb-4 ${theme.color}`}>
              <Settings size={20} /> 유튜브 API 설정
            </h3>
            <div className="space-y-4">
              <input 
                type="password"
                value={config.apiKey}
                onChange={(e) => setConfig({...config, apiKey: e.target.value})}
                placeholder="YouTube API Key를 입력하세요"
                className={`w-full px-4 py-3 rounded-2xl ${theme.bg} border-none outline-none focus:ring-2 focus:ring-slate-200 transition-all`}
              />
            </div>
          </div>
        )}

        {/* 검색 및 필터 섹션 */}
        <section className="space-y-6">
          <div className="relative group">
            <input 
              type="text"
              value={config.keyword}
              onChange={(e) => setConfig({...config, keyword: e.target.value})}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={`${config.region === RegionFilter.KOREA ? '국내' : '해외'} 유튜버 키워드 검색...`}
              className={`w-full pl-14 pr-32 py-5 rounded-3xl bg-white border ${theme.border} shadow-xl ${theme.shadow}/30 focus:ring-4 ${config.region === RegionFilter.KOREA ? 'focus:ring-blue-500/10' : 'focus:ring-purple-500/10'} outline-none text-lg transition-all`}
            />
            <Search className={`absolute left-5 top-1/2 -translate-y-1/2 ${theme.color} opacity-40 group-focus-within:opacity-100 transition-opacity`} size={28} />
            <button 
              onClick={handleSearch}
              disabled={isLoading}
              className={`absolute right-3 top-3 bottom-3 px-6 ${theme.btn} text-white font-bold rounded-2xl shadow-lg transition-all active:scale-95 flex items-center gap-2`}
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : "검색"}
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-100 p-1.5 flex gap-1 shadow-sm">
                <button 
                  onClick={() => setConfig({...config, region: RegionFilter.KOREA})}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${config.region === RegionFilter.KOREA ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
                >
                  <Flag size={14} /> 국내유튜버 🇰🇷
                </button>
                <button 
                  onClick={() => setConfig({...config, region: RegionFilter.GLOBAL})}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${config.region === RegionFilter.GLOBAL ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
                >
                  <Globe size={14} /> 해외유튜버 🌐
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-1.5 flex gap-1 shadow-sm">
                {[ContentType.ALL, ContentType.LONG, ContentType.SHORT].map((type) => (
                  <button 
                    key={type}
                    onClick={() => setConfig({...config, contentType: type})}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all ${config.contentType === type ? `${theme.btn} text-white shadow-lg` : 'text-slate-400 hover:bg-slate-50'}`}
                  >
                    {type === ContentType.ALL ? '전체' : type === ContentType.LONG ? '롱폼' : '숏폼'}
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-1.5 shadow-sm">
                <select 
                  value={config.dateFilter}
                  onChange={(e) => setConfig({...config, dateFilter: e.target.value as DateFilter})}
                  className="w-full bg-transparent px-3 py-2 text-xs font-black text-slate-600 outline-none"
                >
                  <option value={DateFilter.ALL}>전체 기간</option>
                  <option value={DateFilter.TODAY}>오늘</option>
                  <option value={DateFilter.WEEK}>이번 주</option>
                  <option value={DateFilter.MONTH}>이번 달</option>
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-1.5 shadow-sm">
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full bg-transparent px-3 py-2 text-xs font-black text-slate-600 outline-none"
                >
                  <option value="ratio">성과 비율순</option>
                  <option value="viewCount">조회수순</option>
                  <option value="publishedAt">최신순</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-1.5 flex gap-1 shadow-sm lg:w-40">
              <button 
                onClick={() => setViewMode('grid')}
                className={`flex-1 py-2 rounded-xl flex items-center justify-center transition-all ${viewMode === 'grid' ? `${theme.btn} text-white` : 'text-slate-400'}`}
              >
                <LayoutGrid size={18} />
              </button>
              <button 
                onClick={() => setViewMode('table')}
                className={`flex-1 py-2 rounded-xl flex items-center justify-center transition-all ${viewMode === 'table' ? `${theme.btn} text-white` : 'text-slate-400'}`}
              >
                <ListIcon size={18} />
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className={`border-2 ${theme.border} ${theme.bg} ${theme.color} px-6 py-4 rounded-3xl flex items-center gap-3 font-bold animate-pulse`}>
            <span className="text-xl">🍇</span>
            {error}
          </div>
        )}

        {/* 결과 섹션 */}
        <section className="pb-12">
          {sortedResults.length > 0 ? (
            viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 animate-in fade-in duration-500">
                {sortedResults.map((video) => (
                  <div 
                    key={video.id} 
                    className="group bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500"
                    onContextMenu={(e) => onRightClickVideo(e, video)}
                  >
                    <a 
                      href={video.videoUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="relative block aspect-video overflow-hidden"
                    >
                      <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute top-4 left-4 flex gap-2">
                        {video.isShort && (
                          <span className="bg-rose-600 text-white text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest shadow-lg">Shorts</span>
                        )}
                        <span className={`${video.channelCountry === 'KR' ? 'bg-blue-600' : 'bg-purple-600'} text-white text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest shadow-lg`}>
                          {video.channelCountry === 'KR' ? 'Domestic' : 'Global'}
                        </span>
                      </div>
                      <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded-lg font-mono">
                        {video.duration}
                      </div>
                    </a>
                    
                    <div className="p-7 space-y-5">
                      <div>
                        <h3 className="font-bold text-slate-800 line-clamp-2 mb-2 leading-snug group-hover:text-slate-600 transition-colors">{video.title}</h3>
                        <div className="flex items-center justify-between">
                           <p className="text-sm text-slate-400 font-bold">{video.channelTitle}</p>
                           <span className="text-[10px] text-slate-300 font-medium">{new Date(video.publishedAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                          <p className="text-[9px] text-slate-400 font-black uppercase mb-1">Views</p>
                          <p className="text-sm font-black text-slate-700">{video.viewCount.toLocaleString()}</p>
                        </div>
                        <div className={`rounded-2xl p-3 border ${theme.bg} ${theme.border}`}>
                          <p className={`text-[9px] ${theme.color} font-black uppercase mb-1`}>Subs</p>
                          <p className="text-sm font-black text-slate-700">{video.subscriberCount.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className={`${theme.btn} text-white rounded-[2rem] p-5 shadow-xl transition-all duration-300`}>
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-[10px] font-black uppercase opacity-70">분석 효율 지수</p>
                          <BarChart3 size={18} className="opacity-70" />
                        </div>
                        <p className="text-3xl font-black mb-1">
                          {video.ratio.toFixed(1)}<span className="text-lg opacity-70 ml-0.5">%</span>
                        </p>
                        <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-white shadow-[0_0_15px_white]" 
                            style={{ width: `${Math.min(video.ratio, 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                        <span className="text-xs font-black text-slate-300">👍 {video.likeCount.toLocaleString()}</span>
                        <div className="flex items-center gap-4">
                           <button onClick={() => setSelectedVideoInfo(video)} className={`${theme.color} hover:scale-110 transition-transform`}>
                             <Info size={20} />
                           </button>
                           <a href={video.videoUrl} target="_blank" rel="noopener noreferrer" className={`${theme.color} font-black text-xs flex items-center gap-1`}>
                             영상보기 <ExternalLink size={14} />
                           </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-100 rounded-[3rem] overflow-hidden shadow-xl animate-in fade-in duration-500 overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`${theme.bg} ${theme.color} border-b ${theme.border}`}>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">썸네일</th>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">제목 / 채널</th>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">조회수</th>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">구독자</th>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">성과</th>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">링크</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {sortedResults.map((video) => (
                      <tr key={video.id} className="hover:bg-slate-50 transition-colors" onContextMenu={(e) => onRightClickVideo(e, video)}>
                        <td className="px-8 py-5">
                          <img src={video.thumbnail} className="w-32 aspect-video rounded-2xl object-cover shadow-sm" alt="thumb" />
                        </td>
                        <td className="px-8 py-5 max-w-xs">
                          <p className="font-bold text-slate-800 line-clamp-1 mb-1">{video.title}</p>
                          <div className="flex items-center gap-2">
                             <span className="text-xs text-slate-400 font-bold">{video.channelTitle}</span>
                             <span className={`px-2 py-0.5 rounded text-[8px] font-black text-white ${video.channelCountry === 'KR' ? 'bg-blue-500' : 'bg-purple-500'}`}>
                               {video.channelCountry === 'KR' ? 'KR' : 'GLOBAL'}
                             </span>
                          </div>
                        </td>
                        <td className="px-8 py-5 font-black text-slate-700">{video.viewCount.toLocaleString()}</td>
                        <td className="px-8 py-5 font-black text-slate-400">{video.subscriberCount.toLocaleString()}</td>
                        <td className="px-8 py-5 font-black text-slate-800">
                          <div className={`inline-flex items-center px-3 py-1 rounded-full ${theme.bg} ${theme.color}`}>
                            {video.ratio.toFixed(1)}%
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <a href={video.videoUrl} target="_blank" rel="noopener noreferrer" className={`${theme.color}`}>
                             <ExternalLink size={20} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : !isLoading ? (
             hasSearched ? (
               <div className="col-span-full py-24 text-center space-y-5 animate-in fade-in zoom-in">
                 <div className={`inline-flex items-center justify-center w-28 h-28 ${theme.bg} rounded-full mb-2`}>
                   <SearchX size={54} className={theme.color} />
                 </div>
                 <h3 className="text-2xl font-black text-slate-700 italic">검색 유튜버가 없습니다 🍇</h3>
                 <p className="text-slate-400 max-w-md mx-auto font-medium">
                   선택하신 <strong>{config.region === RegionFilter.KOREA ? '대한민국' : '해외'} 유튜버</strong> 필터와 
                   검색어 조건에 맞는 결과가 없습니다. 필터를 조정해 보세요!
                 </p>
               </div>
             ) : (
               <div className="col-span-full py-24 text-center space-y-6">
                 <div className={`inline-flex items-center justify-center w-32 h-32 ${theme.bg} rounded-[3rem] shadow-inner`}>
                   <Video size={54} className={`${theme.color} opacity-40`} />
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">Ready for Analysis</h3>
                    <p className="text-slate-400 font-bold">블루베리튜브로 {config.region === RegionFilter.KOREA ? '국내' : '해외'} 시장을 분석하세요.</p>
                 </div>
               </div>
             )
          ) : (
            <div className="col-span-full py-24 text-center">
               <Loader2 className={`animate-spin mx-auto ${theme.color} opacity-30 mb-6`} size={64} />
               <p className={`text-xl font-black ${theme.color} animate-pulse`}>데이터 수집 중...</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
