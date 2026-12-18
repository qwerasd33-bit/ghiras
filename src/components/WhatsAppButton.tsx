import React from 'react';
import { AttendanceStatus, Student } from '../types/ghiras';
import { buildParentWhatsAppUrl, WhatsAppMessageKind } from '../utils/studentAlerts';

interface WhatsAppButtonProps {
  student: Student;
  groupName: string;
  kind?: WhatsAppMessageKind;
  currentWeekStatus?: AttendanceStatus;
  compact?: boolean;
  label?: string;
  onClick?: () => void;
}

export const WhatsAppIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 16,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.28-1.65a11.87 11.87 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.46-8.42ZM12.06 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.73.98.99-3.63-.24-.37a9.87 9.87 0 0 1-1.52-5.27c0-5.46 4.45-9.91 9.92-9.91 2.65 0 5.14 1.03 7.01 2.91a9.85 9.85 0 0 1 2.9 7.01c0 5.47-4.45 9.87-9.92 9.87Zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z"
      fill="currentColor"
    />
  </svg>
);

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  student,
  groupName,
  kind = 'auto',
  currentWeekStatus,
  compact = false,
  label,
  onClick,
}) => {
  const url = buildParentWhatsAppUrl(student, groupName, kind, currentWeekStatus);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      title={`إرسال رسالة واتساب جاهزة إلى ${student.parentName} (${student.parentPhone})`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
        compact
          ? 'w-9 h-9 bg-[#25D366]/15 text-[#128C4A] border border-[#25D366]/35 hover:bg-[#25D366] hover:text-white'
          : 'min-h-[38px] px-3 py-1.5 text-xs bg-[#25D366]/15 text-[#128C4A] border border-[#25D366]/35 hover:bg-[#25D366] hover:text-white'
      }`}
    >
      <WhatsAppIcon size={compact ? 16 : 15} />
      {!compact && <span>{label ?? 'واتساب'}</span>}
    </a>
  );
};
