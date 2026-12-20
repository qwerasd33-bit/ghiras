import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Award } from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import { GROUPS } from '../data/seedData';

export const AdminSupervisorAnalyticsTab: React.FC = () => {
  const { supervisorActivityLogs, notes, pointLogs, meetingMinutes, groupPrograms } = useGhiras();

  const rows = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        groupName: string;
        logins: number;
        checklist: number;
        notes: number;
        points: number;
        programs: number;
        minutes: number;
        messages: number;
        total: number;
        lastActive: string;
      }
    >();

    const ensure = (name: string, groupName: string) => {
      if (!map.has(name)) {
        map.set(name, {
          name,
          groupName,
          logins: 0,
          checklist: 0,
          notes: 0,
          points: 0,
          programs: 0,
          minutes: 0,
          messages: 0,
          total: 0,
          lastActive: '—',
        });
      }
      return map.get(name)!;
    };

    // Seed all group supervisors
    GROUPS.forEach((g) => {
      g.supervisors.forEach((sup) => {
        ensure(sup.name, g.name);
      });
    });

    supervisorActivityLogs.forEach((log) => {
      const rec = ensure(log.supervisorName, 'فريق غراس');
      if (log.actionType === 'login') rec.logins += 1;
      else if (log.actionType === 'checklist') rec.checklist += 1;
      else if (log.actionType === 'note') rec.notes += 1;
      else if (log.actionType === 'points') rec.points += 1;
      else if (log.actionType === 'program') rec.programs += 1;
      else if (log.actionType === 'minutes') rec.minutes += 1;
      else if (log.actionType === 'message') rec.messages += 1;
      if (rec.lastActive === '—') {
        rec.lastActive = new Date(log.timestamp).toLocaleDateString('ar-SA');
      }
    });

    // Enrich baseline contribution counts from persisted domain logs
    notes.forEach((n) => {
      const rec = map.get(n.author);
      if (rec) rec.notes += 1;
    });
    pointLogs.forEach((p) => {
      const rec = map.get(p.awardedBy);
      if (rec) rec.points += 1;
    });
    meetingMinutes.forEach((m) => {
      const rec = map.get(m.createdBy);
      if (rec) rec.minutes += 1;
    });
    groupPrograms.forEach((gp) => {
      const rec = map.get(gp.createdBy);
      if (rec) rec.programs += 1;
    });

    return Array.from(map.values())
      .map((r) => ({
        ...r,
        total: r.logins + r.checklist + r.notes + r.points + r.programs + r.minutes + r.messages,
      }))
      .sort((a, b) => b.total - a.total);
  }, [supervisorActivityLogs, notes, pointLogs, meetingMinutes, groupPrograms]);

  const chartData = useMemo(
    () =>
      rows.slice(0, 8).map((r) => ({
        name: r.name.replace('أ. ', ''),
        نشاط: r.total,
      })),
    [rows]
  );

  const topSup = rows[0];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[26px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-extrabold text-xl text-[#0b261d] flex items-center gap-2">
            <Activity size={20} className="text-emerald-700" />
            <span>تحليل تفاعل المشرفين مع المنصة</span>
          </h2>
          <p className="text-xs text-[#4a695c]">
            يرصد تلقائياً مرات الدخول، رصد النقاط، الملاحظات، البرامج، المحاضر، وإنجاز قائمة اللقاء المتكررة.
          </p>
        </div>

        {topSup && topSup.total > 0 && (
          <div className="rounded-2xl bg-amber-50/90 border border-amber-400/40 px-4 py-2.5 flex items-center gap-2.5 shrink-0">
            <Award size={20} className="text-amber-700" />
            <div>
              <p className="text-[10px] font-bold text-amber-800">الأكثر تفاعلاً</p>
              <p className="text-xs font-extrabold text-[#0b261d]">
                {topSup.name} ({topSup.total} عملية)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Recharts Bar Visualization */}
      <div className="glass-panel rounded-[26px] p-5">
        <h3 className="font-display font-extrabold text-sm text-[#0b261d] mb-4">
          مؤشر التفاعل الإجمالي (أعلى 8 مشرفين)
        </h3>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#0b261d14" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#28473b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#28473b' }} />
              <Tooltip />
              <Bar dataKey="نشاط" fill="#0b5d44" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Engagement Table */}
      <div className="glass-panel rounded-[26px] overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead>
            <tr className="border-b border-[#0b261d]/10 text-[#375549]">
              <th className="py-3 px-4 font-extrabold">المشرف</th>
              <th className="py-3 px-3 font-extrabold">المجموعة</th>
              <th className="py-3 px-3 font-extrabold text-center">دخول</th>
              <th className="py-3 px-3 font-extrabold text-center">نقاط</th>
              <th className="py-3 px-3 font-extrabold text-center">ملاحظات</th>
              <th className="py-3 px-3 font-extrabold text-center">برامج</th>
              <th className="py-3 px-3 font-extrabold text-center">محاضر</th>
              <th className="py-3 px-3 font-extrabold text-center">مهام اللقاء</th>
              <th className="py-3 px-3 font-extrabold text-center">الإجمالي</th>
              <th className="py-3 px-3 font-extrabold">آخر دخول</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0b261d]/6 tabular-nums">
            {rows.map((r) => (
              <tr key={r.name} className="hover:bg-white/40 transition-colors">
                <td className="py-3 px-4 font-extrabold text-[#0b261d]">{r.name}</td>
                <td className="py-3 px-3 font-bold text-[#375549]">{r.groupName}</td>
                <td className="py-3 px-3 text-center font-bold">{r.logins}</td>
                <td className="py-3 px-3 text-center font-bold">{r.points}</td>
                <td className="py-3 px-3 text-center font-bold">{r.notes}</td>
                <td className="py-3 px-3 text-center font-bold">{r.programs}</td>
                <td className="py-3 px-3 text-center font-bold">{r.minutes}</td>
                <td className="py-3 px-3 text-center font-bold">{r.checklist}</td>
                <td className="py-3 px-3 text-center font-extrabold text-emerald-800">{r.total}</td>
                <td className="py-3 px-3 text-[#567165]">{r.lastActive}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
