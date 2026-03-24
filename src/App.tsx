import { LanguageProvider } from './contexts/LanguageContext';
import { OfflineProvider } from './contexts/OfflineContext';
import { AuthProvider } from './contexts/AuthContext';
import { AppRouter } from './router';

export default function App() {
  return (
    <LanguageProvider>
      <OfflineProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </OfflineProvider>
    </LanguageProvider>
  );
}
