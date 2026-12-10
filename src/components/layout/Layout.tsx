import { Outlet, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { useLanguage } from '@/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/utils/whatsapp';

export function Layout() {
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const hideFloatingWhatsApp = pathname.startsWith('/admin');

  const label = language === 'kk' ? 'WhatsApp-қа жазу' : 'Написать в WhatsApp';
  const defaultMsg =
    language === 'kk'
      ? 'Сәлеметсіз бе! QYZ JIBEK кейтеринг бойынша кеңес алғым келеді.'
      : 'Здравствуйте! Хочу проконсультироваться по кейтерингу QYZ JIBEK.';

  return (
    <div className="min-h-screen flex flex-col bg-cream text-espresso">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      {!hideFloatingWhatsApp && (
        <a
          href={buildWhatsAppUrl(defaultMsg)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-gold/60 bg-espresso/95 px-4 py-3 text-xs sm:text-sm font-medium text-cream shadow-luxury backdrop-blur-md transition-all duration-300 hover:bg-wine hover:border-gold hover:scale-105"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-white shrink-0">
            <MessageCircle className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline">{label}</span>
        </a>
      )}
    </div>
  );
}
