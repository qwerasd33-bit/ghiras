import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardList,
  Compass,
  Eye,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  PlaySquare,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import {
  GroupId,
  GroupProgram,
  GroupProgramItem,
  GroupProgramTargetMode,
  GroupProgramType,
} from '../types/ghiras';
import {
  getSafeYouTubeEmbedUrl,
  getSafeYouTubeExternalUrl,
} from '../utils/mediaEmbeds';
import { SupervisorProgramQuestionsTab } from './SupervisorProgramQuestionsTab';

interface SupervisorProgramsTabProps {
  groupId: GroupId;
  supervisorName: string;
}

const PROGRAM_TYPE_META: Record<
  GroupProgramType,
  {
    label: string;
    shortDesc: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    tone: string;
  }
> = {
  reading: {
    label: 'برنامج قراءة ومطالعة',
    shortDesc: 'تقسيم صفحات أو ملفات قراءة على الأسابيع يقرأها الطالب ويوثق إنجازه',
    icon: BookOpen,
    tone: 'bg-emerald-600/12 text-emerald-900 border-emerald-600/25',
  },
  photo_tasks: {
    label: 'مهام بتوثيق صورة',
    shortDesc: 'مهام عملية ينفذها الطالب ويرفع صورة توثيق لإنجازها وكسب النقاط',
    icon: Camera,
    tone: 'bg-amber-500/15 text-amber-900 border-amber-500/30',
  },
  habits: {
    label: 'فيديو يوتيوب وأسئلة',
    shortDesc: 'مهمة عبارة عن مقطع فيديو يوتيوب يشاهده الطالب ويجيب عن أسئلته لكسب النقاط',
    icon: PlaySquare,
    tone: 'bg-rose-500/12 text-rose-900 border-rose-500/25',
  },
  research: {
    label: 'بحث ومبادرة ومشروع',
    shortDesc: 'تكليف بكتابة فائدة أو تلخيص أو تنفيذ مبادرة مع إمكانية إرفاق صورة',
    icon: Compass,
    tone: 'bg-violet-500/12 text-violet-900 border-violet-500/25',
  },
  custom_tasks: {
    label: 'مهام وتحديات شاملة',
    shortDesc: 'تصميم برنامج مخصص بجمع المهام والقراءة والصور والأسئلة معاً',
    icon: Layers,
    tone: 'bg-teal-600/12 text-teal-900 border-teal-600/25',
  },
};

interface DraftItem {
  id: string;
  title: string;
  weekNumber: number;
  description: string;
  youtubeUrl?: string;
  pageAttachmentDataUrl?: string;
  pageAttachmentName?: string;
  readingQuestions: string[];
  requirePhotoProof: boolean;
  requireTextResponse: boolean;
  points: number;
}

function readAndCompressFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_error'));
    reader.onload = () => {
      const result = String(reader.result || '');
      if (!file.type.startsWith('image/')) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function createEmptyItem(type: GroupProgramType, index: number): DraftItem {
  return {
    id: `item-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 5)}`,
    title:
      type === 'reading'
        ? `ورد القراءة — الأسبوع ${index}`
        : type === 'habits'
        ? `مشاهدة مقطع فيديو — المهمة ${index}`
        : '',
    weekNumber: index,
    description: '',
    youtubeUrl: '',
    readingQuestions: type === 'habits' ? [''] : [],
    requirePhotoProof: type === 'photo_tasks',
    requireTextResponse: type === 'research',
    points: 15,
  };
}

export const SupervisorProgramsTab: React.FC<SupervisorProgramsTabProps> = ({
  groupId,
  supervisorName,
}) => {
  const {
    students,
    subGroups,
    groupPrograms,
    addGroupProgram,
    appendGroupProgramItem,
    deleteGroupProgramItem,
    deleteGroupProgram,
    programSubmissions,
    programQuestions,
    notify,
  } = useGhiras();

  const groupName = GROUP_MAP[groupId].name;

  const [subTab, setSubTab] = useState<'programs' | 'questions'>('programs');

  const myPrograms = useMemo(
    () => groupPrograms.filter((p) => p.groupId === groupId),
    [groupPrograms, groupId]
  );

  const myQuestionsCount = useMemo(
    () => programQuestions.filter((q) => q.groupId === groupId).length,
    [programQuestions, groupId]
  );

  const groupStudents = useMemo(
    () => students.filter((s) => s.groupId === groupId),
    [students, groupId]
  );

  const groupSubTeams = useMemo(
    () => subGroups.filter((sg) => sg.groupId === groupId),
    [subGroups, groupId]
  );

  // Builder State
  const [progType, setProgType] = useState<GroupProgramType>('reading');
  const [progTitle, setProgTitle] = useState('');
  const [progDesc, setProgDesc] = useState('');
  const [targetMode, setTargetMode] = useState<GroupProgramTargetMode>('all');
  const [targetSubGroupIds, setTargetSubGroupIds] = useState<string[]>([]);
  const [targetStudentIds, setTargetStudentIds] = useState<string[]>([]);
  const [draftItems, setDraftItems] = useState<DraftItem[]>([
    createEmptyItem('reading', 1),
    createEmptyItem('reading', 2),
  ]);

  // Inspection State
  const [expandedProgramId, setExpandedProgramId] = useState<string | null>(null);
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);

  // Post-publish Append Week/Task Form State
  const [appendTargetProgId, setAppendTargetProgId] = useState<string | null>(null);
  const [appendTitle, setAppendTitle] = useState('');
  const [appendWeek, setAppendWeek] = useState<number>(1);
  const [appendDesc, setAppendDesc] = useState('');
  const [appendYoutubeUrl, setAppendYoutubeUrl] = useState('');
  const [appendPoints, setAppendPoints] = useState<number>(15);
  const [appendRequirePhoto, setAppendRequirePhoto] = useState(false);
  const [appendRequireText, setAppendRequireText] = useState(false);
  const [appendAttachmentDataUrl, setAppendAttachmentDataUrl] = useState<string | undefined>();
  const [appendAttachmentName, setAppendAttachmentName] = useState<string | undefined>();
  const [appendReadingQuestions, setAppendReadingQuestions] = useState<string[]>([]);

  const handleSelectType = (nextType: GroupProgramType) => {
    setProgType(nextType);
    setDraftItems([createEmptyItem(nextType, 1), createEmptyItem(nextType, 2)]);
  };

  const applyQuickTemplate = (preset: 'reading' | 'photo' | 'habits') => {
    if (preset === 'reading') {
      setProgType('reading');
      setProgTitle('برنامج القراءة الأسبوعي للمجموعة');
      setProgDesc('قراءة الصفحات المرفقة كل أسبوع وتدوين فائدة واحدة منها.');
      setDraftItems([
        {
          id: `tpl-r-1-${Date.now()}`,
          title: 'الأسبوع ١: القصة الأولى (صفحة ١ – ٥)',
          weekNumber: 1,
          description: 'اقرأ الصفحات المرفقة بهدوء ثم أجب عن أسئلة الورد.',
          readingQuestions: ['ما الفكرة الرئيسية التي تعلمتها من القصة؟'],
          requirePhotoProof: false,
          requireTextResponse: true,
          points: 20,
        },
        {
          id: `tpl-r-2-${Date.now()}`,
          title: 'الأسبوع ٢: القصة الثانية (صفحة ٦ – ١٠)',
          weekNumber: 2,
          description: 'استخرج موقفاً عملياً واحداً أعجبك من القراءة.',
          readingQuestions: ['اذكر موقفاً عملياً يمكن تطبيقه في يومك.'],
          requirePhotoProof: false,
          requireTextResponse: true,
          points: 20,
        },
        {
          id: `tpl-r-3-${Date.now()}`,
          title: 'الأسبوع ٣: القصة الثالثة (صفحة ١١ – ١٥)',
          weekNumber: 3,
          description: 'شارك أسرتك فائدة من ورد هذا الأسبوع.',
          readingQuestions: [],
          requirePhotoProof: false,
          requireTextResponse: true,
          points: 20,
        },
      ]);
    } else if (preset === 'photo') {
      setProgType('photo_tasks');
      setProgTitle('تحدي المهام العملية بالتوثيق');
      setProgDesc('نفّذ المهام اليومية ووثّق إنجازك بصورة واضحة لتحصل على النقاط.');
      setDraftItems([
        {
          id: `tpl-p-1-${Date.now()}`,
          title: 'ترتيب الغرفة والمكتب الشخصي',
          weekNumber: 1,
          description: 'التقط صورة لمكتبك أو غرفتك بعد الترتيب.',
          readingQuestions: [],
          requirePhotoProof: true,
          requireTextResponse: false,
          points: 20,
        },
        {
          id: `tpl-p-2-${Date.now()}`,
          title: 'تجهيز ركن الصلاة أو المصحف في المنزل',
          weekNumber: 2,
          description: 'وثّق بصورة ترتيب مصحفك وسجادة الصلاة.',
          readingQuestions: [],
          requirePhotoProof: true,
          requireTextResponse: false,
          points: 20,
        },
      ]);
    } else {
      setProgType('habits');
      setProgTitle('سلسلة مقاطع فيديو تربوية وأسئلة');
      setProgDesc('شاهد مقطع الفيديو المرفق ثم أجب عن الأسئلة لإتمام المهمة وكسب النقاط.');
      setDraftItems([
        {
          id: `tpl-v-1-${Date.now()}`,
          title: 'المقطع الأول: قيمة الصدق وأثرها في الحياة',
          weekNumber: 1,
          description: 'شاهد المقطع بتركيز ثم أجب عن الأسئلة التالية.',
          youtubeUrl: '',
          readingQuestions: ['ما أبرز موقف أو فائدة أعجبتك في المقطع؟'],
          requirePhotoProof: false,
          requireTextResponse: false,
          points: 20,
        },
        {
          id: `tpl-v-2-${Date.now()}`,
          title: 'المقطع الثاني: مهارة التعاون وروح الفريق',
          weekNumber: 2,
          description: 'شاهد المقطع وأجب عن السؤالين للتأكيد.',
          youtubeUrl: '',
          readingQuestions: ['كيف يمكنك تطبيق ما شاهدته مع مجموعتك؟'],
          requirePhotoProof: false,
          requireTextResponse: false,
          points: 20,
        },
      ]);
    }
  };

  const handleAttachPage = async (itemId: string, file?: File | null) => {
    if (!file) return;
    try {
      const dataUrl = await readAndCompressFile(file);
      setDraftItems((prev) =>
        prev.map((it) =>
          it.id === itemId
            ? { ...it, pageAttachmentDataUrl: dataUrl, pageAttachmentName: file.name }
            : it
        )
      );
      notify(`تم إرفاق "${file.name}" للخطوة بنجاح.`);
    } catch {
      notify('تعذّر قراءة الملف المرفق، يرجى تجربة صورة أو ملف PDF أصغر.', 'amber');
    }
  };

  const getTargetedStudents = (prog: GroupProgram) => {
    const mode = prog.targetMode ?? 'all';
    if (mode === 'students') {
      const idSet = new Set(prog.targetStudentIds ?? []);
      return groupStudents.filter((s) => idSet.has(s.id));
    }
    if (mode === 'subgroups') {
      const teamSet = new Set(prog.targetSubGroupIds ?? []);
      const studentSet = new Set<string>();
      groupSubTeams.forEach((sg) => {
        if (teamSet.has(sg.id)) {
          sg.studentIds.forEach((sid) => studentSet.add(sid));
        }
      });
      return groupStudents.filter((s) => studentSet.has(s.id));
    }
    return groupStudents;
  };

  const handleCreateProgram = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = progTitle.trim();
    const validItems: GroupProgramItem[] = draftItems
      .filter((it) => it.title.trim().length > 0)
      .map((it) => ({
        id: it.id,
        title: it.title.trim(),
        weekNumber:
          progType === 'reading' || progType === 'habits'
            ? Math.max(1, it.weekNumber || 1)
            : it.weekNumber,
        description: it.description.trim() || undefined,
        youtubeUrl: progType === 'habits' ? it.youtubeUrl?.trim() || undefined : undefined,
        pageAttachmentDataUrl: it.pageAttachmentDataUrl,
        pageAttachmentName: it.pageAttachmentName,
        readingQuestions:
          progType === 'reading' || progType === 'habits'
            ? it.readingQuestions.map((q) => q.trim()).filter(Boolean)
            : undefined,
        requirePhotoProof: it.requirePhotoProof,
        requireTextResponse: it.requireTextResponse,
        points: Math.max(5, Number(it.points) || 15),
      }));

    if (!cleanTitle || validItems.length === 0) {
      notify('يرجى إدخال عنوان البرنامج وخطوة واحدة على الأقل.', 'amber');
      return;
    }

    if (targetMode === 'subgroups' && targetSubGroupIds.length === 0) {
      notify('يرجى اختيار مجموعة داخلية واحدة على الأقل لتكليف البرنامج.', 'amber');
      return;
    }
    if (targetMode === 'students' && targetStudentIds.length === 0) {
      notify('يرجى اختيار طالب واحد على الأقل لتكليف البرنامج.', 'amber');
      return;
    }

    addGroupProgram({
      groupId,
      title: cleanTitle,
      type: progType,
      description: progDesc.trim() || PROGRAM_TYPE_META[progType].shortDesc,
      createdBy: supervisorName,
      targetMode,
      targetSubGroupIds: targetMode === 'subgroups' ? targetSubGroupIds : undefined,
      targetStudentIds: targetMode === 'students' ? targetStudentIds : undefined,
      items: validItems,
    });

    setProgTitle('');
    setProgDesc('');
    setTargetMode('all');
    setTargetSubGroupIds([]);
    setTargetStudentIds([]);
    setDraftItems([createEmptyItem(progType, 1), createEmptyItem(progType, 2)]);
  };

  const openAppendForm = (prog: GroupProgram) => {
    const nextWeek =
      Math.max(0, ...prog.items.map((it) => it.weekNumber ?? 0), prog.items.length) + 1;
    setAppendTargetProgId(prog.id);
    setAppendWeek(nextWeek);
    setAppendTitle(
      prog.type === 'reading'
        ? `ورد القراءة — الأسبوع ${nextWeek}`
        : prog.type === 'habits'
        ? `مقطع فيديو — المهمة ${nextWeek}`
        : ''
    );
    setAppendDesc('');
    setAppendYoutubeUrl('');
    setAppendPoints(15);
    setAppendRequirePhoto(prog.type === 'photo_tasks');
    setAppendRequireText(prog.type === 'research');
    setAppendAttachmentDataUrl(undefined);
    setAppendAttachmentName(undefined);
    setAppendReadingQuestions(prog.type === 'reading' || prog.type === 'habits' ? [''] : []);
  };

  const handleAttachAppendFile = async (file?: File | null) => {
    if (!file) return;
    try {
      const dataUrl = await readAndCompressFile(file);
      setAppendAttachmentDataUrl(dataUrl);
      setAppendAttachmentName(file.name);
      notify(`تم إرفاق "${file.name}" بنجاح.`);
    } catch {
      notify('تعذّر قراءة الملف المرفق.', 'amber');
    }
  };

  const handleSaveAppendItem = (prog: GroupProgram) => {
    if (!appendTitle.trim()) {
      notify('يرجى كتابة عنوان الأسبوع أو المهمة الإضافية.', 'amber');
      return;
    }
    appendGroupProgramItem(prog.id, {
      title: appendTitle.trim(),
      weekNumber: Math.max(1, Number(appendWeek) || prog.items.length + 1),
      description: appendDesc.trim() || undefined,
      youtubeUrl: prog.type === 'habits' ? appendYoutubeUrl.trim() || undefined : undefined,
      pageAttachmentDataUrl: appendAttachmentDataUrl,
      pageAttachmentName: appendAttachmentName,
      readingQuestions:
        prog.type === 'reading' || prog.type === 'habits'
          ? appendReadingQuestions.map((q) => q.trim()).filter(Boolean)
          : undefined,
      requirePhotoProof: appendRequirePhoto,
      requireTextResponse: appendRequireText,
      points: Math.max(5, Number(appendPoints) || 15),
    });
    setAppendTargetProgId(null);
    setAppendTitle('');
    setAppendDesc('');
    setAppendYoutubeUrl('');
    setAppendReadingQuestions([]);
    setAppendAttachmentDataUrl(undefined);
    setAppendAttachmentName(undefined);
  };

  const countProgramSubmissions = (prog: GroupProgram) => {
    const targeted = getTargetedStudents(prog);
    let done = 0;
    const totalPossible = Math.max(1, targeted.length * prog.items.length);
    targeted.forEach((st) => {
      prog.items.forEach((it) => {
        if (programSubmissions[`${st.id}:${prog.id}:${it.id}`]?.completed) {
          done += 1;
        }
      });
    });
    return { done, totalPossible, targetedCount: targeted.length };
  };

  return (
    <div className="space-y-6">
      {/* Segmented switcher: Interactive Programs vs Program Questions */}
      <div className="glass-panel rounded-2xl p-1.5 inline-flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSubTab('programs')}
          className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
            subTab === 'programs'
              ? 'bg-[#0b5d44] text-white shadow-sm'
              : 'text-[#28473b] hover:bg-white/75'
          }`}
        >
          <Sparkles size={16} />
          <span>البرامج والمهام التفاعلية ({myPrograms.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('questions')}
          className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
            subTab === 'questions'
              ? 'bg-[#0b5d44] text-white shadow-sm'
              : 'text-[#28473b] hover:bg-white/75'
          }`}
        >
          <HelpCircle size={16} />
          <span>أسئلة حول البرنامج ({myQuestionsCount})</span>
        </button>
      </div>

      {subTab === 'questions' ? (
        <SupervisorProgramQuestionsTab groupId={groupId} supervisorName={supervisorName} />
      ) : (
        <>
      {/* Program Builder Card */}
      <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
              <ClipboardList size={20} className="text-emerald-700" />
              إضافة برنامج تفاعلي لطلاب مجموعة {groupName}
            </h2>
            <p className="text-xs text-[#4a695c] mt-0.5">
              يظهر البرنامج فور نشره في بوابة كل طالب بمجموعتك ليقرأ الصفحات أو يوثّق مهامه بالصور ويكسب النقاط.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#4a695c] ml-1">قوالب سريعة:</span>
            <button
              type="button"
              onClick={() => applyQuickTemplate('reading')}
              className="px-3 py-1.5 rounded-xl bg-emerald-600/12 text-emerald-900 text-xs font-bold hover:bg-emerald-600/20 cursor-pointer"
            >
              قالب قراءة أسبوعي
            </button>
            <button
              type="button"
              onClick={() => applyQuickTemplate('photo')}
              className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-900 text-xs font-bold hover:bg-amber-500/25 cursor-pointer"
            >
              قالب مهام بالصور
            </button>
            <button
              type="button"
              onClick={() => applyQuickTemplate('habits')}
              className="px-3 py-1.5 rounded-xl bg-rose-500/12 text-rose-900 text-xs font-bold hover:bg-rose-500/20 cursor-pointer"
            >
              قالب فيديو يوتيوب وأسئلة
            </button>
          </div>
        </div>

        {/* Step 1: Select Program Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {(Object.keys(PROGRAM_TYPE_META) as GroupProgramType[]).map((t) => {
            const meta = PROGRAM_TYPE_META[t];
            const Icon = meta.icon;
            const active = progType === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => handleSelectType(t)}
                className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-[#0b5d44] text-white border-[#0b5d44] shadow-sm'
                    : 'bg-white/65 border-white/90 text-[#0b261d] hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon size={16} className={active ? 'text-amber-200' : 'text-emerald-700'} />
                  <span className="font-bold text-xs">{meta.label}</span>
                </div>
                <p
                  className={`text-[11px] leading-relaxed ${
                    active ? 'text-emerald-100' : 'text-[#567165]'
                  }`}
                >
                  {meta.shortDesc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Step 2: Program Details & Weekly/Task Steps */}
        <form onSubmit={handleCreateProgram} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#375549] mb-1">اسم البرنامج</label>
              <input
                type="text"
                value={progTitle}
                onChange={(e) => setProgTitle(e.target.value)}
                placeholder="مثال: برنامج القارئ المبدع / تحدي المهام العملية..."
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#375549] mb-1">
                وصف وتعليمات للطلاب
              </label>
              <input
                type="text"
                value={progDesc}
                onChange={(e) => setProgDesc(e.target.value)}
                placeholder="اشرح للطلاب كيفية المشاركة والاستفادة من البرنامج..."
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
              />
            </div>
          </div>

          {/* Target Assignment Picker (All / Internal Sub-Groups / Specific Students) */}
          <div className="rounded-2xl bg-white/60 border border-[#0b261d]/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#0b261d] inline-flex items-center gap-1.5">
                <Users size={15} className="text-emerald-700" />
                <span>تكليف البرنامج لمن؟</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'جميع طلاب المجموعة' },
                    { id: 'subgroups', label: 'مجموعات داخلية محددة' },
                    { id: 'students', label: 'طلاب محددون' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTargetMode(opt.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      targetMode === opt.id
                        ? 'bg-[#0b5d44] text-white border-[#0b5d44]'
                        : 'bg-white text-[#375549] border-[#0b261d]/12 hover:bg-emerald-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {targetMode === 'subgroups' && (
              <div className="space-y-2">
                {groupSubTeams.length === 0 ? (
                  <p className="text-xs text-amber-900 bg-amber-500/12 border border-amber-500/25 rounded-xl px-3 py-2 font-bold">
                    لم تُنشئ فرقاً داخلية بعد. افتح تبويب «الفرق الداخلية» لإضافة فرق وتوزيع الطلاب عليها.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {groupSubTeams.map((sg) => {
                      const active = targetSubGroupIds.includes(sg.id);
                      return (
                        <button
                          key={sg.id}
                          type="button"
                          onClick={() =>
                            setTargetSubGroupIds((prev) =>
                              prev.includes(sg.id)
                                ? prev.filter((id) => id !== sg.id)
                                : [...prev, sg.id]
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                            active
                              ? 'text-white border-transparent shadow-xs'
                              : 'bg-white text-[#0b261d] border-[#0b261d]/15 hover:bg-white'
                          }`}
                          style={active ? { backgroundColor: sg.accentHex } : undefined}
                        >
                          {!active && (
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: sg.accentHex }}
                            />
                          )}
                          <span>
                            {sg.name} ({sg.studentIds.length})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {targetMode === 'students' && (
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pt-1">
                {groupStudents.map((st) => {
                  const active = targetStudentIds.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        setTargetStudentIds((prev) =>
                          prev.includes(st.id)
                            ? prev.filter((id) => id !== st.id)
                            : [...prev, st.id]
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#0b5d44] text-white border-[#0b5d44]'
                          : 'bg-white text-[#28473b] border-[#0b261d]/12 hover:bg-emerald-50'
                      }`}
                    >
                      {st.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Target Assignment Picker (All / Internal Sub-Groups / Specific Students) */}
          <div className="rounded-2xl bg-white/60 border border-[#0b261d]/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#0b261d] inline-flex items-center gap-1.5">
                <Users size={15} className="text-emerald-700" />
                <span>تكليف البرنامج لمن؟</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'جميع طلاب المجموعة' },
                    { id: 'subgroups', label: 'مجموعات داخلية محددة' },
                    { id: 'students', label: 'طلاب محددون' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTargetMode(opt.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      targetMode === opt.id
                        ? 'bg-[#0b5d44] text-white border-[#0b5d44]'
                        : 'bg-white text-[#375549] border-[#0b261d]/12 hover:bg-emerald-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {targetMode === 'subgroups' && (
              <div className="space-y-2">
                {groupSubTeams.length === 0 ? (
                  <p className="text-xs text-amber-900 bg-amber-500/12 border border-amber-500/25 rounded-xl px-3 py-2 font-bold">
                    لم تُنشئ فرقاً داخلية بعد. افتح تبويب «الفرق الداخلية» لإضافة فرق وتوزيع الطلاب عليها.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {groupSubTeams.map((sg) => {
                      const active = targetSubGroupIds.includes(sg.id);
                      return (
                        <button
                          key={sg.id}
                          type="button"
                          onClick={() =>
                            setTargetSubGroupIds((prev) =>
                              prev.includes(sg.id)
                                ? prev.filter((id) => id !== sg.id)
                                : [...prev, sg.id]
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                            active
                              ? 'text-white border-transparent shadow-xs'
                              : 'bg-white text-[#0b261d] border-[#0b261d]/15 hover:bg-white'
                          }`}
                          style={active ? { backgroundColor: sg.accentHex } : undefined}
                        >
                          {!active && (
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: sg.accentHex }}
                            />
                          )}
                          <span>
                            {sg.name} ({sg.studentIds.length})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {targetMode === 'students' && (
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pt-1">
                {groupStudents.map((st) => {
                  const active = targetStudentIds.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        setTargetStudentIds((prev) =>
                          prev.includes(st.id)
                            ? prev.filter((id) => id !== st.id)
                            : [...prev, st.id]
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#0b5d44] text-white border-[#0b5d44]'
                          : 'bg-white text-[#28473b] border-[#0b261d]/12 hover:bg-emerald-50'
                      }`}
                    >
                      {st.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0b261d]">
                {progType === 'reading'
                  ? `أسابيع وصفحات القراءة (${draftItems.length})`
                  : `مهام وخطوات البرنامج (${draftItems.length})`}
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraftItems((prev) => [...prev, createEmptyItem(progType, prev.length + 1)])
                }
                className="px-3 py-1.5 rounded-xl bg-emerald-700/12 text-emerald-900 text-xs font-extrabold inline-flex items-center gap-1 hover:bg-emerald-700/20 cursor-pointer"
              >
                <Plus size={14} />
                <span>{progType === 'reading' ? 'إضافة أسبوع قراءة' : 'إضافة مهمة جديدة'}</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {draftItems.map((it, idx) => (
                <div
                  key={it.id}
                  className="rounded-2xl bg-white/75 border border-white/95 p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                    {progType === 'reading' && (
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-[#4a695c] mb-0.5">
                          الأسبوع
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={it.weekNumber}
                          onChange={(e) =>
                            setDraftItems((prev) =>
                              prev.map((x) =>
                                x.id === it.id
                                  ? { ...x, weekNumber: Math.max(1, Number(e.target.value) || 1) }
                                  : x
                              )
                            )
                          }
                          className="w-full glass-input rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums text-center"
                        />
                      </div>
                    )}

                    <div className={progType === 'reading' ? 'md:col-span-6' : 'md:col-span-8'}>
                      <label className="block text-[10px] font-bold text-[#4a695c] mb-0.5">
                        {progType === 'reading'
                          ? `عنوان الورد / الصفحات (الخطوة ${idx + 1})`
                          : `عنوان المهمة ${idx + 1}`}
                      </label>
                      <input
                        type="text"
                        value={it.title}
                        onChange={(e) =>
                          setDraftItems((prev) =>
                            prev.map((x) => (x.id === it.id ? { ...x, title: e.target.value } : x))
                          )
                        }
                        placeholder={
                          progType === 'reading'
                            ? 'مثال: الأسبوع ١ — قراءة ص ١ إلى ص ٦'
                            : 'مثال: إمامة الأسرة أو مساعدة الوالدين...'
                        }
                        className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d]"
                        required
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-bold text-[#4a695c] mb-0.5">
                        النقاط عند الإنجاز
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={100}
                        step={5}
                        value={it.points}
                        onChange={(e) =>
                          setDraftItems((prev) =>
                            prev.map((x) =>
                              x.id === it.id ? { ...x, points: Number(e.target.value) || 15 } : x
                            )
                          )
                        }
                        className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold tabular-nums"
                      />
                    </div>

                    <div className="md:col-span-1 flex justify-end pt-3 md:pt-4">
                      {draftItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftItems((prev) => prev.filter((x) => x.id !== it.id))
                          }
                          aria-label="حذف الخطوة"
                          className="p-2 rounded-xl text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <div className="md:col-span-6">
                      <input
                        type="text"
                        value={it.description}
                        onChange={(e) =>
                          setDraftItems((prev) =>
                            prev.map((x) =>
                              x.id === it.id ? { ...x, description: e.target.value } : x
                            )
                          )
                        }
                        placeholder="شرح أو تعليمات مختصرة لهذه الخطوة (اختياري)..."
                        className="w-full glass-input rounded-xl px-3 py-1.5 text-xs text-[#0b261d]"
                      />
                    </div>

                    <div className="md:col-span-6 flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#28473b]">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={it.requirePhotoProof}
                          onChange={(e) =>
                            setDraftItems((prev) =>
                              prev.map((x) =>
                                x.id === it.id ? { ...x, requirePhotoProof: e.target.checked } : x
                              )
                            )
                          }
                          className="accent-amber-600 w-3.5 h-3.5"
                        />
                        <span>يتطلب صورة توثيق</span>
                      </label>

                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={it.requireTextResponse}
                          onChange={(e) =>
                            setDraftItems((prev) =>
                              prev.map((x) =>
                                x.id === it.id
                                  ? { ...x, requireTextResponse: e.target.checked }
                                  : x
                              )
                            )
                          }
                          className="accent-emerald-700 w-3.5 h-3.5"
                        />
                        <span>يتطلب كتابة فائدة/إجابة</span>
                      </label>

                      <label className="px-2.5 py-1 rounded-lg bg-emerald-600/12 text-emerald-900 hover:bg-emerald-600/20 inline-flex items-center gap-1 cursor-pointer">
                        <Upload size={12} />
                        <span>
                          {it.pageAttachmentName ? `مرفق: ${it.pageAttachmentName.slice(0, 14)}` : 'إرفاق صفحة/صورة قراءة'}
                        </span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={(e) => handleAttachPage(it.id, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>

                  {/* YouTube Video URL Input & Live Preview (for video quiz tasks) */}
                  {progType === 'habits' && (
                    <div className="rounded-xl bg-rose-500/6 border border-rose-500/20 p-3 space-y-2">
                      <label className="block text-[11px] font-extrabold text-rose-950">
                        رابط مقطع فيديو يوتيوب (YouTube)
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={it.youtubeUrl || ''}
                        onChange={(e) =>
                          setDraftItems((prev) =>
                            prev.map((x) =>
                              x.id === it.id ? { ...x, youtubeUrl: e.target.value } : x
                            )
                          )
                        }
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full glass-input rounded-lg px-3 py-2 text-xs text-[#0b261d] text-left"
                      />
                      {(() => {
                        const embedUrl = getSafeYouTubeEmbedUrl(it.youtubeUrl);
                        if (!embedUrl) return null;
                        return (
                          <div className="aspect-video max-w-md rounded-xl overflow-hidden border border-rose-500/25 bg-black/5">
                            <iframe
                              src={embedUrl}
                              title={`معاينة فيديو ${idx + 1}`}
                              className="w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Reading Wird or YouTube Video Questions */}
                  {(progType === 'reading' || progType === 'habits') && (
                    <div className="rounded-xl bg-emerald-600/6 border border-emerald-700/18 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-emerald-900 inline-flex items-center gap-1">
                          <HelpCircle size={13} />
                          <span>
                            {progType === 'habits'
                              ? 'أسئلة على مقطع الفيديو (يجيب عنها الطالب لإتمام المهمة)'
                              : 'أسئلة على ورد القراءة (اختياري — يجيب عنها الطالب)'}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftItems((prev) =>
                              prev.map((x) =>
                                x.id === it.id
                                  ? { ...x, readingQuestions: [...x.readingQuestions, ''] }
                                  : x
                              )
                            )
                          }
                          className="text-[11px] font-bold text-emerald-800 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <Plus size={12} />
                          إضافة سؤال
                        </button>
                      </div>
                      {it.readingQuestions.length > 0 && (
                        <div className="space-y-1.5">
                          {it.readingQuestions.map((qText, qIdx) => (
                            <div key={qIdx} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={qText}
                                onChange={(e) =>
                                  setDraftItems((prev) =>
                                    prev.map((x) =>
                                      x.id === it.id
                                        ? {
                                            ...x,
                                            readingQuestions: x.readingQuestions.map((oldQ, i) =>
                                              i === qIdx ? e.target.value : oldQ
                                            ),
                                          }
                                        : x
                                    )
                                  )
                                }
                                placeholder={
                                  progType === 'habits'
                                    ? `السؤال ${qIdx + 1} على مقطع الفيديو...`
                                    : `السؤال ${qIdx + 1} على ورد القراءة...`
                                }
                                className="flex-1 glass-input rounded-lg px-2.5 py-1.5 text-xs text-[#0b261d]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setDraftItems((prev) =>
                                    prev.map((x) =>
                                      x.id === it.id
                                        ? {
                                            ...x,
                                            readingQuestions: x.readingQuestions.filter(
                                              (_, i) => i !== qIdx
                                            ),
                                          }
                                        : x
                                    )
                                  )
                                }
                                aria-label="حذف السؤال"
                                className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                              >
                                <X size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[#0b5d44] text-white font-bold text-sm inline-flex items-center gap-2 hover:bg-[#084c37] cursor-pointer shadow-sm"
            >
              <Plus size={16} />
              <span>نشر البرنامج لطلاب مجموعة {groupName}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Active Published Group Programs + Student Submissions & Photo Proofs */}
      <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
              البرامج المنشورة لطلاب {groupName} ({myPrograms.length})
            </h3>
            <p className="text-xs text-[#4a695c] mt-0.5">
              اضغط «متابعة إنجازات الطلاب» لاستعراض توثيقات الطلاب والصور المرفوعة لكل مهمة.
            </p>
          </div>
        </div>

        {myPrograms.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white/45 border border-dashed border-[#0b261d]/15 text-center text-sm text-[#4a695c]">
            لم تُضف برامج خاصة لمجموعتك بعد. اختر نوع البرنامج أو استخدم أحد القوالب السريعة أعلاه للبدء.
          </div>
        ) : (
          <div className="space-y-4">
            {myPrograms.map((prog) => {
              const meta = PROGRAM_TYPE_META[prog.type];
              const Icon = meta.icon;
              const { done, totalPossible, targetedCount } = countProgramSubmissions(prog);
              const pct = Math.round((done / totalPossible) * 100);
              const isExpanded = expandedProgramId === prog.id;
              const targetLabel =
                prog.targetMode === 'subgroups'
                  ? `فرق داخلية: ${(prog.targetSubGroupIds ?? [])
                      .map((id) => groupSubTeams.find((sg) => sg.id === id)?.name)
                      .filter(Boolean)
                      .join('، ') || 'محددة'}`
                  : prog.targetMode === 'students'
                  ? `مكلّف لـ ${targetedCount} ${targetedCount === 1 ? 'طالب' : 'طلاب'}`
                  : 'جميع طلاب المجموعة';

              return (
                <article
                  key={prog.id}
                  className="rounded-2xl bg-white/75 border border-white/95 p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-extrabold inline-flex items-center gap-1 ${meta.tone}`}
                        >
                          <Icon size={12} />
                          {meta.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-700/10 border border-emerald-700/20 text-[11px] font-bold text-emerald-900 inline-flex items-center gap-1">
                          <Users size={11} />
                          {targetLabel}
                        </span>
                        <span className="text-[11px] text-[#567165]">
                          {prog.items.length} خطوات · أُضيف {prog.createdAt}
                        </span>
                      </div>
                      <h4 className="font-display font-extrabold text-lg text-[#0b261d]">
                        {prog.title}
                      </h4>
                      <p className="text-xs text-[#375549]">{prog.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          appendTargetProgId === prog.id
                            ? setAppendTargetProgId(null)
                            : openAppendForm(prog)
                        }
                        className="px-3 py-2 rounded-xl bg-amber-500/15 text-amber-950 border border-amber-500/30 text-xs font-extrabold inline-flex items-center gap-1 hover:bg-amber-500/25 cursor-pointer"
                      >
                        <Plus size={14} />
                        <span>
                          {prog.type === 'reading' ? 'إضافة أسبوع قراءة' : 'إضافة مهمة إضافية'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedProgramId(isExpanded ? null : prog.id)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-700/12 text-emerald-900 text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-emerald-700/20 cursor-pointer"
                      >
                        <Eye size={14} />
                        <span>{isExpanded ? 'إخفاء المتابعة' : 'متابعة إنجازات الطلاب'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteGroupProgram(prog.id)}
                        aria-label="حذف البرنامج"
                        className="p-2 rounded-xl text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Overall Group Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-[#375549] tabular-nums">
                      <span>نسبة إنجاز طلاب المجموعة</span>
                      <span>
                        {done} / {totalPossible} إنجاز ({pct}٪)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-emerald-950/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-emerald-600 to-teal-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Program Steps Pills */}
                  <div className="flex flex-wrap gap-2">
                    {prog.items.map((it) => (
                      <div
                        key={it.id}
                        className="px-3 py-1.5 rounded-xl bg-white/85 border border-[#0b261d]/10 text-xs flex items-center gap-2"
                      >
                        <span className="font-bold text-[#0b261d]">{it.title}</span>
                        <span className="text-emerald-800 font-extrabold tabular-nums">
                          +{it.points}
                        </span>
                        {it.youtubeUrl && getSafeYouTubeExternalUrl(it.youtubeUrl) && (
                          <a
                            href={getSafeYouTubeExternalUrl(it.youtubeUrl)!}
                            target="_blank"
                            rel="noreferrer"
                            title="فتح مقطع اليوتيوب"
                            className="inline-flex items-center text-rose-700 hover:text-rose-800"
                          >
                            <PlaySquare size={13} />
                          </a>
                        )}
                        {it.readingQuestions && it.readingQuestions.length > 0 && (
                          <span
                            title={`يحتوي ${it.readingQuestions.length} أسئلة`}
                            className="inline-flex items-center gap-0.5 text-emerald-700 font-bold"
                          >
                            <HelpCircle size={12} />
                            <span className="tabular-nums">{it.readingQuestions.length}</span>
                          </span>
                        )}
                        {it.requirePhotoProof && (
                          <span title="يتطلب صورة توثيق" className="inline-flex">
                            <Camera size={12} className="text-amber-700" />
                          </span>
                        )}
                        {it.pageAttachmentDataUrl && (
                          <span title="مرفق صفحة قراءة" className="inline-flex">
                            <FileText size={12} className="text-sky-700" />
                          </span>
                        )}
                        {prog.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteGroupProgramItem(prog.id, it.id)}
                            title="حذف هذه الخطوة"
                            className="text-rose-600/70 hover:text-rose-700 cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Inline Form: Append New Week or Task to Already Published Program */}
                  {appendTargetProgId === prog.id && (
                    <div className="rounded-2xl bg-amber-50/75 border border-amber-500/30 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h5 className="font-display font-bold text-sm text-amber-950">
                          {prog.type === 'reading'
                            ? 'إضافة أسبوع قراءة جديد للبرنامج المنشور'
                            : 'إضافة مهمة إضافية للبرنامج المنشور'}
                        </h5>
                        <button
                          type="button"
                          onClick={() => setAppendTargetProgId(null)}
                          className="text-[#5b7569] hover:text-[#0b261d] cursor-pointer"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                        {prog.type === 'reading' && (
                          <div className="md:col-span-2">
                            <label className="block text-[10px] font-bold text-[#4a695c] mb-0.5">
                              الأسبوع
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={30}
                              value={appendWeek}
                              onChange={(e) => setAppendWeek(Math.max(1, Number(e.target.value) || 1))}
                              className="w-full glass-input rounded-xl px-2.5 py-2 text-xs font-bold tabular-nums text-center"
                            />
                          </div>
                        )}
                        <div className={prog.type === 'reading' ? 'md:col-span-7' : 'md:col-span-9'}>
                          <label className="block text-[10px] font-bold text-[#4a695c] mb-0.5">
                            عنوان الخطوة الجديدة
                          </label>
                          <input
                            type="text"
                            value={appendTitle}
                            onChange={(e) => setAppendTitle(e.target.value)}
                            placeholder="اكتب عنوان الأسبوع أو المهمة الإضافية..."
                            className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold text-[#0b261d]"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-[10px] font-bold text-[#4a695c] mb-0.5">
                            النقاط
                          </label>
                          <input
                            type="number"
                            min={5}
                            max={100}
                            step={5}
                            value={appendPoints}
                            onChange={(e) => setAppendPoints(Number(e.target.value) || 15)}
                            className="w-full glass-input rounded-xl px-3 py-2 text-xs font-bold tabular-nums"
                          />
                        </div>
                      </div>

                      <input
                        type="text"
                        value={appendDesc}
                        onChange={(e) => setAppendDesc(e.target.value)}
                        placeholder="شرح أو تعليمات مختصرة (اختياري)..."
                        className="w-full glass-input rounded-xl px-3 py-1.5 text-xs text-[#0b261d]"
                      />

                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#28473b]">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={appendRequirePhoto}
                            onChange={(e) => setAppendRequirePhoto(e.target.checked)}
                            className="accent-amber-600 w-3.5 h-3.5"
                          />
                          <span>يتطلب صورة توثيق</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={appendRequireText}
                            onChange={(e) => setAppendRequireText(e.target.checked)}
                            className="accent-emerald-700 w-3.5 h-3.5"
                          />
                          <span>يتطلب كتابة فائدة/إجابة</span>
                        </label>
                        <label className="px-2.5 py-1 rounded-lg bg-emerald-600/12 text-emerald-900 hover:bg-emerald-600/20 inline-flex items-center gap-1 cursor-pointer">
                          <Upload size={12} />
                          <span>
                            {appendAttachmentName
                              ? `مرفق: ${appendAttachmentName.slice(0, 14)}`
                              : 'إرفاق صفحة/صورة'}
                          </span>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            className="hidden"
                            onChange={(e) => handleAttachAppendFile(e.target.files?.[0])}
                          />
                        </label>
                      </div>

                      {prog.type === 'habits' && (
                        <div className="rounded-xl bg-rose-500/8 border border-rose-500/20 p-3 space-y-1.5">
                          <label className="block text-[11px] font-extrabold text-rose-950">
                            رابط مقطع فيديو يوتيوب (YouTube)
                          </label>
                          <input
                            type="url"
                            dir="ltr"
                            value={appendYoutubeUrl}
                            onChange={(e) => setAppendYoutubeUrl(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full glass-input rounded-lg px-3 py-1.5 text-xs text-[#0b261d] text-left"
                          />
                        </div>
                      )}

                      {(prog.type === 'reading' || prog.type === 'habits') && (
                        <div className="rounded-xl bg-white/75 border border-emerald-700/18 p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold text-emerald-900">
                              {prog.type === 'habits'
                                ? 'أسئلة على مقطع الفيديو'
                                : 'أسئلة على ورد القراءة (اختياري)'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setAppendReadingQuestions((prev) => [...prev, ''])}
                              className="text-[11px] font-bold text-emerald-800 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                            >
                              <Plus size={12} />
                              إضافة سؤال
                            </button>
                          </div>
                          {appendReadingQuestions.map((qText, qIdx) => (
                            <div key={qIdx} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={qText}
                                onChange={(e) =>
                                  setAppendReadingQuestions((prev) =>
                                    prev.map((oldQ, i) => (i === qIdx ? e.target.value : oldQ))
                                  )
                                }
                                placeholder={
                                  prog.type === 'habits'
                                    ? `السؤال ${qIdx + 1} على مقطع الفيديو...`
                                    : `السؤال ${qIdx + 1} على ورد القراءة...`
                                }
                                className="flex-1 glass-input rounded-lg px-2.5 py-1.5 text-xs text-[#0b261d]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setAppendReadingQuestions((prev) =>
                                    prev.filter((_, i) => i !== qIdx)
                                  )
                                }
                                className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                              >
                                <X size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAppendTargetProgId(null)}
                          className="px-3.5 py-1.5 rounded-xl bg-white text-[#375549] text-xs font-bold cursor-pointer"
                        >
                          إلغاء
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveAppendItem(prog)}
                          className="px-4 py-1.5 rounded-xl bg-[#0b5d44] text-white text-xs font-extrabold hover:bg-[#084c37] cursor-pointer"
                        >
                          حفظ وإضافة للطلاب
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Expanded Student Submissions & Proof Photos */}
                  {isExpanded && (
                    <div className="pt-3 border-t glass-divider space-y-2.5">
                      <h5 className="text-xs font-extrabold text-[#375549]">
                        توثيقات طلاب مجموعة {groupName}
                      </h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pl-1">
                        {getTargetedStudents(prog).map((st) => {
                          const completedItems = prog.items.filter(
                            (it) => programSubmissions[`${st.id}:${prog.id}:${it.id}`]?.completed
                          );
                          return (
                            <div
                              key={st.id}
                              className="p-3 rounded-xl bg-white/80 border border-white/95 space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-[#0b261d]">{st.name}</span>
                                <span
                                  className={`font-extrabold tabular-nums ${
                                    completedItems.length === prog.items.length
                                      ? 'text-emerald-800'
                                      : 'text-[#567165]'
                                  }`}
                                >
                                  {completedItems.length}/{prog.items.length} مكتمل
                                </span>
                              </div>
                              {completedItems.length > 0 && (
                                <div className="space-y-1.5">
                                  {completedItems.map((it) => {
                                    const sub = programSubmissions[`${st.id}:${prog.id}:${it.id}`];
                                    return (
                                      <div
                                        key={it.id}
                                        className="p-2 rounded-lg bg-emerald-50/75 border border-emerald-600/20 flex items-start justify-between gap-2"
                                      >
                                        <div className="min-w-0 space-y-0.5">
                                          <span className="font-bold text-emerald-950 inline-flex items-center gap-1">
                                            <CheckCircle2 size={12} className="text-emerald-700" />
                                            {it.title}
                                          </span>
                                          {sub?.textResponse && (
                                            <p className="text-[11px] text-[#375549] leading-relaxed">
                                              «{sub.textResponse}»
                                            </p>
                                          )}
                                          {it.readingQuestions &&
                                            it.readingQuestions.length > 0 &&
                                            sub?.readingAnswers &&
                                            sub.readingAnswers.some(Boolean) && (
                                              <div className="pt-1 space-y-1">
                                                {it.readingQuestions.map((qText, qi) => (
                                                  <div
                                                    key={qi}
                                                    className="text-[11px] bg-white/75 rounded-md px-2 py-1 border border-emerald-700/15"
                                                  >
                                                    <span className="font-bold text-emerald-900 block">
                                                      س{qi + 1}: {qText}
                                                    </span>
                                                    <span className="text-[#28473b]">
                                                      {sub.readingAnswers?.[qi] || '—'}
                                                    </span>
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                        </div>
                                        {sub?.photoProofDataUrl && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setPreviewPhotoUrl(sub.photoProofDataUrl!)
                                            }
                                            className="w-11 h-11 rounded-lg overflow-hidden border border-emerald-600/30 shrink-0 cursor-pointer relative group"
                                            title="عرض صورة التوثيق"
                                          >
                                            <img
                                              src={sub.photoProofDataUrl}
                                              alt="صورة توثيق الطالب"
                                              className="w-full h-full object-cover"
                                            />
                                            <span className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                                              <ImageIcon size={13} />
                                            </span>
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Photo Proof Lightbox */}
      {previewPhotoUrl && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewPhotoUrl(null)}
        >
          <div
            className="glass-modal rounded-3xl max-w-xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-sm text-[#0b261d]">
                صورة توثيق إنجاز الطالب
              </span>
              <button
                type="button"
                onClick={() => setPreviewPhotoUrl(null)}
                className="w-8 h-8 rounded-xl glass-control flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={previewPhotoUrl}
              alt="توثيق الطالب"
              className="w-full max-h-[70vh] object-contain rounded-2xl bg-black/5"
            />
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
