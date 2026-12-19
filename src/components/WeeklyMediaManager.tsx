import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarRange,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  PlaySquare,
  Save,
  Trash2,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import {
  getSafeInstagramEmbedUrl,
  getSafeInstagramExternalUrl,
  getSafeYouTubeEmbedUrl,
  getSafeYouTubeExternalUrl,
} from '../utils/mediaEmbeds';

export const WeeklyMediaManager: React.FC = () => {
  const {
    semesterWeeks,
    activeWeek,
    weeklyMediaSummaries,
    getWeeklyMediaSummary,
    saveWeeklyMediaSummary,
    clearWeeklyMediaSummary,
  } = useGhiras();

  const [selectedWeek, setSelectedWeek] = useState<number>(activeWeek);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubeTitle, setYoutubeTitle] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [instagramCaption, setInstagramCaption] = useState('');

  const currentRecord = getWeeklyMediaSummary(selectedWeek);

  useEffect(() => {
    const existing = weeklyMediaSummaries[String(selectedWeek)];
    setYoutubeUrl(existing?.youtubeUrl ?? '');
    setYoutubeTitle(existing?.youtubeTitle ?? '');
    setInstagramUrl(existing?.instagramUrl ?? '');
    setInstagramCaption(existing?.instagramCaption ?? '');
  }, [selectedWeek, weeklyMediaSummaries]);

  const ytTrimmed = youtubeUrl.trim();
  const igTrimmed = instagramUrl.trim();
  const ytEmbedUrl = useMemo(() => getSafeYouTubeEmbedUrl(ytTrimmed), [ytTrimmed]);
  const ytExternalUrl = useMemo(() => getSafeYouTubeExternalUrl(ytTrimmed), [ytTrimmed]);
  const igEmbedUrl = useMemo(() => getSafeInstagramEmbedUrl(igTrimmed), [igTrimmed]);
  const igExternalUrl = useMemo(() => getSafeInstagramExternalUrl(igTrimmed), [igTrimmed]);

  const ytInvalid = Boolean(ytTrimmed && !ytEmbedUrl);
  const igInvalid = Boolean(igTrimmed && !igEmbedUrl);

  const publishedWeeks = useMemo(
    () =>
      Object.values(weeklyMediaSummaries)
        .filter((w) => w.youtubeUrl || w.instagramUrl)
        .sort((a, b) => a.weekNumber - b.weekNumber),
    [weeklyMediaSummaries]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (ytInvalid || igInvalid) return;
    saveWeeklyMediaSummary(selectedWeek, {
      youtubeUrl: ytTrimmed,
      youtubeTitle,
      instagramUrl: igTrimmed,
      instagramCaption,
    });
  };

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b glass-divider">
          <div>
            <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
              <PlaySquare size={20} className="text-emerald-700" />
              <span>ملخص اللقاء الأسبوعي (يوتيوب وإنستغرام)</span>
            </h2>
            <p className="text-xs text-[#4a695c] mt-0.5">
              أضف رابط فيديو يوتيوب ومنشور إنستغرام ملخص الصور لكل أسبوع لتظهر مباشرة في صفحة ولي الأمر.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <CalendarRange size={15} className="text-emerald-700 shrink-0 ml-1" />
            {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => {
              const hasMedia = Boolean(
                weeklyMediaSummaries[String(w)]?.youtubeUrl ||
                  weeklyMediaSummaries[String(w)]?.instagramUrl
              );
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setSelectedWeek(w)}
                  className={`min-w-[44px] h-9 px-2.5 rounded-xl text-xs font-bold cursor-pointer tabular-nums shrink-0 transition-colors ${
                    selectedWeek === w
                      ? 'bg-[#0b5d44] text-white shadow-sm'
                      : hasMedia
                      ? 'bg-emerald-600/12 text-emerald-900 border border-emerald-700/25 hover:bg-emerald-600/20'
                      : 'bg-white/60 text-[#28473b] border border-white/80 hover:bg-white'
                  }`}
                >
                  أ{w}
                  {hasMedia ? ' ✓' : ''}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* YouTube Video Input */}
            <div className="rounded-2xl bg-white/65 border border-white/90 p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-red-600/12 text-red-700 flex items-center justify-center">
                    <PlaySquare size={17} />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-sm text-[#0b261d]">
                      فيديو يوتيوب ملخص اللقاء (الأسبوع {selectedWeek})
                    </h3>
                    <p className="text-[11px] text-[#557266]">
                      يدعم روابط youtube.com و youtu.be و Shorts
                    </p>
                  </div>
                </div>
                {ytEmbedUrl && (
                  <CheckCircle2 size={17} className="text-emerald-700 shrink-0" />
                )}
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="text-xs font-bold text-[#375549] block mb-1">
                    رابط فيديو يوتيوب
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className={`w-full glass-input rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#0b261d] ${
                      ytInvalid ? 'ring-1 ring-rose-500 border-rose-400' : ''
                    }`}
                  />
                  {ytInvalid && (
                    <p className="text-[11px] font-bold text-rose-700 mt-1">
                      تأكد من لصق رابط فيديو يوتيوب صحيح يبدأ بـ https://
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-[#375549] block mb-1">
                    عنوان مختصر للفيديو (اختياري)
                  </label>
                  <input
                    type="text"
                    value={youtubeTitle}
                    onChange={(e) => setYoutubeTitle(e.target.value)}
                    placeholder={`مثال: ملخص لقاء الأسبوع ${selectedWeek}`}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#0b261d]"
                  />
                </div>
              </div>

              {ytEmbedUrl && (
                <div className="space-y-2 pt-1">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-black/5 border border-[#0b261d]/10">
                    <iframe
                      src={ytEmbedUrl}
                      title={youtubeTitle || `معاينة فيديو الأسبوع ${selectedWeek}`}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="w-full h-full border-0"
                    />
                  </div>
                  {ytExternalUrl && (
                    <a
                      href={ytExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-red-700 hover:underline inline-flex items-center gap-1"
                    >
                      <ExternalLink size={12} />
                      <span>فتح الفيديو على يوتيوب</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Instagram Post Input */}
            <div className="rounded-2xl bg-white/65 border border-white/90 p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-pink-600/12 text-pink-700 flex items-center justify-center">
                    <ImageIcon size={17} />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-sm text-[#0b261d]">
                      منشور إنستغرام ملخص الصور (الأسبوع {selectedWeek})
                    </h3>
                    <p className="text-[11px] text-[#557266]">
                      يدعم روابط منشورات الصور (p) أو الريلز (reel)
                    </p>
                  </div>
                </div>
                {igEmbedUrl && (
                  <CheckCircle2 size={17} className="text-emerald-700 shrink-0" />
                )}
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="text-xs font-bold text-[#375549] block mb-1">
                    رابط منشور إنستغرام
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    placeholder="https://www.instagram.com/p/..."
                    className={`w-full glass-input rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#0b261d] ${
                      igInvalid ? 'ring-1 ring-rose-500 border-rose-400' : ''
                    }`}
                  />
                  {igInvalid && (
                    <p className="text-[11px] font-bold text-rose-700 mt-1">
                      تأكد من لصق رابط منشور أو ريل إنستغرام صحيح (instagram.com/p/... أو /reel/...)
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-[#375549] block mb-1">
                    وصف مختصر لألبوم الصور (اختياري)
                  </label>
                  <input
                    type="text"
                    value={instagramCaption}
                    onChange={(e) => setInstagramCaption(e.target.value)}
                    placeholder={`مثال: لقطات مميزة من أنشطة الأسبوع ${selectedWeek}`}
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#0b261d]"
                  />
                </div>
              </div>

              {igEmbedUrl && (
                <div className="space-y-2 pt-1">
                  <div className="rounded-2xl overflow-hidden bg-white border border-[#0b261d]/10 h-[360px]">
                    <iframe
                      src={igEmbedUrl}
                      title={instagramCaption || `معاينة منشور الأسبوع ${selectedWeek}`}
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="w-full h-full border-0"
                    />
                  </div>
                  {igExternalUrl && (
                    <a
                      href={igExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-pink-700 hover:underline inline-flex items-center gap-1"
                    >
                      <ExternalLink size={12} />
                      <span>فتح المنشور على إنستغرام</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t glass-divider">
            <div className="text-xs text-[#4a695c]">
              {currentRecord ? (
                <span>
                  آخر تحديث: <strong className="text-[#0b261d]">{currentRecord.updatedBy}</strong> ·{' '}
                  {currentRecord.updatedAt}
                </span>
              ) : (
                <span>لم يتم نشر فيديو أو صور لهذا الأسبوع بعد.</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {currentRecord && (
                <button
                  type="button"
                  onClick={() => clearWeeklyMediaSummary(selectedWeek)}
                  className="min-h-[42px] px-4 py-2 rounded-2xl bg-white/75 border border-rose-500/25 text-rose-700 hover:bg-rose-50 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 size={15} />
                  <span>مسح الأسبوع</span>
                </button>
              )}

              <button
                type="submit"
                disabled={ytInvalid || igInvalid}
                className={`min-h-[42px] px-5 py-2 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors ${
                  ytInvalid || igInvalid
                    ? 'bg-[#0b261d]/12 text-[#5b7569] cursor-not-allowed'
                    : 'bg-[#0b5d44] text-white hover:bg-[#084c37] cursor-pointer shadow-sm'
                }`}
              >
                <Save size={16} />
                <span>حفظ ونشر للأسبوع {selectedWeek}</span>
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Published Weeks Overview */}
      {publishedWeeks.length > 0 && (
        <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-3">
          <h3 className="font-display font-bold text-base text-[#0b261d]">
            الأسابيع المنشور لها ملخص مرئي ({publishedWeeks.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {publishedWeeks.map((item) => (
              <button
                key={item.weekNumber}
                type="button"
                onClick={() => setSelectedWeek(item.weekNumber)}
                className={`text-right rounded-2xl p-3.5 border transition-all cursor-pointer space-y-1.5 ${
                  item.weekNumber === selectedWeek
                    ? 'bg-emerald-600/12 border-emerald-700/35'
                    : 'bg-white/65 border-white/85 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-extrabold text-sm text-[#0b261d] tabular-nums">
                    الأسبوع {item.weekNumber}
                  </span>
                  <span className="text-[11px] text-[#557266]">{item.updatedAt}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  {item.youtubeUrl && (
                    <span className="text-red-700 inline-flex items-center gap-1">
                      <PlaySquare size={12} />
                      <span>فيديو يوتيوب</span>
                    </span>
                  )}
                  {item.instagramUrl && (
                    <span className="text-pink-700 inline-flex items-center gap-1">
                      <ImageIcon size={12} />
                      <span>صور إنستغرام</span>
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
