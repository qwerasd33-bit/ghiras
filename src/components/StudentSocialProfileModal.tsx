import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  CheckCircle2,
  KeyRound,
  Lock,
  MessageSquarePlus,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  User,
  X,
  ZoomIn,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import { generateNonSequentialPin } from '../data/studentsRoster';
import { FamilyLivingStatus, PlanImpactRating, Student } from '../types/ghiras';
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

const IMPACT_OPTIONS: { id: PlanImpactRating; label: string; activeCls: string }[] = [
  { id: 'excellent', label: 'ممتازة', activeCls: 'bg-emerald-700 text-white border-emerald-800' },
  { id: 'good', label: 'جيدة', activeCls: 'bg-amber-600 text-white border-amber-700' },
  { id: 'weak', label: 'ضعيفة', activeCls: 'bg-rose-700 text-white border-rose-800' },
];

function resizePhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 600;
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
        resolve(canvas.toDataURL('image/jpeg', 0.82));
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
    notes,
    activeWeek,
    updateStudentSocialProfile,
    updateStudentPin,
    updateStudentPhoto,
    markParentContacted,
    getParentContactRecord,
    toggleNoteTraitCompleted,
    toggleNoteTreatmentCompleted,
    setNoteTraitImpact,
    setNoteTreatmentImpact,
    addNoteFollowUpPlan,
  } = useGhiras();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [livingStatus, setLivingStatus] = useState<FamilyLivingStatus>('يعيش مع الوالدين');
  const [siblingsCount, setSiblingsCount] = useState<number>(3);
  const [birthOrder, setBirthOrder] = useState<string>('الأوسط');
  const [healthOrBehavioralNote, setHealthOrBehavioralNote] = useState<string>('');
  const [supervisorGuidance, setSupervisorGuidance] = useState<string>('');
  const [pinDraft, setPinDraft] = useState<string>('');
  const [photoZoomOpen, setPhotoZoomOpen] = useState<boolean>(false);

  // Additional plan line draft keyed by `${noteId}:${kind}:${trait}`
  const [addingPlanKey, setAddingPlanKey] = useState<string | null>(null);
  const [extraPlanText, setExtraPlanText] = useState<string>('');

  // Always read freshest student from context so photo & PIN updates reflect live
  const liveStudent = student ? students.find((s) => s.id === student.id) ?? student : null;

  const studentNotes = useMemo(
    () => (liveStudent ? notes.filter((n) => n.studentId === liveStudent.id) : []),
    [notes, liveStudent]
  );

  useEffect(() => {
    if (!liveStudent) return;
    setLivingStatus(liveStudent.socialProfile.livingStatus);
    setSiblingsCount(liveStudent.socialProfile.siblingsCount);
    setBirthOrder(liveStudent.socialProfile.birthOrder);
    setHealthOrBehavioralNote(liveStudent.socialProfile.healthOrBehavioralNote);
    setSupervisorGuidance(liveStudent.socialProfile.supervisorGuidance);
    setPinDraft(liveStudent.pinCode);
    setPhotoZoomOpen(false);
    setAddingPlanKey(null);
    setExtraPlanText('');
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

  const handleSubmitExtraPlan = (
    noteId: string,
    trait: string,
    kind: 'positive' | 'negative'
  ) => {
    if (!extraPlanText.trim()) return;
    addNoteFollowUpPlan(noteId, {
      trait,
      kind,
      plan: extraPlanText.trim(),
    });
    setAddingPlanKey(null);
    setExtraPlanText('');
  };

  const modalContent = (
    <div
      dir="rtl"
      className="fixed inset-0 z-[100] bg-[#0b261d]/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="glass-modal rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pinned Crisp Top Header (Never scrolls away or clips behind navbar) */}
        <div className="shrink-0 bg-white/85 backdrop-blur-md px-5 sm:px-7 py-4 sm:py-5 border-b glass-divider flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="relative shrink-0">
              {liveStudent.photoDataUrl ? (
                <button
                  type="button"
                  onClick={() => setPhotoZoomOpen(true)}
                  title="اضغط لتكبير صورة الطالب"
                  className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl overflow-hidden bg-emerald-700/12 border-2 border-white shadow-sm cursor-zoom-in relative group block"
                >
                  <img
                    src={liveStudent.photoDataUrl}
                    alt={liveStudent.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 bg-[#0b261d]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <ZoomIn size={18} />
                  </span>
                </button>
              ) : (
                <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl overflow-hidden bg-emerald-700/12 border-2 border-white text-emerald-800 flex items-center justify-center shadow-xs">
                  <User size={28} />
                </div>
              )}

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

            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-amber-800 inline-flex items-center gap-1">
                <Lock size={11} className="shrink-0" />
                <span>ملف الطالب والحالة الاجتماعية (سري — للمشرف والإدارة)</span>
              </p>
              <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#0b261d] mt-0.5 truncate">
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

              <div className="flex flex-wrap items-center gap-3 mt-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
                >
                  {liveStudent.photoDataUrl ? 'تغيير الصورة' : 'إضافة صورة للطالب'}
                </button>
                {liveStudent.photoDataUrl && (
                  <>
                    <button
                      type="button"
                      onClick={() => setPhotoZoomOpen(true)}
                      className="text-[11px] font-bold text-sky-800 inline-flex items-center gap-0.5 hover:underline cursor-pointer"
                    >
                      <ZoomIn size={11} />
                      تكبير الصورة
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStudentPhoto(liveStudent.id, undefined)}
                      className="text-[11px] font-bold text-rose-700 inline-flex items-center gap-0.5 hover:underline cursor-pointer"
                    >
                      <Trash2 size={11} />
                      حذف الصورة
                    </button>
                  </>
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
            className="w-9 h-9 rounded-xl glass-control flex items-center justify-center shrink-0 cursor-pointer hover:bg-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-6">
          <form id="student-social-form" onSubmit={handleSave} className="space-y-4">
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

            {/* Family Status & Siblings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5 sm:col-span-1">
                <label htmlFor="social-living" className="block text-xs font-bold text-[#375549]">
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
                <label htmlFor="social-siblings" className="block text-xs font-bold text-[#375549]">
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
                <label htmlFor="social-order" className="block text-xs font-bold text-[#375549]">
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
              <label htmlFor="social-health" className="block text-xs font-bold text-[#375549]">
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
              <label htmlFor="social-guidance" className="block text-xs font-bold text-emerald-900">
                توجيه تربوي خاص للمشرف في التعامل مع الطالب
              </label>
              <textarea
                id="social-guidance"
                rows={2}
                value={supervisorGuidance}
                onChange={(e) => setSupervisorGuidance(e.target.value)}
                className="w-full glass-input rounded-2xl p-3 text-sm text-[#0b261d] resize-none leading-relaxed"
              />
            </div>
          </form>

          {/* Student Educational Notes & Plans Section (Integrated into Student Profile) */}
          <div className="pt-4 border-t glass-divider space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display font-extrabold text-sm sm:text-base text-[#0b261d] inline-flex items-center gap-2">
                <MessageSquarePlus size={17} className="text-emerald-700" />
                <span>الملاحظات التربوية وخطط التطوير والعلاج ({studentNotes.length})</span>
              </h4>
            </div>

            {studentNotes.length === 0 ? (
              <div className="rounded-2xl bg-white/60 border border-[#0b261d]/10 p-4 text-center text-xs text-[#5b7569]">
                لا توجد ملاحظات تربوية مسجلة لهذا الطالب حتى الآن.
              </div>
            ) : (
              <div className="space-y-3">
                {studentNotes.map((n) => {
                  const hasPerTrait = Boolean(n.traitPlans && n.traitPlans.length > 0);
                  const groupedTraits = (() => {
                    if (!n.traitPlans) return [];
                    const map = new Map<
                      string,
                      {
                        key: string;
                        trait: string;
                        kind: 'positive' | 'negative';
                        plans: { tp: (typeof n.traitPlans)[number]; origIndex: number }[];
                      }
                    >();
                    n.traitPlans.forEach((tp, origIndex) => {
                      const k = `${tp.kind}:${tp.trait}`;
                      let group = map.get(k);
                      if (!group) {
                        group = { key: k, trait: tp.trait, kind: tp.kind, plans: [] };
                        map.set(k, group);
                      }
                      group.plans.push({ tp, origIndex });
                    });
                    return Array.from(map.values());
                  })();

                  return (
                    <div
                      key={n.id}
                      className="rounded-2xl bg-white/75 border border-[#0b261d]/10 p-4 space-y-2.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-emerald-800">{n.author}</span>
                        <span className="text-[11px] text-[#5b7569]">{n.dateLabel}</span>
                      </div>

                      {hasPerTrait ? (
                        <div className="space-y-2.5">
                          {groupedTraits.map((tg) => {
                            const addKey = `${n.id}:${tg.key}`;
                            const isAddingLine = addingPlanKey === addKey;
                            const isPos = tg.kind === 'positive';
                            return (
                              <div
                                key={addKey}
                                className={`rounded-xl border p-3 space-y-2.5 ${
                                  isPos
                                    ? 'bg-emerald-600/8 border-emerald-700/20'
                                    : 'bg-rose-600/8 border-rose-700/20'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`inline-block px-2.5 py-0.5 rounded-lg font-extrabold ${
                                      isPos ? 'bg-emerald-700 text-white' : 'bg-rose-700 text-white'
                                    }`}
                                  >
                                    {tg.trait}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAddingPlanKey(isAddingLine ? null : addKey);
                                      setExtraPlanText('');
                                    }}
                                    className={`inline-flex items-center gap-1 text-[11px] font-bold hover:underline cursor-pointer ${
                                      isPos ? 'text-emerald-900' : 'text-rose-900'
                                    }`}
                                  >
                                    <Plus size={12} />
                                    <span>إضافة خطة أخرى</span>
                                  </button>
                                </div>

                                <div className="space-y-2">
                                  {tg.plans.map(({ tp, origIndex }, lineIdx) => (
                                    <div
                                      key={`${addKey}-${origIndex}`}
                                      className={`space-y-2 ${
                                        lineIdx > 0 ? 'pt-2 border-t border-[#0b261d]/10' : ''
                                      }`}
                                    >
                                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                        <p className="text-[#0b261d] leading-relaxed min-w-0">
                                          <strong className="text-[#375549]">
                                            {isPos ? 'طريقة التطوير' : 'طريقة العلاج'}
                                            {tg.plans.length > 1 ? ` (${lineIdx + 1})` : ''}:{' '}
                                          </strong>
                                          {tp.plan}
                                        </p>
                                        <button
                                          type="button"
                                          onClick={() => toggleNoteTraitCompleted(n.id, origIndex)}
                                          className={`min-h-[30px] px-2.5 py-1 rounded-xl font-extrabold inline-flex items-center gap-1 border shrink-0 cursor-pointer ${
                                            tp.completed
                                              ? 'bg-emerald-700 text-white border-emerald-800'
                                              : 'bg-white text-[#375549] border-[#0b261d]/15 hover:bg-amber-50'
                                          }`}
                                        >
                                          <CheckCircle2 size={13} />
                                          <span>{tp.completed ? 'تمت ✓' : 'لم تتم بعد'}</span>
                                        </button>
                                      </div>

                                      {tp.completed && (
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="text-[11px] font-extrabold text-[#375549]">
                                            تقييم أثر الخطة:
                                          </span>
                                          <div className="flex flex-wrap gap-1.5">
                                            {IMPACT_OPTIONS.map((opt) => {
                                              const active = tp.impactRating === opt.id;
                                              return (
                                                <button
                                                  key={opt.id}
                                                  type="button"
                                                  onClick={() =>
                                                    setNoteTraitImpact(
                                                      n.id,
                                                      origIndex,
                                                      active ? undefined : opt.id
                                                    )
                                                  }
                                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                                    active
                                                      ? opt.activeCls
                                                      : 'bg-white/85 text-[#375549] border-[#0b261d]/15 hover:bg-white'
                                                  }`}
                                                >
                                                  {opt.label}
                                                </button>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>

                                {isAddingLine && (
                                  <div className="pt-2 border-t border-[#0b261d]/10 flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={extraPlanText}
                                      onChange={(e) => setExtraPlanText(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          handleSubmitExtraPlan(n.id, tg.trait, tg.kind);
                                        }
                                      }}
                                      placeholder={
                                        isPos
                                          ? `خطة تطوير إضافية لصفة «${tg.trait}»...`
                                          : `خطة علاج إضافية لصفة «${tg.trait}»...`
                                      }
                                      autoFocus
                                      className="flex-1 glass-input rounded-lg px-2.5 py-1.5 text-xs text-[#0b261d]"
                                    />
                                    <button
                                      type="button"
                                      disabled={!extraPlanText.trim()}
                                      onClick={() => handleSubmitExtraPlan(n.id, tg.trait, tg.kind)}
                                      className="px-3 py-1.5 rounded-lg bg-[#0b5d44] text-white text-[11px] font-bold disabled:opacity-50 cursor-pointer shrink-0"
                                    >
                                      حفظ
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAddingPlanKey(null);
                                        setExtraPlanText('');
                                      }}
                                      className="px-2.5 py-1.5 rounded-lg bg-white text-[#375549] text-[11px] font-bold cursor-pointer shrink-0"
                                    >
                                      إلغاء
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        n.treatmentPlan && (
                          <div className="rounded-xl bg-white/85 border border-[#0b261d]/10 p-3 space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <span className="font-extrabold text-[#375549] block mb-0.5">
                                  طريقة العلاج / التطوير:
                                </span>
                                <p className="text-[#0b261d] leading-relaxed">{n.treatmentPlan}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleNoteTreatmentCompleted(n.id)}
                                className={`min-h-[32px] px-2.5 py-1 rounded-xl font-extrabold inline-flex items-center gap-1 border shrink-0 cursor-pointer ${
                                  n.treatmentCompleted
                                    ? 'bg-emerald-700 text-white border-emerald-800'
                                    : 'bg-amber-500/15 text-amber-950 border-amber-600/30'
                                }`}
                              >
                                <CheckCircle2 size={13} />
                                <span>{n.treatmentCompleted ? 'تمت ✓' : 'لم تتم بعد'}</span>
                              </button>
                            </div>
                            {n.treatmentCompleted && (
                              <div className="pt-2 border-t border-[#0b261d]/10 flex flex-wrap items-center gap-2">
                                <span className="text-[11px] font-extrabold text-[#375549]">
                                  تقييم أثر الخطة:
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {IMPACT_OPTIONS.map((opt) => {
                                    const active = n.treatmentImpact === opt.id;
                                    return (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() =>
                                          setNoteTreatmentImpact(n.id, active ? undefined : opt.id)
                                        }
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                          active
                                            ? opt.activeCls
                                            : 'bg-white/85 text-[#375549] border-[#0b261d]/15 hover:bg-white'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {addingPlanKey === `${n.id}:legacy` ? (
                              <div className="pt-2 border-t border-[#0b261d]/10 flex items-center gap-2">
                                <input
                                  type="text"
                                  value={extraPlanText}
                                  onChange={(e) => setExtraPlanText(e.target.value)}
                                  placeholder="اكتب خطة إضافية على نفس الملاحظة..."
                                  autoFocus
                                  className="flex-1 glass-input rounded-lg px-2.5 py-1.5 text-xs text-[#0b261d]"
                                />
                                <button
                                  type="button"
                                  disabled={!extraPlanText.trim()}
                                  onClick={() =>
                                    handleSubmitExtraPlan(n.id, 'خطة المتابعة السابقة', 'negative')
                                  }
                                  className="px-3 py-1.5 rounded-lg bg-[#0b5d44] text-white text-[11px] font-bold disabled:opacity-50 cursor-pointer shrink-0"
                                >
                                  حفظ
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAddingPlanKey(null);
                                    setExtraPlanText('');
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-white text-[#375549] text-[11px] font-bold cursor-pointer shrink-0"
                                >
                                  إلغاء
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setAddingPlanKey(`${n.id}:legacy`);
                                  setExtraPlanText('');
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
                              >
                                <Plus size={12} />
                                <span>إضافة خطة أخرى</span>
                              </button>
                            )}
                          </div>
                        )
                      )}

                      {n.content && (
                        <p className="text-xs text-[#28473b] leading-relaxed">{n.content}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Pinned Footer Actions */}
        <div className="shrink-0 bg-white/85 backdrop-blur-md px-5 sm:px-7 py-3.5 border-t glass-divider flex flex-wrap items-center justify-between gap-3">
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
              form="student-social-form"
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#084c37] cursor-pointer"
            >
              <Save size={15} />
              <span>حفظ التحديث</span>
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Student Photo Lightbox */}
      {photoZoomOpen && liveStudent.photoDataUrl && (
        <div
          className="fixed inset-0 z-[120] bg-[#061812]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setPhotoZoomOpen(false);
          }}
        >
          <div
            className="relative max-w-md w-full bg-white/95 rounded-3xl p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display font-extrabold text-base text-[#0b261d] truncate">
                  {liveStudent.name}
                </p>
                <p className="text-xs text-[#4a695c]">مجموعة {groupName}</p>
              </div>
              <button
                type="button"
                onClick={() => setPhotoZoomOpen(false)}
                aria-label="إغلاق الصورة"
                className="w-9 h-9 rounded-xl glass-control flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <img
              src={liveStudent.photoDataUrl}
              alt={liveStudent.name}
              className="w-full max-h-[70vh] object-contain rounded-2xl bg-[#0b261d]/5"
            />
          </div>
        </div>
      )}
    </div>
  );

  return createPortal(modalContent, document.body);
};
