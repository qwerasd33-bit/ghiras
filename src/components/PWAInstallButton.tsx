import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="تثبيت تطبيق غراس على الجوال"
        className="glass-control h-10 px-3 rounded-xl flex items-center gap-1.5 text-xs font-extrabold text-emerald-900 hover:text-[#0b261d] cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download size={14} className="text-emerald-700" />
        <span className="hidden sm:inline">تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="تثبيت تطبيق غراس على الآيفون"
          className="glass-control h-10 px-3 rounded-xl flex items-center gap-1.5 text-xs font-extrabold text-emerald-900 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download size={14} className="text-emerald-700" />
          <span className="hidden sm:inline">تثبيت على iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 bg-[#0b261d]/55 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="glass-modal rounded-3xl w-full max-w-sm p-6 space-y-4 text-right"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-extrabold text-lg text-[#0b261d]">
                  تثبيت غراس على الآيفون
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 rounded-xl glass-control flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <ol className="text-sm text-[#28473b] space-y-2 leading-relaxed list-decimal list-inside">
                <li className="flex items-center gap-1.5">
                  <span>اضغط على أيقونة المشاركة</span>
                  <Share size={15} className="text-sky-700 inline shrink-0" />
                  <span>في شريط سفاري</span>
                </li>
                <li>مرر للأسفل واختر «إضافة إلى الصفحة الرئيسية».</li>
                <li>اضغط «إضافة» لتصل إلى غراس كتطبيق وتصلك التنبيهات.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#0b5d44] text-white text-sm font-bold cursor-pointer"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
