import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  GraduationCap,
  KeyRound,
  Lock,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import {
  ADMIN_MEMBERS,
  COMMITTEE_MEMBERS,
  FINANCE_MEMBERS,
  GROUPS,
  OFFICIAL_LOGOS,
  PORTAL_ACCESS_PINS,
  SUPPORT_MEMBERS,
} from '../data/seedData';
import { GroupId, GroupInfo } from '../types/ghiras';

type GatewayTab = 'student' | 'parent' | 'staff';

type VerifiedStaffTarget =
  | { kind: 'admin' }
  | { kind: 'supervisor'; group: GroupInfo }
  | { kind: 'committee' }
  | { kind: 'finance' }
  | { kind: 'support' };

export const EntryGateway: React.FC = () => {
  const { students, loginSession } = useGhiras();

  const [activeTab, setActiveTab] = useState<GatewayTab>('student');
  const [showDemoPins, setShowDemoPins] = useState(false);

  // Student & Parent state — group dropdown & student dropdown starting with empty placeholder "اسم الطالب"
  const [selectedGroupId, setSelectedGroupId] = useState<GroupId | ''>('');
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [studentPin, setStudentPin] = useState('');
  const [studentError, setStudentError] = useState('');

  // Unified Staff state
  const [staffPin, setStaffPin] = useState('');
  const [staffError, setStaffError] = useState('');
  const [verifiedStaff, setVerifiedStaff] = useState<VerifiedStaffTarget | null>(null);

  const filteredStudents = useMemo(() => {
    if (!selectedGroupId) return [];
    const q = studentQuery.trim();
    return students.filter((s) => {
      if (s.groupId !== selectedGroupId) return false;
      if (!q) return true;
      return s.name.includes(q);
    });
  }, [students, selectedGroupId, studentQuery]);

  const activeStudent = useMemo(() => {
    if (!selectedStudentId) return null;
    return students.find((s) => s.id === selectedStudentId) ?? null;
  }, [selectedStudentId, students]);

  const handleTabChange = (tab: GatewayTab) => {
    setActiveTab(tab);
    setStudentError('');
    setStaffError('');
    setVerifiedStaff(null);
  };

  const handleGroupChange = (gid: GroupId | '') => {
    setSelectedGroupId(gid);
    setStudentQuery('');
    setSelectedStudentId('');
    setStudentPin('');
    setStudentError('');
  };

  const handleStudentOrParentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupId) {
      setStudentError('يرجى اختيار المجموعة أولاً');
      return;
    }
    if (!activeStudent) {
      setStudentError('يرجى اختيار اسم الطالب من القائمة');
      return;
    }
    const clean = studentPin.trim();
    if (clean !== activeStudent.pinCode) {
      setStudentError('الرقم السري غير صحيح — يمكنك الحصول عليه من مشرف المجموعة أو الإدارة');
      return;
    }

    setStudentError('');
    if (activeTab === 'student') {
      loginSession({
        role: 'student',
        displayName: activeStudent.name,
        groupId: activeStudent.groupId,
        studentId: activeStudent.id,
      });
    } else {
      loginSession({
        role: 'parent',
        displayName: `ولي أمر ${activeStudent.name.split(' ')[0]}`,
        groupId: activeStudent.groupId,
        studentId: activeStudent.id,
      });
    }
  };

  const handleStaffPinVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = staffPin.trim();
    setStaffError('');

    if (clean === PORTAL_ACCESS_PINS.admin) {
      setVerifiedStaff({ kind: 'admin' });
      return;
    }

    if (clean === PORTAL_ACCESS_PINS.committee) {
      setVerifiedStaff({ kind: 'committee' });
      return;
    }

    if (clean === PORTAL_ACCESS_PINS.finance) {
      setVerifiedStaff({ kind: 'finance' });
      return;
    }

    if (clean === PORTAL_ACCESS_PINS.support) {
      setVerifiedStaff({ kind: 'support' });
      return;
    }

    const matchedGroup = GROUPS.find((g) => g.pinCode === clean);
    if (matchedGroup) {
      setVerifiedStaff({ kind: 'supervisor', group: matchedGroup });
      return;
    }

    setStaffError('الرمز السري غير مطابق لأي بوابة أو مجموعة');
  };

  const handleQuickFillStaffPin = (pin: string) => {
    setActiveTab('staff');
    setVerifiedStaff(null);
    setStaffPin(pin);
    setStaffError('');
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 text-[#0b261d]">
      {/* Ambient Liquid Mesh Gradient Canvas */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
        <div className="ambient-orb ambient-orb-4" />
      </div>

      {/* Single Centered Minimalist Liquid Glass Card */}
      <main className="relative z-10 w-full max-w-[460px]">
        <section className="glass-panel-strong rounded-[32px] p-6 sm:p-8 space-y-6">
          {/* Minimal Brand Header */}
          <div className="flex flex-col items-center text-center gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-white/95 border border-white shadow-sm p-1.5 flex items-center justify-center">
                <img
                  src={OFFICIAL_LOGOS.ghiras}
                  alt="غراس"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="w-11 h-11 rounded-2xl bg-white/90 border border-white shadow-xs p-1 flex items-center justify-center">
                <img
                  src={OFFICIAL_LOGOS.takween}
                  alt="تكوين القيم"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#0b261d]">
                غراس
              </h1>
              <p className="text-xs font-medium text-[#4a695c] mt-0.5">تكوين القيم</p>
            </div>
          </div>

          {/* 3 Clean Portal Selector Tabs (Icon + Name Only) */}
          <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-white/50 border border-white/75">
            {(
              [
                { id: 'student', label: 'الطالب', icon: GraduationCap },
                { id: 'parent', label: 'ولي الأمر', icon: Users },
                { id: 'staff', label: 'فريق العمل', icon: ShieldCheck },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0b5d44] text-white shadow-sm'
                      : 'text-[#28473b] hover:bg-white/70'
                  }`}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Student / Parent Login Form (Group Dropdown + Unselected Student Dropdown + Secret PIN) */}
          {(activeTab === 'student' || activeTab === 'parent') && (
            <form onSubmit={handleStudentOrParentSubmit} className="space-y-4">
              {/* Group Dropdown */}
              <div className="space-y-1.5">
                <label
                  htmlFor="gateway-group-select"
                  className="block text-xs font-bold text-[#375549]"
                >
                  المجموعة
                </label>
                <select
                  id="gateway-group-select"
                  aria-label="اختر المجموعة"
                  value={selectedGroupId}
                  onChange={(e) => handleGroupChange(e.target.value as GroupId | '')}
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d] cursor-pointer"
                >
                  <option value="">اختر المجموعة</option>
                  {GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search & Select Student (Starts with placeholder 'اسم الطالب', never pre-selects first student) */}
              <div className="space-y-2">
                <label
                  htmlFor="gateway-student-select"
                  className="block text-xs font-bold text-[#375549]"
                >
                  اسم الطالب
                </label>
                {selectedGroupId && (
                  <div className="relative">
                    <Search
                      size={15}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#567165]"
                    />
                    <input
                      type="text"
                      value={studentQuery}
                      onChange={(e) => setStudentQuery(e.target.value)}
                      placeholder="ابحث بالاسم داخل المجموعة..."
                      className="w-full glass-input rounded-xl pr-9 pl-3 py-2 text-xs text-[#0b261d]"
                    />
                  </div>
                )}

                <select
                  id="gateway-student-select"
                  aria-label="اسم الطالب"
                  value={selectedStudentId}
                  disabled={!selectedGroupId}
                  onChange={(e) => {
                    setSelectedStudentId(e.target.value);
                    setStudentError('');
                  }}
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d] cursor-pointer disabled:opacity-60"
                >
                  <option value="">اسم الطالب</option>
                  {filteredStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Secret Student PIN */}
              <div className="space-y-1.5">
                <label
                  htmlFor="student-pin-input"
                  className="block text-xs font-bold text-[#375549]"
                >
                  الرقم السري للطالب
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#567165]"
                  />
                  <input
                    id="student-pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={studentPin}
                    onChange={(e) => {
                      setStudentPin(e.target.value);
                      setStudentError('');
                    }}
                    placeholder="••••"
                    dir="ltr"
                    className="w-full glass-input rounded-xl py-2.5 px-10 text-center font-display font-extrabold text-lg tracking-[0.4em] text-[#0b261d] tabular-nums"
                  />
                </div>
                {studentError && (
                  <p className="text-xs font-bold text-rose-700 leading-relaxed">{studentError}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-2xl bg-[#0b5d44] text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#084c37] transition-colors cursor-pointer shadow-sm"
              >
                <span>{activeTab === 'student' ? 'دخول الطالب' : 'دخول ولي الأمر'}</span>
                <ArrowLeft size={16} />
              </button>
            </form>
          )}

          {/* Unified Staff Login (Supervisors + Committee + Finance + Support + Admin) */}
          {activeTab === 'staff' && !verifiedStaff && (
            <form onSubmit={handleStaffPinVerify} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="staff-pin-input"
                  className="block text-xs font-bold text-[#375549] text-center"
                >
                  أدخل الرمز السري للمجموعة أو القسم
                </label>
                <div className="relative">
                  <KeyRound
                    size={16}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#567165]"
                  />
                  <input
                    id="staff-pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={staffPin}
                    onChange={(e) => {
                      setStaffPin(e.target.value);
                      setStaffError('');
                    }}
                    placeholder="••••"
                    dir="ltr"
                    autoFocus
                    className="w-full glass-input rounded-2xl py-3 px-10 text-center font-display font-extrabold text-2xl tracking-[0.45em] text-[#0b261d] tabular-nums"
                  />
                </div>
                {staffError && (
                  <p className="text-xs font-bold text-rose-700 text-center">{staffError}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-2xl bg-[#0b5d44] text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#084c37] transition-colors cursor-pointer shadow-sm"
              >
                <span>دخول</span>
                <ArrowLeft size={16} />
              </button>
            </form>
          )}

          {/* Step 2 for Staff: Pick Member Name After PIN Verification */}
          {activeTab === 'staff' && verifiedStaff && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800">
                  {verifiedStaff.kind === 'admin'
                    ? 'إدارة مشروع غراس'
                    : verifiedStaff.kind === 'supervisor'
                    ? `مشرفو مجموعة ${verifiedStaff.group.name}`
                    : verifiedStaff.kind === 'committee'
                    ? 'لجنة الفعاليات'
                    : verifiedStaff.kind === 'finance'
                    ? 'المسؤول المالي'
                    : 'إدارة الخدمات المساندة'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedStaff(null);
                    setStaffPin('');
                  }}
                  className="text-xs font-bold text-[#4a695c] hover:text-[#0b261d] cursor-pointer"
                >
                  تغيير الرمز
                </button>
              </div>

              <div className="space-y-2">
                {verifiedStaff.kind === 'admin' &&
                  ADMIN_MEMBERS.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() =>
                        loginSession({
                          role: 'admin',
                          displayName: member.name,
                        })
                      }
                      className="w-full p-3.5 rounded-2xl bg-white/75 border border-white/90 hover:bg-white hover:border-emerald-500/40 text-right flex items-center justify-between gap-3 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-700/12 text-emerald-800 flex items-center justify-center">
                          <ShieldCheck size={17} />
                        </div>
                        <div>
                          <span className="font-bold text-sm text-[#0b261d] block">
                            {member.name}
                          </span>
                          <span className="text-[11px] text-[#4a695c]">{member.role}</span>
                        </div>
                      </div>
                      <ArrowLeft size={15} className="text-emerald-700 shrink-0" />
                    </button>
                  ))}

                {verifiedStaff.kind === 'supervisor' &&
                  verifiedStaff.group.supervisors.map((sup) => (
                    <button
                      key={sup.id}
                      type="button"
                      onClick={() =>
                        loginSession({
                          role: 'supervisor',
                          displayName: sup.name,
                          groupId: verifiedStaff.group.id,
                          supervisorId: sup.id,
                        })
                      }
                      className="w-full p-3.5 rounded-2xl bg-white/75 border border-white/90 hover:bg-white hover:border-emerald-500/40 text-right flex items-center justify-between gap-3 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-700/12 text-emerald-800 flex items-center justify-center">
                          <UserCheck size={17} />
                        </div>
                        <span className="font-bold text-sm text-[#0b261d]">{sup.name}</span>
                      </div>
                      <ArrowLeft size={15} className="text-emerald-700 shrink-0" />
                    </button>
                  ))}

                {verifiedStaff.kind === 'committee' &&
                  COMMITTEE_MEMBERS.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() =>
                        loginSession({
                          role: 'committee',
                          displayName: member.name,
                        })
                      }
                      className="w-full p-3.5 rounded-2xl bg-white/75 border border-white/90 hover:bg-white hover:border-emerald-500/40 text-right flex items-center justify-between gap-3 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-800 flex items-center justify-center">
                          <UserCheck size={17} />
                        </div>
                        <span className="font-bold text-sm text-[#0b261d]">{member.name}</span>
                      </div>
                      <ArrowLeft size={15} className="text-emerald-700 shrink-0" />
                    </button>
                  ))}

                {verifiedStaff.kind === 'finance' &&
                  FINANCE_MEMBERS.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() =>
                        loginSession({
                          role: 'finance',
                          displayName: member.name,
                        })
                      }
                      className="w-full p-3.5 rounded-2xl bg-white/75 border border-white/90 hover:bg-white hover:border-emerald-500/40 text-right flex items-center justify-between gap-3 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-700/12 text-emerald-800 flex items-center justify-center">
                          <UserCheck size={17} />
                        </div>
                        <div>
                          <span className="font-bold text-sm text-[#0b261d] block">
                            {member.name}
                          </span>
                          <span className="text-[11px] text-[#4a695c]">{member.role}</span>
                        </div>
                      </div>
                      <ArrowLeft size={15} className="text-emerald-700 shrink-0" />
                    </button>
                  ))}

                {verifiedStaff.kind === 'support' &&
                  SUPPORT_MEMBERS.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() =>
                        loginSession({
                          role: 'support',
                          displayName: member.name,
                        })
                      }
                      className="w-full p-3.5 rounded-2xl bg-white/75 border border-white/90 hover:bg-white hover:border-emerald-500/40 text-right flex items-center justify-between gap-3 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-sky-600/12 text-sky-800 flex items-center justify-center">
                          <UserCheck size={17} />
                        </div>
                        <div>
                          <span className="font-bold text-sm text-[#0b261d] block">
                            {member.name}
                          </span>
                          <span className="text-[11px] text-[#4a695c]">{member.role}</span>
                        </div>
                      </div>
                      <ArrowLeft size={15} className="text-emerald-700 shrink-0" />
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* Subtle Collapsed Accordion for Demo Access Codes */}
          <div className="pt-2 border-t glass-divider">
            <button
              type="button"
              onClick={() => setShowDemoPins((v) => !v)}
              aria-expanded={showDemoPins}
              className="w-full flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#567165] hover:text-[#0b261d] py-1 transition-colors cursor-pointer"
            >
              <span>رموز التجربة السريعة</span>
              <ChevronDown
                size={13}
                className={`transition-transform ${showDemoPins ? 'rotate-180' : ''}`}
              />
            </button>

            {showDemoPins && (
              <div className="mt-3 space-y-3 text-[11px] bg-white/45 border border-white/75 rounded-2xl p-3.5">
                <div className="space-y-1.5">
                  <span className="block font-bold text-[#375549]">الإدارات واللجان (فريق العمل)</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { label: 'الإدارة', pin: PORTAL_ACCESS_PINS.admin },
                      { label: 'لجنة الفعاليات', pin: PORTAL_ACCESS_PINS.committee },
                      { label: 'المسؤول المالي', pin: PORTAL_ACCESS_PINS.finance },
                      { label: 'الخدمات المساندة', pin: PORTAL_ACCESS_PINS.support },
                    ].map((item) => (
                      <button
                        key={item.pin}
                        type="button"
                        onClick={() => handleQuickFillStaffPin(item.pin)}
                        className="px-2.5 py-1.5 rounded-xl bg-white/80 border border-white hover:bg-emerald-50 flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="font-bold text-[#0b261d]">{item.label}</span>
                        <span className="font-extrabold text-emerald-800 tabular-nums" dir="ltr">
                          {item.pin}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block font-bold text-[#375549]">رموز مشرفي المجموعات</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {GROUPS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleQuickFillStaffPin(g.pinCode)}
                        className="px-2 py-1.5 rounded-xl bg-white/80 border border-white hover:bg-emerald-50 flex flex-col items-center cursor-pointer"
                      >
                        <span className="font-bold text-[#0b261d]">{g.name}</span>
                        <span className="text-[10px] font-extrabold text-emerald-800 tabular-nums" dir="ltr">
                          {g.pinCode}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {activeStudent && (
                  <div className="pt-2 border-t border-[#0b261d]/8 flex items-center justify-between gap-2">
                    <span className="text-[#4a695c] truncate">
                      رمز الطالب المختار ({activeStudent.name.split(' ')[0]}):
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStudentPin(activeStudent.pinCode);
                        setStudentError('');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-900 font-extrabold tabular-nums cursor-pointer shrink-0"
                      dir="ltr"
                    >
                      {activeStudent.pinCode}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
