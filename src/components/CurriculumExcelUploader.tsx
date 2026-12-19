import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import { CurriculumGoal, GroupFamilyId } from '../types/ghiras';
import {
  downloadCurriculumExcelTemplate,
  parseCurriculumExcelFile,
  ParsedCurriculumExcelResult,
} from '../utils/curriculumExcel';

const FAMILY_LABELS_SHORT: Record<GroupFamilyId, string> = {
  qabas: 'قبس',
  majd: 'مجد',
  basel: 'باسل',
  sumuw: 'سمو',
  tamayuz: 'تميز',
};

const FAMILY_ORDER: GroupFamilyId[] = ['qabas', 'majd', 'basel', 'sumuw', 'tamayuz'];

interface CurriculumExcelUploaderProps {
  mode: 'standalone' | 'wizard';
  currentGoals?: CurriculumGoal[];
  defaultBagName?: string;
  defaultFallbackFamily?: GroupFamilyId;
  /** Called in standalone mode when Admin clicks confirm import */
  onApplyStandalone?: (
    goals: CurriculumGoal[],
    importMode: 'replace' | 'append',
    bagName?: string
  ) => void;
  /** Called in wizard mode whenever parsed goals change or clear */
  onWizardParsedChange?: (goals: CurriculumGoal[], fileName: string) => void;
}

