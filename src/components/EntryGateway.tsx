import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  GraduationCap,
  KeyRound,
  Lock,
  Search,
  ShieldCheck,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import {
  ADMIN_MEMBERS,
  COMMITTEE_MEMBERS,
  CONSULTANT_MEMBERS,
  FINANCE_MEMBERS,
  GROUPS,
  MEDIA_MEMBERS,
  OFFICIAL_LOGOS,
  PORTAL_ACCESS_PINS,
  SUPPORT_MEMBERS,
} from '../data/seedData';
import { GroupId, GroupInfo } from '../types/ghiras';
import { OFFICIAL_SOCIAL_LINKS } from '../utils/mediaEmbeds';
import { HomeLeaderboardPanel } from './HomeLeaderboardPanel';

type GatewayTab = 'student' | 'parent' | 'staff';

type VerifiedStaffTarget =
  | { kind: 'admin' }
  | { kind: 'supervisor'; group: GroupInfo }
  | { kind: 'committee' }
  | { kind: 'finance' }
  | { kind: 'support' }
  | { kind: 'media' }
  | { kind: 'consultant' };

export const EntryGateway: React.FC = () => {
  const { students, loginSession } = useGhiras();

  const [activeTab, setActiveTab] = useState<GatewayTab>('student');
  const [showDemoPins, setShowDemoPins] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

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

    if (clean === PORTAL_ACCESS_PINS.media) {
      setVerifiedStaff({ kind: 'media' });
      return;
    }

    if (clean === PORTAL_ACCESS_PINS.consultant) {
      setVerifiedStaff({ kind: 'consultant' });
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
    <div className="min-h-screen relative flex flex-col items-center justify-center gap-6 p-4 sm:p-6 text-[#0b261d]">
      {/* Ambient Liquid Mesh Gradient Canvas */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
        <div className="ambient-orb ambient-orb-4" />
      </div>

      {/* Centered Single Login Card */}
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

                {verifiedStaff.kind === 'media' &&
                  MEDIA_MEMBERS.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() =>
                        loginSession({
                          role: 'media',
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

                {verifiedStaff.kind === 'consultant' &&
                  CONSULTANT_MEMBERS.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() =>
                        loginSession({
                          role: 'consultant',
                          displayName: member.name,
                        })
                      }
                      className="w-full p-3.5 rounded-2xl bg-white/75 border border-white/90 hover:bg-white hover:border-emerald-500/40 text-right flex items-center justify-between gap-3 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-700/12 text-teal-800 flex items-center justify-center">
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

          {/* Results Board Button (opens top students per group in a modal) */}
          <button
            type="button"
            onClick={() => setShowLeaderboard(true)}
            className="w-full min-h-[46px] rounded-2xl bg-amber-400/20 hover:bg-amber-400/32 border border-amber-500/40 text-amber-950 font-display font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Trophy size={17} className="text-amber-800" />
            <span>لوحة النتائج</span>
          </button>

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
                      { label: 'المسؤول الإعلامي', pin: PORTAL_ACCESS_PINS.media },
                      { label: 'المستشار التربوي', pin: PORTAL_ACCESS_PINS.consultant },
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

      {/* Official Social & Location Footer */}
      <footer className="relative z-10 w-full max-w-[920px] glass-panel rounded-[26px] px-5 py-4 sm:px-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-center sm:text-right">
            <p className="font-display font-bold text-sm text-[#0b261d]">
              تابعنا وتواصل معنا
            </p>
            <p className="text-[11px] text-[#4a695c]">
              القنوات الرسمية لبرامج تكوين القيم · غراس
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2.5">
            {OFFICIAL_SOCIAL_LINKS.map((item) => {
              const styleClass =
                item.id === 'youtube'
                  ? 'bg-red-600/10 hover:bg-red-600 text-red-700 hover:text-white border-red-600/20'
                  : item.id === 'instagram'
                  ? 'bg-pink-600/10 hover:bg-pink-600 text-pink-700 hover:text-white border-pink-600/20'
                  : item.id === 'snapchat'
                  ? 'bg-amber-400/20 hover:bg-amber-400 text-amber-950 border-amber-500/35'
                  : item.id === 'whatsapp'
                  ? 'bg-[#25D366]/14 hover:bg-[#25D366] text-[#128C4A] hover:text-white border-[#25D366]/35'
                  : 'bg-emerald-600/10 hover:bg-[#0b5d44] text-emerald-800 hover:text-white border-emerald-700/20';

              return (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.label} - ${item.handle}`}
                  className={`min-h-[42px] px-3.5 py-2 rounded-2xl border text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-all ${styleClass}`}
                >
                  {item.id === 'youtube' && (
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  )}
                  {item.id === 'instagram' && (
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                    </svg>
                  )}
                  {item.id === 'snapchat' && (
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                      <path d="M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.252-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z" />
                    </svg>
                  )}
                  {item.id === 'whatsapp' && (
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.19-1.18-1.57-1.18-2.99 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.28 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
                    </svg>
                  )}
                  {item.id === 'maps' && (
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                    </svg>
                  )}
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>
        </div>
      </footer>

      {/* Results Board Modal */}
      {showLeaderboard && (
        <div
          className="fixed inset-0 z-50 bg-[#0b261d]/35 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowLeaderboard(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[32px]"
            onClick={(e) => e.stopPropagation()}
          >
            <HomeLeaderboardPanel onClose={() => setShowLeaderboard(false)} />
          </div>
        </div>
      )}
    </div>
  );
};
