import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  RotateCcw,
  Sparkles,
  Sprout,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import { MemoryArtwork } from '../components/BadgeIcon';
import { getStudentRank, useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, GROUP_MEMORIES } from '../data/seedData';
import { GroupProgramType } from '../types/ghiras';

const PROGRAM_TYPE_LABELS: Record<GroupProgramType, string> = {
  reading: 'برنامج قراءة',
  photo_tasks: 'مهام بصور إثبات',
  habits: 'بناء عادات',
  research: 'بحث ومعرفة',
  custom_tasks: 'برنامج تفاعلي',
};

function compressProofPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذّر قراءة الصورة'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const maxSide = 1000;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const StudentPortal: React.FC = () => {
  const {
    session,
    students,
    activeStudentId,
    setActiveStudentId,
    activeWeek,
    getAgreedWeekValue,
    toggleTaskCompletion,
    getStudentEffectiveAttendance,
    groupPrograms,
    programSubmissions,
    submitProgramItem,
    unsubmitProgramItem,
  } = useGhiras();

  // Draft proof photos & text reflections keyed by `${programId}:${itemId}`
  const [draftPhotos, setDraftPhotos] = useState<Record<string, string>>({});
  const [draftTexts, setDraftTexts] = useState<Record<string, string>>({});
  const [previewAttachment, setPreviewAttachment] = useState<{
    title: string;
    dataUrl: string;
    fileName?: string;
  } | null>(null);

  const student = useMemo(
    () => students.find((s) => s.id === activeStudentId) ?? students[0],
    [students, activeStudentId]
  );

  const group = GROUP_MAP[student.groupId];
  const agreedValue = getAgreedWeekValue(student.groupId, activeWeek);
  const rankInfo = getStudentRank(student.points);
  const attendanceRate = getStudentEffectiveAttendance(student);

  const groupRanking = useMemo(() => {
    const peers = students
      .filter((s) => s.groupId === student.groupId)
      .sort((a, b) => b.points - a.points);
    const pos = peers.findIndex((p) => p.id === student.id) + 1;
    return { pos, total: peers.length };
  }, [students, student]);

  const completedTasksCount = student.weeklyTasks.filter((t) => t.completed).length;

  // Interactive supervisor-created programs strictly for student's group
  const myGroupPrograms = useMemo(
    () => groupPrograms.filter((p) => p.groupId === student.groupId),
    [groupPrograms, student.groupId]
  );

  // Memories strictly for the student's own group only
  const ownGroupMemories = useMemo(
    () => GROUP_MEMORIES.filter((m) => m.groupId === student.groupId),
    [student.groupId]
  );

  const handleProofFileChange = async (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressProofPhoto(file);
      setDraftPhotos((prev) => ({ ...prev, [key]: compressed }));
    } catch {
      // Ignore invalid image files
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Contextual Portal Header & Student Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-emerald-800 mb-1">
            بوابة الطالب · مشروع غراس
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d]">
            رحلة البطل القيمية
          </h1>
        </div>

        {!session?.studentId && (
          <div className="flex items-center gap-2.5">
            <label htmlFor="student-picker" className="text-xs font-bold text-[#375549] whitespace-nowrap">
              عرض ملف الطالب:
            </label>
            <div className="relative">
              <select
                id="student-picker"
                value={student.id}
                onChange={(e) => setActiveStudentId(e.target.value)}
                className="glass-input appearance-none rounded-xl pr-3.5 pl-9 py-2.5 text-sm font-bold text-[#0b261d] cursor-pointer min-w-[210px]"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {GROUP_MAP[s.groupId].name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#375549]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Focal Emerald Liquid Glass Hero Card */}
      <section className="glass-emerald-focal rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden">
        {/* Subtle Organic Geometric Background Linework */}
        <svg
          viewBox="0 0 600 220"
          className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle cx="80" cy="180" r="140" fill="none" stroke="#fde68a" strokeWidth="1.2" />
          <circle cx="80" cy="180" r="95" fill="none" stroke="#a7f3d0" strokeWidth="1" strokeDasharray="5 5" />
          <path d="M430 220 C450 110, 520 55, 600 35" fill="none" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M480 220 C505 140, 550 95, 600 80" fill="none" stroke="#fde68a" strokeWidth="1.2" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Student Identity & Rank */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/18 backdrop-blur-md border border-white/35 flex items-center justify-center shrink-0 overflow-hidden">
                {student.photoDataUrl ? (
                  <img
                    src={student.photoDataUrl}
                    alt={student.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Sprout size={32} className="text-amber-200" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-emerald-100/90 text-xs sm:text-sm font-medium">
                  أهلاً بك يا بطل في مجموعة {group.name} · {group.stageLabel} · {student.grade}
                </p>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white mt-0.5 truncate">
                  {student.name}
                </h2>
              </div>
            </div>

            <div className="space-y-2 max-w-xl">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-bold text-amber-200">المرتبة الحالية: {rankInfo.label}</span>
                <span className="text-emerald-100 tabular-nums">
                  المتبقي للمرتبة القادمة: {Math.max(0, rankInfo.nextThreshold - student.points)} نقطة
                </span>
              </div>
              <div className="h-3 rounded-full bg-black/20 border border-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-amber-300 via-yellow-200 to-emerald-200 transition-all duration-500"
                  style={{ width: `${Math.max(8, rankInfo.progressPercent)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Live Points & Quick Stats */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4 pt-2 lg:pt-0 lg:border-r lg:border-white/20 lg:pr-6">
            <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-3.5 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-200 mb-1">
                <Star size={16} className="fill-amber-300 text-amber-300" />
                <span className="text-xs font-bold">النقاط</span>
              </div>
              <div className="font-display font-extrabold text-2xl sm:text-3xl text-white tabular-nums">
                {student.points}
              </div>
            </div>

            <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-3.5 text-center">
              <div className="flex items-center justify-center gap-1 text-emerald-100 mb-1">
                <TrendingUp size={16} />
                <span className="text-xs font-bold">ترتيبك بالمجموعة</span>
              </div>
              <div className="font-display font-extrabold text-2xl sm:text-3xl text-white tabular-nums">
                #{groupRanking.pos}
                <span className="text-xs font-medium text-emerald-200/80 block mt-0.5">
                  من {groupRanking.total} · حضور {attendanceRate}٪
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Two-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Right Column (7 cols): Interactive Group Programs + Weekly Values Tasks */}
        <div className="lg:col-span-7 space-y-6">
          {/* Interactive Group Programs created by the group supervisor */}
          <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <h3 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
                  <Sparkles size={20} className="text-emerald-700" />
                  <span>برامج وتحديات مجموعة {group.name}</span>
                </h3>
                <p className="text-sm text-[#466357] mt-0.5">
                  برامج تفاعلية يضيفها مشرف مجموعتك (قراءة، مهام بصور إثبات، عادات وبحث)
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-800 tabular-nums">
                {myGroupPrograms.length} {myGroupPrograms.length === 1 ? 'برنامج' : 'برامج'} نشطة
              </span>
            </div>

            {myGroupPrograms.length === 0 ? (
              <div className="rounded-2xl bg-white/55 border border-white/80 p-8 text-center space-y-2">
                <BookOpen size={28} className="mx-auto text-emerald-700/60" />
                <p className="text-sm font-bold text-[#0b261d]">
                  لا توجد برامج مضافة لمجموعتك حالياً
                </p>
                <p className="text-xs text-[#4a695c]">
                  عندما يضيف مشرف مجموعة {group.name} برنامج قراءة أو مهام تفاعلية سيظهر هنا مباشرة لتنفيذه وكسب النقاط.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {myGroupPrograms.map((program) => {
                  const completedItems = program.items.filter((it) =>
                    Boolean(programSubmissions[`${student.id}:${program.id}:${it.id}`]?.completed)
                  ).length;

                  return (
                    <div
                      key={program.id}
                      className="rounded-2xl bg-white/65 border border-white/90 p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#0b261d]/8">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-extrabold text-emerald-800">
                              {PROGRAM_TYPE_LABELS[program.type]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#4a695c]">بإشراف {program.createdBy}</span>
                          </div>
                          <h4 className="font-display font-extrabold text-lg text-[#0b261d]">
                            {program.title}
                          </h4>
                          {program.description && (
                            <p className="text-xs sm:text-sm text-[#4a695c] leading-relaxed">
                              {program.description}
                            </p>
                          )}
                        </div>
                        <span className="text-xs font-extrabold text-emerald-800 bg-emerald-600/10 border border-emerald-700/20 px-3 py-1 rounded-xl tabular-nums shrink-0">
                          أنجزت {completedItems} من {program.items.length}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {program.items.map((item, idx) => {
                          const key = `${program.id}:${item.id}`;
                          const existingSub =
                            programSubmissions[`${student.id}:${program.id}:${item.id}`];
                          const isCompleted = Boolean(existingSub?.completed);
                          const draftPhoto = draftPhotos[key] || '';
                          const draftText = draftTexts[key] || '';
                          const canSubmit =
                            (!item.requirePhotoProof || Boolean(draftPhoto)) &&
                            (!item.requireTextResponse || draftText.trim().length > 0);

                          return (
                            <div
                              key={item.id}
                              className={`rounded-2xl p-4 border transition-colors space-y-3 ${
                                isCompleted
                                  ? 'bg-emerald-600/8 border-emerald-700/25'
                                  : 'bg-white/80 border-[#0b261d]/10'
                              }`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="space-y-1 flex-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-bold text-[#5b7569] tabular-nums">
                                      #{idx + 1}
                                    </span>
                                    {item.weekNumber && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="font-bold text-[#375549] tabular-nums">
                                          الأسبوع {item.weekNumber}
                                        </span>
                                      </>
                                    )}
                                    <span aria-hidden="true">·</span>
                                    <span className="font-extrabold text-amber-700 tabular-nums">
                                      +{item.points} نقطة
                                    </span>
                                  </div>
                                  <h5 className="font-bold text-sm sm:text-base text-[#0b261d]">
                                    {item.title}
                                  </h5>
                                  {item.description && (
                                    <p className="text-xs text-[#4a695c] leading-relaxed">
                                      {item.description}
                                    </p>
                                  )}
                                </div>

                                {item.pageAttachmentDataUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewAttachment({
                                        title: item.title,
                                        dataUrl: item.pageAttachmentDataUrl!,
                                        fileName: item.pageAttachmentName,
                                      })
                                    }
                                    className="px-3 py-2 rounded-xl bg-sky-700/12 border border-sky-700/25 text-sky-900 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-sky-700/20 cursor-pointer shrink-0"
                                  >
                                    <FileText size={14} />
                                    <span>عرض الصفحة المرفقة</span>
                                  </button>
                                )}
                              </div>

                              {existingSub ? (
                                <div className="pt-2 border-t border-emerald-700/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                  <div className="flex items-center gap-3 min-w-0">
                                    {existingSub.photoProofDataUrl && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setPreviewAttachment({
                                            title: `إثبات: ${item.title}`,
                                            dataUrl: existingSub.photoProofDataUrl!,
                                          })
                                        }
                                        className="w-12 h-12 rounded-xl overflow-hidden border border-emerald-700/30 shrink-0 cursor-pointer"
                                      >
                                        <img
                                          src={existingSub.photoProofDataUrl}
                                          alt="صورة الإثبات"
                                          className="w-full h-full object-cover"
                                        />
                                      </button>
                                    )}
                                    <div className="min-w-0 text-xs">
                                      <span className="font-extrabold text-emerald-800 inline-flex items-center gap-1">
                                        <CheckCircle2 size={14} />
                                        تم التنفيذ بنجاح (+{item.points} نقطة)
                                      </span>
                                      {existingSub.textResponse && (
                                        <p className="text-[#375549] mt-0.5 line-clamp-2">
                                          «{existingSub.textResponse}»
                                        </p>
                                      )}
                                      <span className="text-[11px] text-[#5b7569] block">
                                        {existingSub.submittedAt}
                                      </span>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      unsubmitProgramItem(student.id, program.id, item.id)
                                    }
                                    className="px-3 py-1.5 rounded-xl bg-white/80 border border-[#0b261d]/12 text-[#375549] text-xs font-bold inline-flex items-center gap-1 hover:bg-white cursor-pointer self-start sm:self-center shrink-0"
                                  >
                                    <RotateCcw size={13} />
                                    <span>تراجع</span>
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-2.5 pt-1">
                                  {item.requirePhotoProof && (
                                    <div className="flex flex-wrap items-center gap-3">
                                      <label className="px-3.5 py-2 rounded-xl bg-white border border-dashed border-emerald-700/35 text-xs font-bold text-emerald-900 inline-flex items-center gap-1.5 hover:bg-emerald-50/70 cursor-pointer">
                                        <Camera size={14} />
                                        <span>
                                          {draftPhoto ? 'تغيير صورة الإثبات' : 'إرفاق صورة إثبات (مطلوب)'}
                                        </span>
                                        <input
                                          type="file"
                                          accept="image/*"
                                          capture="environment"
                                          onChange={(e) => handleProofFileChange(key, e)}
                                          className="hidden"
                                        />
                                      </label>
                                      {draftPhoto && (
                                        <img
                                          src={draftPhoto}
                                          alt="معاينة الإثبات"
                                          className="w-11 h-11 rounded-xl object-cover border border-emerald-700/30"
                                        />
                                      )}
                                    </div>
                                  )}

                                  {item.requireTextResponse && (
                                    <textarea
                                      rows={2}
                                      value={draftText}
                                      onChange={(e) =>
                                        setDraftTexts((prev) => ({
                                          ...prev,
                                          [key]: e.target.value,
                                        }))
                                      }
                                      placeholder="اكتب الفائدة أو ملخص ما أنجزته (مطلوب)..."
                                      className="w-full glass-input rounded-xl p-2.5 text-xs sm:text-sm text-[#0b261d] resize-none"
                                    />
                                  )}

                                  <div className="flex justify-end">
                                    <button
                                      type="button"
                                      disabled={!canSubmit}
                                      onClick={() => {
                                        submitProgramItem(student.id, program.id, item.id, {
                                          photoProofDataUrl: draftPhoto || undefined,
                                          textResponse: draftText.trim() || undefined,
                                        });
                                        setDraftPhotos((prev) => {
                                          const copy = { ...prev };
                                          delete copy[key];
                                          return copy;
                                        });
                                        setDraftTexts((prev) => {
                                          const copy = { ...prev };
                                          delete copy[key];
                                          return copy;
                                        });
                                      }}
                                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                                        canSubmit
                                          ? 'bg-[#0b5d44] text-white hover:bg-[#084c37] cursor-pointer shadow-sm'
                                          : 'bg-[#0b261d]/12 text-[#5b7569] cursor-not-allowed'
                                      }`}
                                    >
                                      <Check size={15} />
                                      <span>تأكيد التنفيذ (+{item.points} نقطة)</span>
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Weekly Values Path & Tasks (Shown ONLY when supervisor adds weekly tasks) */}
          {student.weeklyTasks.length > 0 && (
            <section className="glass-panel rounded-3xl p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b glass-divider">
                <div>
                  <h3 className="font-display font-bold text-xl text-[#0b261d]">
                    مسار القيم والمهام الأسبوعية
                  </h3>
                  <p className="text-sm text-[#466357] mt-0.5">
                    قيمة الأسبوع {activeWeek}: {agreedValue?.title ?? group.weeklyValueTitle} · أُنجز{' '}
                    <span className="font-bold text-emerald-800 tabular-nums">
                      {completedTasksCount} من {student.weeklyTasks.length}
                    </span>
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-800 tabular-nums">
                  انقر "تم الإنجاز" لرفع رصيدك فوراً
                </span>
              </div>

              <div className="divide-y divide-[#0b261d]/8 mt-2">
                {student.weeklyTasks.map((task) => (
                  <div
                    key={task.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#4a695c]">
                        <span className="font-bold text-amber-700 tabular-nums">+{task.points} نقطة</span>
                        {task.completed && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-emerald-700">مكتملة</span>
                          </>
                        )}
                      </div>
                      <h4
                        className={`font-bold text-base leading-snug ${
                          task.completed ? 'text-[#557266] line-through' : 'text-[#0b261d]'
                        }`}
                      >
                        {task.title}
                      </h4>
                      <p className="text-sm text-[#4a695c] leading-relaxed">{task.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleTaskCompletion(student.id, task.id)}
                      className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                        task.completed
                          ? 'bg-emerald-700/12 text-emerald-900 border border-emerald-700/25 hover:bg-emerald-700/20'
                          : 'bg-[#0b5d44] text-white shadow-md shadow-emerald-950/15 hover:bg-[#084c37] active:scale-[0.98]'
                      }`}
                    >
                      {task.completed ? (
                        <>
                          <CheckCircle2 size={17} className="text-emerald-700" />
                          <span>تم الإنجاز</span>
                        </>
                      ) : (
                        <>
                          <Check size={17} />
                          <span>تأكيد الإنجاز</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Left Column (5 cols): Group Memories Archive (STRICTLY student's own group only) */}
        <div className="lg:col-span-5 space-y-6">
          <section className="glass-panel rounded-3xl p-6 sm:p-7">
            <div className="pb-5 border-b glass-divider">
              <h3 className="font-display font-bold text-xl text-[#0b261d]">
                ذكريات وإنجازات مجموعة {group.name}
              </h3>
              <p className="text-sm text-[#466357] mt-0.5">
                محطات مضيئة خاصة بمجموعتك في مشروع غراس
              </p>
            </div>

            <div className="space-y-5 mt-5">
              {ownGroupMemories.map((memory) => (
                <article key={memory.id} className="space-y-2.5">
                  <MemoryArtwork theme={memory.theme} metric={memory.metric} />
                  <div className="px-1">
                    <div className="flex items-center gap-2 text-xs text-[#4a695c]">
                      <span className="font-bold text-emerald-800">
                        مجموعة {GROUP_MAP[memory.groupId].name}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{memory.dateLabel}</span>
                    </div>
                    <h4 className="font-bold text-base text-[#0b261d] mt-1">{memory.title}</h4>
                    <p className="text-sm text-[#4a695c] leading-relaxed mt-0.5">{memory.caption}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Attachment / Reading Page / Proof Photo Preview Modal */}
      {previewAttachment && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewAttachment(null)}
        >
          <div
            className="glass-modal rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b glass-divider flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display font-bold text-lg text-[#0b261d] truncate">
                  {previewAttachment.title}
                </h3>
                {previewAttachment.fileName && (
                  <p className="text-xs text-[#4a695c] truncate">{previewAttachment.fileName}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                aria-label="إغلاق المعاينة"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 flex items-center justify-center bg-white/60">
              {previewAttachment.dataUrl.startsWith('data:application/pdf') ? (
                <iframe
                  src={previewAttachment.dataUrl}
                  title={previewAttachment.title}
                  className="w-full h-[68vh] rounded-xl border border-[#0b261d]/10"
                />
              ) : (
                <img
                  src={previewAttachment.dataUrl}
                  alt={previewAttachment.title}
                  className="max-w-full max-h-[70vh] rounded-2xl object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

