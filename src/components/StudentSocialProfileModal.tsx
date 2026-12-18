import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  KeyRound,
  Lock,
  RefreshCw,
  Save,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import { generateNonSequentialPin } from '../data/studentsRoster';
import { FamilyLivingStatus, Student } from '../types/ghiras';
import { WhatsAppButton } from './WhatsAppButton';

interface StudentSocialProfileModalProps {
  student: Student | null;
  onClose: () => void;
  /** WhatsApp is strictly Admin-only; default false so Supervisor never sees it */
  canWhatsApp?: boolean;
}

const LIVING_STATUS_OPTIONS: FamilyLivingStatus[] = [
  'يعيش مع الوالدين',
  'والدان منفصلان',
  'يتيم الأب',
  'يتيم الأم',
  'يعيش مع أحد الأقارب',
];

const BIRTH_ORDER_OPTIONS = ['الأكبر', 'الثاني', 'الأوسط', 'الأصغر', 'الوحيد'];

function resizePhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 240;
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('image decode failed'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('file read failed'));
    reader.readAsDataURL(file);
  });
}

export const StudentSocialProfileModal: React.FC<StudentSocialProfileModalProps> = ({
  student,
  onClose,
  canWhatsApp = false,
}) => {
  const {
    students,
    activeWeek,
    updateStudentSocialProfile,
    updateStudentPin,
    updateStudentPhoto,
    markParentContacted,
    getParentContactRecord,
  } = useGhiras();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [livingStatus, setLivingStatus] = useState<FamilyLivingStatus>('يعيش مع الوالدين');
  const [siblingsCount, setSiblingsCount] = useState<number>(3);
  const [birthOrder, setBirthOrder] = useState<string>('الأوسط');
  const [healthOrBehavioralNote, setHealthOrBehavioralNote] = useState<string>('');
  const [supervisorGuidance, setSupervisorGuidance] = useState<string>('');
  const [pinDraft, setPinDraft] = useState<string>('');

  // Always read freshest student from context so photo & PIN updates reflect live
  const liveStudent = student ? students.find((s) => s.id === student.id) ?? student : null;

  useEffect(() => {
    if (!liveStudent) return;
    setLivingStatus(liveStudent.socialProfile.livingStatus);
    setSiblingsCount(liveStudent.socialProfile.siblingsCount);
    setBirthOrder(liveStudent.socialProfile.birthOrder);
    setHealthOrBehavioralNote(liveStudent.socialProfile.healthOrBehavioralNote);
    setSupervisorGuidance(liveStudent.socialProfile.supervisorGuidance);
    setPinDraft(liveStudent.pinCode);
  }, [liveStudent]);

  if (!liveStudent) return null;

  const groupName = GROUP_MAP[liveStudent.groupId].name;
  const contactRecord = getParentContactRecord(liveStudent.id, activeWeek);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizePhotoFile(file);
      updateStudentPhoto(liveStudent.id, dataUrl);
    } catch {
      // Ignore invalid files
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGeneratePin = () => {
    const used = new Set(students.map((s) => s.pinCode));
    const fresh = generateNonSequentialPin(Math.floor(Math.random() * 5000) + 17, used);
    setPinDraft(fresh);
  };

  const handleSavePinOnly = () => {
    updateStudentPin(liveStudent.id, pinDraft);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinDraft.trim() !== liveStudent.pinCode) {
      const ok = updateStudentPin(liveStudent.id, pinDraft);
      if (!ok) return;
    }
    updateStudentSocialProfile(liveStudent.id, {
      livingStatus,
      siblingsCount: Math.max(0, siblingsCount),
      birthOrder,
      healthOrBehavioralNote: healthOrBehavioralNote.trim(),
      supervisorGuidance: supervisorGuidance.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b261d]/35 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="glass-modal rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Student Photo Upload */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b glass-divider">
          <div className="flex items-start gap-3.5">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-emerald-700/12 border border-white/90 text-emerald-800 flex items-center justify-center shadow-xs">
                {liveStudent.photoDataUrl ? (
                  <img
                    src={liveStudent.photoDataUrl}
                    alt={liveStudent.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={28} />
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="رفع أو تغيير صورة الطالب"
                className="absolute -bottom-1.5 -left-1.5 w-7 h-7 rounded-xl bg-[#0b5d44] text-white flex items-center justify-center shadow-sm hover:bg-[#084c37] cursor-pointer"
              >
                <Camera size={13} />
              </button>
            </div>

            <div>
              <p className="text-[11px] font-extrabold text-amber-800 inline-flex items-center gap-1">
                <Lock size={11} />
                <span>ملف الطالب والحالة الاجتماعية (سري — للمشرف والإدارة)</span>
              </p>
              <h3 className="font-display font-extrabold text-xl text-[#0b261d] mt-0.5">
                {liveStudent.name}
              </h3>
              <p className="text-xs text-[#4a695c] mt-0.5">
                مجموعة {groupName} · {liveStudent.grade} · المقاس: {liveStudent.size}
              </p>
              <p className="text-xs text-[#4a695c] mt-0.5">
                ولي الأمر: {liveStudent.parentName} (
                <span dir="ltr" className="tabular-nums">
                  {liveStudent.parentPhone}
                </span>
                )
              </p>

              <div className="flex flex-wrap items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
                >
                  {liveStudent.photoDataUrl ? 'تغيير الصورة' : 'إضافة صورة للطالب'}
                </button>
                {liveStudent.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => updateStudentPhoto(liveStudent.id, undefined)}
                    className="text-[11px] font-bold text-rose-700 inline-flex items-center gap-0.5 hover:underline cursor-pointer"
                  >
                    <Trash2 size={11} />
                    حذف الصورة
                  </button>
                )}
                {contactRecord && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-600/12 text-emerald-900 text-[11px] font-extrabold">
                    <CheckCircle2 size={12} />
                    تم التواصل من الإدارة
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-xl glass-control flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Student Secret PIN Management (Editable by Supervisor & Admin) */}
          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="student-pin-edit"
                className="text-xs font-extrabold text-amber-950 inline-flex items-center gap-1.5"
              >
                <KeyRound size={14} className="text-amber-700" />
                <span>الرقم السري لدخول الطالب وولي الأمر</span>
              </label>
              <button
                type="button"
                onClick={handleGeneratePin}
                className="text-[11px] font-bold text-emerald-800 inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <RefreshCw size={12} />
                توليد رقم عشوائي
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="student-pin-edit"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                dir="ltr"
                className="flex-1 glass-input rounded-xl px-3.5 py-2 text-center font-display font-extrabold text-base tracking-[0.25em] text-[#0b261d] tabular-nums"
              />
              <button
                type="button"
                onClick={handleSavePinOnly}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer whitespace-nowrap"
              >
                تحديث الرمز
              </button>
            </div>
          </div>

          {/* Family Status & Siblings (NO Economic Level) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5 sm:col-span-1">
              <label
                htmlFor="social-living"
                className="block text-xs font-bold text-[#375549]"
              >
                الوضع الأسري
              </label>
              <select
                id="social-living"
                value={livingStatus}
                onChange={(e) => setLivingStatus(e.target.value as FamilyLivingStatus)}
                className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-bold text-[#0b261d]"
              >
                {LIVING_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="social-siblings"
                className="block text-xs font-bold text-[#375549]"
              >
                عدد الإخوة
              </label>
              <input
                id="social-siblings"
                type="number"
                min={0}
                max={20}
                value={siblingsCount}
                onChange={(e) => setSiblingsCount(Number(e.target.value))}
                className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-bold text-[#0b261d] tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="social-order"
                className="block text-xs font-bold text-[#375549]"
              >
                ترتيبه بين إخوته
              </label>
              <select
                id="social-order"
                value={birthOrder}
                onChange={(e) => setBirthOrder(e.target.value)}
                className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-bold text-[#0b261d]"
              >
                {BIRTH_ORDER_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="social-health"
              className="block text-xs font-bold text-[#375549]"
            >
              ملاحظات اجتماعية / صحية / سلوكية
            </label>
            <textarea
              id="social-health"
              rows={2}
              value={healthOrBehavioralNote}
              onChange={(e) => setHealthOrBehavioralNote(e.target.value)}
              className="w-full glass-input rounded-2xl p-3 text-sm text-[#0b261d] resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="social-guidance"
              className="block text-xs font-bold text-emerald-900"
            >
              توجيه تربوي خاص للمشرف في التعامل مع الطالب
            </label>
            <textarea
              id="social-guidance"
              rows={3}
              value={supervisorGuidance}
              onChange={(e) => setSupervisorGuidance(e.target.value)}
              className="w-full glass-input rounded-2xl p-3 text-sm text-[#0b261d] resize-none leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t glass-divider">
            {canWhatsApp ? (
              <WhatsAppButton
                student={liveStudent}
                groupName={groupName}
                label="تواصل واتساب مع ولي الأمر"
                onClick={() => markParentContacted(liveStudent.id, activeWeek)}
              />
            ) : (
              <span className="text-[11px] font-bold text-[#567165]">
                التواصل عبر واتساب يتم عبر الإدارة فقط
              </span>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-xl glass-control text-sm font-bold text-[#375549] cursor-pointer"
              >
                إغلاق
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#084c37] cursor-pointer"
              >
                <Save size={15} />
                <span>حفظ التحديث</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
