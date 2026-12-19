import React, { useMemo, useState } from 'react';
import { Award, Trophy, X } from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUP_MAP, GROUPS } from '../data/seedData';
import { GroupId } from '../types/ghiras';

interface HomeLeaderboardPanelProps {
  onClose?: () => void;
}

function getRankBadgeClasses(rank: number): string {
  if (rank === 1) {
    return 'bg-amber-400/25 text-amber-950 border border-amber-500/45';
  }
  if (rank === 2) {
    return 'bg-slate-300/35 text-slate-900 border border-slate-400/45';
  }
  if (rank === 3) {
    return 'bg-orange-300/30 text-orange-950 border border-orange-400/45';
  }
  return 'bg-white/75 text-[#375549] border border-[#0b261d]/10';
}

export const HomeLeaderboardPanel: React.FC<HomeLeaderboardPanelProps> = ({ onClose }) => {
  const { students, activeSemester } = useGhiras();

  const [selectedGroupId, setSelectedGroupId] = useState<GroupId>(GROUPS[0].id);

  const selectedGroupInfo = GROUP_MAP[selectedGroupId];

  const selectedGroupRanking = useMemo(
    () =>
      students
        .filter((s) => s.groupId === selectedGroupId)
        .sort((a, b) => b.points - a.points)
        .map((s, idx) => ({
          rank: idx + 1,
          id: s.id,
          name: s.name,
          points: s.points,
        })),
    [students, selectedGroupId]
  );

  const selectedGroupTopPoints = useMemo(() => {
    if (selectedGroupRanking.length === 0) return 1;
    return Math.max(1, ...selectedGroupRanking.map((s) => s.points));
  }, [selectedGroupRanking]);

  return (
    <section className="glass-modal rounded-[32px] p-5 sm:p-7 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-4 border-b glass-divider">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-500/35 flex items-center justify-center shrink-0">
            <Trophy size={22} className="text-amber-800" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0b261d]">
              لوحة النتائج
            </h2>
            <p className="text-xs sm:text-sm text-[#4a695c]">
              {activeSemester?.name ?? 'الفصل الدراسي الحالي'} · نتائج طلاب كل مجموعة
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق لوحة النتائج"
            className="w-9 h-9 rounded-xl glass-control flex items-center justify-center text-[#28473b] hover:text-[#0b261d] shrink-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* 8-Group Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {GROUPS.map((g) => {
          const active = g.id === selectedGroupId;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGroupId(g.id)}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                active
                  ? 'bg-[#0b5d44] text-white border-[#0b5d44] shadow-sm'
                  : 'bg-white/70 text-[#28473b] border-white/90 hover:bg-white'
              }`}
            >
              {g.name}
            </button>
          );
        })}
      </div>

      {/* Selected Group Heading */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b glass-divider">
        <div className="flex items-center gap-2">
          <Award size={18} className="text-amber-700" />
          <span className="font-display font-bold text-base text-[#0b261d]">
            ترتيب طلاب مجموعة {selectedGroupInfo.name}
          </span>
        </div>
        <span className="text-xs font-bold text-[#4a695c] tabular-nums">
          {selectedGroupRanking.length} طالباً
        </span>
      </div>

      {/* Full Ranked Students List (strictly: rank, name, points — no photos, no averages, no group competition) */}
      <div className="space-y-2.5 max-h-[460px] overflow-y-auto pl-1">
        {selectedGroupRanking.length === 0 ? (
          <p className="text-sm text-[#4a695c] text-center py-8">
            لا يوجد طلاب مسجلون في هذه المجموعة حالياً.
          </p>
        ) : (
          selectedGroupRanking.map((st) => {
            const barPct = Math.max(5, Math.round((st.points / selectedGroupTopPoints) * 100));

            return (
              <div
                key={st.id}
                className={`rounded-2xl p-3.5 border flex items-center gap-3 transition-colors ${
                  st.rank === 1
                    ? 'bg-amber-50/75 border-amber-400/45'
                    : 'bg-white/70 border-white/90'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-extrabold text-sm tabular-nums shrink-0 ${getRankBadgeClasses(
                    st.rank
                  )}`}
                >
                  {st.rank}
                </span>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm sm:text-base text-[#0b261d] truncate">
                      {st.name}
                    </span>
                    <span className="font-display font-extrabold text-sm sm:text-base text-[#0b5d44] tabular-nums shrink-0">
                      {st.points.toLocaleString('en-US')}{' '}
                      <span className="text-[11px] font-bold text-[#557266]">نقطة</span>
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#0b261d]/8 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        st.rank === 1
                          ? 'bg-amber-500'
                          : st.rank <= 3
                          ? 'bg-emerald-600'
                          : 'bg-emerald-700/55'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
