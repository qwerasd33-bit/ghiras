import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChevronDown,
  Loader2,
  MessageCircle,
  Palette,
  QrCode,
  Receipt,
  Send,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, SUPPORT_FINANCE_PHONE } from '../data/seedData';
import {
  DesignType,
  GroupId,
  InvoiceCategory,
  InvoiceItemLine,
} from '../types/ghiras';
import { buildWhatsAppUrl } from '../utils/studentAlerts';
import { evaluateRequestCutoff } from '../utils/requestCutoff';
import {
  decodeZatcaTlv,
  scanReceiptImageForZatcaQr,
  scanVideoFrameForQr,
  ZatcaInvoiceData,
} from '../utils/zatcaQr';

interface SupervisorFinanceAndSupportTabProps {
  groupId: GroupId;
  supervisorName: string;
}

const INVOICE_CATEGORIES: InvoiceCategory[] = [
  'ضيافة وتغذية',
  'أدوات قرطاسية وأنشطة',
  'جوائز وهدايا',
  'مستلزمات رياضية',
  'مطبوعات وتصاميم',
  'أخرى',
];

const DESIGN_TYPES: DesignType[] = ['بنر', 'بوستر', 'بطاقة', 'شهادة', 'عرض تقديمي'];

/** Compresses large phone camera images smoothly so upload & preview stay fast */
function compressImageToDataUrl(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذّر قراءة ملف الصورة.'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve({ dataUrl: rawUrl, mimeType: file.type || 'image/jpeg' });
      img.onload = () => {
        const maxSide = 1280;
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
          resolve({ dataUrl: rawUrl, mimeType: file.type || 'image/jpeg' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.84);
        resolve({ dataUrl: compressed, mimeType: 'image/jpeg' });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const SupervisorFinanceAndSupportTab: React.FC<SupervisorFinanceAndSupportTabProps> = ({
  groupId,
  supervisorName,
}) => {
  const {
    invoices,
    submitSupervisorInvoice,
    deleteSupervisorInvoice,
    purchaseRequests,
    addPurchaseRequest,
    deletePurchaseRequest,
    designRequests,
    addDesignRequest,
  } = useGhiras();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scanCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const groupName = GROUP_MAP[groupId].name;

  // Invoice ZATCA QR Scanner Form State (100% Free Offline)
  const [imageDataUrl, setImageDataUrl] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  const [isLiveQrOpen, setIsLiveQrOpen] = useState(false);
  const [liveCameraError, setLiveCameraError] = useState('');
  const [scanError, setScanError] = useState<string>('');
  const [aiRecognized, setAiRecognized] = useState(false);
  const [detectedVatInfo, setDetectedVatInfo] = useState<{
    vatNumber: string;
    vatAmount: number;
  } | null>(null);

  const [vendor, setVendor] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState<InvoiceCategory>('ضيافة وتغذية');
  const [summary, setSummary] = useState('');
  const [items, setItems] = useState<InvoiceItemLine[]>([]);

  // Support Services Request Form State (without موعد الاحتياج / موعد التسليم)
  const [requestKind, setRequestKind] = useState<'purchase' | 'design'>('purchase');
  const [pItemTitle, setPItemTitle] = useState('');
  const [pQty, setPQty] = useState('1');
  const [pCost, setPCost] = useState('');
  const [pNotes, setPNotes] = useState('');

  const [dTitle, setDTitle] = useState('');
  const [dType, setDType] = useState<DesignType>('بوستر');
  const [dDimensions, setDDimensions] = useState('A4 / رقمي');
  const [dDetails, setDDetails] = useState('');

  // WhatsApp notification banner right after submit + clickable request selection
  const [whatsAppPrompt, setWhatsAppPrompt] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [expandedItemKey, setExpandedItemKey] = useState<string | null>(null);

  const groupInvoices = useMemo(
    () => invoices.filter((i) => i.groupId === groupId),
    [invoices, groupId]
  );
  const groupPurchases = useMemo(
    () => purchaseRequests.filter((p) => p.groupId === groupId),
    [purchaseRequests, groupId]
  );
  const groupDesigns = useMemo(
    () => designRequests.filter((d) => d.groupId === groupId),
    [designRequests, groupId]
  );

  const buildInvoiceWaMessage = (inv: {
    vendor: string;
    amount: number;
    category: string;
    date: string;
    summary: string;
  }) =>
    [
      `السلام عليكم أ. محمد الدريبي،`,
      `تم رفع فاتورة جديدة عبر منصة غراس:`,
      `• المجموعة: ${groupName}`,
      `• المشرف: ${supervisorName}`,
      `• المتجر/الجهة: ${inv.vendor}`,
      `• المبلغ: ${inv.amount} ر.س`,
      `• التصنيف: ${inv.category}`,
      `• التاريخ: ${inv.date}`,
      inv.summary ? `• الوصف: ${inv.summary}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const buildPurchaseWaMessage = (req: {
    itemTitle: string;
    quantity: number;
    estimatedCost: number;
    notes: string;
  }) =>
    [
      `السلام عليكم أ. محمد الدريبي،`,
      `تم رفع طلب مشتريات جديد عبر منصة غراس:`,
      `• المجموعة: ${groupName}`,
      `• المشرف: ${supervisorName}`,
      `• الصنف المطلوب: ${req.itemTitle}`,
      `• الكمية: ${req.quantity}`,
      req.estimatedCost > 0 ? `• التكلفة التقديرية: ${req.estimatedCost} ر.س` : '',
      req.notes ? `• الملاحظات: ${req.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const buildDesignWaMessage = (req: {
    title: string;
    designType: string;
    dimensions: string;
    details: string;
  }) =>
    [
      `السلام عليكم أ. محمد الدريبي،`,
      `تم رفع طلب تصميم جديد عبر منصة غراس:`,
      `• المجموعة: ${groupName}`,
      `• المشرف: ${supervisorName}`,
      `• عنوان التصميم: ${req.title}`,
      `• النوع: ${req.designType} (${req.dimensions})`,
      req.details ? `• الملاحظات والتفاصيل: ${req.details}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const applyZatcaInvoiceData = (data: ZatcaInvoiceData) => {
    setVendor(data.vendor);
    setAmount(String(data.amount));
    setDate(data.date);
    if (INVOICE_CATEGORIES.includes(data.category)) {
      setCategory(data.category);
    }
    setSummary(data.summary);
    setDetectedVatInfo({
      vatNumber: data.vatNumber,
      vatAmount: data.vatAmount,
    });
    setItems(
      data.vatAmount > 0
        ? [
            {
              name: 'الإجمالي قبل الضريبة',
              price: Math.max(0, Math.round((data.amount - data.vatAmount) * 100) / 100),
            },
            { name: 'ضريبة القيمة المضافة', price: data.vatAmount },
          ]
        : []
    );
    setAiRecognized(true);
    setScanError('');
  };

  const stopLiveQrScanner = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsLiveQrOpen(false);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startLiveQrScanner = async () => {
    setLiveCameraError('');
    setScanError('');
    setIsLiveQrOpen(true);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setLiveCameraError(
          'المتصفح الحالي لا يدعم فتح الكاميرا المباشرة. استخدم زر «تصوير فاتورة أو اختيار صورة» بدلاً من ذلك.'
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const tick = () => {
        if (!videoRef.current || !scanCanvasRef.current || !streamRef.current) return;
        const found = scanVideoFrameForQr(videoRef.current, scanCanvasRef.current);
        if (found) {
          const decoded = decodeZatcaTlv(found.rawText);
          if (decoded) {
            setImageDataUrl(found.frameDataUrl);
            applyZatcaInvoiceData(decoded);
            stopLiveQrScanner();
            return;
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setLiveCameraError(
        'تعذّر الوصول إلى الكاميرا (تحقق من صلاحية الكاميرا في المتصفح)، ويمكنك رفع صورة الفاتورة مباشرة ليقرأ رمز QR تلقائياً.'
      );
    }
  };

  const handleReceiptSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanError('');
    setAiRecognized(false);
    setDetectedVatInfo(null);
    setIsScanning(true);

    try {
      const { dataUrl } = await compressImageToDataUrl(file);
      setImageDataUrl(dataUrl);

      const scanResult = await scanReceiptImageForZatcaQr(dataUrl);

      if (scanResult.status === 'zatca') {
        applyZatcaInvoiceData(scanResult.data);
      } else if (scanResult.status === 'non_zatca_qr') {
        setScanError(
          'تم إرفاق صورة الفاتورة، لكن رمز QR الظاهر فيها ليس بصيغة الفاتورة الإلكترونية السعودية (هيئة الزكاة والضريبة). يمكنك تعبئة الحقول يدوياً وإرسال الفاتورة.'
        );
      } else {
        setScanError(
          'تم إرفاق صورة الفاتورة بنجاح، ولم يُعثر على رمز QR ضريبي واضح في الصورة — يمكنك تعبئة المتجر والمبلغ يدوياً أو مسح رمز QR بالكاميرا مباشرة.'
        );
      }
    } catch {
      setScanError(
        'تم إرفاق الصورة، ويمكنك إدخال بيانات الفاتورة يدوياً وإرسالها للمسؤول المالي.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleSubmitInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!vendor.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) return;

    const cleanSummary = summary.trim() || `فاتورة مشتريات لمجموعة ${groupName}`;
    const cleanDate = date || new Date().toISOString().slice(0, 10);

    submitSupervisorInvoice({
      groupId,
      submittedBy: supervisorName,
      vendor: vendor.trim(),
      amount: numericAmount,
      date: cleanDate,
      category,
      summary: cleanSummary,
      items: items.length > 0 ? items : undefined,
      imageDataUrl: imageDataUrl || undefined,
      aiRecognized,
    });

    setWhatsAppPrompt({
      title: `تم رفع فاتورة "${vendor.trim()}" بنجاح`,
      message: buildInvoiceWaMessage({
        vendor: vendor.trim(),
        amount: numericAmount,
        category,
        date: cleanDate,
        summary: cleanSummary,
      }),
    });

    setVendor('');
    setAmount('');
    setSummary('');
    setItems([]);
    setImageDataUrl('');
    setAiRecognized(false);
    setDetectedVatInfo(null);
    setScanError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmitSupportRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (requestKind === 'purchase') {
      if (!pItemTitle.trim()) return;
      const qty = Math.max(1, Number(pQty) || 1);
      const cost = Math.max(0, Number(pCost) || 0);
      addPurchaseRequest({
        groupId,
        requestedBy: supervisorName,
        itemTitle: pItemTitle.trim(),
        quantity: qty,
        estimatedCost: cost,
        neededBy: '',
        notes: pNotes.trim(),
      });
      setWhatsAppPrompt({
        title: `تم رفع طلب المشتريات "${pItemTitle.trim()}" بنجاح`,
        message: buildPurchaseWaMessage({
          itemTitle: pItemTitle.trim(),
          quantity: qty,
          estimatedCost: cost,
          notes: pNotes.trim(),
        }),
      });
      setPItemTitle('');
      setPQty('1');
      setPCost('');
      setPNotes('');
    } else {
      if (!dTitle.trim()) return;
      const dims = dDimensions.trim() || 'A4';
      const details = dDetails.trim() || 'تصميم وفق هوية مشروع غراس.';
      addDesignRequest({
        groupId,
        requestedBy: supervisorName,
        title: dTitle.trim(),
        designType: dType,
        dimensions: dims,
        deadline: '',
        details,
      });
      setWhatsAppPrompt({
        title: `تم رفع طلب التصميم "${dTitle.trim()}" بنجاح`,
        message: buildDesignWaMessage({
          title: dTitle.trim(),
          designType: dType,
          dimensions: dims,
          details,
        }),
      });
      setDTitle('');
      setDDetails('');
    }
  };

  return (
    <div className="space-y-5">
      {/* Instant WhatsApp Forward Banner after submitting any Invoice / Purchase / Design */}
      {whatsAppPrompt && (
        <div className="rounded-2xl bg-emerald-600/12 border border-emerald-700/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-extrabold text-emerald-950">{whatsAppPrompt.title}</p>
              <p className="text-xs text-[#375549] mt-0.5">
                {requestKind === 'design' && whatsAppPrompt.title.includes('التصميم')
                  ? 'يمكنك الآن إرسال نسخة من الطلب عبر واتساب إلى المسؤول الإعلامي أو المتابعة من المنصة.'
                  : 'يمكنك الآن إرسال نسخة من الطلب مباشرة عبر واتساب إلى مسؤول المالية والخدمات المساندة (أ. محمد الدريبي).'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={buildWhatsAppUrl(SUPPORT_FINANCE_PHONE, whatsAppPrompt.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-emerald-800 whitespace-nowrap"
            >
              <MessageCircle size={15} />
              <span>إرسال عبر واتساب للمسؤول</span>
            </a>
            <button
              type="button"
              onClick={() => setWhatsAppPrompt(null)}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-xl bg-white/75 text-[#375549] flex items-center justify-center hover:bg-white cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Column 1 (7 cols): Smart Invoice Photo Scanner -> Financial Officer */}
        <section className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b glass-divider">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
                <Receipt size={20} className="text-emerald-700" />
                رفع فاتورة للمسؤول المالي
              </h2>
              <p className="text-xs text-[#4a695c] mt-0.5">
                امسح رمز QR للفاتورة الإلكترونية (هيئة الزكاة والضريبة) أو صوّر الفاتورة ليُقرأ المتجر والمبلغ والتاريخ والضريبة مجاناً ١٠٠٪ داخل المتصفح.
              </p>
            </div>
          </div>

          {/* Live QR Scanner + Photo Upload Dropzone (100% Free Offline) */}
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleReceiptSelected}
              className="hidden"
            />
            <canvas ref={scanCanvasRef} className="hidden" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={startLiveQrScanner}
                disabled={isScanning}
                className="rounded-2xl border-2 border-emerald-700/35 bg-emerald-700/10 hover:bg-emerald-700/18 p-4 transition-all flex items-center gap-3 cursor-pointer text-right"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#0b5d44] text-white flex items-center justify-center shrink-0">
                  <QrCode size={22} />
                </div>
                <div className="min-w-0">
                  <span className="font-display font-bold text-sm text-[#0b261d] block">
                    مسح رمز QR بالكاميرا
                  </span>
                  <span className="text-[11px] text-[#375549] block mt-0.5">
                    قراءة فورية لفاتورة الزكاة والضريبة مجاناً
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isScanning}
                className="rounded-2xl border-2 border-dashed border-emerald-700/30 bg-white/65 hover:bg-white/95 p-4 transition-all flex items-center gap-3 cursor-pointer text-right"
              >
                {isScanning ? (
                  <>
                    <Loader2 size={22} className="text-emerald-700 animate-spin shrink-0" />
                    <span className="font-bold text-xs text-emerald-900">
                      جاري قراءة رمز QR من الصورة...
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-11 h-11 rounded-2xl bg-emerald-700/12 text-emerald-800 flex items-center justify-center shrink-0">
                      <Camera size={22} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-display font-bold text-sm text-[#0b261d] block">
                        تصوير أو رفع صورة الفاتورة
                      </span>
                      <span className="text-[11px] text-[#4a695c] inline-flex items-center gap-1 mt-0.5">
                        <Upload size={11} />
                        يرفق الصورة ويقرأ QR تلقائياً
                      </span>
                    </div>
                  </>
                )}
              </button>
            </div>

            {/* Inline Live Camera QR Modal */}
            {isLiveQrOpen && (
              <div className="rounded-2xl bg-[#0b261d] text-white p-4 space-y-3 border border-emerald-500/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-200">
                    <QrCode size={16} />
                    <span>وجّه الكاميرا نحو رمز QR في الفاتورة الإلكترونية</span>
                  </div>
                  <button
                    type="button"
                    onClick={stopLiveQrScanner}
                    className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                    aria-label="إغلاق الكاميرا"
                  >
                    <X size={16} />
                  </button>
                </div>

                {liveCameraError ? (
                  <p className="text-xs text-amber-200 leading-relaxed bg-white/10 rounded-xl p-3">
                    {liveCameraError}
                  </p>
                ) : (
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-[4/3] max-h-64 mx-auto">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      className="w-full h-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="w-40 h-40 rounded-2xl border-2 border-emerald-400/90 shadow-[0_0_0_999px_rgba(0,0,0,0.32)]" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {imageDataUrl && (
              <div className="rounded-2xl overflow-hidden border border-white bg-white/75 p-2.5 flex items-center gap-3">
                <img
                  src={imageDataUrl}
                  alt="معاينة الفاتورة"
                  className="w-20 h-20 object-cover rounded-xl shrink-0 border border-[#0b261d]/10"
                />
                <div className="text-xs space-y-1">
                  {aiRecognized ? (
                    <span className="inline-flex items-center gap-1 font-extrabold text-emerald-800">
                      <QrCode size={14} />
                      تمت قراءة بيانات الفاتورة الإلكترونية من رمز QR بنجاح — راجعها ثم اضغط إرسال
                    </span>
                  ) : (
                    <span className="font-bold text-[#0b261d]">تم إرفاق صورة الفاتورة</span>
                  )}
                  {detectedVatInfo && (
                    <p className="text-[11px] font-bold text-[#28473b] tabular-nums">
                      {detectedVatInfo.vatNumber ? `الرقم الضريبي: ${detectedVatInfo.vatNumber}` : ''}
                      {detectedVatInfo.vatNumber && detectedVatInfo.vatAmount > 0 ? ' · ' : ''}
                      {detectedVatInfo.vatAmount > 0
                        ? `الضريبة: ${detectedVatInfo.vatAmount.toFixed(2)} ر.س`
                        : ''}
                    </p>
                  )}
                  <p className="text-[#4a695c]">ستُرسل الصورة مع التفاصيل مباشرة لبوابة المسؤول المالي.</p>
                </div>
              </div>
            )}

            {scanError && (
              <div className="rounded-2xl bg-amber-500/12 border border-amber-600/30 p-3.5 flex items-start gap-2 text-xs font-bold text-amber-950">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-700" />
                <span>{scanError}</span>
              </div>
            )}
          </div>

          {/* Auto-Filled / Editable Invoice Form */}
          <form onSubmit={handleSubmitInvoice} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-[#375549] block">اسم المتجر / الجهة</label>
                <input
                  type="text"
                  required
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  placeholder="مثال: مكتبة جرير / تموينات..."
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#375549] block">الإجمالي (ر.س)</label>
                <input
                  type="number"
                  step="0.01"
                  min={1}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  dir="ltr"
                  placeholder="0.00"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-extrabold tabular-nums text-[#0b261d]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-[#375549] block">التصنيف</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as InvoiceCategory)}
                  className="w-full glass-input rounded-xl px-3 py-2.5 text-xs font-bold text-[#0b261d]"
                >
                  {INVOICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#375549] block">تاريخ الفاتورة</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  dir="ltr"
                  className="w-full glass-input rounded-xl px-3 py-2.5 text-xs font-bold tabular-nums text-[#0b261d]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#375549] block">وصف المشتريات والملاحظات</label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="مثال: ضيافة وأدوات لنشاط قيمة الأسبوع"
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-2xl bg-[#0b5d44] text-white font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#084c37] cursor-pointer shadow-sm"
            >
              <Send size={15} />
              <span>إرسال الفاتورة للمسؤول المالي</span>
            </button>
          </form>

          {/* Group's Recent Invoices (Clickable for WhatsApp send) */}
          {groupInvoices.length > 0 && (
            <div className="pt-4 border-t glass-divider space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs text-[#375549]">
                  فواتير مجموعة {groupName} المرسلة ({groupInvoices.length})
                </h3>
                <span className="text-[11px] text-[#567165]">اضغط على أي فاتورة لإرسالها واتساب</span>
              </div>
              <div className="space-y-2">
                {groupInvoices.slice(0, 6).map((inv) => {
                  const key = `inv:${inv.id}`;
                  const isOpen = expandedItemKey === key;
                  return (
                    <div
                      key={inv.id}
                      className="rounded-2xl bg-white/65 border border-white/85 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedItemKey(isOpen ? null : key)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-right hover:bg-white/80 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-[#0b261d] block truncate">{inv.vendor}</span>
                          <span className="text-[11px] text-[#567165]">
                            {inv.category} · {inv.date}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-left">
                            <span className="font-extrabold text-[#0b261d] tabular-nums block">
                              {inv.amount} ر.س
                            </span>
                            <span
                              className={`text-[11px] font-bold ${
                                inv.status === 'approved'
                                  ? 'text-emerald-700'
                                  : inv.status === 'rejected'
                                  ? 'text-rose-700'
                                  : 'text-amber-700'
                              }`}
                            >
                              {inv.status === 'approved'
                                ? 'معتمدة ✓'
                                : inv.status === 'rejected'
                                ? 'مرفوضة'
                                : 'قيد المراجعة'}
                            </span>
                          </div>
                          <ChevronDown
                            size={15}
                            className={`text-[#4a695c] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-3.5 pb-3 pt-2 border-t border-[#0b261d]/8 bg-emerald-500/5 space-y-2.5 text-xs">
                          <p className="text-[#375549]">{inv.summary}</p>
                          {inv.status === 'rejected' && inv.reviewNote && (
                            <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-3 py-2 text-rose-900">
                              <strong className="block text-[11px]">ملاحظات رد الفاتورة:</strong>
                              <span>{inv.reviewNote}</span>
                            </div>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={buildWhatsAppUrl(
                                SUPPORT_FINANCE_PHONE,
                                buildInvoiceWaMessage(inv)
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1.5 hover:bg-emerald-800 whitespace-nowrap"
                            >
                              <MessageCircle size={14} />
                              <span>إرسال كرسالة واتساب للمسؤول</span>
                            </a>
                            {inv.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => {
                                  deleteSupervisorInvoice(inv.id);
                                  setExpandedItemKey(null);
                                }}
                                className="px-3.5 py-2 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-800 font-bold inline-flex items-center justify-center gap-1.5 hover:bg-rose-500/20 cursor-pointer whitespace-nowrap"
                              >
                                <Trash2 size={14} />
                                <span>التراجع عن الفاتورة</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Column 2 (5 cols): Support Services Requests (Purchases + Designs) */}
        <section className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="pb-4 border-b glass-divider">
            <h2 className="font-display font-extrabold text-xl text-[#0b261d]">
              طلبات الخدمات المساندة
            </h2>
            <p className="text-xs text-[#4a695c] mt-0.5">
              طلبات المشتريات تصل لإدارة الخدمات المساندة، وطلبات التصاميم تُرسل مباشرة إلى المسؤول الإعلامي.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/55 border border-white/80">
            <button
              type="button"
              onClick={() => setRequestKind('purchase')}
              className={`py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                requestKind === 'purchase'
                  ? 'bg-[#0b5d44] text-white'
                  : 'text-[#28473b] hover:bg-white'
              }`}
            >
              <ShoppingBag size={14} />
              طلب مشتريات
            </button>
            <button
              type="button"
              onClick={() => setRequestKind('design')}
              className={`py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                requestKind === 'design'
                  ? 'bg-[#0b5d44] text-white'
                  : 'text-[#28473b] hover:bg-white'
              }`}
            >
              <Palette size={14} />
              طلب تصميم
            </button>
          </div>

          <form onSubmit={handleSubmitSupportRequest} className="space-y-3 text-xs">
            {(() => {
              const cutoff = evaluateRequestCutoff();
              if (!cutoff.isAfterWednesday) return null;
              return (
                <div className="rounded-2xl bg-amber-50/95 border border-amber-400/50 p-3 flex items-start gap-2 text-amber-950 leading-relaxed">
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-700" />
                  <span className="font-bold">{cutoff.noticeTitle} — {cutoff.noticeBody}</span>
                </div>
              );
            })()}
            {requestKind === 'purchase' ? (
              <>
                <div className="space-y-1">
                  <label className="font-bold text-[#375549] block">الصنف المطلوب شراؤه</label>
                  <input
                    type="text"
                    required
                    value={pItemTitle}
                    onChange={(e) => setPItemTitle(e.target.value)}
                    placeholder="مثال: لوحات ورقية وأقلام تلوين للنشاط"
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="font-bold text-[#375549] block">الكمية</label>
                    <input
                      type="number"
                      min={1}
                      value={pQty}
                      onChange={(e) => setPQty(e.target.value)}
                      dir="ltr"
                      className="w-full glass-input rounded-xl px-3 py-2 text-sm font-bold tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-[#375549] block">التكلفة التقديرية (ر.س)</label>
                    <input
                      type="number"
                      min={0}
                      value={pCost}
                      onChange={(e) => setPCost(e.target.value)}
                      dir="ltr"
                      placeholder="150"
                      className="w-full glass-input rounded-xl px-3 py-2 text-sm font-bold tabular-nums"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#375549] block">الملاحظات</label>
                  <textarea
                    rows={3}
                    value={pNotes}
                    onChange={(e) => setPNotes(e.target.value)}
                    placeholder="أضف تفاصيل أو ملاحظات الطلب (اختياري)..."
                    className="w-full glass-input rounded-xl p-3 text-sm resize-none"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <label className="font-bold text-[#375549] block">عنوان التصميم</label>
                  <input
                    type="text"
                    required
                    value={dTitle}
                    onChange={(e) => setDTitle(e.target.value)}
                    placeholder="مثال: بطاقة تحدي القيمة الأسبوعية"
                    className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="font-bold text-[#375549] block">نوع التصميم</label>
                    <select
                      value={dType}
                      onChange={(e) => setDType(e.target.value as DesignType)}
                      className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold"
                    >
                      {DESIGN_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-[#375549] block">المقاس / الصيغة</label>
                    <input
                      type="text"
                      value={dDimensions}
                      onChange={(e) => setDDimensions(e.target.value)}
                      className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#375549] block">الملاحظات والتفاصيل</label>
                  <textarea
                    rows={3}
                    value={dDetails}
                    onChange={(e) => setDDetails(e.target.value)}
                    placeholder="اكتب النصوص والملاحظات المطلوب وضعها داخل التصميم..."
                    className="w-full glass-input rounded-xl p-3 text-sm resize-none"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-2xl bg-[#0b5d44] text-white font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#084c37] cursor-pointer"
            >
              <CheckCircle2 size={15} />
              <span>
                {requestKind === 'purchase'
                  ? 'رفع طلب المشتريات للخدمات المساندة'
                  : 'رفع طلب التصميم للمسؤول الإعلامي'}
              </span>
            </button>
          </form>

          {/* Live Tracking of Group's Support Requests (Clickable for WhatsApp send) */}
          {(groupPurchases.length > 0 || groupDesigns.length > 0) && (
            <div className="pt-4 border-t glass-divider space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-[#375549]">حالة طلبات المجموعة الحالية</h3>
                <span className="text-[11px] text-[#567165]">اضغط على الطلب لإرسال واتساب</span>
              </div>
              <div className="space-y-2">
                {groupPurchases.slice(0, 4).map((p) => {
                  const key = `pur:${p.id}`;
                  const isOpen = expandedItemKey === key;
                  return (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-white/65 border border-white overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedItemKey(isOpen ? null : key)}
                        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-right hover:bg-white/85 cursor-pointer"
                      >
                        <span className="font-bold text-[#0b261d] truncate">
                          مشتريات: {p.itemTitle}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`text-[11px] font-bold ${
                              p.status === 'delivered'
                                ? 'text-emerald-800'
                                : p.status === 'purchasing'
                                ? 'text-sky-800'
                                : p.status === 'rejected'
                                ? 'text-rose-700'
                                : 'text-amber-800'
                            }`}
                          >
                            {p.status === 'delivered'
                              ? 'تم التسليم ✓'
                              : p.status === 'purchasing'
                              ? 'جاري الشراء'
                              : p.status === 'rejected'
                              ? 'تم الرد / مرفوض'
                              : 'قيد المراجعة'}
                          </span>
                          <ChevronDown
                            size={14}
                            className={`text-[#4a695c] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </div>
                      </button>
                      {isOpen && (
                        <div className="px-3 pb-3 pt-2 border-t border-[#0b261d]/8 bg-emerald-500/5 space-y-2">
                          <p className="text-[11px] text-[#375549]">
                            الكمية: <strong className="tabular-nums">{p.quantity}</strong>
                            {p.estimatedCost > 0 && ` · التكلفة التقديرية: ${p.estimatedCost} ر.س`}
                            {p.notes && ` · ${p.notes}`}
                          </p>
                          {p.status === 'rejected' && p.reviewNote && (
                            <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-3 py-2 text-[11px] text-rose-900">
                              <strong className="block">ملاحظات مسؤول المشتريات عند رد الطلب:</strong>
                              <span>{p.reviewNote}</span>
                            </div>
                          )}
                          <div className="flex flex-col sm:flex-row gap-2">
                            <a
                              href={buildWhatsAppUrl(
                                SUPPORT_FINANCE_PHONE,
                                buildPurchaseWaMessage(p)
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 py-2 px-3 rounded-xl bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1.5 hover:bg-emerald-800"
                            >
                              <MessageCircle size={14} />
                              <span>إرسال الطلب كرسالة واتساب</span>
                            </a>
                            {p.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => {
                                  deletePurchaseRequest(p.id);
                                  setExpandedItemKey(null);
                                }}
                                className="py-2 px-3 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-800 font-bold inline-flex items-center justify-center gap-1.5 hover:bg-rose-500/20 cursor-pointer"
                              >
                                <Trash2 size={14} />
                                <span>التراجع عن الطلب</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {groupDesigns.slice(0, 4).map((d) => {
                  const key = `des:${d.id}`;
                  const isOpen = expandedItemKey === key;
                  return (
                    <div
                      key={d.id}
                      className="rounded-2xl bg-white/65 border border-white overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedItemKey(isOpen ? null : key)}
                        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-right hover:bg-white/85 cursor-pointer"
                      >
                        <span className="font-bold text-[#0b261d] truncate">تصميم: {d.title}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[11px] font-bold text-sky-800">
                            {d.status === 'completed'
                              ? 'مكتمل ✓'
                              : d.status === 'in_design'
                              ? 'تحت التصميم'
                              : 'جديد'}
                          </span>
                          <ChevronDown
                            size={14}
                            className={`text-[#4a695c] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </div>
                      </button>
                      {isOpen && (
                        <div className="px-3 pb-3 pt-2 border-t border-[#0b261d]/8 bg-emerald-500/5 space-y-2">
                          <p className="text-[11px] text-[#375549]">
                            {d.designType} ({d.dimensions})
                            {d.details && ` · ${d.details}`}
                          </p>
                          <a
                            href={buildWhatsAppUrl(
                              SUPPORT_FINANCE_PHONE,
                              buildDesignWaMessage(d)
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2 px-3 rounded-xl bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1.5 hover:bg-emerald-800"
                          >
                            <MessageCircle size={14} />
                            <span>إرسال الطلب كرسالة واتساب للمسؤول</span>
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

