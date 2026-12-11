import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { Layout } from '@/components/layout/Layout';

const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const BuffetsPage = lazy(() =>
  import('@/pages/BuffetsPage').then((m) => ({ default: m.BuffetsPage }))
);
const SmartBuffetPage = lazy(() =>
  import('@/pages/SmartBuffetPage').then((m) => ({ default: m.SmartBuffetPage }))
);
const MenuCatalogPage = lazy(() =>
  import('@/pages/MenuCatalogPage').then((m) => ({ default: m.MenuCatalogPage }))
);
const OrderPage = lazy(() =>
  import('@/pages/OrderPage').then((m) => ({ default: m.OrderPage }))
);
const AdminPage = lazy(() =>
  import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const StageStubPage = lazy(() =>
  import('@/pages/StageStubPage').then((m) => ({ default: m.StageStubPage }))
);

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-cream">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold border-t-espresso" />
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/buffets" element={<BuffetsPage />} />
              <Route path="/smart-buffet" element={<SmartBuffetPage />} />
              <Route
                path="/coffee-breaks"
                element={<StageStubPage titleRu="Кофе-брейки" titleKk="Кофе-брейктер" />}
              />
              <Route
                path="/celebrations"
                element={
                  <StageStubPage
                    titleRu="Праздничные мероприятия"
                    titleKk="Мерекелік шаралар"
                  />
                }
              />
              <Route path="/menu" element={<MenuCatalogPage />} />
              <Route
                path="/gallery"
                element={<StageStubPage titleRu="Галерея" titleKk="Галерея" />}
              />
              <Route path="/order" element={<OrderPage />} />
              <Route
                path="/about"
                element={<StageStubPage titleRu="О компании" titleKk="Компания туралы" />}
              />
              <Route
                path="/contacts"
                element={<StageStubPage titleRu="Контакты" titleKk="Байланыс" />}
              />
              <Route path="/admin" element={<AdminPage />} />
              <Route
                path="*"
                element={<StageStubPage titleRu="Страница не найдена (404)" titleKk="Бет табылмады (404)" />}
              />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
