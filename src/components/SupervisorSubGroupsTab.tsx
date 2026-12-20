import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Edit3,
  Minus,
  Plus,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP } from '../data/seedData';
import { GroupId, GroupSubTeam } from '../types/ghiras';

interface SupervisorSubGroupsTabProps {
  groupId: GroupId;
  supervisorName: string;
}

const TEAM_COLOR_PRESETS = [
  { hex: '#0b5d44', label: 'زمردي' },
  { hex: '#b45309', label: 'ذهبي' },
  { hex: '#0369a1', label: 'أزرق' },
  { hex: '#6d28d9', label: 'بنفسجي' },
  { hex: '#be123c', label: 'عنابي' },
  { hex: '#0f766e', label: 'فيروزي' },
];

export const SupervisorSubGroupsTab: React.FC<SupervisorSubGroupsTabProps> = ({
  groupId,
  supervisorName,
}) => {
  const {
    students,
    subGroups,
    subGroupPointLogs,
    createSubGroup,
    updateSubGroup,
    deleteSubGroup,
    assignStudentToSubGroup,
    awardSubGroupPoints,
  } = useGhiras();

  const groupName = GROUP_MAP[groupId].name;

  const groupStudents = useMemo(
    () => students.filter((s) => s.groupId === groupId),
    [students, groupId]
  );

  const mySubGroups = useMemo(
    () => subGroups.filter((sg) => sg.groupId === groupId),
    [subGroups, groupId]
  );

  const myLogs = useMemo(
    () => subGroupPointLogs.filter((lg) => lg.groupId === groupId).slice(0, 12),
    [subGroupPointLogs, groupId]
  );

  // Create form
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamColor, setNewTeamColor] = useState(TEAM_COLOR_PRESETS[0].hex);

  // Rename inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  // Award points modal state
  const [awardTargetTeam, setAwardTargetTeam] = useState<GroupSubTeam | null>(null);
  const [awardAmount, setAwardAmount] = useState<number>(10);
  const [awardReason, setAwardReason] = useState('');
  const [distributeToStudents, setDistributeToStudents] = useState(false);

  const studentTeamMap = useMemo(() => {
    const map = new Map<string, GroupSubTeam>();
    mySubGroups.forEach((sg) => {
      sg.studentIds.forEach((sid) => map.set(sid, sg));
    });
    return map;
  }, [mySubGroups]);

  // Internal competition leaderboard (ONLY within this same group)
  const leaderboard = useMemo(() => {
    return mySubGroups
      .map((sg) => {
        const members = groupStudents.filter((st) => sg.studentIds.includes(st.id));
        const membersPoints = members.reduce((sum, st) => sum + st.points, 0);
        const totalPoints = membersPoints + sg.bonusPoints;
        return {
          team: sg,
          members,
          membersPoints,
          bonusPoints: sg.bonusPoints,
          totalPoints,
        };
      })
      .sort((a, b) => b.totalPoints - a.totalPoints);
  }, [mySubGroups, groupStudents]);

  const maxTotalPoints = Math.max(1, ...leaderboard.map((item) => item.totalPoints));
  const unassignedCount = groupStudents.filter((st) => !studentTeamMap.has(st.id)).length;

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    createSubGroup(groupId, newTeamName, newTeamColor);
    setNewTeamName('');
    setNewTeamColor(
      TEAM_COLOR_PRESETS[(mySubGroups.length + 1) % TEAM_COLOR_PRESETS.length].hex
    );
  };

  const handleCommitAward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardTargetTeam || !awardAmount) return;
    awardSubGroupPoints(
      awardTargetTeam.id,
      awardAmount,
      awardReason.trim() || 'نقاط تنافس داخلي للمجموعة',
      supervisorName,
      distributeToStudents
    );
    setAwardTargetTeam(null);
    setAwardAmount(10);
    setAwardReason('');
    setDistributeToStudents(false);
  };

  return (
    <div className="space-y-6">
      {/* Focal Internal Competition Banner */}
      <section className="glass-emerald-focal rounded-[28px] p-5 sm:p-7 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-200">
              <Trophy size={15} />
              <span>التنافس الداخلي داخل مجموعة {groupName}</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              تقسيم المجموعات الداخلية والنقاط المباشرة
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl">
              قسّم طلاب مجموعتك إلى فرق داخلية للتنافس الحماسي داخل اللقاء فقط، وأضف نقاطاً
              مباشرة لكل فريق أو وزّعها على جميع أعضائه، كما يمكنك تكليف البرامج لمجموعة داخلية محددة.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white/14 border border-white/25 px-4 py-3 text-center">
              <span className="font-display font-extrabold text-2xl tabular-nums block">
                {mySubGroups.length}
              </span>
              <span className="text-[11px] text-emerald-100 font-bold">فرق داخلية</span>
            </div>
            <div className="rounded-2xl bg-white/14 border border-white/25 px-4 py-3 text-center">
              <span className="font-display font-extrabold text-2xl tabular-nums block">
                {groupStudents.length - unassignedCount}
              </span>
              <span className="text-[11px] text-emerald-100 font-bold">طالب موزّع</span>
            </div>
            <div className="rounded-2xl bg-white/14 border border-white/25 px-4 py-3 text-center">
              <span className="font-display font-extrabold text-2xl tabular-nums block text-amber-200">
                {unassignedCount}
              </span>
              <span className="text-[11px] text-emerald-100 font-bold">بدون فريق</span>
            </div>
          </div>
        </div>
      </section>

      {/* Create New Internal Sub-Group */}
      <section className="glass-panel rounded-[26px] p-5 space-y-4">
        <h3 className="font-display font-extrabold text-lg text-[#0b261d] flex items-center gap-2">
          <Users size={18} className="text-emerald-700" />
          <span>إنشاء مجموعة داخلية جديدة</span>
        </h3>
        <form onSubmit={handleCreateTeam} className="flex flex-col md:flex-row gap-3 md:items-end">
          <div className="flex-1">
            <label className="block text-xs font-bold text-[#375549] mb-1">
              اسم الفريق الداخلي
            </label>
            <input
              type="text"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              placeholder="مثال: فرسان القيم / أبطال الصدارة / الصقور..."
              className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d]"
              required
            />
          </div>

          <div className="space-y-1">
            <span className="block text-xs font-bold text-[#375549]">لون الفريق</span>
            <div className="flex items-center gap-1.5 h-[42px]">
              {TEAM_COLOR_PRESETS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setNewTeamColor(c.hex)}
                  title={c.label}
                  className={`w-8 h-8 rounded-xl border-2 transition-transform cursor-pointer ${
                    newTeamColor === c.hex
                      ? 'border-[#0b261d] scale-110 shadow-sm'
                      : 'border-white hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-xl bg-[#0b5d44] text-white text-sm font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#084c37] cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span>إضافة فريق</span>
          </button>
        </form>
      </section>

      {/* Internal Leaderboard + Quick Direct Point Award */}
      {mySubGroups.length === 0 ? (
        <section className="glass-panel rounded-[26px] p-10 text-center space-y-2">
          <Trophy size={32} className="mx-auto text-emerald-700/50" />
          <p className="font-display font-bold text-base text-[#0b261d]">
            لم تُنشئ فرقاً داخلية لمجموعة {groupName} بعد
          </p>
          <p className="text-xs text-[#4a695c]">
            ابدأ بإضافة فريقين أو أكثر أعلاه ثم وزّع الطلاب بينها لبدء التنافس الداخلي وإضافة النقاط مباشرة.
          </p>
        </section>
      ) : (
        <>
          <section className="glass-panel rounded-[26px] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b glass-divider">
              <div>
                <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                  ترتيب التنافس الداخلي داخل {groupName}
                </h3>
                <p className="text-xs text-[#4a695c]">
                  المجموع = نقاط أعضاء الفريق الفردية + النقاط المباشرة المضافة للفريق
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leaderboard.map((row, idx) => {
                const { team, members, membersPoints, bonusPoints, totalPoints } = row;
                const barWidth = Math.max(4, Math.round((totalPoints / maxTotalPoints) * 100));
                const isEditing = editingId === team.id;

                return (
                  <div
                    key={team.id}
                    className="rounded-2xl bg-white/80 border border-white/95 p-4 space-y-3 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-9 h-9 rounded-xl text-white font-display font-extrabold text-sm flex items-center justify-center shrink-0 tabular-nums shadow-xs"
                          style={{ backgroundColor: team.accentHex }}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          {isEditing ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingName}
                                onChange={(e) => setEditingName(e.target.value)}
                                className="glass-input rounded-lg px-2 py-1 text-xs font-bold text-[#0b261d] w-36"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  updateSubGroup(team.id, { name: editingName });
                                  setEditingId(null);
                                }}
                                className="p-1 rounded-lg bg-emerald-700 text-white cursor-pointer"
                              >
                                <Check size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="p-1 rounded-lg bg-white text-[#4a695c] cursor-pointer"
                              >
                                <X size={13} />
                              </button>
                            </div>
                          ) : (
                            <h4 className="font-display font-extrabold text-base text-[#0b261d] truncate">
                              {team.name}
                            </h4>
                          )}
                          <span className="text-[11px] font-bold text-[#567165] tabular-nums">
                            {members.length} {members.length === 1 ? 'طالب' : 'طلاب'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(team.id);
                            setEditingName(team.name);
                          }}
                          title="تعديل اسم الفريق"
                          className="p-1.5 rounded-lg text-[#4a695c] hover:bg-emerald-50 cursor-pointer"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSubGroup(team.id)}
                          title="حذف الفريق"
                          className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-500/12 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Points Bar & Breakdown */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="font-bold text-[#375549]">
                          الأعضاء: {membersPoints} · نقاط الفريق: {bonusPoints >= 0 ? `+${bonusPoints}` : bonusPoints}
                        </span>
                        <span
                          className="font-display font-extrabold text-lg"
                          style={{ color: team.accentHex }}
                        >
                          {totalPoints} نقطة
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#0b261d]/8 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${barWidth}%`, backgroundColor: team.accentHex }}
                        />
                      </div>
                    </div>

                    {/* Quick Direct Points Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {[5, 10, 20].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() =>
                            awardSubGroupPoints(
                              team.id,
                              amt,
                              `تميّز سريع للفريق (+${amt})`,
                              supervisorName,
                              false
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600/12 text-emerald-900 border border-emerald-700/20 text-[11px] font-extrabold hover:bg-emerald-600/20 cursor-pointer tabular-nums"
                        >
                          +{amt}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          awardSubGroupPoints(
                            team.id,
                            -5,
                            'خصم سريع للفريق (-5)',
                            supervisorName,
                            false
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-800 border border-rose-500/20 text-[11px] font-extrabold hover:bg-rose-500/18 cursor-pointer tabular-nums"
                      >
                        -5
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAwardTargetTeam(team);
                          setAwardAmount(10);
                          setAwardReason('');
                          setDistributeToStudents(false);
                        }}
                        className="mr-auto px-3 py-1.5 rounded-xl bg-[#0b5d44] text-white text-[11px] font-extrabold inline-flex items-center gap-1 hover:bg-[#084c37] cursor-pointer"
                      >
                        <Award size={13} />
                        <span>إضافة / خصم مخصص</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Student Distribution Matrix */}
          <section className="glass-panel rounded-[26px] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b glass-divider">
              <div>
                <h3 className="font-display font-extrabold text-lg text-[#0b261d] flex items-center gap-2">
                  <UserPlus size={18} className="text-emerald-700" />
                  <span>توزيع طلاب {groupName} على الفرق الداخلية</span>
                </h3>
                <p className="text-xs text-[#4a695c]">
                  اختر الفريق الداخلي لكل طالب ليظهر ضمن ترتيبه وبرامجه المخصصة.
                </p>
              </div>
              <span className="text-xs font-extrabold text-[#375549] tabular-nums">
                {groupStudents.length} طالباً
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {groupStudents.map((st) => {
                const currentTeam = studentTeamMap.get(st.id);
                return (
                  <div
                    key={st.id}
                    className="rounded-xl bg-white/75 border border-white/95 p-3 flex items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-xs sm:text-sm text-[#0b261d] block truncate">
                        {st.name}
                      </span>
                      <span className="text-[11px] text-[#567165] tabular-nums">
                        {st.points} نقطة فردية
                      </span>
                    </div>

                    <select
                      aria-label={`فريق الطالب ${st.name}`}
                      value={currentTeam?.id ?? ''}
                      onChange={(e) =>
                        assignStudentToSubGroup(groupId, st.id, e.target.value || null)
                      }
                      className="glass-input rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#0b261d] cursor-pointer max-w-[140px]"
                      style={
                        currentTeam
                          ? { borderColor: currentTeam.accentHex, color: currentTeam.accentHex }
                          : undefined
                      }
                    >
                      <option value="">بدون فريق</option>
                      {mySubGroups.map((sg) => (
                        <option key={sg.id} value={sg.id}>
                          {sg.name}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Team Point Logs */}
          {myLogs.length > 0 && (
            <section className="glass-panel rounded-[26px] p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#0b261d]">
                سجل نقاط الفرق الداخلية الأخير
              </h3>
              <div className="divide-y divide-[#0b261d]/8">
                {myLogs.map((lg) => {
                  const team = mySubGroups.find((sg) => sg.id === lg.subGroupId);
                  return (
                    <div
                      key={lg.id}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: team?.accentHex ?? '#0b5d44' }}
                        />
                        <span className="font-extrabold text-[#0b261d]">
                          {team?.name ?? 'فريق'}
                        </span>
                        <span className="text-[#4a695c] truncate">· {lg.reason}</span>
                        {lg.distributedToStudents && (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-600/10 px-2 py-0.5 rounded-md">
                            موزّعة على الأعضاء
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-display font-extrabold tabular-nums ${
                          lg.amount >= 0 ? 'text-emerald-800' : 'text-rose-700'
                        }`}
                      >
                        {lg.amount >= 0 ? `+${lg.amount}` : lg.amount} نقطة
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* Custom Award / Deduction Modal */}
      {awardTargetTeam && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAwardTargetTeam(null)}
        >
          <form
            onSubmit={handleCommitAward}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-4 h-4 rounded-md"
                  style={{ backgroundColor: awardTargetTeam.accentHex }}
                />
                <h4 className="font-display font-extrabold text-lg text-[#0b261d]">
                  نقاط فريق «{awardTargetTeam.name}»
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setAwardTargetTeam(null)}
                className="w-8 h-8 rounded-xl glass-control flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#375549]">
                مقدار النقاط (موجب للإضافة أو سالب للخصم)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAwardAmount((v) => v - 5)}
                  className="w-10 h-10 rounded-xl bg-rose-500/12 text-rose-800 flex items-center justify-center hover:bg-rose-500/20 cursor-pointer"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  value={awardAmount}
                  onChange={(e) => setAwardAmount(Number(e.target.value) || 0)}
                  className="flex-1 glass-input rounded-xl px-3 py-2 text-center font-display font-extrabold text-lg tabular-nums text-[#0b261d]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setAwardAmount((v) => v + 5)}
                  className="w-10 h-10 rounded-xl bg-emerald-600/15 text-emerald-900 flex items-center justify-center hover:bg-emerald-600/25 cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#375549] mb-1">السبب</label>
              <input
                type="text"
                value={awardReason}
                onChange={(e) => setAwardReason(e.target.value)}
                placeholder="مثال: الفوز في مسابقة اليوم / التعاون والانضباط..."
                className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm text-[#0b261d]"
                required
              />
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-600/8 border border-emerald-700/18 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={distributeToStudents}
                onChange={(e) => setDistributeToStudents(e.target.checked)}
                className="accent-emerald-700 mt-0.5 w-4 h-4 shrink-0"
              />
              <div>
                <span className="font-extrabold text-[#0b261d] block">
                  إضافة النقاط لكل طالب في الفريق أيضاً ({awardTargetTeam.studentIds.length} طلاب)
                </span>
                <span className="text-[11px] text-[#4a695c]">
                  عند إيقاف هذا الخيار تُضاف النقاط لرصيد الفريق الداخلي فقط دون تغيير نقاط الطلاب الفردية.
                </span>
              </div>
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAwardTargetTeam(null)}
                className="px-4 py-2 rounded-xl bg-white text-[#375549] text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0b5d44] text-white text-xs font-extrabold hover:bg-[#084c37] cursor-pointer"
              >
                اعتماد النقاط
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
