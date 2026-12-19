import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ListChecks,
  MessageSquareText,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import { GroupId, ProgramQuestion, ProgramQuestionKind } from '../types/ghiras';

interface SupervisorProgramQuestionsTabProps {
  groupId: GroupId;
  supervisorName: string;
}

const POINTS_PRESETS = [5, 10, 15, 20, 25, 30];

export const SupervisorProgramQuestionsTab: React.FC<SupervisorProgramQuestionsTabProps> = ({
  groupId,
  supervisorName,
}) => {
  const {
    students,
    groupPrograms,
    activeWeek,
    semesterWeeks,
    getAgreedWeekValue,
    programQuestions,
    programQuestionAnswers,
    addProgramQuestion,
    deleteProgramQuestion,
    notify,
  } = useGhiras();

  const groupName = GROUP_MAP[groupId].name;
  const agreedValue = getAgreedWeekValue(groupId, activeWeek);

  const groupStudents = useMemo(
    () => students.filter((s) => s.groupId === groupId),
    [students, groupId]
  );

  const myPrograms = useMemo(
    () => groupPrograms.filter((p) => p.groupId === groupId),
    [groupPrograms, groupId]
  );

  const myQuestions = useMemo(
    () => programQuestions.filter((q) => q.groupId === groupId),
    [programQuestions, groupId]
  );

  // Composer state
  const [programTitle, setProgramTitle] = useState(agreedValue?.title ?? '');
  const [selectedProgramId, setSelectedProgramId] = useState<string>('');
  const [weekNumber, setWeekNumber] = useState<number>(activeWeek);
  const [kind, setKind] = useState<ProgramQuestionKind>('multiple_choice');
  const [prompt, setPrompt] = useState('');
  const [points, setPoints] = useState<number>(15);
  const [options, setOptions] = useState<string[]>(['', '', '']);
  const [correctOptionIndex, setCorrectOptionIndex] = useState<number>(0);

  // Expand & inline delete confirm
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAddOption = () => {
    if (options.length >= 4) return;
    setOptions((prev) => [...prev, '']);
  };

  const handleRemoveOption = (idx: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== idx));
    if (correctOptionIndex === idx) {
      setCorrectOptionIndex(0);
    } else if (correctOptionIndex > idx) {
      setCorrectOptionIndex((c) => Math.max(0, c - 1));
    }
  };

  const handlePickProgramTitle = (title: string, progId?: string) => {
    setProgramTitle(title);
    setSelectedProgramId(progId ?? '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanProgramTitle = programTitle.trim();
    const cleanPrompt = prompt.trim();

    if (!cleanProgramTitle) {
      notify('يرجى كتابة اسم البرنامج المرتبط بالسؤال.', 'amber');
      return;
    }
    if (!cleanPrompt) {
      notify('يرجى كتابة نص السؤال أولاً.', 'amber');
      return;
    }

    if (kind === 'multiple_choice') {
      const cleanedWithIdx = options
        .map((text, idx) => ({ text: text.trim(), isCorrect: idx === correctOptionIndex }))
        .filter((item) => item.text.length > 0);

      if (cleanedWithIdx.length < 2) {
        notify('يرجى إدخال خيارين على الأقل لسؤال الاختيار من متعدد.', 'amber');
        return;
      }

      const nextCorrectIdx = Math.max(
        0,
        cleanedWithIdx.findIndex((item) => item.isCorrect)
      );

      addProgramQuestion({
        groupId,
        programId: selectedProgramId || undefined,
        programTitle: cleanProgramTitle,
        weekNumber,
        prompt: cleanPrompt,
        kind: 'multiple_choice',
        options: cleanedWithIdx.map((item) => item.text),
        correctOptionIndex: nextCorrectIdx,
        points: Math.max(1, Math.min(200, Math.round(points || 15))),
        createdBy: supervisorName,
      });
    } else {
      addProgramQuestion({
        groupId,
        programId: selectedProgramId || undefined,
        programTitle: cleanProgramTitle,
        weekNumber,
        prompt: cleanPrompt,
        kind: 'open_text',
        points: Math.max(1, Math.min(200, Math.round(points || 15))),
        createdBy: supervisorName,
      });
    }

    setPrompt('');
    setOptions(['', '', '']);
    setCorrectOptionIndex(0);
  };

  const getQuestionStats = (question: ProgramQuestion) => {
    let answeredCorrectCount = 0;
    let totalAttemptsCount = 0;
    const rows = groupStudents
      .map((st) => {
        const ans = programQuestionAnswers[`${st.id}:${question.id}`];
        if (!ans) return null;
        totalAttemptsCount += 1;
        if (ans.isCorrect) answeredCorrectCount += 1;
        return { student: st, answer: ans };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    return { answeredCorrectCount, totalAttemptsCount, rows };
  };

  return (
    <div className="space-y-6">
      {/* Create Question Form */}
      <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b glass-divider">
          <div>
            <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
              <HelpCircle size={20} className="text-emerald-700" />
              <span>إضافة سؤال حول البرنامج لمجموعة {groupName}</span>
            </h2>
            <p className="text-xs text-[#4a695c] mt-0.5">
              يظهر السؤال مباشرة في بوابة طلاب مجموعتك؛ عند إجابة الطالب تُضاف له النقاط تلقائياً في رصيده وسجل النقاط.
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-600/10 border border-emerald-700/20 px-3 py-1.5 rounded-xl tabular-nums shrink-0">
            {myQuestions.length} {myQuestions.length === 1 ? 'سؤال منشور' : 'أسئلة منشورة'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Quick program title suggestions */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-6 space-y-1.5">
              <label className="text-xs font-bold text-[#28473b] block">
                اسم البرنامج أو اللقاء المرتبط بالسؤال
              </label>
              <input
                type="text"
                value={programTitle}
                onChange={(e) => {
                  setProgramTitle(e.target.value);
                  setSelectedProgramId('');
                }}
                placeholder="مثال: قيمة الأمانة أو اللقاء الحواري الأسبوعي"
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
              />
              {(agreedValue || myPrograms.length > 0) && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-[#537065]">اختيار سريع:</span>
                  {agreedValue && (
                    <button
                      type="button"
                      onClick={() => handlePickProgramTitle(agreedValue.title)}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-600/10 text-emerald-900 hover:bg-emerald-600/20 cursor-pointer"
                    >
                      قيمة الأسبوع: {agreedValue.title}
                    </button>
                  )}
                  {myPrograms.slice(0, 3).map((prog) => (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => handlePickProgramTitle(prog.title, prog.id)}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/75 border border-[#0b261d]/10 text-[#28473b] hover:bg-white cursor-pointer"
                    >
                      {prog.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-[#28473b] block">الأسبوع</label>
              <select
                value={weekNumber}
                onChange={(e) => setWeekNumber(Number(e.target.value))}
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d] tabular-nums"
              >
                {Array.from({ length: semesterWeeks }, (_, i) => i + 1).map((wk) => (
                  <option key={wk} value={wk}>
                    الأسبوع {wk}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-[#28473b] block">نقاط الإجابة</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={points}
                  onChange={(e) => setPoints(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d] tabular-nums"
                />
                <span className="text-xs font-bold text-[#4a695c] shrink-0">نقطة</span>
              </div>
              <div className="flex flex-wrap gap-1 pt-0.5">
                {POINTS_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPoints(preset)}
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-lg tabular-nums cursor-pointer transition-colors ${
                      points === preset
                        ? 'bg-[#0b5d44] text-white'
                        : 'bg-white/70 text-[#28473b] hover:bg-white'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Question Kind Segmented Toggle */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#28473b] block">نوع السؤال</label>
            <div className="inline-flex rounded-2xl p-1 bg-white/55 border border-white/80 gap-1">
              <button
                type="button"
                onClick={() => setKind('multiple_choice')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  kind === 'multiple_choice'
                    ? 'bg-[#0b5d44] text-white shadow-sm'
                    : 'text-[#28473b] hover:bg-white/70'
                }`}
              >
                <ListChecks size={15} />
                <span>اختيار من متعدد (تصحيح تلقائي)</span>
              </button>
              <button
                type="button"
                onClick={() => setKind('open_text')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  kind === 'open_text'
                    ? 'bg-[#0b5d44] text-white shadow-sm'
                    : 'text-[#28473b] hover:bg-white/70'
                }`}
              >
                <MessageSquareText size={15} />
                <span>إجابة مفتوحة (مراجعة وتأمل)</span>
              </button>
            </div>
          </div>

          {/* Question Prompt */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#28473b] block">نص السؤال</label>
            <textarea
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="اكتب السؤال الذي تريد توجيهه لطلاب مجموعتك حول البرنامج..."
              className="w-full glass-input rounded-2xl p-3.5 text-sm text-[#0b261d] resize-none"
            />
          </div>

          {/* Multiple choice options */}
          {kind === 'multiple_choice' && (
            <div className="rounded-2xl bg-white/55 border border-white/80 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#28473b]">
                  الخيارات (حدّد الإجابة الصحيحة بالنقر على الدائرة بجانبها)
                </p>
                {options.length < 4 && (
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="text-xs font-bold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>إضافة خيار</span>
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {options.map((opt, idx) => {
                  const isCorrect = idx === correctOptionIndex;
                  return (
                    <div key={idx} className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setCorrectOptionIndex(idx)}
                        title="تعيين كإجابة صحيحة"
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isCorrect
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-[#0b261d]/25 hover:border-emerald-600'
                        }`}
                      >
                        {isCorrect && <CheckCircle2 size={14} />}
                      </button>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) =>
                          setOptions((prev) =>
                            prev.map((val, i) => (i === idx ? e.target.value : val))
                          )
                        }
                        placeholder={`الخيار ${idx + 1}${isCorrect ? ' (الإجابة الصحيحة)' : ''}`}
                        className={`flex-1 glass-input rounded-xl px-3.5 py-2 text-sm text-[#0b261d] ${
                          isCorrect ? 'ring-1 ring-emerald-600/35 bg-emerald-50/45' : ''
                        }`}
                      />
                      {options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(idx)}
                          className="w-8 h-8 rounded-xl bg-white/75 border border-[#0b261d]/10 text-[#6e3b3b] hover:bg-rose-50 flex items-center justify-center cursor-pointer shrink-0"
                          title="حذف الخيار"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <Plus size={17} />
              <span>نشر السؤال للطلاب (+{points} نقطة)</span>
            </button>
          </div>
        </form>
      </section>

      {/* Published Questions & Answers Review */}
      <section className="glass-panel rounded-[28px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b glass-divider">
          <h3 className="font-display font-bold text-lg text-[#0b261d] flex items-center gap-2">
            <Award size={19} className="text-emerald-700" />
            <span>الأسئلة المنشورة وإجابات الطلاب</span>
          </h3>
          <span className="text-xs text-[#4a695c] tabular-nums">
            عدد طلاب المجموعة: {groupStudents.length}
          </span>
        </div>

        {myQuestions.length === 0 ? (
          <div className="rounded-2xl bg-white/55 border border-white/80 p-8 text-center space-y-2">
            <HelpCircle size={28} className="mx-auto text-emerald-700/55" />
            <p className="text-sm font-bold text-[#0b261d]">
              لا توجد أسئلة منشورة لمجموعة {groupName} حتى الآن
            </p>
            <p className="text-xs text-[#4a695c]">
              أضف أول سؤال حول البرنامج بالأعلى ليظهر للطلاب في بواباتهم ويكسبوا نقاطاً تلقائياً عند الإجابة.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {myQuestions.map((question) => {
              const stats = getQuestionStats(question);
              const pct =
                groupStudents.length > 0
                  ? Math.round((stats.answeredCorrectCount / groupStudents.length) * 100)
                  : 0;
              const isExpanded = expandedQuestionId === question.id;

              return (
                <div
                  key={question.id}
                  className="rounded-2xl bg-white/65 border border-white/90 p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4a695c]">
                        <span className="font-extrabold text-emerald-800">
                          {question.programTitle}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">الأسبوع {question.weekNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {question.kind === 'multiple_choice'
                            ? 'اختيار من متعدد'
                            : 'إجابة مفتوحة'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-extrabold text-amber-800 tabular-nums">
                          +{question.points} نقطة
                        </span>
                      </div>

                      <h4 className="font-display font-bold text-base text-[#0b261d] leading-relaxed">
                        {question.prompt}
                      </h4>

                      {question.kind === 'multiple_choice' && question.options && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {question.options.map((opt, idx) => {
                            const isCorrect = idx === (question.correctOptionIndex ?? 0);
                            return (
                              <span
                                key={idx}
                                className={`text-xs px-2.5 py-1 rounded-xl inline-flex items-center gap-1 ${
                                  isCorrect
                                    ? 'bg-emerald-600/12 text-emerald-900 font-bold border border-emerald-700/20'
                                    : 'bg-white/75 text-[#4a695c] border border-[#0b261d]/8'
                                }`}
                              >
                                {isCorrect && <CheckCircle2 size={12} />}
                                <span>{opt}</span>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedQuestionId((prev) =>
                            prev === question.id ? null : question.id
                          )
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/85 border border-[#0b261d]/12 text-[#1d3e31] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-white cursor-pointer tabular-nums"
                      >
                        <Users size={14} />
                        <span>
                          الإجابات ({stats.answeredCorrectCount}/{groupStudents.length})
                        </span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      {confirmDeleteId === question.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              deleteProgramQuestion(question.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[36px] px-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                          >
                            تأكيد الحذف
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] px-2.5 rounded-xl bg-white/80 text-[#375549] text-xs font-bold cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(question.id)}
                          className="w-9 h-9 rounded-xl bg-white/75 border border-[#0b261d]/10 text-[#6e3b3b] hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                          title="حذف السؤال"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Completion bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#4a695c] tabular-nums">
                      <span>نسبة إتمام الطلاب للإجابة الصحيحة</span>
                      <span className="text-emerald-800">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#0b261d]/8 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Expandable student answers */}
                  {isExpanded && (
                    <div className="pt-3 border-t border-[#0b261d]/8 space-y-2">
                      {stats.rows.length === 0 ? (
                        <p className="text-xs text-[#557266] text-center py-3">
                          لم يجب أي طالب من المجموعة على هذا السؤال بعد.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {stats.rows.map(({ student, answer }) => (
                            <div
                              key={student.id}
                              className={`rounded-xl p-3 border text-xs space-y-1 ${
                                answer.isCorrect
                                  ? 'bg-emerald-50/70 border-emerald-700/20'
                                  : 'bg-amber-50/70 border-amber-600/25'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-[#0b261d]">{student.name}</span>
                                <span
                                  className={`font-extrabold tabular-nums ${
                                    answer.isCorrect ? 'text-emerald-800' : 'text-amber-800'
                                  }`}
                                >
                                  {answer.isCorrect
                                    ? `+${answer.pointsAwarded} نقطة`
                                    : 'محاولة غير صحيحة'}
                                </span>
                              </div>
                              {question.kind === 'multiple_choice' && question.options ? (
                                <p className="text-[#345447]">
                                  اختار:{' '}
                                  <span className="font-bold">
                                    {typeof answer.selectedOptionIndex === 'number'
                                      ? question.options[answer.selectedOptionIndex]
                                      : '—'}
                                  </span>
                                </p>
                              ) : (
                                <p className="text-[#345447] leading-relaxed">
                                  {answer.textAnswer}
                                </p>
                              )}
                              <p className="text-[11px] text-[#607b70] tabular-nums">
                                {answer.answeredAt}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
