import React from 'react';
import { Award, Printer, X } from 'lucide-react';
import { GROUP_MAP, OFFICIAL_LOGOS } from '../data/seedData';
import { Student } from '../types/ghiras';

interface CertificateModalProps {
  student: Student | null;
  onClose: () => void;
  onUpdateTitle: (studentId: string, title: string) => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  student,
  onClose,
  onUpdateTitle,
}) => {
  if (!student) return null;

  const group = GROUP_MAP[student.groupId];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b261d]/40 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="glass-modal rounded-3xl max-w-4xl w-full p-4 sm:p-6 space-y-4 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Preview Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b glass-divider">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <Award size={20} className="text-amber-600 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-display font-bold text-lg text-[#0b261d] truncate">
                معاينة شهادة الشكر والتقدير الرقمية
              </h3>
              <p className="text-xs text-[#4a695c]">
                يمكنك تعديل مسمى التكريم قبل الطباعة أو الحفظ بصيغة PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0b5d44] text-white text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-[#084c37] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer size={16} />
              <span>طباعة / حفظ الشهادة</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق المعاينة"
              className="w-10 h-10 rounded-xl glass-control flex items-center justify-center cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Editable Honor Title Field */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
          <label
            htmlFor="cert-honor-title"
            className="text-xs font-bold text-[#375549] whitespace-nowrap"
          >
            عبارة التميّز في الشهادة:
          </label>
          <input
            id="cert-honor-title"
            type="text"
            value={student.honorTitle}
            onChange={(e) => onUpdateTitle(student.id, e.target.value)}
            className="flex-1 glass-input rounded-xl px-3.5 py-2 text-sm font-bold text-[#0b261d]"
          />
        </div>

        {/* Printable Official Certificate Sheet */}
        <div
          id="ghiras-certificate-print"
          className="relative bg-gradient-to-br from-[#ffffff] via-[#f9fcf9] to-[#f2f9f4] rounded-2xl p-6 sm:p-10 text-[#0b261d] shadow-xl border border-emerald-900/15 overflow-hidden"
        >
          {/* Decorative Geometric Corner Frames (Clean Islamic-inspired Botanical Geometry) */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-4 rounded-xl border-2 border-emerald-800/35"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-4.5 sm:inset-6 rounded-lg border border-amber-500/50"
            aria-hidden="true"
          />

          {/* Subtle Corner Ornaments */}
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute top-4 right-4 w-16 h-16 text-emerald-700/20"
            aria-hidden="true"
          >
            <path d="M120 0 L120 60 Q90 30 60 0 Z" fill="currentColor" />
            <circle cx="96" cy="24" r="10" fill="none" stroke="#d97706" strokeWidth="1.5" />
          </svg>
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute bottom-4 left-4 w-16 h-16 text-emerald-700/20 rotate-180"
            aria-hidden="true"
          >
            <path d="M120 0 L120 60 Q90 30 60 0 Z" fill="currentColor" />
            <circle cx="96" cy="24" r="10" fill="none" stroke="#d97706" strokeWidth="1.5" />
          </svg>

          <div className="relative z-10 text-center space-y-6 py-4 sm:py-6 px-2 sm:px-8">
            {/* Dual Official Logos Header */}
            <div className="flex items-center justify-between gap-4 max-w-2xl mx-auto">
              <div className="flex items-center gap-2.5">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-emerald-900/10 p-1.5 shadow-xs flex items-center justify-center">
                  <img
                    src={OFFICIAL_LOGOS.ghiras}
                    alt="شعار غراس"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="text-right hidden sm:block">
                  <p className="font-display font-extrabold text-sm text-[#0b261d]">مشروع غراس</p>
                  <p className="text-[11px] text-[#4a695c]">التربوي والقيمي</p>
                </div>
              </div>

              <div className="text-center">
                <p className="text-xs font-bold text-amber-700 tracking-wide">
                  الحفل الختامي للموسم التربوي
                </p>
                <div className="w-16 h-0.5 bg-gradient-to-l from-transparent via-amber-500 to-transparent mx-auto mt-1.5" />
              </div>

              <div className="flex items-center gap-2.5">
                <div className="text-left hidden sm:block">
                  <p className="font-display font-extrabold text-sm text-[#0b261d]">تكوين القيم</p>
                  <p className="text-[11px] text-[#4a695c]">برامج تربوية رائدة</p>
                </div>
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border border-emerald-900/10 p-1 shadow-xs flex items-center justify-center">
                  <img
                    src={OFFICIAL_LOGOS.takween}
                    alt="شعار برامج شركة تكوين القيم"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Certificate Main Title */}
            <div className="space-y-2 pt-2">
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0b5d44]">
                شهادة شكر وتقدير
              </h2>
              <p className="text-sm sm:text-base text-[#466357] max-w-xl mx-auto leading-relaxed">
                تسرّ إدارة مشروع <strong className="text-[#0b261d]">غراس</strong> تحت مظلة{' '}
                <strong className="text-[#0b261d]">شركة تكوين القيم</strong> أن تمنح هذه الشهادة
                للطالب المتميّز:
              </p>
            </div>

            {/* Honored Student Name */}
            <div className="py-2">
              <div className="inline-block px-8 py-3 border-b-2 border-amber-500/60">
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#0b261d]">
                  {student.name}
                </p>
              </div>
              <p className="text-sm font-bold text-emerald-800 mt-3">
                مجموعة {group.name} · {group.stageLabel} · {student.grade}
              </p>
            </div>

            {/* Honor Citation */}
            <div className="max-w-xl mx-auto space-y-2">
              <p className="text-sm sm:text-base text-[#28473b] leading-relaxed">
                تقديراً لتفاعله المثمر، والتزامه القيمي، وتميّزه بلقب{' '}
                <strong className="text-amber-800">«{student.honorTitle}»</strong>، وتحقيقه رصيداً
                مميزاً بلغ{' '}
                <strong className="text-[#0b5d44] tabular-nums">{student.points} نقطة</strong> و
                <strong className="text-[#0b5d44] tabular-nums">
                  {student.badges.length} أوسمة قيمية
                </strong>{' '}
                خلال مسيرته في البرنامج. سائلين الله له دوام التوفيق والثبات والنماء.
              </p>
            </div>

            {/* Signatures & Official Stamp Row */}
            <div className="grid grid-cols-3 gap-4 items-end pt-6 max-w-2xl mx-auto border-t border-emerald-900/10">
              <div className="text-center space-y-1">
                <p className="text-xs font-bold text-[#4a695c]">مشرف المجموعة</p>
                <p className="font-display font-bold text-sm text-[#0b261d]">
                  {group.supervisors[0]?.name}
                </p>
                <div className="w-24 h-px bg-emerald-900/20 mx-auto pt-1" />
              </div>

              <div className="flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-amber-600/70 bg-amber-50/70 flex flex-col items-center justify-center text-amber-800">
                  <Award size={20} />
                  <span className="text-[10px] font-extrabold mt-0.5">معتمد</span>
                </div>
                <span className="text-[11px] text-[#5b7569] mt-1.5 tabular-nums">١٤٤٧ هـ</span>
              </div>

              <div className="text-center space-y-1">
                <p className="text-xs font-bold text-[#4a695c]">إدارة مشروع غراس</p>
                <p className="font-display font-bold text-sm text-[#0b261d]">
                  شركة تكوين القيم
                </p>
                <div className="w-24 h-px bg-emerald-900/20 mx-auto pt-1" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
