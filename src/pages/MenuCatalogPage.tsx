import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Coffee,
  ListChecks,
  PartyPopper,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cateringService } from '@/services/cateringService';
import type { MenuItem } from '@/types/catering';
import { Container } from '@/components/ui/Container';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

type CatalogSectionKey = 'coffee_break' | 'buffet' | 'celebration';

interface SectionMeta {
  key: CatalogSectionKey;
  titleRu: string;
  titleKk: string;
  subtitleRu: string;
  subtitleKk: string;
  icon: typeof Coffee;
}

const CATALOG_SECTIONS: SectionMeta[] = [
  {
    key: 'coffee_break',
    titleRu: 'Кофе-брейки',
    titleKk: 'Кофе-брейктер',
    subtitleRu:
      'Позиции для деловых встреч, конференций и утренних приёмов: свежая выпечка, мини-сэндвичи, десерты и спешелти-кофе.',
    subtitleKk:
      'Іскерлік кездесулер мен конференцияларға арналған тағамдар: жаңа піскен тоқаштар, мини-сэндвичтер, десерттер және спешелти-кофе.',
    icon: Coffee,
  },
  {
    key: 'buffet',
    titleRu: 'Фуршеты',
    titleKk: 'Фуршеттер',
    subtitleRu:
      'Изящные канапе, тарталетки, гастро-плато и порционные фуршетные закуски для презентаций, открытий и светских вечеров.',
    subtitleKk:
      'Тұсаукесерлер мен салтанатты кештерге арналған канапелер, тарталеткалар, гастро-плато және фуршеттік тіскебасарлар.',
    icon: UtensilsCrossed,
  },
  {
    key: 'celebration',
    titleRu: 'Мероприятия',
    titleKk: 'Мерекелік шаралар',
    subtitleRu:
      'Основные горячие блюда, национальная кухня, шашлыки и праздничные десерты для банкетов, свадеб и Қыз ұзату.',
    subtitleKk:
      'Банкеттер, үйлену тойлары және Қыз ұзатуға арналған негізгі ыстық тағамдар, ұлттық асүй және мерекелік десерттер.',
    icon: PartyPopper,
  },
];

function getIngredientsList(item: MenuItem, language: 'ru' | 'kk'): string[] {
  const explicit = language === 'kk' ? item.ingredients_kk : item.ingredients_ru;
  if (explicit && explicit.length > 0) return explicit;
  const desc = language === 'kk' ? item.description_kk : item.description_ru;
  return desc
    .split(/[.,;]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 2);
}

