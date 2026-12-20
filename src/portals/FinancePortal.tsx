import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  MessageCircle,
  Plus,
  Receipt,
  Search,
  Sparkles,
  Wallet,
  XCircle,
} from 'lucide-react';
import { SemesterCalendarView } from '../components/SemesterCalendarView';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, GROUPS } from '../data/seedData';
import { GroupId, InvoiceStatus } from '../types/ghiras';
import {
  calculateFeeDeductions,
  SUPERVISOR_ATTENDANCE_DEDUCTION,
} from '../utils/financeRules';
import { buildWhatsAppUrl } from '../utils/studentAlerts';
import { getStaffGreeting } from '../utils/staffGreeting';

type FinanceTab = 'invoices' | 'fees' | 'ledger' | 'calendar';

export const FinancePortal: React.FC = () => {
  const {
    session,
    students,
    invoices,
    financeTransactions,
    supervisorAttendance,
    setStudentFeeStatus,
    reviewSupervisorInvoice,
    addFinanceTransaction,
  } = useGhiras();

  const [activeTab, setActiveTab] = useState<FinanceTab>('invoices');

  // Invoice filter & image preview modal
  const [invoiceFilter, setInvoiceFilter] = useState<'all' | InvoiceStatus>('all');
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [rejectingInvoiceId, setRejectingInvoiceId] = useState<string | null>(null);
  const [rejectInvoiceNote, setRejectInvoiceNote] = useState('');

  // Student fees filter
  const [feeGroupFilter, setFeeGroupFilter] = useState<'all' | GroupId>('all');
  const [feeStatusFilter, setFeeStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [feeSearch, setFeeSearch] = useState('');

  // Manual transaction form
  const [txKind, setTxKind] = useState<'income' | 'expense'>('expense');
  const [txTitle, setTxTitle] = useState('');
  const [txCategory, setTxCategory] = useState('ضيافة وتغذية');
  const [txAmount, setTxAmount] = useState('');
  const [txGroupId, setTxGroupId] = useState<'' | GroupId>('');

  // Live financial calculations (15% VAT -> 20% Takween fee on remainder -> 250 SAR per present supervisor)
  const financialTotals = useMemo(() => {
    const paidStudents = students.filter((s) => s.feeStatus === 'paid');
    const unpaidStudents = students.filter((s) => s.feeStatus === 'unpaid');
    const feesIncome = paidStudents.reduce((sum, s) => sum + s.feeAmount, 0);
    const feeBreakdown = calculateFeeDeductions(feesIncome);

    const supervisorIdSet = new Set(
      GROUPS.flatMap((g) => g.supervisors.map((sup) => sup.id))
    );
    const supervisorPresentCount = Object.entries(supervisorAttendance).filter(([key, st]) => {
      if (st !== 'present') return false;
      const sepIdx = key.indexOf(':');
      const supId = sepIdx >= 0 ? key.slice(sepIdx + 1) : '';
      return supervisorIdSet.has(supId);
    }).length;
    const supervisorAllowanceTotal =
      supervisorPresentCount * SUPERVISOR_ATTENDANCE_DEDUCTION;

    const otherIncome = financeTransactions
      .filter((t) => t.kind === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const approvedInvoicesTotal = invoices
      .filter((i) => i.status === 'approved')
      .reduce((sum, i) => sum + i.amount, 0);
    const pendingInvoices = invoices.filter((i) => i.status === 'pending');
    const pendingInvoicesTotal = pendingInvoices.reduce((sum, i) => sum + i.amount, 0);
    const otherExpenses = financeTransactions
      .filter((t) => t.kind === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalIncome = feeBreakdown.netFees + otherIncome;
    const totalExpenses =
      approvedInvoicesTotal + otherExpenses + supervisorAllowanceTotal;
    const netBalance = totalIncome - totalExpenses;

    return {
      paidCount: paidStudents.length,
      unpaidCount: unpaidStudents.length,
      feesIncome,
      feeBreakdown,
      supervisorPresentCount,
      supervisorAllowanceTotal,
      otherIncome,
      totalIncome,
      approvedInvoicesTotal,
      pendingInvoicesCount: pendingInvoices.length,
      pendingInvoicesTotal,
      totalExpenses,
      netBalance,
    };
  }, [students, invoices, financeTransactions, supervisorAttendance]);

  const filteredInvoices = useMemo(() => {
    if (invoiceFilter === 'all') return invoices;
    return invoices.filter((i) => i.status === invoiceFilter);
  }, [invoices, invoiceFilter]);

  const filteredFeeStudents = useMemo(() => {
    const q = feeSearch.trim();
    return students.filter((s) => {
      if (feeGroupFilter !== 'all' && s.groupId !== feeGroupFilter) return false;
      if (feeStatusFilter !== 'all' && s.feeStatus !== feeStatusFilter) return false;
      if (q && !s.name.includes(q) && !s.parentName.includes(q)) return false;
      return true;
    });
  }, [students, feeGroupFilter, feeStatusFilter, feeSearch]);

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(txAmount);
    if (!txTitle.trim() || !Number.isFinite(numeric) || numeric <= 0) return;

    addFinanceTransaction({
      kind: txKind,
      title: txTitle.trim(),
      category: txCategory,
      amount: numeric,
      date: new Date().toISOString().slice(0, 10),
      groupId: txGroupId || undefined,
      source: txKind === 'income' ? 'sponsorship' : 'manual',
      recordedBy: session?.displayName || 'المسؤول المالي',
    });

    setTxTitle('');
    setTxAmount('');
    setTxGroupId('');
  };

  return (
    <div className="space-y-6">
      {/* Emerald Focal Financial Summary Banner */}
      <section className="glass-emerald-focal rounded-[28px] p-6 sm:p-7 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-bold text-emerald-100/90">
              {getStaffGreeting(session?.displayName)} · النظام المالي الموحّد
            </p>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl mt-1">
              الإدارة المالية والمصروفات
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-white/12 border border-white/20 px-4 py-3 backdrop-blur-md">
              <span className="text-[11px] text-emerald-100 block">إجمالي الإيرادات</span>
              <span className="font-display font-extrabold text-xl sm:text-2xl tabular-nums block mt-0.5">
                {financialTotals.totalIncome.toLocaleString('ar-SA')}{' '}
                <span className="text-xs font-bold opacity-80">ر.س</span>
              </span>
            </div>

            <div className="rounded-2xl bg-white/12 border border-white/20 px-4 py-3 backdrop-blur-md">
              <span className="text-[11px] text-emerald-100 block">إجمالي المصروفات</span>
              <span className="font-display font-extrabold text-xl sm:text-2xl tabular-nums block mt-0.5 text-amber-200">
                {financialTotals.totalExpenses.toLocaleString('ar-SA')}{' '}
                <span className="text-xs font-bold opacity-80">ر.س</span>
              </span>
            </div>

            <div className="rounded-2xl bg-white/18 border border-white/30 px-4 py-3 backdrop-blur-md">
              <span className="text-[11px] text-emerald-100 block">صافي الرصيد المتاح</span>
              <span className="font-display font-extrabold text-xl sm:text-2xl tabular-nums block mt-0.5">
                {financialTotals.netBalance.toLocaleString('ar-SA')}{' '}
                <span className="text-xs font-bold opacity-80">ر.س</span>
              </span>
            </div>

            <div className="rounded-2xl bg-white/12 border border-white/20 px-4 py-3 backdrop-blur-md">
              <span className="text-[11px] text-emerald-100 block">سداد الطلاب</span>
              <span className="font-display font-extrabold text-xl sm:text-2xl tabular-nums block mt-0.5">
                {financialTotals.paidCount}
                <span className="text-sm font-bold text-emerald-200">/{students.length}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Mandatory Deductions Breakdown Strip (VAT 15% -> Takween 20% -> Supervisor Attendance 250 SAR) */}
      <section className="glass-panel rounded-[26px] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-extrabold text-sm sm:text-base text-[#0b261d]">
            تفصيل استقطاعات الميزانية التلقائية
          </h2>
          <span className="text-[11px] font-bold text-emerald-900 bg-emerald-600/10 border border-emerald-700/20 px-2.5 py-1 rounded-lg">
            تكلفة رحلات المبيت مستقلة ولا تدخل في ميزانية غراس
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          <div className="rounded-2xl bg-white/75 border border-white/90 p-3">
            <span className="text-[11px] text-[#4a695c] font-bold block">إجمالي رسوم الطلاب</span>
            <strong className="font-display text-base text-[#0b261d] tabular-nums block mt-0.5">
              {financialTotals.feeBreakdown.grossFees.toLocaleString('ar-SA')} ر.س
            </strong>
          </div>

          <div className="rounded-2xl bg-rose-500/8 border border-rose-500/20 p-3">
            <span className="text-[11px] text-rose-900 font-bold block">ضريبة القيمة المضافة (١٥٪)</span>
            <strong className="font-display text-base text-rose-800 tabular-nums block mt-0.5">
              -{financialTotals.feeBreakdown.vatDeduction.toLocaleString('ar-SA')} ر.س
            </strong>
          </div>

          <div className="rounded-2xl bg-white/75 border border-white/90 p-3">
            <span className="text-[11px] text-[#4a695c] font-bold block">المتبقي بعد الضريبة</span>
            <strong className="font-display text-base text-[#0b261d] tabular-nums block mt-0.5">
              {financialTotals.feeBreakdown.afterVat.toLocaleString('ar-SA')} ر.س
            </strong>
          </div>

          <div className="rounded-2xl bg-rose-500/8 border border-rose-500/20 p-3">
            <span className="text-[11px] text-rose-900 font-bold block">رسوم شركة تكوين (٢٠٪ من الباقي)</span>
            <strong className="font-display text-base text-rose-800 tabular-nums block mt-0.5">
              -{financialTotals.feeBreakdown.takweenDeduction.toLocaleString('ar-SA')} ر.س
            </strong>
          </div>

          <div className="rounded-2xl bg-emerald-600/12 border border-emerald-700/25 p-3">
            <span className="text-[11px] text-emerald-950 font-bold block">صافي الرسوم لميزانية غراس</span>
            <strong className="font-display text-base text-emerald-900 tabular-nums block mt-0.5">
              {financialTotals.feeBreakdown.netFees.toLocaleString('ar-SA')} ر.س
            </strong>
          </div>

          <div className="rounded-2xl bg-amber-500/12 border border-amber-600/25 p-3">
            <span className="text-[11px] text-amber-950 font-bold block">
              خصم حضور المشرفين ({financialTotals.supervisorPresentCount} × ٢٥٠)
            </span>
            <strong className="font-display text-base text-amber-900 tabular-nums block mt-0.5">
              -{financialTotals.supervisorAllowanceTotal.toLocaleString('ar-SA')} ر.س
            </strong>
          </div>
        </div>
      </section>

      {/* Clean Tab Strip */}
      <nav className="flex flex-wrap items-center gap-2">
        {(
          [
            {
              id: 'invoices',
              label: `فواتير المشرفين (${financialTotals.pendingInvoicesCount} جديدة)`,
              icon: Receipt,
            },
            {
              id: 'fees',
              label: `رسوم الطلاب (${financialTotals.paidCount}/${students.length})`,
              icon: CreditCard,
            },
            { id: 'ledger', label: 'السجل المالي والمدخلات', icon: FileSpreadsheet },
            ...(session?.role === 'finance'
              ? [{ id: 'calendar' as const, label: 'الروزنامة الفصلية', icon: CalendarDays }]
              : []),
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

      {/* TAB 1: Supervisor Invoices Queue */}
      {activeTab === 'invoices' && (
        <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
                فواتير المشرفين الواردة
              </h2>
              <p className="text-xs text-[#4a695c] mt-0.5">
                تصل هنا الفواتير التي صوّرها المشرفون وتعرّف عليها النظام تلقائياً للاعتماد والصرف.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'pending', label: 'قيد المراجعة' },
                  { id: 'approved', label: 'معتمدة' },
                  { id: 'rejected', label: 'مرفوضة' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setInvoiceFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    invoiceFilter === f.id
                      ? 'bg-[#0b5d44] text-white'
                      : 'bg-white/60 text-[#375549] hover:bg-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredInvoices.map((inv) => {
              const group = GROUP_MAP[inv.groupId];
              return (
                <article
                  key={inv.id}
                  className="rounded-2xl bg-white/75 border border-white/90 p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-extrabold text-base text-[#0b261d]">
                            {inv.vendor}
                          </span>
                          {inv.aiRecognized && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-600/12 text-emerald-800">
                              <Sparkles size={11} />
                              قراءة QR إلكترونية
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#4a695c]">
                          {inv.departmentLabel ?? `مجموعة ${group.name}`} · {inv.submittedBy} ·{' '}
                          {inv.date}
                        </p>
                      </div>

                      <div className="text-left shrink-0">
                        <span className="font-display font-extrabold text-xl text-[#0b5d44] tabular-nums block">
                          {inv.amount.toLocaleString('ar-SA')} ر.س
                        </span>
                        <span className="text-[11px] font-bold text-[#4a695c]">{inv.category}</span>
                      </div>
                    </div>

                    <p className="text-xs text-[#28473b] leading-relaxed">{inv.summary}</p>

                    {inv.items && inv.items.length > 0 && (
                      <div className="rounded-xl bg-[#f4faf7] border border-emerald-900/8 p-3 space-y-1.5 text-xs">
                        {inv.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-2">
                            <span className="text-[#28473b]">{item.name}</span>
                            {typeof item.price === 'number' && (
                              <span className="font-bold text-[#0b261d] tabular-nums">
                                {item.price} ر.س
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {inv.imageDataUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewImageUrl(inv.imageDataUrl || null)}
                        className="w-full h-32 rounded-xl overflow-hidden border border-emerald-900/10 bg-white/80 cursor-pointer relative group"
                      >
                        <img
                          src={inv.imageDataUrl}
                          alt={`صورة فاتورة ${inv.vendor}`}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                        />
                        <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-[#0b261d]/75 text-white text-[11px] font-bold">
                          عرض صورة الفاتورة
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="pt-3 border-t glass-divider space-y-2.5">
                    {inv.status === 'rejected' && inv.reviewNote && (
                      <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-3 py-2 text-xs text-rose-900">
                        <strong className="block text-[11px]">ملاحظات رد الفاتورة:</strong>
                        <span>{inv.reviewNote}</span>
                      </div>
                    )}

                    {rejectingInvoiceId === inv.id && (
                      <div className="rounded-xl bg-rose-500/8 border border-rose-500/25 p-3 space-y-2">
                        <label className="text-[11px] font-extrabold text-rose-900 block">
                          سبب / ملاحظات رد الفاتورة:
                        </label>
                        <textarea
                          rows={2}
                          value={rejectInvoiceNote}
                          onChange={(e) => setRejectInvoiceNote(e.target.value)}
                          placeholder="مثال: الصورة غير واضحة أو الفاتورة غير ضريبية..."
                          className="w-full glass-input rounded-xl px-3 py-2 text-xs text-[#0b261d] resize-none"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setRejectingInvoiceId(null);
                              setRejectInvoiceNote('');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/80 text-[#375549] text-xs font-bold cursor-pointer"
                          >
                            إلغاء
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              reviewSupervisorInvoice(
                                inv.id,
                                'rejected',
                                rejectInvoiceNote.trim() || 'نرجو مراجعة بيانات الفاتورة مع المسؤول المالي.'
                              );
                              setRejectingInvoiceId(null);
                              setRejectInvoiceNote('');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-rose-700 text-white text-xs font-bold hover:bg-rose-800 cursor-pointer"
                          >
                            تأكيد الرد
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {inv.status === 'pending' ? (
                        <>
                          {group.supervisors[0]?.phone ? (
                            <a
                              href={buildWhatsAppUrl(
                                group.supervisors[0].phone,
                                `السلام عليكم ${inv.submittedBy}، بخصوص فاتورة "${inv.vendor}" بمبلغ ${inv.amount} ر.س لمجموعة ${group.name}.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <MessageCircle size={14} />
                              <span>تواصل واتس</span>
                            </a>
                          ) : (
                            <span className="text-xs font-bold text-amber-800">بانتظار الاعتماد المالي</span>
                          )}
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setRejectingInvoiceId(inv.id);
                                setRejectInvoiceNote(inv.reviewNote ?? '');
                              }}
                              className="px-3 py-2 rounded-xl bg-rose-500/12 text-rose-800 text-xs font-bold inline-flex items-center gap-1 hover:bg-rose-500/20 cursor-pointer"
                            >
                              <XCircle size={14} />
                              رد بملاحظة
                            </button>
                            <button
                              type="button"
                              onClick={() => reviewSupervisorInvoice(inv.id, 'approved')}
                              className="px-3.5 py-2 rounded-xl bg-[#0b5d44] text-white text-xs font-bold inline-flex items-center gap-1 hover:bg-[#084c37] cursor-pointer"
                            >
                              <CheckCircle2 size={14} />
                              اعتماد وصرف
                            </button>
                          </div>
                        </>
                      ) : inv.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                          <CheckCircle2 size={15} />
                          معتمدة ومدرجة في المصروفات ({inv.reviewedBy})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-800">
                          <XCircle size={15} />
                          مرفوضة ({inv.reviewedBy})
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: Student Fees & Instant Parent Sync */}
      {activeTab === 'fees' && (
        <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
                متابعة رسوم اشتراك الطلاب
              </h2>
              <p className="text-xs text-[#4a695c] mt-0.5">
                إجمالي المحصّل من الرسوم:{' '}
                <strong className="text-emerald-800 tabular-nums">
                  {financialTotals.feesIncome.toLocaleString('ar-SA')} ر.س
                </strong>{' '}
                · أي تحديث يظهر فوراً في بوابة ولي الأمر.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#567165]"
                />
                <input
                  type="text"
                  value={feeSearch}
                  onChange={(e) => setFeeSearch(e.target.value)}
                  placeholder="بحث باسم الطالب أو ولي الأمر..."
                  className="glass-input rounded-xl pr-9 pl-3 py-2 text-xs text-[#0b261d] w-56"
                />
              </div>

              <select
                value={feeGroupFilter}
                onChange={(e) => setFeeGroupFilter(e.target.value as 'all' | GroupId)}
                className="glass-input rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d] cursor-pointer"
              >
                <option value="all">جميع المجموعات</option>
                {GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>

              <select
                value={feeStatusFilter}
                onChange={(e) =>
                  setFeeStatusFilter(e.target.value as 'all' | 'paid' | 'unpaid')
                }
                className="glass-input rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d] cursor-pointer"
              >
                <option value="all">الكل ({students.length})</option>
                <option value="paid">مسدد ({financialTotals.paidCount})</option>
                <option value="unpaid">غير مسدد ({financialTotals.unpaidCount})</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/80 bg-white/60">
            <table className="w-full min-w-[700px] text-right text-xs">
              <thead>
                <tr className="bg-[#0b5d44]/8 text-[#0b261d] font-bold border-b border-[#0b261d]/10">
                  <th className="py-3 px-4">الطالب</th>
                  <th className="py-3 px-3">المجموعة</th>
                  <th className="py-3 px-3">ولي الأمر</th>
                  <th className="py-3 px-3">قيمة الرسوم</th>
                  <th className="py-3 px-3">حالة السداد</th>
                  <th className="py-3 px-4 text-left">تحديث الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0b261d]/8">
                {filteredFeeStudents.map((s) => {
                  const isPaid = s.feeStatus === 'paid';
                  return (
                    <tr key={s.id} className="hover:bg-white/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-[#0b261d]">{s.name}</td>
                      <td className="py-3 px-3 text-[#375549] font-bold">
                        {GROUP_MAP[s.groupId].name}
                      </td>
                      <td className="py-3 px-3 text-[#4a695c]">{s.parentName}</td>
                      <td className="py-3 px-3 font-bold tabular-nums text-[#0b261d]">
                        {s.feeAmount} ر.س
                      </td>
                      <td className="py-3 px-3">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-800">
                            <CheckCircle2 size={14} />
                            تم تسديد الرسوم
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                            <Wallet size={14} />
                            بانتظار السداد
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-left">
                        <button
                          type="button"
                          onClick={() =>
                            setStudentFeeStatus(s.id, isPaid ? 'unpaid' : 'paid')
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            isPaid
                              ? 'bg-amber-500/15 text-amber-900 hover:bg-amber-500/25'
                              : 'bg-[#0b5d44] text-white hover:bg-[#084c37]'
                          }`}
                        >
                          {isPaid ? 'تغيير لغير مسدد' : 'توثيق السداد ✓'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: Full Ledger & Manual Entry */}
      {activeTab === 'ledger' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-4 glass-panel rounded-[28px] p-5 sm:p-6 space-y-4 h-fit">
            <h2 className="font-display font-extrabold text-lg text-[#0b261d] flex items-center gap-2">
              <Plus size={18} className="text-emerald-700" />
              تسجيل حركة مالية جديدة
            </h2>

            <form onSubmit={handleAddTransaction} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTxKind('income')}
                  className={`py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    txKind === 'income'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white/65 text-[#28473b] border border-white'
                  }`}
                >
                  <ArrowDownLeft size={15} />
                  إيراد / دعم
                </button>
                <button
                  type="button"
                  onClick={() => setTxKind('expense')}
                  className={`py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    txKind === 'expense'
                      ? 'bg-amber-600 text-white'
                      : 'bg-white/65 text-[#28473b] border border-white'
                  }`}
                >
                  <ArrowUpRight size={15} />
                  مصروف
                </button>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#375549] block">بيان الحركة المالية</label>
                <input
                  type="text"
                  required
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  placeholder={
                    txKind === 'income'
                      ? 'مثال: رعاية داعم للحفل الختامي'
                      : 'مثال: إيجار باص الرحلة التربوية'
                  }
                  className="w-full glass-input rounded-xl px-3 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="font-bold text-[#375549] block">المبلغ (ر.س)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    dir="ltr"
                    placeholder="500"
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-sm font-bold tabular-nums text-[#0b261d]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#375549] block">البند</label>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full glass-input rounded-xl px-2.5 py-2.5 text-xs font-bold text-[#0b261d]"
                  >
                    <option value="ضيافة وتغذية">ضيافة وتغذية</option>
                    <option value="أدوات قرطاسية وأنشطة">أدوات وأنشطة</option>
                    <option value="جوائز وهدايا">جوائز وهدايا</option>
                    <option value="مستلزمات رياضية">مستلزمات رياضية</option>
                    <option value="مطبوعات وتصاميم">مطبوعات وتصاميم</option>
                    <option value="رعاية ودعم">رعاية ودعم</option>
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#375549] block">المجموعة (اختياري)</label>
                <select
                  value={txGroupId}
                  onChange={(e) => setTxGroupId(e.target.value as '' | GroupId)}
                  className="w-full glass-input rounded-xl px-3 py-2.5 text-xs font-bold text-[#0b261d]"
                >
                  <option value="">مشروع غراس العام</option>
                  {GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#0b5d44] text-white font-bold text-sm hover:bg-[#084c37] cursor-pointer"
              >
                حفظ في السجل المالي
              </button>
            </form>
          </section>

          <section className="lg:col-span-8 glass-panel rounded-[28px] p-5 sm:p-6 space-y-4">
            <h2 className="font-display font-extrabold text-lg text-[#0b261d]">
              كشف الإيرادات والمصروفات المعتمد
            </h2>

            <div className="divide-y divide-[#0b261d]/8">
              {/* Auto-computed Student Fees Income Row */}
              <div className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600/12 text-emerald-800 flex items-center justify-center shrink-0">
                    <ArrowDownLeft size={17} />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-[#0b261d]">
                      إجمالي رسوم اشتراك الطلاب المسددة ({financialTotals.paidCount} طالباً)
                    </p>
                    <p className="text-xs text-[#4a695c]">تحديث تلقائي من سجل الرسوم</p>
                  </div>
                </div>
                <span className="font-display font-extrabold text-base text-emerald-800 tabular-nums whitespace-nowrap">
                  +{financialTotals.feesIncome.toLocaleString('ar-SA')} ر.س
                </span>
              </div>

              {/* Approved Supervisor Invoices */}
              {invoices
                .filter((i) => i.status === 'approved')
                .map((inv) => (
                  <div key={inv.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-800 flex items-center justify-center shrink-0">
                        <ArrowUpRight size={17} />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-[#0b261d]">
                          فاتورة {inv.vendor} ({inv.departmentLabel ?? GROUP_MAP[inv.groupId].name})
                        </p>
                        <p className="text-xs text-[#4a695c]">
                          {inv.category} · {inv.date} · {inv.submittedBy}
                        </p>
                      </div>
                    </div>
                    <span className="font-display font-extrabold text-base text-rose-800 tabular-nums whitespace-nowrap">
                      -{inv.amount.toLocaleString('ar-SA')} ر.س
                    </span>
                  </div>
                ))}

              {/* Manual & Support Transactions */}
              {financeTransactions.map((tx) => (
                <div key={tx.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.kind === 'income'
                          ? 'bg-emerald-600/12 text-emerald-800'
                          : 'bg-amber-500/15 text-amber-800'
                      }`}
                    >
                      {tx.kind === 'income' ? (
                        <ArrowDownLeft size={17} />
                      ) : (
                        <ArrowUpRight size={17} />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[#0b261d]">{tx.title}</p>
                      <p className="text-xs text-[#4a695c]">
                        {tx.category} · {tx.date} · {tx.recordedBy}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-display font-extrabold text-base tabular-nums whitespace-nowrap ${
                      tx.kind === 'income' ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    {tx.kind === 'income' ? '+' : '-'}
                    {tx.amount.toLocaleString('ar-SA')} ر.س
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Full-Semester Calendar (for standalone Finance portal) */}
      {activeTab === 'calendar' && <SemesterCalendarView viewerAudience="committees" />}

      {/* Fullscreen Receipt Image Modal */}
      {previewImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImageUrl(null)}
        >
          <div
            className="glass-modal rounded-3xl p-4 max-w-2xl w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewImageUrl}
              alt="صورة الفاتورة"
              className="w-full max-h-[75vh] object-contain rounded-2xl bg-white"
            />
            <button
              type="button"
              onClick={() => setPreviewImageUrl(null)}
              className="w-full py-2.5 rounded-xl bg-[#0b5d44] text-white font-bold text-sm cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
