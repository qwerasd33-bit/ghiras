import * as XLSX from 'xlsx';
import { CurriculumGoal, GroupFamilyId } from '../types/ghiras';

export interface ParsedCurriculumExcelResult {
  goals: CurriculumGoal[];
  summaryByFamily: Record<GroupFamilyId, number>;
  sheetsRead: string[];
  warnings: string[];
}

const FAMILY_ARABIC_NAMES: Record<GroupFamilyId, string> = {
  qabas: 'قبس',
  majd: 'مجد',
  basel: 'باسل',
  sumuw: 'سمو',
  tamayuz: 'تميز',
};

function normalizeArabicText(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '') // strip Arabic diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function detectFamilyIdFromText(raw: unknown): GroupFamilyId | null {
  const norm = normalizeArabicText(raw);
  if (!norm) return null;
  if (norm.includes('قبس') || norm.includes('qabas') || norm.includes('ثاني ابتدائي') || norm.includes('ثالث ابتدائي')) {
    return 'qabas';
  }
  if (norm.includes('مجد') || norm.includes('majd') || norm.includes('رابع') || norm.includes('خامس')) {
    return 'majd';
  }
  if (norm.includes('باسل') || norm.includes('basel') || norm.includes('سادس') || norm.includes('اولي متوسط') || norm.includes('اول متوسط')) {
    return 'basel';
  }
  if (norm.includes('سمو') || norm.includes('sumuw') || norm.includes('ثاني متوسط')) {
    return 'sumuw';
  }
  if (norm.includes('تميز') || norm.includes('tamayuz') || norm.includes('ثانوي')) {
    return 'tamayuz';
  }
  return null;
}

function splitIndicators(raw: string): string[] {
  return raw
    .split(/[\n\r;؛•●▪]+/)
    .map((part) => part.replace(/^[-–—*\d.)\s]+/, '').trim())
    .filter((part) => part.length > 0);
}

interface HeaderColumns {
  familyCol: number;
  domainCol: number;
  standardCol: number;
  titleCol: number;
  indicatorCols: number[];
}

function detectHeaderRowAndColumns(rows: unknown[][]): {
  headerRowIndex: number;
  cols: HeaderColumns;
} {
  for (let r = 0; r < Math.min(rows.length, 10); r += 1) {
    const row = rows[r] || [];
    let familyCol = -1;
    let domainCol = -1;
    let standardCol = -1;
    let titleCol = -1;
    const indicatorCols: number[] = [];

    row.forEach((cell, cIdx) => {
      const n = normalizeArabicText(cell);
      if (!n) return;
      if (
        familyCol === -1 &&
        (n.includes('الفئه') ||
          n.includes('المرحله') ||
          n.includes('المجموعه') ||
          n.includes('الحقيبه') ||
          n === 'فئه' ||
          n === 'مرحله' ||
          n.includes('family') ||
          n.includes('group') ||
          n.includes('stage'))
      ) {
        familyCol = cIdx;
      } else if (
        domainCol === -1 &&
        (n.includes('المجال') || n === 'مجال' || n.includes('المحور') || n.includes('domain'))
      ) {
        domainCol = cIdx;
      } else if (
        standardCol === -1 &&
        (n.includes('المعيار') || n === 'معيار' || n.includes('standard'))
      ) {
        standardCol = cIdx;
      } else if (
        titleCol === -1 &&
        (n.includes('الهدف') ||
          n === 'هدف' ||
          n.includes('القيمه') ||
          n.includes('العنوان') ||
          n.includes('الموضوع') ||
          n.includes('goal') ||
          n.includes('title'))
      ) {
        titleCol = cIdx;
      } else if (
        n.includes('المؤشر') ||
        n.includes('مؤشر') ||
        n.includes('indicator') ||
        n.includes('التطبيق') ||
        n.includes('النواتج')
      ) {
        indicatorCols.push(cIdx);
      }
    });

    if (titleCol !== -1 || domainCol !== -1 || standardCol !== -1) {
      return {
        headerRowIndex: r,
        cols: { familyCol, domainCol, standardCol, titleCol, indicatorCols },
      };
    }
  }

  // Fallback positional layout when file has no recognizable header row:
  // If 5+ cols: [family, domain, standard, title, indicators]
  // If 4 cols: [domain, standard, title, indicators]
  // If 3 cols: [domain, standard, title]
  // If 2 cols: [domain, title]
  // If 1 col: [title]
  const sampleWidth = Math.max(...rows.slice(0, 5).map((r) => r?.length || 0), 1);
  if (sampleWidth >= 5) {
    return {
      headerRowIndex: -1,
      cols: { familyCol: 0, domainCol: 1, standardCol: 2, titleCol: 3, indicatorCols: [4] },
    };
  }
  if (sampleWidth === 4) {
    return {
      headerRowIndex: -1,
      cols: { familyCol: -1, domainCol: 0, standardCol: 1, titleCol: 2, indicatorCols: [3] },
    };
  }
  if (sampleWidth === 3) {
    return {
      headerRowIndex: -1,
      cols: { familyCol: -1, domainCol: 0, standardCol: 1, titleCol: 2, indicatorCols: [] },
    };
  }
  if (sampleWidth === 2) {
    return {
      headerRowIndex: -1,
      cols: { familyCol: -1, domainCol: 0, standardCol: -1, titleCol: 1, indicatorCols: [] },
    };
  }
  return {
    headerRowIndex: -1,
    cols: { familyCol: -1, domainCol: -1, standardCol: -1, titleCol: 0, indicatorCols: [] },
  };
}