export const CurriculumExcelUploader: React.FC<CurriculumExcelUploaderProps> = ({
  mode,
  currentGoals,
  defaultBagName = '',
  defaultFallbackFamily = 'qabas',
  onApplyStandalone,
  onWizardParsedChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fallbackFamily, setFallbackFamily] = useState<GroupFamilyId>(defaultFallbackFamily);
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [bagName, setBagName] = useState(defaultBagName);
  const [fileName, setFileName] = useState('');
  const [parsing, setParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedCurriculumExcelResult | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    setErrorMsg(null);
    setFileName(file.name);
    try {
      const result = await parseCurriculumExcelFile(file, fallbackFamily);
      setParsed(result);
      if (result.goals.length === 0) {
        setErrorMsg(result.warnings[0] || 'لم يتم العثور على أهداف داخل ملف الإكسل.');
        onWizardParsedChange?.([], file.name);
      } else {
        onWizardParsedChange?.(result.goals, file.name);
      }
    } catch {
      setErrorMsg('تعذّرت قراءة الملف. يرجى التأكد أنه ملف Excel (.xlsx / .xls) أو CSV صالح.');
      setParsed(null);
      onWizardParsedChange?.([], '');
    } finally {
      setParsing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleClear = () => {
    setParsed(null);
    setFileName('');
    setErrorMsg(null);
    onWizardParsedChange?.([], '');
  };

  const handleConfirmStandalone = () => {
    if (!parsed || parsed.goals.length === 0) return;
    onApplyStandalone?.(parsed.goals, importMode, bagName.trim() || undefined);
    handleClear();
  };

  return (
    <div className="rounded-2xl bg-white/70 border border-emerald-700/20 p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-emerald-900 font-display font-extrabold text-sm sm:text-base">
            <FileSpreadsheet size={18} className="text-emerald-700 shrink-0" />
            <span>رفع الحقيبة التربوية بصيغة إكسل (Excel / CSV)</span>
          </div>
          <p className="text-xs text-[#4a695c] leading-relaxed">
            يدعم الملف ورقة واحدة بعمود «الفئة» أو أوراقاً منفصلة بأسماء المراحل (قبس، مجد، باسل،
            سمو، تميز) مع الأعمدة: المجال، المعيار التربوي، الهدف الفرعي، المؤشرات التربوية.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => downloadCurriculumExcelTemplate(undefined, 'نموذج_حقيبة_غراس.xlsx')}
            className="min-h-[36px] px-3 py-1.5 rounded-xl glass-control text-xs font-bold text-emerald-900 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download size={14} />
            <span>تحميل نموذج إكسل</span>
          </button>

          {currentGoals && currentGoals.length > 0 && (
            <button
              type="button"
              onClick={() =>
                downloadCurriculumExcelTemplate(currentGoals, 'حقيبة_غراس_الحالية.xlsx')
              }
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-[#0b261d]/12 text-xs font-bold text-[#28473b] hover:bg-emerald-50/50 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Download size={14} />
              <span>تصدير الحالية</span>
            </button>
          )}
        </div>
      </div>

      {/* Fallback Family + Upload Trigger Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4 space-y-1">
          <label className="block text-[11px] font-bold text-[#375549]">
            الفئة الافتراضية (إذا لم يذكر الملف اسم الفئة)
          </label>
          <select
            value={fallbackFamily}
            onChange={(e) => setFallbackFamily(e.target.value as GroupFamilyId)}
            className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d]"
          >
            {FAMILY_ORDER.map((fam) => (
              <option key={fam} value={fam}>
                حقيبة {FAMILY_LABELS_SHORT[fam]}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-8">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={parsing}
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border-2 border-dashed border-emerald-700/40 bg-emerald-600/8 hover:bg-emerald-600/14 text-emerald-950 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Upload size={16} className="text-emerald-800 shrink-0" />
            <span>
              {parsing
                ? 'جاري قراءة وتحليل ملف الإكسل...'
                : fileName
                ? `تم اختيار: ${fileName} (انقر لتغيير الملف)`
                : 'اختر ملف إكسل (.xlsx / .xls / .csv) لرفع الحقيبة'}
            </span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/12 border border-rose-500/35 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-rose-900">
          <AlertTriangle size={15} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Parsed Live Preview */}
      {parsed && parsed.goals.length > 0 && (
        <div className="rounded-2xl bg-white/85 border border-emerald-700/25 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b glass-divider">
            <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-xs sm:text-sm">
              <CheckCircle2 size={17} className="text-emerald-700 shrink-0" />
              <span className="tabular-nums">
                تمت قراءة {parsed.goals.length} هدفاً تربوياً بنجاح من ({parsed.sheetsRead.join('، ')})
              </span>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="text-xs font-bold text-[#5b7569] hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
            >
              <X size={14} />
              <span>مسح الملف</span>
            </button>
          </div>

          {/* Family Counts Breakdown (Unboxed Metadata Strip) */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-[#28473b] tabular-nums">
            {FAMILY_ORDER.map((fam) => (
              <span key={fam}>
                {FAMILY_LABELS_SHORT[fam]}:{' '}
                <strong className="text-emerald-800">{parsed.summaryByFamily[fam]}</strong>
              </span>
            ))}
          </div>

          {/* Sample Preview Table (First 6 Goals) */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-right border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#0b261d]/10 text-[#4a695c] font-bold">
                  <th className="py-1.5 px-2">الفئة</th>
                  <th className="py-1.5 px-2">المجال</th>
                  <th className="py-1.5 px-2">المعيار</th>
                  <th className="py-1.5 px-2">الهدف الفرعي</th>
                  <th className="py-1.5 px-2 text-center">المؤشرات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0b261d]/6">
                {parsed.goals.slice(0, 6).map((g) => (
                  <tr key={g.id}>
                    <td className="py-1.5 px-2 font-extrabold text-emerald-900 whitespace-nowrap">
                      {FAMILY_LABELS_SHORT[g.familyId]}
                    </td>
                    <td className="py-1.5 px-2 text-[#28473b] whitespace-nowrap">{g.domain}</td>
                    <td className="py-1.5 px-2 text-[#4a695c] max-w-[160px] truncate">
                      {g.standard}
                    </td>
                    <td className="py-1.5 px-2 font-bold text-[#0b261d]">{g.title}</td>
                    <td className="py-1.5 px-2 text-center tabular-nums text-[#375549]">
                      {g.indicators.length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {parsed.goals.length > 6 && (
              <p className="text-[11px] font-bold text-[#5b7569] mt-1.5 tabular-nums">
                + {parsed.goals.length - 6} هدفاً إضافياً جاهزاً للاستيراد
              </p>
            )}
          </div>

          {/* Standalone Confirm Controls */}
          {mode === 'standalone' && (
            <div className="pt-3 border-t glass-divider space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#375549]">
                    مسمى الحقيبة التربوية للفصل (اختياري)
                  </label>
                  <input
                    type="text"
                    value={bagName}
                    onChange={(e) => setBagName(e.target.value)}
                    placeholder="مثال: حقيبة الفصل الثاني المحدثة"
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#375549]">
                    طريقة تطبيق الحقيبة
                  </label>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#0b261d]/10">
                    <button
                      type="button"
                      onClick={() => setImportMode('replace')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                        importMode === 'replace'
                          ? 'bg-[#0b5d44] text-white'
                          : 'text-[#375549] hover:bg-emerald-50'
                      }`}
                    >
                      استبدال حقيبة الفصل
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportMode('append')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                        importMode === 'append'
                          ? 'bg-[#0b5d44] text-white'
                          : 'text-[#375549] hover:bg-emerald-50'
                      }`}
                    >
                      إضافة للحقيبة الحالية
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleConfirmStandalone}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-xs sm:text-sm font-extrabold hover:bg-[#084c37] shadow-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 size={16} />
                  <span>
                    {importMode === 'replace'
                      ? `اعتماد الحقيبة الجديدة (${parsed.goals.length} هدفاً)`
                      : `إضافة ${parsed.goals.length} هدفاً للحقيبة`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
