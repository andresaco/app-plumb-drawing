import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useI18n } from '../i18n';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useI18n();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[72px] left-3 z-40 flex items-center gap-2 rounded-lg bg-[#141416]/90 dark:bg-[#1E1E24]/95 px-3 py-1.5 text-xs font-medium text-[#F4F4F5] border border-white/10 shadow-md backdrop-blur-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#CCFF00] shrink-0" />
      <span>{t.pwa.offlineNotice}</span>
    </div>
  );
};
