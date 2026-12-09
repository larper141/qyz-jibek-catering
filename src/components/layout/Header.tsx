import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Phone, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/Button';

export function Header() {
  const { language, setLanguage, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
  }, [location.pathname]);

  const serviceLinks = [
    { to: '/buffets', label: t.nav.buffets },
    { to: '/coffee-breaks', label: t.nav.coffeeBreaks },
    { to: '/celebrations', label: t.nav.celebrations },
  ];

  const mainLinks = [
    { to: '/smart-buffet', label: t.nav.smartBuffet },
    { to: '/menu', label: t.nav.menu },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/about', label: t.nav.about },
    { to: '/contacts', label: t.nav.contacts },
  ];

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-underline whitespace-nowrap text-sm font-medium transition-colors duration-300 ${
      isActive ? 'text-gold-dark' : 'text-espresso/85 hover:text-gold-dark'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ease-luxury ${
        scrolled
          ? 'bg-cream/95 backdrop-blur-md border-b border-beige shadow-luxury-sm'
          : 'bg-cream/90 backdrop-blur-sm border-b border-beige/60'
      }`}
    >
      {/* Top utility strip */}
      <div className="hidden lg:block border-b border-beige/70 bg-ivory/75">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 lg:px-12 py-1.5 text-xs text-umber">
          <div className="flex items-center gap-5">
            <span>{t.brand.city}</span>
            <span className="h-3 w-px bg-sand" />
            <span className="text-gold-dark font-semibold">{t.common.halalBadge}</span>
          </div>
          <div className="flex items-center gap-5">
            <a
              href="tel:+77026234498"
              className="inline-flex items-center gap-1.5 text-espresso hover:text-gold-dark transition-colors whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 text-gold-dark" />
              {t.common.callUs}
            </a>
            <span className="h-3 w-px bg-sand" />
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-umber hover:text-espresso transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" />
              {t.nav.admin}
            </Link>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 py-3.5">
        <Link to="/" className="group flex items-center gap-3 shrink-0">
          <div className="relative h-12 w-12 rounded-full border border-gold/75 bg-[#7e1c1c] overflow-hidden shadow-luxury-sm transition-transform duration-500 group-hover:scale-105">
            <img
              src="/images/qyz-jibek-logo.jpg"
              alt="QYZ JIBEK"
              className="h-full w-full object-cover object-[50%_27%] scale-[1.16]"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-xl sm:text-2xl font-semibold tracking-[0.14em] text-espresso leading-none whitespace-nowrap">
              {t.brand.name}
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-umber mt-1 whitespace-nowrap">
              {t.brand.subtitle}
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            {t.nav.home}
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium text-espresso/85 hover:text-gold-dark transition-colors py-2"
            >
              {t.nav.servicesLabel}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  servicesOpen ? 'rotate-180 text-gold-dark' : ''
                }`}
              />
            </button>
            <div
              className={`absolute left-0 top-full w-64 rounded-2xl border border-beige bg-cream p-2 shadow-luxury transition-all duration-300 ${
                servicesOpen
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 -translate-y-2 pointer-events-none'
              }`}
            >
              {serviceLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `block rounded-xl px-4 py-2.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-ivory text-gold-dark font-semibold'
                        : 'text-espresso hover:bg-ivory/80 hover:text-gold-dark'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          {mainLinks.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div
            className="inline-flex items-center rounded-full border border-beige bg-ivory p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLanguage('ru')}
              className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wider transition-all ${
                language === 'ru'
                  ? 'bg-espresso text-cream shadow-sm'
                  : 'text-umber hover:text-espresso'
              }`}
            >
              RU
            </button>
            <button
              type="button"
              onClick={() => setLanguage('kk')}
              className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wider transition-all ${
                language === 'kk'
                  ? 'bg-espresso text-cream shadow-sm'
                  : 'text-umber hover:text-espresso'
              }`}
            >
              KZ
            </button>
          </div>

          <Button to="/order" variant="gold" size="sm">
            {t.common.orderCta}
          </Button>
        </div>

        {/* Mobile controls */}
        <div className="flex lg:hidden items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLanguage(language === 'ru' ? 'kk' : 'ru')}
            className="rounded-full border border-beige bg-ivory px-3 py-1.5 text-xs font-semibold text-espresso"
          >
            {language === 'ru' ? 'KZ' : 'RU'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-beige bg-ivory text-espresso"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-beige bg-cream px-5 py-6 space-y-4">
          <div className="grid gap-1">
            <NavLink to="/" end className="rounded-xl px-3 py-2.5 text-base font-medium text-espresso hover:bg-ivory">
              {t.nav.home}
            </NavLink>
            {serviceLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="rounded-xl px-3 py-2.5 text-base font-medium text-espresso hover:bg-ivory"
              >
                {item.label}
              </NavLink>
            ))}
            {mainLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="rounded-xl px-3 py-2.5 text-base font-medium text-espresso hover:bg-ivory"
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/admin"
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-umber hover:bg-ivory"
            >
              {t.nav.admin}
            </NavLink>
          </div>
          <div className="pt-2 border-t border-beige">
            <Button to="/order" variant="gold" className="w-full">
              {t.common.orderCta}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
