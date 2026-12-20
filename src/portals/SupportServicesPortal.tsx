import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  CalendarRange,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Fingerprint,
  Loader2,
  MessageCircle,
  Package,
  Palette,
  PlaySquare,
  QrCode,
  Receipt,
  RotateCcw,
  Shirt,
  ShoppingBag,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { BiometricSyncPanel } from '../components/BiometricSyncPanel';
import { SemesterCalendarView } from '../components/SemesterCalendarView';
import {
  analyzePurchaseAgainstWarehouse,
  WarehousePanel,
} from '../components/WarehousePanel';
import { WeeklyMediaManager } from '../components/WeeklyMediaManager';
import { useGhiras } from '../context/GhirasContext';
import { getDeliveryWindowLabel } from '../utils/requestCutoff';
import { getStaffGreeting } from '../utils/staffGreeting';
import {
  ALL_STAFF_ROSTER,
  GROUP_MAP,
  GROUPS,
  SUPPORT_FINANCE_PHONE,
} from '../data/seedData';
import {
  AttendanceStatus,
  DesignStatus,
  GroupId,
  InvoiceCategory,
  PurchaseStatus,
  StaffCategory,
} from '../types/ghiras';
import { buildWhatsAppUrl } from '../utils/studentAlerts';
import {
  decodeZatcaTlv,
  scanReceiptImageForZatcaQr,
  scanVideoFrameForQr,
} from '../utils/zatcaQr';

type SupportTab =
  | 'supervisors_attendance'
  | 'purchases'
  | 'warehouse'
  | 'biometric'
  | 'designs'
  | 'invoices'
  | 'weekly_media'
  | 'students_attendance'
  | 'calendar';

const PURCHASE_STATUS_META: Record<PurchaseStatus, { label: string; tone: string }> = {
  pending: { label: 'قيد المراجعة', tone: 'bg-amber-500/15 text-amber-900' },
  purchasing: { label: 'جاري الشراء', tone: 'bg-sky-500/15 text-sky-900' },
  delivered: { label: 'تم التسليم', tone: 'bg-emerald-600/15 text-emerald-900' },
  rejected: { label: 'مرفوض', tone: 'bg-rose-500/15 text-rose-900' },
};

const DESIGN_STATUS_META: Record<DesignStatus, { label: string; tone: string }> = {
  pending: { label: 'طلب جديد', tone: 'bg-amber-500/15 text-amber-900' },
  in_design: { label: 'تحت التصميم', tone: 'bg-sky-500/15 text-sky-900' },
  completed: { label: 'مكتمل وجاهز', tone: 'bg-emerald-600/15 text-emerald-900' },
};

const STAFF_FILTER_OPTIONS: { id: 'all' | StaffCategory; label: string }[] = [
  { id: 'all', label: 'الجميع' },
  { id: 'admin', label: 'الإدارة' },
  { id: 'committee', label: 'لجنة الفعاليات' },
  { id: 'support_finance', label: 'المالية والخدمات' },
  { id: 'supervisors', label: 'مشرفو المجموعات' },
];