export async function parseCurriculumExcelFile(
  file: File,
  fallbackFamily: GroupFamilyId = 'qabas'
): Promise<ParsedCurriculumExcelResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  const goals: CurriculumGoal[] = [];
  const summaryByFamily: Record<GroupFamilyId, number> = {
    qabas: 0,
    majd: 0,
    basel: 0,
    sumuw: 0,
    tamayuz: 0,
  };
  const sheetsRead: string[] = [];
  const warnings: string[] = [];
  const stamp = Date.now();
  let counter = 0;

  workbook.SheetNames.forEach((sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) return;
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });
    if (rows.length === 0) return;

    sheetsRead.push(sheetName);
    const sheetFamily = detectFamilyIdFromText(sheetName);
    const { headerRowIndex, cols } = detectHeaderRowAndColumns(rows);

    let lastFamily: GroupFamilyId = sheetFamily ?? fallbackFamily;
    let lastDomain = 'الأخلاقي';
    let lastStandard = 'معيار تربوي عام';

    for (let r = headerRowIndex + 1; r < rows.length; r += 1) {
      const row = rows[r] || [];
      const rowValues = row.map((v) => String(v ?? '').trim());
      if (rowValues.every((v) => !v)) continue;

      const rawFamily = cols.familyCol >= 0 ? rowValues[cols.familyCol] : '';
      const rawDomain = cols.domainCol >= 0 ? rowValues[cols.domainCol] : '';
      const rawStandard = cols.standardCol >= 0 ? rowValues[cols.standardCol] : '';
      const rawTitle = cols.titleCol >= 0 ? rowValues[cols.titleCol] : '';

      const detectedRowFamily = detectFamilyIdFromText(rawFamily);
      if (detectedRowFamily) {
        lastFamily = detectedRowFamily;
      } else if (sheetFamily) {
        lastFamily = sheetFamily;
      }

      if (rawDomain) lastDomain = rawDomain;
      if (rawStandard) lastStandard = rawStandard;

      // Collect indicators from all indicator columns
      const indicators: string[] = [];
      cols.indicatorCols.forEach((ci) => {
        const val = rowValues[ci];
        if (val) {
          indicators.push(...splitIndicators(val));
        }
      });

      // Handle case where a row ONLY adds another indicator under the previous goal (merged-title Excel style)
      if (!rawTitle && indicators.length > 0 && goals.length > 0) {
        const prevGoal = goals[goals.length - 1];
        if (prevGoal.familyId === lastFamily) {
          prevGoal.indicators.push(...indicators);
        }
        continue;
      }

      if (!rawTitle) continue;

      // Skip repeated header rows inside sheets
      const titleNorm = normalizeArabicText(rawTitle);
      if (titleNorm === 'الهدف' || titleNorm === 'الهدف الفرعي' || titleNorm === 'العنوان') {
        continue;
      }

      counter += 1;
      goals.push({
        id: `goal-xlsx-${lastFamily}-${stamp}-${counter}`,
        familyId: lastFamily,
        domain: lastDomain || 'الأخلاقي',
        standard: lastStandard || 'معيار تربوي عام',
        title: rawTitle,
        indicators: indicators.length > 0 ? indicators : [rawTitle],
      });
      summaryByFamily[lastFamily] += 1;
    }
  });

  if (goals.length === 0) {
    warnings.push(
      'لم يتم العثور على أهداف قابلة للاستيراد في الملف. تأكد من وجود عمود «الهدف الفرعي» أو حمّل نموذج الإكسل الجاهز.'
    );
  }

  return { goals, summaryByFamily, sheetsRead, warnings };
}

