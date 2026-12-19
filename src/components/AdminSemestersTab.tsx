import React, { useState } from 'react';
import {
  Archive,
  BookMarked,
  CalendarDays,
  CheckCircle2,
  FolderPlus,
  Layers,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { CurriculumGoal } from '../types/ghiras';
import { CurriculumExcelUploader } from './CurriculumExcelUploader';

export const AdminSemestersTab: React.FC = () => {
  const {
    semesters,
    activeSemesterId,
    activeSemester,
    students,
    curriculumGoals,
    createNewSemester,
    switchSemester,
  } = useGhiras();

  const [wizardOpen, setWizardOpen] = useState(false);
  const [name, setName] = useState('الفصل الدراسي الثالث ١٤٤٨هـ');
  const [academicYear, setAcademicYear] = useState('١٤٤٨هـ / ٢٠٢٧م');
  const [startDate, setStartDate] = useState('2027-05-01');
  const [endDate, setEndDate] = useState('2027-07-31');
  const [weeksCount, setWeeksCount] = useState(12);
  const [programTime, setProgramTime] = useState('١:٣٠ م – ٧:٠٠ م');
  const [bagName, setBagName] = useState('حقيبة الفصل الدراسي الثالث ١٤٤٨هـ');
  const [curriculumMode, setCurriculumMode] = useState<'excel' | 'copy_current' | 'empty'>('excel');
  const [excelGoals, setExcelGoals] = useState<CurriculumGoal[]>([]);
  const [excelFileName, setExcelFileName] = useState('');
  const [resetPoints, setResetPoints] = useState(true);
  const [resetFees, setResetFees] = useState(true);

  const liveSemesters = semesters.map((sem) =>
    sem.id === activeSemesterId ? activeSemester : sem
  );
  const latestActiveSemester = liveSemesters.find((s) => !s.isArchived) ?? liveSemesters[0];

  const handleLaunchSemester = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !startDate || !endDate || endDate < startDate) return;
    createNewSemester({
      name: name.trim(),
      academicYear: academicYear.trim(),
      startDate,
      endDate,
      semesterWeeks: weeksCount,
      programTimeLabel: programTime.trim() || '١:٣٠ م – ٧:٠٠ م',
      curriculumBagName: bagName.trim() || `حقيبة ${name.trim()}`,
      curriculumMode,
      importedGoals: curriculumMode === 'excel' ? excelGoals : undefined,
      resetStudentPoints: resetPoints,
      resetStudentFees: resetFees,
    });
    setWizardOpen(false);
    setExcelGoals([]);
    setExcelFileName('');
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner: Current Semester Status + Launch New Semester CTA */}
      <section className="glass-emerald-focal rounded-3xl p-6 sm:p-7 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-200">
              <span>إدارة الفصول الدراسية والأرشفة</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{liveSemesters.length} فصل مسجّل</span>
              <span aria-hidden="true">·</span>
              <span>
                {activeSemester.isArchived ? 'أرشيف سابق (للمراجعة)' : 'الفصل النشط حالياً'}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              {activeSemester.name}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              الحقيبة المعتمدة: <strong className="text-white">{activeSemester.curriculumBagName}</strong>{' '}
              (<span className="tabular-nums">{activeSemester.curriculumGoals.length}</span> هدفاً) ·{' '}
              <span className="tabular-nums">
                {activeSemester.startDate} إلى {activeSemester.endDate}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {activeSemester.isArchived && latestActiveSemester && (
              <button
                type="button"
                onClick={() => switchSemester(latestActiveSemester.id)}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-white/15 border border-white/30 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 hover:bg-white/25 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw size={16} />
                <span>العودة للفصل النشط</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setWizardOpen(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-amber-300 text-[#0b261d] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 hover:bg-amber-200 shadow-md cursor-pointer whitespace-nowrap"
            >
              <FolderPlus size={17} />
              <span>إنشاء فصل دراسي جديد + رفع حقيبته</span>
            </button>
          </div>
        </div>
      </section>

      {/* What Changes vs What Stays Summary */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h3 className="font-display font-bold text-base text-emerald-900">
              يُرحَّل تلقائياً للفصل الجديد (بدون إعادة إدخال)
            </h3>
            <p className="text-xs sm:text-sm text-[#375549] leading-relaxed">
              جميع الطلاب ({students.length} طالباً بأسمائهم وصورهم ورموز دخولهم وبيانات أولياء الأمور
              والحالة الاجتماعية)، والمجموعات الثمان، وأسماء المشرفين واللجان، وحقيبة المشرف للأزمات،
              ومعايير النقاط، والتكاليف المعتادة للرحلات.
            </p>
          </div>
          <div className="space-y-2 md:border-r md:border-[#0b261d]/10 md:pr-6">
            <h3 className="font-display font-bold text-base text-amber-900">
              يبدأ جديداً لكل فصل (مع حفظ السابق في الأرشيف)
            </h3>
            <p className="text-xs sm:text-sm text-[#375549] leading-relaxed">
              حقيبة الفصل التربوية (تُرفع بصيغة إكسل مع الفصل الجديد)، الروزنامة الفصلية، الجدول الأسبوعي،
              الحضور، التقييمات، الفواتير والمالية، الرحلات، الرسائل، وحالة رسوم ونقاط الفصل.
            </p>
          </div>
        </div>
      </section>

      {/* All Semesters & Archives Comparison Table */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b glass-divider">
          <div>
            <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d]">
              سجل الفصول الدراسية والأرشيف
            </h3>
            <p className="text-xs sm:text-sm text-[#4a695c]">
              يمكن للإدارة التبديل بين أي فصل سابق والفصل النشط للمراجعة والمقارنة في أي وقت
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-right border-collapse">
            <thead>
              <tr className="border-b border-[#0b261d]/12 text-xs font-extrabold text-[#375549]">
                <th className="py-3 px-3">الفصل الدراسي</th>
                <th className="py-3 px-3">الحالة</th>
                <th className="py-3 px-3">النطاق الزمني</th>
                <th className="py-3 px-3">الحقيبة التربوية للفصل</th>
                <th className="py-3 px-3 text-center">الأسابيع</th>
                <th className="py-3 px-3 text-center">الفواتير / الرحلات</th>
                <th className="py-3 px-3 text-center">التبديل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0b261d]/8 text-xs sm:text-sm">
              {liveSemesters.map((sem) => {
                const isCurrentView = sem.id === activeSemesterId;
                return (
                  <tr
                    key={sem.id}
                    className={`transition-colors ${
                      isCurrentView ? 'bg-emerald-600/8' : 'hover:bg-white/60'
                    }`}
                  >
                    <td className="py-3.5 px-3">
                      <div className="font-display font-extrabold text-[#0b261d]">{sem.name}</div>
                      <div className="text-[11px] text-[#4a695c]">{sem.academicYear}</div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {!sem.isArchived ? (
                        <span className="font-extrabold text-emerald-800 inline-flex items-center gap-1">
                          <CheckCircle2 size={14} />
                          <span>فصل نشط</span>
                        </span>
                      ) : (
                        <span className="font-bold text-amber-800 inline-flex items-center gap-1">
                          <Archive size={14} />
                          <span>مؤرشف</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-xs font-bold text-[#28473b] tabular-nums whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <CalendarDays size={13} className="text-emerald-700" />
                        <span>
                          {sem.startDate} → {sem.endDate}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-[#0b261d] flex items-center gap-1.5">
                        <BookMarked size={14} className="text-emerald-700 shrink-0" />
                        <span className="truncate max-w-[220px]">{sem.curriculumBagName}</span>
                      </div>
                      <div className="text-[11px] text-[#4a695c] tabular-nums">
                        {sem.curriculumGoals.length} هدفاً تربوياً
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-[#0b261d] tabular-nums">
                      {sem.semesterWeeks}
                    </td>
                    <td className="py-3.5 px-3 text-center text-xs font-bold text-[#375549] tabular-nums">
                      {sem.invoices.length} فاتورة · {sem.tripPlans.length} رحلة
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      {isCurrentView ? (
                        <span className="text-xs font-extrabold text-emerald-800 whitespace-nowrap">
                          مفتوح حالياً ✓
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => switchSemester(sem.id)}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#0b5d44] text-white text-xs font-bold hover:bg-[#084c37] cursor-pointer whitespace-nowrap"
                        >
                          {sem.isArchived ? 'فتح الأرشيف' : 'الانتقال للفصل'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* CREATE NEW SEMESTER + EXCEL CURRICULUM BAG WIZARD MODAL */}
      {wizardOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setWizardOpen(false)}
        >
          <div
            className="glass-modal rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b glass-divider">
              <div>
                <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <Layers size={14} />
                  <span>إطلاق فصل دراسي جديد وأرشفة الفصل الحالي</span>
                </p>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#0b261d] mt-0.5">
                  إنشاء فصل دراسي جديد مع حقيبته التربوية
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWizardOpen(false)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleLaunchSemester} className="space-y-6">
              {/* Step 1: Semester Metadata & Calendar Range */}
              <div className="space-y-3">
                <h4 className="font-display font-bold text-sm text-emerald-900">
                  ١. بيانات الفصل الدراسي ونطاق الروزنامة
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="sem-name" className="block text-xs font-bold text-[#375549]">
                      اسم الفصل الدراسي *
                    </label>
                    <input
                      id="sem-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (!bagName || bagName.startsWith('حقيبة ')) {
                          setBagName(`حقيبة ${e.target.value}`);
                        }
                      }}
                      placeholder="مثال: الفصل الدراسي الثالث ١٤٤٨هـ"
                      className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="sem-year" className="block text-xs font-bold text-[#375549]">
                      العام الدراسي
                    </label>
                    <input
                      id="sem-year"
                      type="text"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      placeholder="١٤٤٨هـ / ٢٠٢٧م"
                      className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="sem-start" className="block text-xs font-bold text-[#375549]">
                      تاريخ البداية *
                    </label>
                    <input
                      id="sem-start"
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d] tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="sem-end" className="block text-xs font-bold text-[#375549]">
                      تاريخ النهاية *
                    </label>
                    <input
                      id="sem-end"
                      type="date"
                      required
                      min={startDate}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d] tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="sem-weeks" className="block text-xs font-bold text-[#375549]">
                      عدد الأسابيع
                    </label>
                    <input
                      id="sem-weeks"
                      type="number"
                      min={4}
                      max={20}
                      value={weeksCount}
                      onChange={(e) => setWeeksCount(Number(e.target.value) || 12)}
                      className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#0b261d] tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="sem-time" className="block text-xs font-bold text-[#375549]">
                      وقت لقاء السبت
                    </label>
                    <input
                      id="sem-time"
                      type="text"
                      value={programTime}
                      onChange={(e) => setProgramTime(e.target.value)}
                      className="w-full glass-input rounded-xl px-3 py-2 text-xs sm:text-sm text-[#0b261d]"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: New Semester Curriculum Bag (Excel / Copy / Empty) */}
              <div className="space-y-3 pt-4 border-t glass-divider">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="font-display font-bold text-sm text-emerald-900">
                    ٢. الحقيبة التربوية الخاصة بالفصل الجديد
                  </h4>
                  <input
                    type="text"
                    value={bagName}
                    onChange={(e) => setBagName(e.target.value)}
                    placeholder="مسمى الحقيبة التربوية"
                    className="glass-input rounded-xl px-3 py-1.5 text-xs font-bold text-[#0b261d] sm:min-w-[240px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      {
                        id: 'excel',
                        title: 'رفع حقيبة جديدة (إكسل)',
                        desc: 'استيراد أهداف الفصل من ملف Excel',
                      },
                      {
                        id: 'copy_current',
                        title: `نسخ الحقيبة الحالية (${curriculumGoals.length})`,
                        desc: 'البدء بنسخة من أهداف الفصل الحالي',
                      },
                      {
                        id: 'empty',
                        title: 'البدء بحقيبة فارغة',
                        desc: 'رفعها أو إضافتها يدوياً لاحقاً',
                      },
                    ] as const
                  ).map((opt) => {
                    const active = curriculumMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCurriculumMode(opt.id)}
                        className={`p-3 rounded-2xl border text-right transition-all cursor-pointer ${
                          active
                            ? 'bg-emerald-700/12 border-emerald-700 text-[#0b261d]'
                            : 'bg-white/60 border-[#0b261d]/10 text-[#375549] hover:bg-white'
                        }`}
                      >
                        <div className="font-display font-extrabold text-xs sm:text-sm">
                          {opt.title}
                        </div>
                        <div className="text-[11px] opacity-80 mt-0.5">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>

                {curriculumMode === 'excel' && (
                  <CurriculumExcelUploader
                    mode="wizard"
                    currentGoals={curriculumGoals}
                    onWizardParsedChange={(goals, fname) => {
                      setExcelGoals(goals);
                      setExcelFileName(fname);
                    }}
                  />
                )}
              </div>

              {/* Step 3: Student Rollover Preferences */}
              <div className="space-y-2.5 pt-4 border-t glass-divider">
                <h4 className="font-display font-bold text-sm text-emerald-900">
                  ٣. خيارات ترحيل الطلاب ({students.length} طالباً بملفاتهم وصورهم ورموزهم)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2.5 rounded-2xl bg-white/65 border border-white/90 px-3.5 py-3 text-xs font-bold text-[#0b261d] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resetPoints}
                      onChange={(e) => setResetPoints(e.target.checked)}
                      className="w-4 h-4 accent-[#0b5d44]"
                    />
                    <span>تصفير رصيد نقاط الطلاب لبداية الفصل الجديد</span>
                  </label>
                  <label className="flex items-center gap-2.5 rounded-2xl bg-white/65 border border-white/90 px-3.5 py-3 text-xs font-bold text-[#0b261d] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resetFees}
                      onChange={(e) => setResetFees(e.target.checked)}
                      className="w-4 h-4 accent-[#0b5d44]"
                    />
                    <span>تجديد حالة رسوم الفصل الجديد إلى «بانتظار السداد»</span>
                  </label>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t glass-divider">
                <span className="text-xs font-bold text-[#4a695c]">
                  {curriculumMode === 'excel' && excelGoals.length > 0
                    ? `جاهز بالإكسل: ${excelGoals.length} هدفاً من ${excelFileName}`
                    : 'سيتم حفظ الفصل الحالي تلقائياً في الأرشيف.'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setWizardOpen(false)}
                    className="min-h-[42px] px-4 py-2 rounded-xl glass-control text-xs sm:text-sm font-bold text-[#375549] cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={curriculumMode === 'excel' && excelGoals.length === 0}
                    className="min-h-[42px] px-6 py-2 rounded-xl bg-[#0b5d44] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 hover:bg-[#084c37] disabled:opacity-45 disabled:cursor-not-allowed shadow-sm cursor-pointer"
                  >
                    <Sparkles size={16} />
                    <span>إطلاق الفصل الدراسي الجديد</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
