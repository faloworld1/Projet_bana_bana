import { WifiOff } from 'lucide-react';
import { useOffline } from '../../contexts/OfflineContext';
import { useLanguage } from '../../contexts/LanguageContext';

export function OfflineBanner() {
  const { isOnline } = useOffline();
  const { t } = useLanguage();

  if (isOnline) return null;

  return (
    <div className="bg-yellow-100 text-yellow-800 px-4 py-2 flex items-center gap-2 text-sm">
      <WifiOff size={16} />
      {t('offline_message')}
    </div>
  );
}