export const SupportServicesPortal: React.FC = () => {
  const {
    session,
    students,
    semesterWeeks,
    activeWeek,
    setActiveWeek,
    purchaseRequests,
    updatePurchaseStatus,
    warehouseItems,
    fulfillPurchaseFromWarehouse,
    designRequests,
    updateDesignStatus,
    invoices,
    submitSupervisorInvoice,
    designerPhone,
    setDesignerPhone,
    getSupervisorAttendance,
    setSupervisorAttendance,
    clearSupervisorWeekAttendance,
    getStudentWeekAttendance,
    setStudentWeekAttendance,
    getStudentWeekUniform,
    setStudentWeekUniform,
  } = useGhiras();

  const [activeTab, setActiveTab] = useState<SupportTab>('supervisors_attendance');
  const [staffFilter, setStaffFilter] = useState<'all' | StaffCategory>('all');
  const [selectedStudentGroup, setSelectedStudentGroup] = useState<GroupId>('qabas1');
  const [rejectingPurchaseId, setRejectingPurchaseId] = useState<string | null>(null);
  const [rejectNoteDraft, setRejectNoteDraft] = useState('');

  // Support Services Invoice Upload & Offline ZATCA QR Scanner State
  const [invTarget, setInvTarget] = useState<'support' | GroupId>('support');
  const [invVendor, setInvVendor] = useState('');
  const [invAmount, setInvAmount] = useState('');
  const [invCategory, setInvCategory] = useState<InvoiceCategory>('ضيافة وتغذية');
  const [invDate, setInvDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [invSummary, setInvSummary] = useState('');
  const [invImageUrl, setInvImageUrl] = useState<string | undefined>(undefined);
  const [invQrRecognized, setInvQrRecognized] = useState(false);
  const [isScanningReceipt, setIsScanningReceipt] = useState(false);
  const [qrStatusMsg, setQrStatusMsg] = useState<string | null>(null);
  const [lastInvoiceWaText, setLastInvoiceWaText] = useState<string | null>(null);

  // Live QR Camera Scanner State
  const [isLiveQrOpen, setIsLiveQrOpen] = useState(false);
  const [liveQrError, setLiveQrError] = useState<string | null>(null);
  const qrVideoRef = useRef<HTMLVideoElement | null>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const qrStreamRef = useRef<MediaStream | null>(null);
  const qrRafRef = useRef<number | null>(null);

  const stopLiveQrScanner = () => {
    if (qrRafRef.current !== null) {
      cancelAnimationFrame(qrRafRef.current);
      qrRafRef.current = null;
    }
    if (qrStreamRef.current) {
      qrStreamRef.current.getTracks().forEach((t) => t.stop());
      qrStreamRef.current = null;
    }
    setIsLiveQrOpen(false);
  };

  useEffect(() => {
    return () => {
      if (qrRafRef.current !== null) cancelAnimationFrame(qrRafRef.current);
      if (qrStreamRef.current) qrStreamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const applyZatcaPayload = (
    data: ReturnType<typeof decodeZatcaTlv>,
    capturedFrame?: string
  ) => {
    if (!data) return;
    setInvVendor(data.vendor);
    setInvAmount(String(data.amount));
    setInvDate(data.date);
    setInvCategory(data.category);
    setInvSummary(data.summary);
    setInvQrRecognized(true);
    if (capturedFrame) setInvImageUrl(capturedFrame);
    setQrStatusMsg(
      `تمت قراءة باركود الفاتورة الإلكترونية (ZATCA) تلقائياً — ${data.vendor} · ${data.amount} ر.س`
    );
  };

  const startLiveQrScanner = async () => {
    setLiveQrError(null);
    setQrStatusMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setLiveQrError('الكاميرا المباشرة غير مدعومة في هذا المتصفح؛ يمكنك رفع صورة الفاتورة مباشرة.');
      setIsLiveQrOpen(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      qrStreamRef.current = stream;
      setIsLiveQrOpen(true);

      const attachAndScan = () => {
        const video = qrVideoRef.current;
        const canvas = qrCanvasRef.current;
        if (!video || !canvas) {
          qrRafRef.current = requestAnimationFrame(attachAndScan);
          return;
        }
        if (video.srcObject !== stream) {
          video.srcObject = stream;
          video.play().catch(() => {});
        }
        const hit = scanVideoFrameForQr(video, canvas);
        if (hit) {
          const decoded = decodeZatcaTlv(hit.rawText);
          if (decoded) {
            applyZatcaPayload(decoded, hit.frameDataUrl);
            stopLiveQrScanner();
            return;
          } else {
            setQrStatusMsg(
              'تم رصد رمز QR لكنه ليس بصيغة الفاتورة الإلكترونية السعودية (ZATCA) — يمكنك تعبئة البيانات يدوياً.'
            );
            setInvImageUrl(hit.frameDataUrl);
            stopLiveQrScanner();
            return;
          }
        }
        qrRafRef.current = requestAnimationFrame(attachAndScan);
      };
      qrRafRef.current = requestAnimationFrame(attachAndScan);
    } catch {
      setLiveQrError('تعذر الوصول إلى الكاميرا — تأكد من منح الإذن أو ارفع صورة الفاتورة من الجهاز.');
      setIsLiveQrOpen(true);
    }
  };

  const handleReceiptPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQrStatusMsg(null);
    setIsScanningReceipt(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      setInvImageUrl(dataUrl);
      const scanRes = await scanReceiptImageForZatcaQr(dataUrl);
      setIsScanningReceipt(false);

      if (scanRes.status === 'zatca') {
        applyZatcaPayload(scanRes.data);
      } else if (scanRes.status === 'non_zatca_qr') {
        setInvQrRecognized(false);
        setQrStatusMsg(
          'تم إرفاق صورة الفاتورة (الرمز غير مطابق لصيغة ZATCA) — أكمل البيانات يدوياً.'
        );
      } else {
        setInvQrRecognized(false);
        setQrStatusMsg(
          'تم إرفاق صورة الفاتورة ولم يُعثر على باركود واضح — أكمل البيانات يدوياً ثم أرسلها للمالي.'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(invAmount);
    if (!invVendor.trim() || !Number.isFinite(numeric) || numeric <= 0) return;

    const isSupportDept = invTarget === 'support';
    const targetGroupId: GroupId = isSupportDept ? 'qabas1' : invTarget;
    const targetLabel = isSupportDept
      ? 'إدارة الخدمات المساندة'
      : `مجموعة ${GROUP_MAP[targetGroupId].name}`;

    submitSupervisorInvoice({
      groupId: targetGroupId,
      departmentLabel: isSupportDept ? 'إدارة الخدمات المساندة' : undefined,
      submittedBy: session?.displayName || 'إدارة الخدمات المساندة',
      vendor: invVendor.trim(),
      amount: numeric,
      date: invDate,
      category: invCategory,
      summary: invSummary.trim() || `فاتورة ${invCategory} — ${targetLabel}`,
      imageDataUrl: invImageUrl,
      aiRecognized: invQrRecognized,
    });

    setLastInvoiceWaText(
      `السلام عليكم ورحمة الله وبركاته، تم رفع فاتورة جديدة عبر منصة غراس:\n• الجهة: ${targetLabel}\n• المتجر: ${invVendor.trim()}\n• المبلغ: ${numeric} ر.س\n• البند: ${invCategory}\n• التاريخ: ${invDate}\n• الملاحظات: ${invSummary.trim() || 'لا توجد'}`
    );

    setInvVendor('');
    setInvAmount('');
    setInvSummary('');
    setInvImageUrl(undefined);
    setInvQrRecognized(false);
    setQrStatusMsg(null);
  };

  // All Staff Attendance Summary (Admin + Committee + Support/Finance + 8 Groups' Supervisors)
  const allStaffCount = ALL_STAFF_ROSTER.length;

  const staffAttendanceSummary = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let unmarked = 0;
    ALL_STAFF_ROSTER.forEach((member) => {
      const status = getSupervisorAttendance(activeWeek, member.id);
      if (status === 'present') present += 1;
      else if (status === 'late') late += 1;
      else if (status === 'absent') absent += 1;
      else unmarked += 1;
    });
    return { present, late, absent, unmarked };
  }, [activeWeek, getSupervisorAttendance]);

  const adminStaff = useMemo(
    () => ALL_STAFF_ROSTER.filter((m) => m.category === 'admin'),
    []
  );
  const committeeStaff = useMemo(
    () => ALL_STAFF_ROSTER.filter((m) => m.category === 'committee'),
    []
  );
  const supportFinanceStaff = useMemo(
    () => ALL_STAFF_ROSTER.filter((m) => m.category === 'support_finance'),
    []
  );

  const activePurchasesCount = purchaseRequests.filter(
    (p) => p.status === 'pending' || p.status === 'purchasing'
  ).length;
  const activeDesignsCount = designRequests.filter(
    (d) => d.status === 'pending' || d.status === 'in_design'
  ).length;

  const presentStudentsCount = students.filter((s) => {
    const st = getStudentWeekAttendance(activeWeek, s.id);
    return st === 'present' || st === 'late';
  }).length;
  const groupStudents = useMemo(
    () => students.filter((s) => s.groupId === selectedStudentGroup),
    [students, selectedStudentGroup]
  );

  const renderAttendanceRow = (member: { id: string; name: string; roleTitle: string }) => {
    const status = getSupervisorAttendance(activeWeek, member.id);
    return (
      <div
        key={member.id}
        className="flex flex-wrap items-center justify-between gap-2 text-xs py-1"
      >
        <div className="min-w-0">
          <span className="font-bold text-[#0b261d] block truncate">{member.name}</span>
          <span className="text-[11px] text-[#567165]">{member.roleTitle}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {(
            [
              { id: 'present', label: 'حاضر', activeClass: 'bg-emerald-700 text-white' },
              { id: 'late', label: 'متأخر', activeClass: 'bg-amber-600 text-white' },
              { id: 'absent', label: 'غائب', activeClass: 'bg-rose-600 text-white' },
            ] as { id: AttendanceStatus; label: string; activeClass: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                setSupervisorAttendance(
                  activeWeek,
                  member.id,
                  status === opt.id ? null : opt.id
                )
              }
              className={`px-2.5 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                status === opt.id
                  ? opt.activeClass
                  : 'bg-white text-[#4a695c] border border-[#0b261d]/10 hover:bg-emerald-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Emerald Focal Header */}
      <section className="glass-emerald-focal rounded-[28px] p-6 sm:p-7 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-bold text-emerald-100/90">
              {getStaffGreeting(session?.displayName)} · إدارة الخدمات المساندة
            </p>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl mt-1">
              المشتريات والتصاميم والفواتير والتحضير
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white/14 border border-white/25 px-4 py-3">
              <span className="text-[11px] text-emerald-100 block">حضور الطاقم واللجان</span>
              <span className="font-display font-extrabold text-2xl tabular-nums block mt-0.5">
                {staffAttendanceSummary.present + staffAttendanceSummary.late}
                <span className="text-sm text-emerald-200">/{allStaffCount}</span>
              </span>
            </div>
            <div className="rounded-2xl bg-white/14 border border-white/25 px-4 py-3">
              <span className="text-[11px] text-emerald-100 block">طلبات مشتريات نشطة</span>
              <span className="font-display font-extrabold text-2xl tabular-nums block mt-0.5 text-amber-200">
                {activePurchasesCount}
              </span>
            </div>
            <div className="rounded-2xl bg-white/14 border border-white/25 px-4 py-3">
              <span className="text-[11px] text-emerald-100 block">طلبات تصاميم نشطة</span>
              <span className="font-display font-extrabold text-2xl tabular-nums block mt-0.5">
                {activeDesignsCount}
              </span>
            </div>
            <div className="rounded-2xl bg-white/14 border border-white/25 px-4 py-3">
              <span className="text-[11px] text-emerald-100 block">حضور الطلاب اليوم</span>
              <span className="font-display font-extrabold text-2xl tabular-nums block mt-0.5">
                {presentStudentsCount}
                <span className="text-sm text-emerald-200">/{students.length}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <nav className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'supervisors_attendance', label: 'تحضير المشرفين واللجان والإدارة', icon: UserCheck },
            { id: 'biometric', label: 'البصمة ZKTeco', icon: Fingerprint },
            { id: 'purchases', label: `المشتريات (${purchaseRequests.length})`, icon: ShoppingBag },
            { id: 'warehouse', label: `المستودع (${warehouseItems.length})`, icon: Package },
            { id: 'designs', label: `طلبات التصاميم (${designRequests.length})`, icon: Palette },
            { id: 'invoices', label: `رفع فاتورة (${invoices.length})`, icon: Receipt },
            { id: 'weekly_media', label: 'ميديا الأسبوع', icon: PlaySquare },
            { id: 'students_attendance', label: 'التحضير العام للطلاب', icon: ClipboardCheck },
            { id: 'calendar', label: 'الرزنامة الفصلية', icon: CalendarDays },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-[#0b5d44] text-white shadow-sm'
                  : 'glass-control text-[#28473b] hover:text-[#0b261d]'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: All Staff Attendance (Admin + Committee + Support/Finance + Supervisors) */}
      {activeTab === 'supervisors_attendance' && (
        <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
                سجل تحضير المشرفين والإدارة واللجان — الأسبوع {activeWeek}
              </h2>
              <p className="text-xs text-[#4a695c] mt-0.5 tabular-nums">
                يشمل الإدارة ولجنة الفعاليات والخدمات المساندة ومشرفي المجموعات الثمان · حاضر:{' '}
                {staffAttendanceSummary.present} · متأخر: {staffAttendanceSummary.late} · غائب:{' '}
                {staffAttendanceSummary.absent}
              </p>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <CalendarRange size={15} className="text-emerald-700 shrink-0 ml-1" />
              {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setActiveWeek(w)}
                  className={`min-w-[36px] h-9 px-2.5 rounded-xl text-xs font-bold cursor-pointer tabular-nums shrink-0 ${
                    activeWeek === w
                      ? 'bg-[#0b5d44] text-white'
                      : 'bg-white/60 text-[#28473b] border border-white/80 hover:bg-white'
                  }`}
                >
                  أ{w}
                </button>
              ))}
              <button
                type="button"
                onClick={() => clearSupervisorWeekAttendance(activeWeek)}
                className="h-9 px-3 rounded-xl bg-white/75 border border-rose-500/25 text-rose-800 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                title="تفريغ تحضير جميع المشرفين لهذا الأسبوع"
              >
                <RotateCcw size={13} />
                <span>تفريغ الأسبوع</span>
              </button>
            </div>
          </div>

          {/* Staff Category Filter */}
          <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b glass-divider">
            {STAFF_FILTER_OPTIONS.map((opt) => {
              const count =
                opt.id === 'all'
                  ? ALL_STAFF_ROSTER.length
                  : ALL_STAFF_ROSTER.filter((m) => m.category === opt.id).length;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStaffFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors tabular-nums ${
                    staffFilter === opt.id
                      ? 'bg-[#0b5d44] text-white'
                      : 'bg-white/65 text-[#28473b] border border-white/85 hover:bg-white'
                  }`}
                >
                  {opt.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Leadership, Committee & Support Cards */}
          {(staffFilter === 'all' ||
            staffFilter === 'admin' ||
            staffFilter === 'committee' ||
            staffFilter === 'support_finance') && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {(staffFilter === 'all' || staffFilter === 'admin') && (
                <div className="rounded-2xl bg-emerald-700/8 border border-emerald-700/20 p-4 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-emerald-900/10">
                    <span className="font-display font-extrabold text-base text-emerald-950">
                      فريق الإدارة العليا
                    </span>
                    <span className="text-[11px] font-bold text-emerald-800 tabular-nums">
                      {adminStaff.length} أعضاء
                    </span>
                  </div>
                  <div className="space-y-2">{adminStaff.map(renderAttendanceRow)}</div>
                </div>
              )}

              {(staffFilter === 'all' || staffFilter === 'committee') && (
                <div className="rounded-2xl bg-sky-500/8 border border-sky-600/20 p-4 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-sky-900/10">
                    <span className="font-display font-extrabold text-base text-sky-950">
                      لجنة الفعاليات
                    </span>
                    <span className="text-[11px] font-bold text-sky-800 tabular-nums">
                      {committeeStaff.length} أعضاء
                    </span>
                  </div>
                  <div className="space-y-2">{committeeStaff.map(renderAttendanceRow)}</div>
                </div>
              )}

              {(staffFilter === 'all' || staffFilter === 'support_finance') && (
                <div className="rounded-2xl bg-amber-500/10 border border-amber-600/20 p-4 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-900/10">
                    <span className="font-display font-extrabold text-base text-amber-950">
                      المالية والخدمات المساندة
                    </span>
                    <span className="text-[11px] font-bold text-amber-800 tabular-nums">
                      {supportFinanceStaff.length} عضو
                    </span>
                  </div>
                  <div className="space-y-2">{supportFinanceStaff.map(renderAttendanceRow)}</div>
                </div>
              )}
            </div>
          )}

          {/* 8 Groups' Supervisors */}
          {(staffFilter === 'all' || staffFilter === 'supervisors') && (
            <div className="space-y-3">
              {staffFilter === 'all' && (
                <h3 className="font-display font-bold text-base text-[#0b261d] pt-1">
                  مشرفو المجموعات الثمان
                </h3>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {GROUPS.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-2xl bg-white/70 border border-white/90 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b glass-divider">
                      <span className="font-display font-extrabold text-base text-[#0b261d]">
                        مجموعة {group.name}
                      </span>
                      <span className="text-[11px] font-bold text-[#4a695c]">{group.stageLabel}</span>
                    </div>

                    <div className="space-y-2.5">
                      {group.supervisors.map((sup) =>
                        renderAttendanceRow({
                          id: sup.id,
                          name: sup.name,
                          roleTitle: sup.roleTitle,
                        })
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Purchases Management (إدارة المشتريات) */}
      {activeTab === 'purchases' && (
        <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
              طلبات المشتريات من المجموعات
            </h2>
            <p className="text-xs text-[#4a695c] mt-0.5">
              إدارة تنفيذ طلبات المجموعات وترحيل تكلفتها مباشرة إلى السجل المالي عند التسليم.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {purchaseRequests.map((req) => {
              const meta = PURCHASE_STATUS_META[req.status];
              const groupInfo = GROUP_MAP[req.groupId];
              const matchedSupervisor =
                groupInfo.supervisors.find((s) => s.name === req.requestedBy) ??
                groupInfo.supervisors[0];
              const isRejecting = rejectingPurchaseId === req.id;
              const whMatch = analyzePurchaseAgainstWarehouse(
                req.itemTitle,
                req.quantity,
                warehouseItems
              );
              const waMessage = [
                `السلام عليكم ${req.requestedBy}،`,
                `بخصوص طلب المشتريات لمجموعة ${groupInfo.name}:`,
                `• الصنف: ${req.itemTitle}`,
                `• الكمية: ${req.quantity}`,
                req.estimatedCost > 0 ? `• التكلفة التقديرية: ${req.estimatedCost} ر.س` : '',
                `• الحالة الحالية: ${meta.label}`,
                req.reviewNote ? `• ملاحظة الرد: ${req.reviewNote}` : '',
              ]
                .filter(Boolean)
                .join('\n');

              return (
                <article
                  key={req.id}
                  className="rounded-2xl bg-white/75 border border-white/90 p-5 space-y-3.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-display font-extrabold text-base text-[#0b261d] block">
                          {req.itemTitle}
                        </span>
                        <span className="text-xs text-[#4a695c]">
                          مجموعة {groupInfo.name} · {req.requestedBy} · {req.createdAt}
                        </span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${meta.tone}`}>
                        {meta.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#28473b] tabular-nums">
                      <span>الكمية: {req.quantity}</span>
                      <span>التكلفة التقديرية: {req.estimatedCost} ر.س</span>
                      {req.deliveryWindow && (
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${
                            req.deliveryWindow === 'next_week'
                              ? 'bg-amber-500/18 text-amber-950'
                              : 'bg-emerald-600/12 text-emerald-900'
                          }`}
                        >
                          {getDeliveryWindowLabel(req.deliveryWindow)}
                        </span>
                      )}
                    </div>

                    {/* Automatic Warehouse Match Verdict */}
                    {req.fulfilledFromWarehouse ? (
                      <div className="rounded-xl bg-emerald-600/12 border border-emerald-700/25 px-3 py-2 text-[11px] font-extrabold text-emerald-950 flex items-center gap-1.5">
                        <Package size={14} className="text-emerald-700 shrink-0" />
                        <span>تم صرف الطلب من المستودع مباشرة دون شراء جديد</span>
                      </div>
                    ) : req.status !== 'delivered' && req.status !== 'rejected' ? (
                      <div
                        className={`rounded-xl px-3 py-2 text-[11px] font-bold border flex flex-wrap items-center justify-between gap-2 ${
                          whMatch.status === 'available'
                            ? 'bg-emerald-600/10 border-emerald-700/25 text-emerald-950'
                            : whMatch.status === 'low'
                            ? 'bg-amber-500/12 border-amber-600/25 text-amber-950'
                            : 'bg-slate-500/8 border-slate-500/20 text-[#375549]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Package size={13} />
                          {whMatch.status === 'available' && whMatch.matchedItem && (
                            <>
                              متوفر بالمستودع: {whMatch.matchedItem.name} (الرصيد:{' '}
                              <span className="tabular-nums">{whMatch.matchedItem.quantity}</span>{' '}
                              {whMatch.matchedItem.unit})
                            </>
                          )}
                          {whMatch.status === 'low' && whMatch.matchedItem && (
                            <>
                              كمية منخفضة بالمستودع: {whMatch.matchedItem.name} (متوفر{' '}
                              <span className="tabular-nums">{whMatch.matchedItem.quantity}</span> فقط)
                            </>
                          )}
                          {whMatch.status === 'missing' && (
                            <>غير متوفر بالمستودع — يُحال للشراء</>
                          )}
                        </span>
                        {whMatch.status === 'available' && whMatch.matchedItem && (
                          <button
                            type="button"
                            onClick={() =>
                              fulfillPurchaseFromWarehouse(
                                req.id,
                                whMatch.matchedItem!.id,
                                req.quantity
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#0b5d44] text-white text-[11px] font-extrabold hover:bg-[#084c37] cursor-pointer"
                          >
                            صرف من المستودع
                          </button>
                        )}
                      </div>
                    ) : null}

                    {req.notes && (
                      <p className="text-xs text-[#4a695c] leading-relaxed">{req.notes}</p>
                    )}

                    {req.status === 'rejected' && req.reviewNote && (
                      <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-3 py-2 text-xs text-rose-900">
                        <strong className="block text-[11px]">ملاحظات رد الطلب:</strong>
                        <span>{req.reviewNote}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t glass-divider space-y-2.5">
                    {isRejecting && (
                      <div className="rounded-xl bg-rose-500/8 border border-rose-500/25 p-3 space-y-2">
                        <label className="text-[11px] font-extrabold text-rose-900 block">
                          سبب / ملاحظات رد الطلب للمشرف:
                        </label>
                        <textarea
                          rows={2}
                          value={rejectNoteDraft}
                          onChange={(e) => setRejectNoteDraft(e.target.value)}
                          placeholder="مثال: نرجو توضيح الكمية أو إرفاق بديل مناسب..."
                          className="w-full glass-input rounded-xl px-3 py-2 text-xs text-[#0b261d] resize-none"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setRejectingPurchaseId(null);
                              setRejectNoteDraft('');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/80 text-[#375549] text-xs font-bold cursor-pointer"
                          >
                            إلغاء
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updatePurchaseStatus(
                                req.id,
                                'rejected',
                                undefined,
                                false,
                                rejectNoteDraft.trim() || 'تم رد الطلب لمراجعة التفاصيل مع مسؤول المشتريات.'
                              );
                              setRejectingPurchaseId(null);
                              setRejectNoteDraft('');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-rose-700 text-white text-xs font-bold hover:bg-rose-800 cursor-pointer"
                          >
                            تأكيد رد الطلب
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {req.loggedToFinance ? (
                        <span className="text-xs font-bold text-emerald-800 inline-flex items-center gap-1">
                          <CheckCircle2 size={14} />
                          مُرحّل للمسؤول المالي ({req.actualCost ?? req.estimatedCost} ر.س)
                        </span>
                      ) : matchedSupervisor?.phone ? (
                        <a
                          href={buildWhatsAppUrl(matchedSupervisor.phone, waMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors shadow-xs"
                        >
                          <MessageCircle size={14} />
                          <span>تواصل واتس عن الطلب</span>
                        </a>
                      ) : (
                        <span className="text-[11px] text-[#567165]">تحديث حالة التنفيذ:</span>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5">
                        {req.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => updatePurchaseStatus(req.id, 'purchasing')}
                            className="px-3 py-1.5 rounded-xl bg-sky-700 text-white text-xs font-bold cursor-pointer hover:bg-sky-800"
                          >
                            بدء الشراء
                          </button>
                        )}
                        {(req.status === 'pending' || req.status === 'purchasing') && (
                          <button
                            type="button"
                            onClick={() => {
                              setRejectingPurchaseId(req.id);
                              setRejectNoteDraft(req.reviewNote ?? '');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-rose-500/20"
                          >
                            <XCircle size={13} />
                            <span>رد الطلب</span>
                          </button>
                        )}
                        {req.status !== 'delivered' && req.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() =>
                              updatePurchaseStatus(req.id, 'delivered', req.estimatedCost, true)
                            }
                            className="px-3 py-1.5 rounded-xl bg-[#0b5d44] text-white text-xs font-bold cursor-pointer hover:bg-[#084c37]"
                          >
                            تم التسليم وترحيل للمالي
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: Design Requests (طلبات التصاميم + تحويل مباشر للمصمم عبر واتساب) */}
      {activeTab === 'designs' && (
        <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b glass-divider">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
                طلبات التصاميم والمطبوعات
              </h2>
              <p className="text-xs text-[#4a695c] mt-0.5">
                أصبحت طلبات التصاميم الجديدة والمقاطع الأسبوعية تُدار عبر بوابة «المسؤول الإعلامي»
                مع بقاء إمكانية الاطلاع والتحويل المباشر هنا.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-2xl bg-white/75 border border-white/90 px-3.5 py-2 shrink-0">
              <MessageCircle size={16} className="text-[#25D366] shrink-0" />
              <label htmlFor="designer-wa-phone" className="text-xs font-bold text-[#375549] whitespace-nowrap">
                رقم واتساب المصمم:
              </label>
              <input
                id="designer-wa-phone"
                type="text"
                dir="ltr"
                value={designerPhone}
                onChange={(e) => setDesignerPhone(e.target.value)}
                placeholder="055 888 9900"
                className="w-36 glass-input rounded-lg px-2.5 py-1 text-xs font-bold text-[#0b261d] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {designRequests.map((req) => {
              const meta = DESIGN_STATUS_META[req.status];
              const designerMessage = [
                'السلام عليكم ورحمة الله وبركاته، طلب تصميم جديد من إدارة الخدمات المساندة بمشروع غراس:',
                `• عنوان التصميم: ${req.title}`,
                `• المجموعة: ${GROUP_MAP[req.groupId].name}`,
                `• نوع التصميم: ${req.designType}`,
                `• المقاس: ${req.dimensions}`,
                `• التفاصيل والمحتوى: ${req.details}`,
                `• مقدم الطلب: ${req.requestedBy}`,
              ].join('\n');

              return (
                <article
                  key={req.id}
                  className="rounded-2xl bg-white/75 border border-white/90 p-5 space-y-3.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-display font-extrabold text-base text-[#0b261d] block">
                          {req.title}
                        </span>
                        <span className="text-xs text-[#4a695c]">
                          مجموعة {GROUP_MAP[req.groupId].name} · {req.requestedBy} · {req.createdAt}
                        </span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${meta.tone}`}>
                        {meta.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#28473b]">
                      <span>النوع: {req.designType}</span>
                      <span>المقاس: {req.dimensions}</span>
                      {req.deliveryWindow && (
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${
                            req.deliveryWindow === 'next_week'
                              ? 'bg-amber-500/18 text-amber-950'
                              : 'bg-emerald-600/12 text-emerald-900'
                          }`}
                        >
                          {getDeliveryWindowLabel(req.deliveryWindow)}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#4a695c] leading-relaxed">{req.details}</p>
                  </div>

                  <div className="pt-3 border-t glass-divider flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={buildWhatsAppUrl(designerPhone, designerMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <MessageCircle size={14} />
                      <span>إرسال للمصمم عبر واتساب</span>
                    </a>

                    <div className="flex items-center gap-1.5">
                      {req.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => updateDesignStatus(req.id, 'in_design')}
                          className="px-3 py-1.5 rounded-xl bg-sky-700 text-white text-xs font-bold cursor-pointer hover:bg-sky-800"
                        >
                          بدء التصميم
                        </button>
                      )}
                      {req.status !== 'completed' && (
                        <button
                          type="button"
                          onClick={() => updateDesignStatus(req.id, 'completed')}
                          className="px-3 py-1.5 rounded-xl bg-[#0b5d44] text-white text-xs font-bold cursor-pointer hover:bg-[#084c37]"
                        >
                          اعتماد الاكتمال ✓
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: Upload Invoice (نفس نظام الفواتير وباركود ZATCA المجاني الموجود عند المجموعات) */}
      {activeTab === 'invoices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-6 glass-panel rounded-[28px] p-5 sm:p-6 space-y-4">
            <div className="pb-3 border-b glass-divider">
              <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
                <Receipt size={20} className="text-emerald-700" />
                <span>رفع فاتورة للمسؤول المالي</span>
              </h2>
              <p className="text-xs text-[#4a695c] mt-0.5">
                امسح باركود الفاتورة الإلكترونية (ZATCA) مجاناً بالكاميرا أو ارفع صورتها لتعبئة
                المتجر والمبلغ والتاريخ تلقائياً.
              </p>
            </div>

            {/* Free Offline ZATCA QR Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={startLiveQrScanner}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#0b5d44] text-white text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-[#084c37] cursor-pointer"
              >
                <QrCode size={16} />
                <span>مسح باركود الفاتورة بالكاميرا</span>
              </button>

              <label className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white/80 border border-emerald-700/25 text-[#0b261d] text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-white cursor-pointer">
                {isScanningReceipt ? (
                  <>
                    <Loader2 size={15} className="animate-spin text-emerald-700" />
                    <span>جاري قراءة الباركود...</span>
                  </>
                ) : (
                  <>
                    <Camera size={16} className="text-emerald-700" />
                    <span>رفع صورة الفاتورة (قراءة QR)</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleReceiptPhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {qrStatusMsg && (
              <div
                className={`rounded-2xl p-3 text-xs font-bold border ${
                  invQrRecognized
                    ? 'bg-emerald-600/12 border-emerald-700/25 text-emerald-950'
                    : 'bg-amber-500/12 border-amber-600/25 text-amber-950'
                }`}
              >
                {qrStatusMsg}
              </div>
            )}

            {invImageUrl && (
              <div className="relative rounded-2xl overflow-hidden border border-white/90 bg-white/70 h-32">
                <img
                  src={invImageUrl}
                  alt="معاينة صورة الفاتورة"
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setInvImageUrl(undefined)}
                  aria-label="إزالة الصورة"
                  className="absolute top-2 left-2 w-7 h-7 rounded-lg bg-[#0b261d]/70 text-white flex items-center justify-center cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            <form onSubmit={handleInvoiceSubmit} className="space-y-3.5 text-xs">
              <div>
                <label htmlFor="sup-inv-target" className="font-bold text-[#375549] block mb-1">
                  جهة الفاتورة
                </label>
                <select
                  id="sup-inv-target"
                  value={invTarget}
                  onChange={(e) => setInvTarget(e.target.value as 'support' | GroupId)}
                  className="w-full glass-input rounded-xl px-3 py-2.5 text-xs font-bold text-[#0b261d]"
                >
                  <option value="support">إدارة الخدمات المساندة (مصروف عام)</option>
                  {GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      مجموعة {g.name} ({g.stageLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sup-inv-vendor" className="font-bold text-[#375549] block mb-1">
                    اسم المتجر / الجهة
                  </label>
                  <input
                    id="sup-inv-vendor"
                    type="text"
                    required
                    value={invVendor}
                    onChange={(e) => setInvVendor(e.target.value)}
                    placeholder="مثال: مكتبة جرير، مطابع الإبداع..."
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm text-[#0b261d]"
                  />
                </div>
                <div>
                  <label htmlFor="sup-inv-amount" className="font-bold text-[#375549] block mb-1">
                    المبلغ الإجمالي (ر.س)
                  </label>
                  <input
                    id="sup-inv-amount"
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    dir="ltr"
                    value={invAmount}
                    onChange={(e) => setInvAmount(e.target.value)}
                    placeholder="250"
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-extrabold tabular-nums text-[#0b261d]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sup-inv-cat" className="font-bold text-[#375549] block mb-1">
                    البند المالي
                  </label>
                  <select
                    id="sup-inv-cat"
                    value={invCategory}
                    onChange={(e) => setInvCategory(e.target.value as InvoiceCategory)}
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-xs font-bold text-[#0b261d]"
                  >
                    <option value="ضيافة وتغذية">ضيافة وتغذية</option>
                    <option value="أدوات قرطاسية وأنشطة">أدوات قرطاسية وأنشطة</option>
                    <option value="جوائز وهدايا">جوائز وهدايا</option>
                    <option value="مستلزمات رياضية">مستلزمات رياضية</option>
                    <option value="مطبوعات وتصاميم">مطبوعات وتصاميم</option>
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="sup-inv-date" className="font-bold text-[#375549] block mb-1">
                    تاريخ الفاتورة
                  </label>
                  <input
                    id="sup-inv-date"
                    type="date"
                    value={invDate}
                    onChange={(e) => setInvDate(e.target.value)}
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold tabular-nums text-[#0b261d]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sup-inv-summary" className="font-bold text-[#375549] block mb-1">
                  ملاحظات الفاتورة
                </label>
                <textarea
                  id="sup-inv-summary"
                  rows={2}
                  value={invSummary}
                  onChange={(e) => setInvSummary(e.target.value)}
                  placeholder="تفاصيل المشتريات أو الغرض من الصرف..."
                  className="w-full glass-input rounded-2xl p-3 text-sm text-[#0b261d] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-2xl bg-[#0b5d44] text-white text-sm font-extrabold hover:bg-[#084c37] transition-colors cursor-pointer"
              >
                إرسال الفاتورة للمسؤول المالي
              </button>
            </form>

            {lastInvoiceWaText && (
              <div className="rounded-2xl bg-emerald-600/12 border border-emerald-700/25 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-emerald-950">
                  تم رفع الفاتورة بنجاح — هل ترغب بإشعار المسؤول المالي عبر واتساب؟
                </span>
                <a
                  href={buildWhatsAppUrl(SUPPORT_FINANCE_PHONE, lastInvoiceWaText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#25D366] text-white font-extrabold inline-flex items-center gap-1.5 hover:bg-[#1ebe5d]"
                >
                  <MessageCircle size={14} />
                  <span>إرسال واتساب للمالي</span>
                </a>
              </div>
            )}
          </section>

          {/* Submitted Invoices List */}
          <section className="lg:col-span-6 glass-panel rounded-[28px] p-5 sm:p-6 space-y-4">
            <div className="pb-3 border-b glass-divider">
              <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
                سجل الفواتير المرفوعة ({invoices.length})
              </h2>
              <p className="text-xs text-[#4a695c] mt-0.5">
                متابعة حالة الاعتماد المالي للفواتير المرسلة من الخدمات المساندة والمجموعات.
              </p>
            </div>

            <div className="divide-y divide-[#0b261d]/8 max-h-[540px] overflow-y-auto">
              {invoices.map((inv) => {
                const ownerLabel = inv.departmentLabel ?? `مجموعة ${GROUP_MAP[inv.groupId].name}`;
                return (
                  <div key={inv.id} className="py-3.5 flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0 space-y-1">
                      <span className="font-display font-extrabold text-sm text-[#0b261d] block truncate">
                        {inv.vendor}
                      </span>
                      <span className="text-[#4a695c] block">
                        {ownerLabel} · {inv.category} · {inv.date}
                      </span>
                      {inv.summary && (
                        <p className="text-[#375549] line-clamp-2">{inv.summary}</p>
                      )}
                    </div>

                    <div className="text-left shrink-0 space-y-1">
                      <span className="font-display font-extrabold text-base text-[#0b5d44] tabular-nums block">
                        {inv.amount.toLocaleString('ar-SA')} ر.س
                      </span>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                          inv.status === 'approved'
                            ? 'bg-emerald-600/15 text-emerald-900'
                            : inv.status === 'rejected'
                            ? 'bg-rose-500/15 text-rose-900'
                            : 'bg-amber-500/15 text-amber-900'
                        }`}
                      >
                        {inv.status === 'approved'
                          ? 'معتمدة ✓'
                          : inv.status === 'rejected'
                          ? 'مرفوضة'
                          : 'قيد المراجعة'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: General Student Attendance Oversight */}
      {activeTab === 'students_attendance' && (
        <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
                <Users size={19} className="text-emerald-700" />
                متابعة التحضير العام للطلاب — الأسبوع {activeWeek}
              </h2>
              <p className="text-xs text-[#4a695c] mt-0.5">
                إشراف مباشر على تحضير جميع المجموعات (يبدأ التحضير فارغاً حتى يتم الرصد).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="اختيار الأسبوع"
                value={activeWeek}
                onChange={(e) => setActiveWeek(Number(e.target.value))}
                className="glass-input rounded-xl px-3 py-1.5 text-xs font-bold text-[#0b261d] tabular-nums"
              >
                {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((w) => (
                  <option key={w} value={w}>
                    الأسبوع {w}
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap gap-1.5">
                {GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedStudentGroup(g.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      selectedStudentGroup === g.id
                        ? 'bg-[#0b5d44] text-white'
                        : 'bg-white/60 text-[#28473b] hover:bg-white'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {groupStudents.map((s) => {
              const currentStatus = getStudentWeekAttendance(activeWeek, s.id);
              const woreUniform = getStudentWeekUniform(activeWeek, s.id);
              const isAbsent = currentStatus === 'absent';
              return (
                <div
                  key={s.id}
                  className="rounded-2xl bg-white/75 border border-white/90 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-sm text-[#0b261d] block truncate">{s.name}</span>
                    <span className="text-[11px] text-[#567165]">{s.grade}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1 shrink-0">
                    {(
                      [
                        { id: 'present', label: 'حاضر', activeClass: 'bg-emerald-700 text-white' },
                        { id: 'late', label: 'متأخر', activeClass: 'bg-amber-600 text-white' },
                        { id: 'absent', label: 'غائب', activeClass: 'bg-rose-600 text-white' },
                      ] as { id: AttendanceStatus; label: string; activeClass: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setStudentWeekAttendance(
                            activeWeek,
                            s.id,
                            currentStatus === opt.id ? null : opt.id
                          )
                        }
                        className={`px-2.5 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                          currentStatus === opt.id
                            ? opt.activeClass
                            : 'bg-white text-[#4a695c] border border-[#0b261d]/10 hover:bg-emerald-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={isAbsent}
                      onClick={() => setStudentWeekUniform(activeWeek, s.id, !woreUniform)}
                      title={
                        isAbsent
                          ? 'لا يمكن احتساب الزي لطالب غائب'
                          : woreUniform
                          ? 'إلغاء احتساب الزي (-١٠ نقاط)'
                          : 'احتساب لبس الزي (+١٠ نقاط)'
                      }
                      className={`px-2.5 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 transition-colors ${
                        isAbsent
                          ? 'bg-slate-200/70 text-slate-400 border border-slate-300/60 cursor-not-allowed'
                          : woreUniform
                          ? 'bg-sky-700 text-white cursor-pointer'
                          : 'bg-white text-sky-900 border border-sky-600/25 hover:bg-sky-50 cursor-pointer'
                      }`}
                    >
                      <Shirt size={13} />
                      <span>الزي</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB: Warehouse Management (المستودع) */}
      {activeTab === 'warehouse' && <WarehousePanel />}

      {/* TAB: Biometric Attendance ZKTeco API Bridge */}
      {activeTab === 'biometric' && <BiometricSyncPanel />}

      {/* Live ZATCA QR Camera Modal */}
      {/* TAB: Weekly Meeting Media (يوتيوب وإنستغرام الأسبوعي) */}
      {activeTab === 'weekly_media' && <WeeklyMediaManager />}

      {/* TAB 6: Full-Semester Calendar (الرزنامة الفصلية) */}
      {activeTab === 'calendar' && <SemesterCalendarView viewerAudience="committees" />}

      {isLiveQrOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={stopLiveQrScanner}
        >
          <div
            className="glass-modal rounded-3xl max-w-md w-full p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                مسح باركود الفاتورة الإلكترونية (ZATCA)
              </h3>
              <button
                type="button"
                onClick={stopLiveQrScanner}
                aria-label="إغلاق الكاميرا"
                className="w-8 h-8 rounded-xl glass-control flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {liveQrError ? (
              <p className="text-xs font-bold text-rose-800 bg-rose-500/10 rounded-2xl p-3">
                {liveQrError}
              </p>
            ) : (
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
                <video
                  ref={qrVideoRef}
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-6 border-2 border-emerald-400/85 rounded-2xl" />
                <canvas ref={qrCanvasRef} className="hidden" />
              </div>
            )}

            <p className="text-xs text-[#4a695c] text-center">
              وجّه الكاميرا نحو مربع الباركود (QR) أسفل الفاتورة — يتم التعبئة تلقائياً ومجاناً.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
