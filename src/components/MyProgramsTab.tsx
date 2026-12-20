import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Layers, PlusCircle, Users } from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, GROUPS } from '../data/seedData';
import { GroupId } from '../types/ghiras';

interface MyProgramsTabProps {
  /** Show competitions/programs matching this user (or all for committee when toggling) */
  mode: 'supervisor' | 'committee';
  groupId?: GroupId;
}

export const MyProgramsTab: React.FC<MyProgramsTabProps> = ({ mode, groupId }) => {
  const {
    session,
    activeWeek,
    competitions,
    scheduleGrid,
    timeSlots,
    students,
    awardPoints,
    trackSupervisorActivity,
    notify,
  } = useGhiras();

  const [scope, setScope] = useState<'mine' | 'all'>(mode === 'committee' ? 'all' : 'mine');
  const [awardTarget, setAwardTarget] = useState<{
    groupId: GroupId;
    title: string;
    defaultPoints: number;
  } | null>(null);
  const [pointsAmount, setPointsAmount] = useState('15');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [awardReason, setAwardReason] = useState('');

  const actorName = (session?.displayName || '').trim();

  const assignedCards = useMemo(() => {
    const cards: Array<{
      id: string;
      title: string;
      typeLabel: string;
      weekNumber: number;
      executorName: string;
      targetGroups: GroupId[];
      pointsReward: number;
      embeddedValue?: string;
      description?: string;
    }> = [];

    competitions.forEach((comp) => {
      const matchesActor =
        !actorName ||
        (comp.executorName &&
          (comp.executorName.includes(actorName) || actorName.includes(comp.executorName))) ||
        comp.createdBy === actorName;
      if (scope === 'mine' && !matchesActor) return;

      const stageGroups = GROUPS.filter(
        (g) => comp.targetStage === 'all' || g.stage === comp.targetStage
      ).map((g) => g.id);

      // Prefer groups that actually scheduled this competition in their week grid
      const scheduledGroups = stageGroups.filter((gid) =>
        timeSlots.some((slot) => scheduleGrid[`${comp.weekNumber}:${gid}:${slot.id}`]?.competitionId === comp.id)
      );

      cards.push({
        id: `comp-${comp.id}`,
        title: comp.title,
        typeLabel: comp.type === 'cultural' ? 'مسابقة ثقافية' : 'مسابقة رياضية',
        weekNumber: comp.weekNumber,
        executorName: comp.executorName || comp.createdBy || 'لجنة الفعاليات',
        targetGroups: scheduledGroups.length > 0 ? scheduledGroups : stageGroups,
        pointsReward: comp.pointsReward,
        embeddedValue: comp.embeddedValue,
        description: comp.description,
      });
    });

    // For supervisors, also surface their own group's scheduled programs for the active week
    if (mode === 'supervisor' && groupId) {
      timeSlots.forEach((slot) => {
        if (slot.isFixed) return;
        const cell = scheduleGrid[`${activeWeek}:${groupId}:${slot.id}`];
        if (!cell) return;
        if (cell.competitionId && cards.some((c) => c.id === `comp-${cell.competitionId}`)) {
          return;
        }
        cards.push({
          id: `slot-${activeWeek}-${groupId}-${slot.id}`,
          title: cell.title,
          typeLabel: `${slot.from} – ${slot.to}`,
          weekNumber: activeWeek,
          executorName: actorName || GROUP_MAP[groupId].name,
          targetGroups: [groupId],
          pointsReward: 10,
          description: cell.customNote,
        });
      });
    }

    return cards;
  }, [competitions, scope, actorName, timeSlots, scheduleGrid, mode, groupId, activeWeek]);

  const modalStudents = useMemo(() => {
    if (!awardTarget) return [];
    return students.filter((s) => s.groupId === awardTarget.groupId);
  }, [awardTarget, students]);

  const openAwardModal = (gid: GroupId, title: string, defaultPoints: number) => {
    setAwardTarget({ groupId: gid, title, defaultPoints });
    setPointsAmount(String(defaultPoints));
    setAwardReason(`نقاط برنامج: ${title}`);
    setSelectedStudentIds(students.filter((s) => s.groupId === gid).map((s) => s.id));
  };

  const handleConfirmAward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardTarget || selectedStudentIds.length === 0) {
      notify('اختر طالباً واحداً على الأقل لرصد النقاط.', 'amber');
      return;
    }
    const pts = Number(pointsAmount);
    if (!Number.isFinite(pts) || pts === 0) return;
    awardPoints({
      studentIds: selectedStudentIds,
      amount: pts,
      reason: awardReason.trim() || `نقاط برنامج ${awardTarget.title}`,
      awardedBy: actorName || 'مقدّم البرنامج',
    });
    trackSupervisorActivity('points', `رصد ${pts} نقطة في برنامج «${awardTarget.title}»`);
    setAwardTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-[26px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
            <Layers size={20} className="text-emerald-700" />
            <span>برامجي — المجموعات المستهدفة ورصد النقاط</span>
          </h2>
          <p className="text-xs text-[#4a695c]">
            يستعرض المجموعات التي تقدّم لها برنامجاً أو مسابقة، مع إمكانية رصد النقاط للمجموعة أو طلاب محددين مباشرة.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setScope('mine')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              scope === 'mine' ? 'bg-[#0b5d44] text-white' : 'bg-white/65 text-[#28473b]'
            }`}
          >
            المكلّف بها أنا
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              scope === 'all' ? 'bg-[#0b5d44] text-white' : 'bg-white/65 text-[#28473b]'
            }`}
          >
            كل البرامج والمسابقات
          </button>
        </div>
      </div>

      {assignedCards.length === 0 ? (
        <div className="glass-panel rounded-[26px] p-8 text-center space-y-2">
          <CheckCircle2 size={30} className="mx-auto text-emerald-600/70" />
          <p className="font-display font-bold text-sm text-[#0b261d]">
            لا توجد برامج مسندة باسمك حالياً
          </p>
          <p className="text-xs text-[#4a695c]">
            يمكنك التبديل إلى «كل البرامج والمسابقات» للاطلاع على كافة الأنشطة أو إضافة اسمك في خانة المنفّذ.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignedCards.map((card) => (
            <div key={card.id} className="glass-panel rounded-[26px] p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/12 text-emerald-900">
                      {card.typeLabel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-white/80 text-[#375549] tabular-nums">
                      الأسبوع {card.weekNumber}
                    </span>
                    {card.embeddedValue && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-900">
                        قيمة: {card.embeddedValue}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-extrabold text-base text-[#0b261d]">
                    {card.title}
                  </h3>
                  <p className="text-[11px] font-bold text-[#4a695c]">
                    المنفّذ: <span className="text-[#0b261d]">{card.executorName}</span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-900 text-xs font-extrabold tabular-nums shrink-0">
                  <Award size={13} />+{card.pointsReward}
                </span>
              </div>

              {card.description && (
                <p className="text-xs text-[#375549] leading-relaxed bg-white/55 border border-white/80 rounded-xl p-2.5">
                  {card.description}
                </p>
              )}

              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-extrabold text-[#375549] flex items-center gap-1">
                  <Users size={13} />
                  المجموعات التي يُقدّم لها البرنامج (اضغط لرصد النقاط):
                </p>
                <div className="flex flex-wrap gap-2">
                  {card.targetGroups.map((gid) => (
                    <button
                      key={gid}
                      type="button"
                      onClick={() => openAwardModal(gid, card.title, card.pointsReward)}
                      className="px-3 py-1.5 rounded-xl bg-[#0b5d44]/10 hover:bg-[#0b5d44] hover:text-white text-[#0b5d44] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <PlusCircle size={13} />
                      <span>{GROUP_MAP[gid].name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Award Points Modal */}
      {awardTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAwardTarget(null)}
        >
          <form
            onSubmit={handleConfirmAward}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal rounded-[28px] w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
              رصد نقاط — {GROUP_MAP[awardTarget.groupId].name}
            </h3>
            <p className="text-xs text-[#4a695c]">البرنامج: {awardTarget.title}</p>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#375549]">عدد النقاط</label>
                <input
                  type="number"
                  value={pointsAmount}
                  onChange={(e) => setPointsAmount(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#0b261d]/15 px-3 py-2 text-sm font-extrabold tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#375549]">السبب</label>
                <input
                  type="text"
                  value={awardReason}
                  onChange={(e) => setAwardReason(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#0b261d]/15 px-3 py-2 text-xs font-bold"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#375549]">
                  الطلاب المحددون ({selectedStudentIds.length}/{modalStudents.length})
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedStudentIds(modalStudents.map((s) => s.id))}
                    className="text-emerald-800 font-bold cursor-pointer"
                  >
                    تحديد الكل
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStudentIds([])}
                    className="text-[#567165] font-bold cursor-pointer"
                  >
                    إلغاء الكل
                  </button>
                </div>
              </div>
              <div className="max-h-52 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 rounded-2xl bg-white/70 border border-white">
                {modalStudents.map((st) => {
                  const checked = selectedStudentIds.includes(st.id);
                  return (
                    <label
                      key={st.id}
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        checked ? 'bg-emerald-500/15 text-emerald-950' : 'hover:bg-white'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedStudentIds((prev) =>
                            prev.includes(st.id)
                              ? prev.filter((id) => id !== st.id)
                              : [...prev, st.id]
                          )
                        }
                      />
                      <span className="truncate">{st.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAwardTarget(null)}
                className="px-4 py-2 rounded-xl bg-white border border-[#0b261d]/12 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-xs font-extrabold cursor-pointer"
              >
                اعتماد ورصد النقاط
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