export function downloadCurriculumExcelTemplate(
  goalsToExport?: CurriculumGoal[],
  fileName = 'نموذج_حقيبة_غراس_التربوية.xlsx'
): void {
  const rows =
    goalsToExport && goalsToExport.length > 0
      ? goalsToExport.map((g) => ({
          الفئة: FAMILY_ARABIC_NAMES[g.familyId] ?? 'قبس',
          المجال: g.domain,
          'المعيار التربوي': g.standard,
          'الهدف الفرعي': g.title,
          'المؤشرات التربوية': g.indicators.join('\n'),
        }))
      : [
          {
            الفئة: 'قبس',
            المجال: 'الأخلاقي',
            'المعيار التربوي': 'يتحلى بالصدق والأمانة',
            'الهدف الفرعي': 'يمارس خلق الصدق في أقواله وأفعاله اليومية',
            'المؤشرات التربوية':
              'يذكر قصة نبوية عن الصدق\nيلتزم بالصدق مع والديه ومعلميه\nيعتذر بصدق عند الخطأ',
          },
          {
            الفئة: 'مجد',
            المجال: 'العقلي',
            'المعيار التربوي': 'يمتلك مهارات التفكير وحل المشكلات',
            'الهدف الفرعي': 'يتدرّب على التخطيط وتنظيم الوقت الدراسي',
            'المؤشرات التربوية':
              'يرتب أولوياته اليومية بوضوح\nينجز واجباته قبل وقت اللعب\nيقيّم إنجازه الأسبوعي',
          },
          {
            الفئة: 'باسل',
            المجال: 'الاجتماعي',
            'المعيار التربوي': 'يتواصل بإيجابية وروح فريق',
            'الهدف الفرعي': 'يبادر بالعمل الجماعي وتحمل المسؤولية',
            'المؤشرات التربوية':
              'يتعاون مع زملائه لإنجاز مهمة مشتركة\nيحترم أدوار الآخرين في الفريق',
          },
          {
            الفئة: 'سمو',
            المجال: 'الإيماني',
            'المعيار التربوي': 'يحافظ على العبادات والشعائر',
            'الهدف الفرعي': 'يستشعر أثر الخشوع والمحافظة على الصلاة في حياته',
            'المؤشرات التربوية':
              'يبادر إلى الصلاة فور الأذان\nيحافظ على أذكار الصباح والمساء',
          },
          {
            الفئة: 'تميز',
            المجال: 'القيادي',
            'المعيار التربوي': 'يصنع الأثر والمبادرة المجتمعية',
            'الهدف الفرعي': 'يصمم وينفذ مبادرة تطوعية تخدم البيئة المحيطة',
            'المؤشرات التربوية':
              'يحدد احتياجاً حقيقياً في محيطه\nيضع خطة تنفيذية واضحة مع فريقه\nيقيس أثر المبادرة بعد تنفيذها',
          },
        ];

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 14 },
    { wch: 18 },
    { wch: 32 },
    { wch: 42 },
    { wch: 52 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'حقيبة الفصل التربوية');
  XLSX.writeFile(workbook, fileName);
}
