import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Settings2,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cateringService } from '@/services/cateringService';
import type { BuffetSubcategory, GalleryItem, ServicePackage } from '@/types/catering';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Badge } from '@/components/ui/Badge';
import { GoldDivider } from '@/components/ui/GoldDivider';
import { Reveal } from '@/components/ui/Reveal';

type BuffetFilter = 'all' | BuffetSubcategory;

export function BuffetsPage() {
  const { language, t } = useLanguage();
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<BuffetFilter>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Interactive buffet calculator state
  const [calcGuests, setCalcGuests] = useState<number>(35);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    'buffet-canapes',
    'buffet-cold-appetizers',
    'buffet-drinks',
  ]);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      cateringService.getServicePackages('buffet'),
      cateringService.getGalleryItems(),
    ]).then(([pkgList, galleryList]) => {
      if (!mounted) return;
      const activePackages = pkgList.filter((item) => item.is_active);
      setServices(activePackages);
      const buffetPhotos = galleryList.filter(
        (g) => g.category === 'buffet' || g.category === 'corporate'
      );
      setGallery(buffetPhotos.length > 0 ? buffetPhotos : galleryList);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((p) => (p === null ? null : (p + 1) % gallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((p) =>
          p === null ? null : (p - 1 + gallery.length) % gallery.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, gallery.length]);

  const filterTabs: { key: BuffetFilter; label: string }[] = [
    { key: 'all', label: t.buffetsPage.filterAll },
    { key: 'canapes', label: t.buffetsPage.subcategories.canapes },
    { key: 'cold_appetizers', label: t.buffetsPage.subcategories.cold_appetizers },
    { key: 'desserts', label: t.buffetsPage.subcategories.desserts },
    { key: 'drinks', label: t.buffetsPage.subcategories.drinks },
    { key: 'fruit_compositions', label: t.buffetsPage.subcategories.fruit_compositions },
    { key: 'buffet_decor', label: t.buffetsPage.subcategories.buffet_decor },
    { key: 'waiter_service', label: t.buffetsPage.subcategories.waiter_service },
  ];

  const filteredServices = useMemo(() => {
    if (activeFilter === 'all') return services;
    return services.filter((item) => item.subcategory === activeFilter);
  }, [services, activeFilter]);

  const toggleCalcService = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const estimatedTotal = useMemo(() => {
    const safeGuests = Math.max(10, calcGuests);
    return services.reduce((sum, srv) => {
      if (!selectedSlugs.includes(srv.slug)) return sum;
      if (srv.subcategory === 'buffet_decor') {
        return sum + srv.price_kzt;
      }
      if (srv.subcategory === 'waiter_service') {
        const waitersNeeded = Math.max(1, Math.ceil(safeGuests / 20));
        return sum + srv.price_kzt * waitersNeeded;
      }
      return sum + srv.price_kzt * safeGuests;
    }, 0);
  }, [services, selectedSlugs, calcGuests]);

  const formatKzt = (value: number) =>
    `${new Intl.NumberFormat(language === 'kk' ? 'kk-KZ' : 'ru-RU').format(value)} ${t.common.kzt}`;

  const orderWithCalculatorUrl = `/order?type=buffet&guests=${Math.max(
    10,
    calcGuests
  )}&services=${encodeURIComponent(selectedSlugs.join(','))}`;

  const activePhoto = lightboxIndex !== null ? gallery[lightboxIndex] : null;

  return (
    <div className="overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[68vh] flex items-center bg-[#110607] text-cream">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/images/service-buffet.jpg"
            alt="Фуршеты QYZ JIBEK в Кызылорде"
            className="h-full w-full object-cover animate-slow-zoom opacity-100"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, rgba(12,5,6,0.88) 0%, rgba(72,14,16,0.58) 42%, rgba(120,29,31,0.16) 72%, rgba(120,29,31,0.04) 100%)',
            }}
          />
        </div>

        <Container className="relative z-10 py-20 lg:py-24">
          <div className="max-w-3xl space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-3 rounded-full border border-gold/45 bg-obsidian/65 px-4 py-1.5 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-gold-light" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-light">
                {t.buffetsPage.eyebrow}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-semibold leading-[1.04] text-cream">
              {t.buffetsPage.titleMain}
              <span className="block italic font-normal text-gold-light mt-1">
                {t.buffetsPage.titleAccent}
              </span>
            </h1>

            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-beige/90 font-light">
              {t.buffetsPage.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button to="/order?type=buffet" variant="gold" size="lg">
                {t.buffetsPage.primaryCta}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <a
                href="#buffet-calculator"
                className="inline-flex items-center justify-center gap-2.5 rounded-full font-medium whitespace-nowrap px-8 py-4 text-sm md:text-base tracking-wide bg-obsidian/45 text-cream border border-gold/65 hover:bg-cream/15 hover:text-gold-light hover:border-gold-light backdrop-blur-sm transition-all duration-300"
              >
                <Calculator className="h-4 w-4" />
                {t.buffetsPage.secondaryCta}
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. PHOTOGRAPHY OF BUFFET TABLES */}
      <section className="py-16 lg:py-22 bg-ivory/80 border-b border-beige">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow={t.buffetsPage.tablesEyebrow}
              title={t.buffetsPage.tablesTitle}
              subtitle={t.buffetsPage.tablesSubtitle}
            />
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {gallery.slice(0, 4).map((photo, idx) => {
              const title = language === 'kk' ? photo.title_kk : photo.title_ru;
              const loc =
                language === 'kk' ? photo.event_location_kk : photo.event_location_ru;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-beige bg-espresso text-left focus:outline-none focus:ring-2 focus:ring-gold"
                >
                  <img
                    src={photo.image_url}
                    alt={title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(12,5,6,0) 45%, rgba(120,29,31,0.48) 76%, rgba(14,5,6,0.9) 100%)',
                    }}
                  />
                  <div className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold/45 bg-obsidian/70 text-gold-light opacity-0 group-hover:opacity-100 transition-opacity">
                    <Expand className="h-4 w-4" />
                  </div>
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 text-cream">
                    <div className="text-[10px] uppercase tracking-[0.15em] text-gold-light">
                      {loc}
                    </div>
                    <h3 className="mt-0.5 font-display text-lg font-semibold leading-snug">
                      {title}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. ALL 7 BUFFET SERVICE CARDS (EDITABLE PRICES VIA ADMIN) */}
      <section className="py-20 lg:py-28 bg-cream">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow={t.buffetsPage.servicesEyebrow}
              title={t.buffetsPage.servicesTitle}
              subtitle={t.buffetsPage.servicesSubtitle}
              action={
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-full border border-beige bg-ivory px-4 py-2 text-xs font-medium text-umber hover:border-gold hover:text-espresso transition-colors"
                >
                  <Settings2 className="h-3.5 w-3.5 text-gold-dark" />
                  {t.buffetsPage.editInAdminHint}
                </Link>
              }
            />
          </Reveal>

          {/* Category filter pills */}
          <div className="mt-10 flex flex-wrap gap-2.5">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-300 ${
                  activeFilter === tab.key
                    ? 'bg-espresso text-cream shadow-luxury-sm'
                    : 'bg-ivory text-cocoa border border-beige hover:border-gold/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((srv) => {
              const title = language === 'kk' ? srv.title_kk : srv.title_ru;
              const desc = language === 'kk' ? srv.description_kk : srv.description_ru;
              const unit = language === 'kk' ? srv.price_unit_kk : srv.price_unit_ru;
              const minOrder = language === 'kk' ? srv.min_order_kk : srv.min_order_ru;
              const highlights =
                language === 'kk' ? srv.highlights_kk : srv.highlights_ru;
              const subcatLabel =
                t.buffetsPage.subcategories[
                  srv.subcategory as BuffetSubcategory
                ] ?? srv.subcategory;

              return (
                <article
                  key={srv.id}
                  className="luxury-card group flex h-full flex-col overflow-hidden bg-ivory/65"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-espresso">
                    <img
                      src={srv.image_url}
                      alt={title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-3.5 left-3.5">
                      <Badge variant="cream">{subcatLabel}</Badge>
                    </div>
                    <div className="absolute top-3.5 right-3.5">
                      <Badge variant="espresso">{t.common.halalBadge}</Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div className="space-y-3">
                      <h3 className="font-display text-2xl font-semibold text-espresso leading-snug">
                        {title}
                      </h3>
                      <p className="text-sm leading-relaxed text-umber">{desc}</p>
                      <ul className="space-y-1.5 pt-1">
                        {highlights.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-xs text-cocoa"
                          >
                            <Check className="h-3.5 w-3.5 text-gold-dark shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-4 border-t border-beige space-y-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <div>
                          <div className="font-display text-3xl font-semibold text-gold-dark leading-none">
                            {formatKzt(srv.price_kzt)}
                          </div>
                          <div className="text-xs text-umber mt-1">{unit}</div>
                        </div>
                        <span className="text-xs text-umber text-right">{minOrder}</span>
                      </div>

                      <Button
                        to={`/order?type=buffet&service=${encodeURIComponent(srv.slug)}`}
                        variant="gold"
                        className="w-full"
                      >
                        {t.buffetsPage.orderBuffetBtn}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <Container>
        <GoldDivider />
      </Container>

      {/* 4. INTERACTIVE BUFFET CALCULATOR */}
      <section id="buffet-calculator" className="py-20 lg:py-24 bg-cream">
        <Container>
          <div className="rounded-3xl border border-gold/35 qyz-jibek-gradient text-cream p-5 sm:p-10 lg:p-12 shadow-luxury overflow-hidden">
            <div className="grid gap-8 lg:gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-7 min-w-0 space-y-6">
                <SectionHeading
                  eyebrow={t.buffetsPage.calculatorEyebrow}
                  title={t.buffetsPage.calculatorTitle}
                  subtitle={t.buffetsPage.calculatorSubtitle}
                  light
                />

                <div className="space-y-3">
                  <label
                    htmlFor="calc-guests"
                    className="flex items-center justify-between text-sm font-medium text-beige"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Users className="h-4 w-4 text-gold-light" />
                      {t.buffetsPage.guestsInputLabel}
                    </span>
                    <span className="font-display text-2xl text-gold-light font-semibold">
                      {calcGuests} {t.common.guestsLabel}
                    </span>
                  </label>
                  <input
                    id="calc-guests"
                    type="range"
                    min={15}
                    max={300}
                    step={5}
                    value={calcGuests}
                    onChange={(e) => setCalcGuests(Number(e.target.value))}
                    className="w-full accent-[#C99A4E] cursor-pointer"
                  />
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-medium text-beige">
                    {t.buffetsPage.selectedComponentsLabel}
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {services.map((srv) => {
                      const checked = selectedSlugs.includes(srv.slug);
                      const label = language === 'kk' ? srv.title_kk : srv.title_ru;
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => toggleCalcService(srv.slug)}
                          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-xs sm:text-sm transition-all ${
                            checked
                              ? 'border-gold-light bg-gold/20 text-cream'
                              : 'border-gold/25 bg-obsidian/45 text-beige/80 hover:border-gold/50'
                          }`}
                        >
                          <span className="font-medium leading-snug">{label}</span>
                          <span className="shrink-0 font-semibold text-gold-light">
                            {formatKzt(srv.price_kzt)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 min-w-0">
                <div className="rounded-2xl border border-gold/40 bg-obsidian/70 p-5 sm:p-8 backdrop-blur-md space-y-6">
                  <div>
                    <div className="text-xs uppercase tracking-[0.18em] text-gold-light">
                      {t.buffetsPage.estimatedTotalLabel}
                    </div>
                    <div className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-cream">
                      {formatKzt(estimatedTotal)}
                    </div>
                    <div className="mt-2 text-xs text-beige/80">
                      {calcGuests} {t.common.guestsLabel} • {selectedSlugs.length}{' '}
                      {language === 'kk' ? 'бағыт таңдалды' : 'позиций выбрано'}
                    </div>
                  </div>

                  <div className="h-px bg-gold/25" />

                  <Button
                    to={orderWithCalculatorUrl}
                    variant="gold"
                    size="lg"
                    className="w-full"
                  >
                    {t.buffetsPage.orderWithEstimateBtn}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* GALLERY LIGHTBOX MODAL */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/90 p-4 backdrop-blur-md"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl border border-gold/40 bg-espresso overflow-hidden shadow-luxury"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-obsidian/75 text-cream hover:text-gold-light"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-[16/10] bg-obsidian">
              <img
                src={activePhoto.image_url}
                alt={language === 'kk' ? activePhoto.title_kk : activePhoto.title_ru}
                className="h-full w-full object-cover"
              />
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((p) =>
                        p === null ? 0 : (p - 1 + gallery.length) % gallery.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-obsidian/75 text-cream hover:text-gold-light"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((p) => (p === null ? 0 : (p + 1) % gallery.length))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-obsidian/75 text-cream hover:text-gold-light"
                    aria-label="Next"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-cream">
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-gold-light">
                  {language === 'kk'
                    ? activePhoto.event_location_kk
                    : activePhoto.event_location_ru}{' '}
                  • {activePhoto.guests_count} {t.common.guestsLabel}
                </div>
                <h3 className="mt-1 font-display text-2xl font-semibold">
                  {language === 'kk' ? activePhoto.title_kk : activePhoto.title_ru}
                </h3>
              </div>
              <Button to="/order?type=buffet" variant="gold" size="sm">
                {t.buffetsPage.orderBuffetBtn}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