export function MenuCatalogPage() {
  const { language, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  const initialSectionParam = searchParams.get('section');
  const initialSection: CatalogSectionKey =
    initialSectionParam === 'coffee_break' ||
    initialSectionParam === 'buffet' ||
    initialSectionParam === 'celebration'
      ? initialSectionParam
      : 'coffee_break';

  const [activeSection, setActiveSection] = useState<CatalogSectionKey>(initialSection);
  const [sectionFading, setSectionFading] = useState(false);
  const switchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    cateringService
      .getMenuItems()
      .then((items) => {
        if (!mounted) return;
        setMenuItems(items.filter((i) => i.is_available));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedDish) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedDish(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedDish]);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current !== null) {
        window.clearTimeout(switchTimerRef.current);
      }
    };
  }, []);

  const handleSelectSection = (key: CatalogSectionKey) => {
    if (key === activeSection) return;
    if (switchTimerRef.current !== null) {
      window.clearTimeout(switchTimerRef.current);
    }
    setSectionFading(true);
    switchTimerRef.current = window.setTimeout(() => {
      setActiveSection(key);
      setSearchParams({ section: key }, { replace: true });
      window.requestAnimationFrame(() => {
        setSectionFading(false);
      });
    }, 180);
  };

  // Strict per-section filtering: no dishes from other event types appear in the active section
  const sectionCounts = useMemo(() => {
    return {
      coffee_break: menuItems.filter((i) => i.category === 'coffee_break').length,
      buffet: menuItems.filter((i) => i.category === 'buffet').length,
      celebration: menuItems.filter((i) => i.category === 'celebration').length,
    };
  }, [menuItems]);

  const activeItems = useMemo(() => {
    return menuItems.filter((item) => item.category === activeSection);
  }, [menuItems, activeSection]);

  const currentMeta =
    CATALOG_SECTIONS.find((s) => s.key === activeSection) ?? CATALOG_SECTIONS[0];

  const formatKzt = (value: number) =>
    `${new Intl.NumberFormat(language === 'kk' ? 'kk-KZ' : 'ru-RU').format(value)} ${t.common.kzt}`;

  return (
    <div className="bg-cream min-h-screen pb-24">
      {/* Header banner matching existing site style */}
      <section className="relative overflow-hidden border-b border-beige bg-ivory py-14 sm:py-20">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 85% 15%, rgba(195,157,99,0.16), transparent 48%), radial-gradient(circle at 12% 85%, rgba(148,35,37,0.08), transparent 45%)',
          }}
          aria-hidden="true"
        />
        <Container className="relative z-10">
          <Reveal>
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-gold-dark font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
                {language === 'kk' ? 'QYZ JIBEK · Мәзір каталогы' : 'QYZ JIBEK · Каталог меню'}
              </span>
              <h1 className="mt-3 font-display text-4xl sm:text-6xl font-normal leading-[0.98] text-espresso">
                {t.nav.menu}
              </h1>
              <p className="mt-4 font-display text-lg sm:text-xl text-cocoa leading-relaxed">
                {language === 'kk'
                  ? 'Форматты таңдаңыз: әр бөлімде тек сол іс-шараға арналған тағамдар берілген. Әр тағамның толық құрамын көруге болады.'
                  : 'Выберите нужный формат мероприятия: в каждом разделе собраны только блюда для выбранного события, с подробным составом каждой позиции.'}
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      <Container className="mt-10 space-y-10">
        {/* 3 Event Section Tabs */}
        <div className="grid gap-4 md:grid-cols-3">
          {CATALOG_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const isActive = activeSection === sec.key;
            const count = sectionCounts[sec.key];
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => handleSelectSection(sec.key)}
                className={`text-left rounded-3xl border p-5 sm:p-6 transition-all duration-300 ${
                  isActive
                    ? 'border-gold bg-ivory shadow-luxury ring-1 ring-gold/40'
                    : 'border-beige bg-ivory/65 hover:border-gold/60 hover:bg-ivory'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                      isActive
                        ? 'border-gold bg-espresso text-cream'
                        : 'border-beige bg-cream text-gold-dark'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <Badge variant={isActive ? 'gold' : 'espresso'}>
                    {count} {language === 'kk' ? 'тағам' : 'позиций'}
                  </Badge>
                </div>
                <h2 className="mt-4 font-display text-2xl sm:text-3xl font-medium text-espresso">
                  {language === 'kk' ? sec.titleKk : sec.titleRu}
                </h2>
                <p className="mt-2 text-xs text-umber leading-relaxed">
                  {language === 'kk' ? sec.subtitleKk : sec.subtitleRu}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Section Header + Dishes Grid with smooth crossfade */}
        <div
          className={`space-y-8 transition-all duration-300 ease-luxury ${
            sectionFading ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
          }`}
        >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-beige pb-5">
          <div>
            <span className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">
              {language === 'kk' ? 'Таңдалған бөлім' : 'Раздел каталога'}
            </span>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl text-espresso">
              {language === 'kk' ? currentMeta.titleKk : currentMeta.titleRu}
            </h2>
          </div>
          <Button to={`/order?type=${activeSection}`} variant="gold" size="sm">
            {t.hero.primaryCta}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Dishes Grid */}
        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold border-t-espresso" />
          </div>
        ) : activeItems.length === 0 ? (
          <div className="rounded-3xl border border-beige bg-ivory p-10 text-center text-umber">
            {language === 'kk'
              ? 'Бұл бөлімде әзірге қолжетімді тағамдар жоқ.'
              : 'В этом разделе пока нет доступных блюд.'}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeItems.map((item) => {
              const title = language === 'kk' ? item.name_kk : item.name_ru;
              const desc = language === 'kk' ? item.description_kk : item.description_ru;
              const ingredients = getIngredientsList(item, language);

              return (
                <article
                  key={item.id}
                  className="luxury-card group flex flex-col overflow-hidden bg-ivory"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDish(item)}
                    className="relative h-60 overflow-hidden bg-sand text-left"
                    aria-label={title}
                  >
                    <img
                      loading="lazy"
                      decoding="async"
                      src={item.image_url}
                      alt={title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                    />
                    {item.is_halal && (
                      <div className="absolute top-3.5 right-3.5">
                        <Badge variant="espresso">{t.common.halalBadge}</Badge>
                      </div>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-display text-2xl font-medium text-espresso leading-snug">
                        {title}
                      </h3>
                      <p className="mt-2 font-display text-base text-umber leading-relaxed">
                        {desc}
                      </p>

                      {/* Compact composition preview */}
                      <div className="mt-4 pt-3 border-t border-beige/70">
                        <div className="text-[10px] uppercase tracking-[0.18em] text-gold-dark font-semibold mb-1.5">
                          {language === 'kk' ? 'Негізгі құрамы' : 'Состав'}
                        </div>
                        <ul className="space-y-1">
                          {ingredients.slice(0, 3).map((ing) => (
                            <li key={ing} className="flex items-start gap-2 text-xs text-cocoa">
                              <Check className="h-3.5 w-3.5 text-gold-dark shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{ing}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-beige space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-[0.18em] text-gold-dark font-semibold">
                          {item.weight_grams} {t.common.grams} · {t.common.minOrder}{' '}
                          {item.min_order_qty} {t.common.pcs}
                        </span>
                        <span className="font-display text-2xl font-semibold text-wine">
                          {formatKzt(item.price_kzt)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedDish(item)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-gold-dark/50 bg-cream px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-espresso hover:border-wine hover:text-wine transition-colors"
                        >
                          <ListChecks className="h-3.5 w-3.5" />
                          {language === 'kk' ? 'Құрамы' : 'Состав меню'}
                        </button>
                        <Link
                          to={`/order?dish=${item.slug}&type=${activeSection}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-espresso text-cream hover:bg-wine hover:border-wine transition-colors"
                          aria-label={t.hero.primaryCta}
                        >
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        </div>
      </Container>

      {/* Dish Composition Modal */}
      {selectedDish && (
        <div
          className="fixed inset-0 z-50 bg-obsidian/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedDish(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] rounded-3xl border border-beige bg-cream shadow-luxury overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-60 sm:h-72 bg-sand shrink-0">
              <img
                src={selectedDish.image_url}
                alt={language === 'kk' ? selectedDish.name_kk : selectedDish.name_ru}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedDish(null)}
                className="absolute top-4 right-4 h-10 w-10 rounded-full bg-obsidian/70 text-cream border border-gold/40 flex items-center justify-center hover:bg-obsidian transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              {selectedDish.is_halal && (
                <div className="absolute top-4 left-4">
                  <Badge variant="espresso">{t.common.halalBadge}</Badge>
                </div>
              )}
            </div>

            <div className="overflow-y-auto p-6 sm:p-8 space-y-5">
              <div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-gold-dark font-semibold">
                  {language === 'kk' ? currentMeta.titleKk : currentMeta.titleRu}
                </div>
                <h3 className="mt-1 font-display text-3xl text-espresso leading-tight">
                  {language === 'kk' ? selectedDish.name_kk : selectedDish.name_ru}
                </h3>
                <p className="mt-2 font-display text-lg text-cocoa leading-relaxed">
                  {language === 'kk' ? selectedDish.description_kk : selectedDish.description_ru}
                </p>
              </div>

              <div className="rounded-2xl border border-beige bg-ivory p-5 space-y-3">
                <div className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold">
                  {language === 'kk' ? 'Тағамның толық құрамы' : 'Подробный состав блюда'}
                </div>
                <ul className="space-y-2">
                  {getIngredientsList(selectedDish, language).map((ing) => (
                    <li key={ing} className="flex items-start gap-2.5 text-sm text-espresso">
                      <Check className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                      <span>{ing}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-beige">
                <div>
                  <div className="text-xs text-umber">
                    {selectedDish.weight_grams} {t.common.grams} · {t.common.minOrder}{' '}
                    {selectedDish.min_order_qty} {t.common.pcs}
                  </div>
                  <div className="font-display text-3xl font-semibold text-wine">
                    {formatKzt(selectedDish.price_kzt)}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button to="/smart-buffet" variant="secondary" size="sm">
                    {t.nav.smartBuffet}
                  </Button>
                  <Button
                    to={`/order?dish=${selectedDish.slug}&type=${activeSection}`}
                    variant="gold"
                  >
                    {t.hero.primaryCta}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
