import { useLanguage } from '../../contexts/LanguageContext';

export function TopBar() {
  const { locale, setLocale } = useLanguage();

  return (
    <header className="bg-green-600 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-50">
      <h1 className="text-lg font-bold">Bana-Bana</h1>
      <button
        onClick={() => setLocale(locale === 'fr' ? 'wo' : 'fr')}
        className="bg-green-700 px-3 py-1 rounded text-sm font-medium"
      >
        {locale === 'fr' ? 'WO' : 'FR'}
      </button>
    </header>
  );
}
