import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  cateringService,
  DatabaseNotConfiguredError,
  DatabaseSaveError,
} from '@/services/cateringService';
import type {
  AdditionalServicePayload,
  CateringOrder,
  EventCategory,
  MenuItem,
  OrderItemPayload,
  ServicePackage,
} from '@/types/catering';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

type PrimaryEventChoice = 'buffet' | 'coffee_break' | 'celebration';
type StepNumber = 1 | 2 | 3 | 4 | 5 | 6;
type DishFilter = 'all' | 'food' | 'drinks';

export function OrderPage() {
  const { language, t } = useLanguage();
  const [searchParams] = useSearchParams();

  const initialTypeParam = searchParams.get('type');
  const initialGuestsParam = Number(searchParams.get('guests'));
  const initialServiceParam = searchParams.get('service');
  const initialServicesParam = searchParams.get('services');
  const initialDishParam = searchParams.get('dish');

  const resolvedInitialType: EventCategory | null =
    initialTypeParam === 'buffet' ||
    initialTypeParam === 'coffee_break' ||
    initialTypeParam === 'celebration' ||
    initialTypeParam === 'corporate'
      ? initialTypeParam
      : null;

  const [currentStep, setCurrentStep] = useState<StepNumber>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<StepNumber>(1);

  // Step 1
  const [eventType, setEventType] = useState<EventCategory | null>(resolvedInitialType);

  // Step 2
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('18:00');
  const [venueAddress, setVenueAddress] = useState('');
  const [guestsCount, setGuestsCount] = useState<number>(
    Number.isFinite(initialGuestsParam) && initialGuestsParam >= 5
      ? initialGuestsParam
      : 40
  );

  // Step 3: Dish quantities keyed by menuItem.id
  const [dishFilter, setDishFilter] = useState<DishFilter>('all');
  const [dishQuantities, setDishQuantities] = useState<Record<string, number>>({});

  // Step 4: Additional services keyed by service.slug
  const [selectedServiceSlugs, setSelectedServiceSlugs] = useState<string[]>(() => {
    const list: string[] = [];
    if (initialServiceParam) list.push(initialServiceParam);
    if (initialServicesParam) {
      initialServicesParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((s) => {
          if (!list.includes(s)) list.push(s);
        });
    }
    return list;
  });

  // Step 5: Client details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');

  // Catalog data
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  // Feedback & submission states
  const [stepError, setStepError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<CateringOrder | null>(null);

  useEffect(() => {
    if (resolvedInitialType) {
      setEventType(resolvedInitialType);
    }
  }, [resolvedInitialType]);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      cateringService.getServicePackages(),
      cateringService.getMenuItems(),
    ]).then(([pkgList, dishes]) => {
      if (!mounted) return;
      setServices(pkgList.filter((s) => s.is_active));
      const available = dishes.filter((d) => d.is_available);
      setMenuItems(available);
      if (initialDishParam) {
        const found = available.find((d) => d.slug === initialDishParam);
        if (found) {
          setDishQuantities((prev) => ({
            ...prev,
            [found.id]: found.min_order_qty,
          }));
        }
      }
    });
    return () => {
      mounted = false;
    };
  }, [initialDishParam]);

  const formatKzt = (value: number) =>
    `${new Intl.NumberFormat(language === 'kk' ? 'kk-KZ' : 'ru-RU').format(value)} ${t.common.kzt}`;

  const filteredMenuItems = useMemo(() => {
    if (dishFilter === 'drinks') {
      return menuItems.filter((m) => m.category === 'drinks');
    }
    if (dishFilter === 'food') {
      return menuItems.filter((m) => m.category !== 'drinks');
    }
    return menuItems;
  }, [menuItems, dishFilter]);

  const selectedDishesPayload = useMemo<OrderItemPayload[]>(() => {
    return menuItems
      .filter((item) => (dishQuantities[item.id] ?? 0) > 0)
      .map((item) => ({
        menu_item_id: item.id,
        name_ru: item.name_ru,
        name_kk: item.name_kk,
        quantity: dishQuantities[item.id],
        unit_price_kzt: item.price_kzt,
      }));
  }, [menuItems, dishQuantities]);

  const additionalServicesPayload = useMemo<AdditionalServicePayload[]>(() => {
    const safeGuests = Math.max(5, guestsCount);
    return services
      .filter((s) => selectedServiceSlugs.includes(s.slug))
      .map((s) => {
        let qty = safeGuests;
        if (s.subcategory === 'buffet_decor') qty = 1;
        if (s.subcategory === 'waiter_service') qty = Math.max(1, Math.ceil(safeGuests / 20));
        return {
          service_id: s.id,
          slug: s.slug,
          title_ru: s.title_ru,
          title_kk: s.title_kk,
          quantity: qty,
          unit_price_kzt: s.price_kzt,
        };
      });
  }, [services, selectedServiceSlugs, guestsCount]);

  const estimatedTotalKzt = useMemo(() => {
    const dishesSum = selectedDishesPayload.reduce(
      (sum, d) => sum + d.quantity * d.unit_price_kzt,
      0
    );
    const servicesSum = additionalServicesPayload.reduce(
      (sum, s) => sum + s.quantity * s.unit_price_kzt,
      0
    );
    if (dishesSum + servicesSum > 0) {
      return dishesSum + servicesSum;
    }
    const baseRates: Record<EventCategory, number> = {
      buffet: 8500,
      coffee_break: 4500,
      celebration: 16000,
      corporate: 12000,
    };
    const safeGuests = Math.max(5, guestsCount);
    return eventType ? safeGuests * baseRates[eventType] : 0;
  }, [selectedDishesPayload, additionalServicesPayload, guestsCount, eventType]);

  const adjustDishQty = (item: MenuItem, delta: number) => {
    setDishQuantities((prev) => {
      const current = prev[item.id] ?? 0;
      let next = current + delta;
      if (current === 0 && delta > 0) {
        next = item.min_order_qty;
      } else if (next < item.min_order_qty && delta < 0) {
        next = 0;
      }
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return { ...prev, [item.id]: next };
    });
  };

  const toggleService = (slug: string) => {
    setSelectedServiceSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const validateStep = (step: StepNumber): boolean => {
    setStepError('');
    if (step === 1 && !eventType) {
      setStepError(t.orderPage.errors.selectService);
      return false;
    }
    if (step === 2) {
      if (!eventDate || !eventTime || !venueAddress.trim()) {
        setStepError(t.orderPage.errors.fillEventDetails);
        return false;
      }
      if (!Number.isFinite(guestsCount) || guestsCount < 5) {
        setStepError(t.orderPage.errors.minGuests);
        return false;
      }
    }
    if (step === 5) {
      if (!customerName.trim() || !customerPhone.trim()) {
        setStepError(t.orderPage.errors.fillClientContacts);
        return false;
      }
      const digits = customerPhone.replace(/\D/g, '');
      if (digits.length < 10) {
        setStepError(t.orderPage.errors.invalidPhone);
        return false;
      }
    }
    return true;
  };

  const goToStep = (target: StepNumber) => {
    setStepError('');
    setSubmitError('');
    if (target < currentStep) {
      setCurrentStep(target);
      return;
    }
    for (let s = currentStep; s < target; s += 1) {
      if (!validateStep(s as StepNumber)) return;
    }
    setCurrentStep(target);
    if (target > maxVisitedStep) setMaxVisitedStep(target);
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;
    const next = Math.min(6, currentStep + 1) as StepNumber;
    setCurrentStep(next);
    if (next > maxVisitedStep) setMaxVisitedStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    setStepError('');
    setSubmitError('');
    setCurrentStep((prev) => Math.max(1, prev - 1) as StepNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmSubmit = async () => {
    setSubmitError('');
    if (!validateStep(1) || !validateStep(2) || !validateStep(5) || !eventType) {
      return;
    }

    setSubmitting(true);
    try {
      const payload: CateringOrder = {
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim() || undefined,
        event_type: eventType,
        event_date: eventDate,
        event_time: eventTime,
        guests_count: Math.max(5, guestsCount),
        venue_address: venueAddress.trim(),
        selected_items: selectedDishesPayload,
        additional_services: additionalServicesPayload,
        estimated_total_kzt: estimatedTotalKzt,
        notes: notes.trim() || undefined,
        language,
        status: 'new',
      };
      const result = await cateringService.createOrder(payload);
      setConfirmedOrder(result.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof DatabaseNotConfiguredError) {
        setSubmitError(t.orderPage.errors.supabaseNotConfigured);
      } else if (err instanceof DatabaseSaveError) {
        setSubmitError(`${t.orderPage.errors.supabaseSaveFailed} (${err.message})`);
      } else {
        setSubmitError(t.orderPage.errors.supabaseSaveFailed);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetBuilder = () => {
    setConfirmedOrder(null);
    setCurrentStep(1);
    setMaxVisitedStep(1);
    setSubmitError('');
    setStepError('');
  };

  const stepDefinitions: { num: StepNumber; label: string }[] = [
    { num: 1, label: t.orderPage.steps.step1 },
    { num: 2, label: t.orderPage.steps.step2 },
    { num: 3, label: t.orderPage.steps.step3 },
    { num: 4, label: t.orderPage.steps.step4 },
    { num: 5, label: t.orderPage.steps.step5 },
    { num: 6, label: t.orderPage.steps.step6 },
  ];

  const eventCards: {
    key: PrimaryEventChoice;
    image: string;
    price: string;
  }[] = [
    {
      key: 'buffet',
      image: '/images/service-buffet.jpg',
      price: t.formats.buffetPrice,
    },
    {
      key: 'coffee_break',
      image: '/images/service-coffee.jpg',
      price: t.formats.coffeePrice,
    },
    {
      key: 'celebration',
      image: '/images/service-banquet.jpg',
      price: t.formats.celebrationPrice,
    },
  ];

  // CONFIRMED BY SUPABASE RECEIPT VIEW
  if (confirmedOrder) {
    return (
      <section className="py-20 lg:py-28 bg-cream">
        <Container className="max-w-2xl">
          <div className="rounded-3xl border border-gold/45 bg-ivory/85 p-8 sm:p-12 text-center shadow-luxury space-y-6">
            <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-espresso text-gold-light">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge variant="gold">{t.orderPage.eventTypes[confirmedOrder.event_type]}</Badge>
              <Badge variant="espresso">{t.orderPage.dbConfirmedBadge}</Badge>
            </div>

            <h1 className="font-display text-4xl font-semibold text-espresso">
              {t.orderPage.successTitle}
            </h1>
            <p className="text-sm sm:text-base text-umber leading-relaxed">
              {t.orderPage.successBody}
            </p>

            <div className="rounded-2xl border border-beige bg-cream p-6 text-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-umber">{t.orderPage.orderNumberLabel}</span>
                <span className="font-display text-2xl font-bold text-espresso tracking-wider">
                  {confirmedOrder.order_number || `#${confirmedOrder.id?.slice(0, 8).toUpperCase()}`}
                </span>
              </div>
              <div className="h-px bg-beige" />
              <div className="flex justify-between">
                <span className="text-umber">{t.orderPage.eventDateLabel.replace(' *', '')}:</span>
                <span className="font-medium text-espresso">
                  {confirmedOrder.event_date} • {confirmedOrder.event_time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-umber">{t.orderPage.guestsCountLabel.replace(' *', '')}:</span>
                <span className="font-medium text-espresso">{confirmedOrder.guests_count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-umber">{t.orderPage.estimatedLabel}:</span>
                <span className="font-display text-xl font-semibold text-gold-dark">
                  {formatKzt(confirmedOrder.estimated_total_kzt)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Button type="button" variant="gold" onClick={resetBuilder}>
                {t.orderPage.newOrderBtn}
              </Button>
              <Button to="/admin" variant="secondary">
                {t.orderPage.viewInAdminBtn}
              </Button>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className="py-14 lg:py-22 bg-cream">
      <Container>
        <SectionHeading
          eyebrow={t.orderPage.eyebrow}
          title={t.orderPage.title}
          subtitle={t.orderPage.subtitle}
          as="h1"
        />

        {/* STEP PROGRESS BAR */}
        <div className="mt-10 rounded-2xl border border-beige bg-ivory/80 p-3 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {stepDefinitions.map((step) => {
              const isCurrent = currentStep === step.num;
              const isCompleted = step.num < currentStep;
              const isAccessible = step.num <= maxVisitedStep || isCompleted;

              return (
                <button
                  key={step.num}
                  type="button"
                  disabled={!isAccessible}
                  onClick={() => isAccessible && goToStep(step.num)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all ${
                    isCurrent
                      ? 'bg-espresso text-cream shadow-luxury-sm'
                      : isCompleted
                        ? 'bg-cream text-espresso border border-gold/50 hover:border-gold'
                        : 'bg-cream/50 text-umber/70 border border-beige/70 disabled:cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isCurrent
                        ? 'bg-gold text-obsidian'
                        : isCompleted
                          ? 'bg-gold/25 text-gold-dark'
                          : 'bg-beige text-umber'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : step.num}
                  </span>
                  <span className="text-xs font-semibold leading-tight truncate">
                    {step.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* MAIN STEP CONTENT */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-3xl border border-beige bg-ivory/75 p-6 sm:p-9 shadow-luxury-sm space-y-7">
              {/* STEP 1: SERVICE CHOICE */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <Badge variant="gold">
                      {t.orderPage.stepOf} 1 / 6
                    </Badge>
                    <h2 className="mt-3 font-display text-3xl font-semibold text-espresso">
                      {t.orderPage.step1Title}
                    </h2>
                    <p className="mt-1.5 text-sm text-umber">{t.orderPage.step1Desc}</p>
                  </div>

                  <div className="grid gap-5 md:grid-cols-3">
                    {eventCards.map((card) => {
                      const active = eventType === card.key;
                      const title = t.orderPage.eventTypes[card.key];
                      const desc = t.orderPage.eventDescriptions[card.key];
                      return (
                        <button
                          key={card.key}
                          type="button"
                          onClick={() => {
                            setEventType(card.key);
                            setStepError('');
                          }}
                          className={`group flex h-full flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 ${
                            active
                              ? 'border-espresso ring-2 ring-gold bg-cream shadow-luxury'
                              : 'border-beige bg-cream hover:border-gold/70'
                          }`}
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-espresso">
                            <img
                              src={card.image}
                              alt={title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute top-3 left-3">
                              <Badge variant="cream">{card.price}</Badge>
                            </div>
                            {active && (
                              <div className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-gold text-obsidian shadow">
                                <Check className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="p-5 space-y-2">
                            <h3 className="font-display text-2xl font-semibold text-espresso">
                              {title}
                            </h3>
                            <p className="text-xs leading-relaxed text-umber">{desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: DATE, TIME, VENUE, GUESTS */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <Badge variant="gold">
                      {t.orderPage.stepOf} 2 / 6
                    </Badge>
                    <h2 className="mt-3 font-display text-3xl font-semibold text-espresso">
                      {t.orderPage.step2Title}
                    </h2>
                    <p className="mt-1.5 text-sm text-umber">{t.orderPage.step2Desc}</p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="space-y-2 text-sm">
                      <span className="font-medium text-espresso flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-gold-dark" />
                        {t.orderPage.eventDateLabel}
                      </span>
                      <input
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full rounded-xl border border-beige bg-cream px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                      />
                    </label>

                    <label className="space-y-2 text-sm">
                      <span className="font-medium text-espresso flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-gold-dark" />
                        {t.orderPage.eventTimeLabel}
                      </span>
                      <input
                        type="time"
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                        className="w-full rounded-xl border border-beige bg-cream px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                      />
                    </label>

                    <label className="space-y-2 text-sm sm:col-span-2">
                      <span className="font-medium text-espresso flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-gold-dark" />
                        {t.orderPage.venueAddressLabel}
                      </span>
                      <input
                        type="text"
                        value={venueAddress}
                        onChange={(e) => setVenueAddress(e.target.value)}
                        placeholder={t.orderPage.venuePlaceholder}
                        className="w-full rounded-xl border border-beige bg-cream px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                      />
                    </label>

                    <label className="space-y-2 text-sm sm:col-span-2">
                      <span className="font-medium text-espresso flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-gold-dark" />
                        {t.orderPage.guestsCountLabel}
                      </span>
                      <div className="flex items-center gap-4">
                        <input
                          type="range"
                          min={10}
                          max={350}
                          step={5}
                          value={guestsCount}
                          onChange={(e) => setGuestsCount(Number(e.target.value))}
                          className="flex-1 accent-[#781D1F] cursor-pointer"
                        />
                        <input
                          type="number"
                          min={5}
                          max={1000}
                          value={guestsCount}
                          onChange={(e) => setGuestsCount(Number(e.target.value) || 0)}
                          className="w-28 rounded-xl border border-beige bg-cream px-3 py-2.5 text-sm font-semibold text-espresso text-center focus:border-gold focus:outline-none"
                        />
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 3: DISHES & DRINKS */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <Badge variant="gold">
                      {t.orderPage.stepOf} 3 / 6
                    </Badge>
                    <h2 className="mt-3 font-display text-3xl font-semibold text-espresso">
                      {t.orderPage.step3Title}
                    </h2>
                    <p className="mt-1.5 text-sm text-umber">{t.orderPage.step3Desc}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { key: 'all', label: t.orderPage.step3FilterAll },
                        { key: 'food', label: t.orderPage.step3FilterFood },
                        { key: 'drinks', label: t.orderPage.step3FilterDrinks },
                      ] as { key: DishFilter; label: string }[]
                    ).map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setDishFilter(tab.key)}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                          dishFilter === tab.key
                            ? 'bg-espresso text-cream'
                            : 'bg-cream text-cocoa border border-beige hover:border-gold'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {filteredMenuItems.map((item) => {
                      const qty = dishQuantities[item.id] ?? 0;
                      const title = language === 'kk' ? item.name_kk : item.name_ru;
                      const desc =
                        language === 'kk' ? item.description_kk : item.description_ru;

                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                            qty > 0
                              ? 'border-espresso bg-cream shadow-luxury-sm'
                              : 'border-beige bg-cream/85'
                          }`}
                        >
                          <div className="flex gap-3.5">
                            <img
                              src={item.image_url}
                              alt={title}
                              className="h-20 w-20 rounded-xl object-cover shrink-0 border border-beige"
                            />
                            <div className="space-y-1">
                              <h3 className="font-display text-xl font-semibold text-espresso leading-snug">
                                {title}
                              </h3>
                              <p className="text-xs text-umber line-clamp-2">{desc}</p>
                              <div className="text-xs font-semibold text-gold-dark pt-0.5">
                                {formatKzt(item.price_kzt)} • {t.common.minOrder}{' '}
                                {item.min_order_qty} {t.common.pcs}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-beige flex items-center justify-between">
                            <span className="text-xs text-umber">
                              {qty > 0
                                ? formatKzt(qty * item.price_kzt)
                                : `${item.weight_grams} ${t.common.grams}`}
                            </span>

                            <div className="inline-flex items-center gap-2 rounded-full border border-beige bg-ivory px-2 py-1">
                              <button
                                type="button"
                                onClick={() => adjustDishQty(item, -5)}
                                disabled={qty === 0}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-espresso hover:bg-cream disabled:opacity-35"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[2.2rem] text-center text-xs font-bold text-espresso">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustDishQty(item, 5)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso text-cream hover:bg-cocoa"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4: ADDITIONAL SERVICES */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <Badge variant="gold">
                      {t.orderPage.stepOf} 4 / 6
                    </Badge>
                    <h2 className="mt-3 font-display text-3xl font-semibold text-espresso">
                      {t.orderPage.step4Title}
                    </h2>
                    <p className="mt-1.5 text-sm text-umber">{t.orderPage.step4Desc}</p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {services.map((srv) => {
                      const active = selectedServiceSlugs.includes(srv.slug);
                      const title = language === 'kk' ? srv.title_kk : srv.title_ru;
                      const desc =
                        language === 'kk' ? srv.description_kk : srv.description_ru;
                      const unit =
                        language === 'kk' ? srv.price_unit_kk : srv.price_unit_ru;

                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => toggleService(srv.slug)}
                          className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                            active
                              ? 'border-espresso bg-espresso text-cream shadow-luxury'
                              : 'border-beige bg-cream text-espresso hover:border-gold'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={srv.image_url}
                                alt={title}
                                className="h-14 w-14 rounded-xl object-cover shrink-0 border border-gold/30"
                              />
                              <div>
                                <h3 className="font-display text-xl font-semibold leading-snug">
                                  {title}
                                </h3>
                                <div
                                  className={`text-xs mt-1 ${
                                    active ? 'text-gold-light' : 'text-gold-dark font-semibold'
                                  }`}
                                >
                                  {formatKzt(srv.price_kzt)} • {unit}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                                active
                                  ? 'border-gold-light bg-gold text-obsidian'
                                  : 'border-sand bg-ivory'
                              }`}
                            >
                              {active && <Check className="h-3.5 w-3.5" />}
                            </span>
                          </div>
                          <p
                            className={`mt-3 text-xs leading-relaxed ${
                              active ? 'text-beige/90' : 'text-umber'
                            }`}
                          >
                            {desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 5: CLIENT CONTACTS & NOTES */}
              {currentStep === 5 && (
                <div className="space-y-6">
                  <div>
                    <Badge variant="gold">
                      {t.orderPage.stepOf} 5 / 6
                    </Badge>
                    <h2 className="mt-3 font-display text-3xl font-semibold text-espresso">
                      {t.orderPage.step5Title}
                    </h2>
                    <p className="mt-1.5 text-sm text-umber">{t.orderPage.step5Desc}</p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="space-y-2 text-sm">
                      <span className="font-medium text-espresso">
                        {t.orderPage.customerNameLabel}
                      </span>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full rounded-xl border border-beige bg-cream px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                      />
                    </label>

                    <label className="space-y-2 text-sm">
                      <span className="font-medium text-espresso">
                        {t.orderPage.customerPhoneLabel}
                      </span>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+7 (7__) ___-__-__"
                        className="w-full rounded-xl border border-beige bg-cream px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                      />
                    </label>

                    <label className="space-y-2 text-sm sm:col-span-2">
                      <span className="font-medium text-espresso">
                        {t.orderPage.customerEmailLabel}
                      </span>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full rounded-xl border border-beige bg-cream px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                      />
                    </label>

                    <label className="space-y-2 text-sm sm:col-span-2">
                      <span className="font-medium text-espresso">
                        {t.orderPage.notesLabel}
                      </span>
                      <textarea
                        rows={4}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t.orderPage.notesPlaceholder}
                        className="w-full rounded-xl border border-beige bg-cream px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none resize-none"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 6: FINAL SUMMARY */}
              {currentStep === 6 && (
                <div className="space-y-6">
                  <div>
                    <Badge variant="gold">
                      {t.orderPage.stepOf} 6 / 6
                    </Badge>
                    <h2 className="mt-3 font-display text-3xl font-semibold text-espresso">
                      {t.orderPage.step6Title}
                    </h2>
                    <p className="mt-1.5 text-sm text-umber">{t.orderPage.step6Desc}</p>
                  </div>

                  {/* Summary blocks with quick Edit buttons */}
                  <div className="space-y-4">
                    {/* Block 1 & 2 */}
                    <div className="rounded-2xl border border-beige bg-cream p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-xl font-semibold text-espresso">
                          {t.orderPage.summaryEventBlock}
                        </h3>
                        <button
                          type="button"
                          onClick={() => goToStep(2)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:text-espresso"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          {t.orderPage.editStepBtn}
                        </button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2 text-sm">
                        <div>
                          <span className="text-umber">{t.orderPage.eventTypeLabel}: </span>
                          <span className="font-semibold text-espresso">
                            {eventType ? t.orderPage.eventTypes[eventType] : '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-umber">{t.orderPage.guestsCountLabel.replace(' *', '')}: </span>
                          <span className="font-semibold text-espresso">{guestsCount}</span>
                        </div>
                        <div>
                          <span className="text-umber">{t.orderPage.eventDateLabel.replace(' *', '')}: </span>
                          <span className="font-semibold text-espresso">
                            {eventDate} • {eventTime}
                          </span>
                        </div>
                        <div>
                          <span className="text-umber">{t.orderPage.venueAddressLabel.split(' (')[0]}: </span>
                          <span className="font-semibold text-espresso">{venueAddress}</span>
                        </div>
                      </div>
                    </div>

                    {/* Block 3: Dishes */}
                    <div className="rounded-2xl border border-beige bg-cream p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-xl font-semibold text-espresso">
                          {t.orderPage.summaryDishesBlock}
                        </h3>
                        <button
                          type="button"
                          onClick={() => goToStep(3)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:text-espresso"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          {t.orderPage.editStepBtn}
                        </button>
                      </div>
                      {selectedDishesPayload.length === 0 ? (
                        <p className="text-xs text-umber">{t.orderPage.noDishesSelected}</p>
                      ) : (
                        <ul className="space-y-2 text-sm">
                          {selectedDishesPayload.map((dish) => (
                            <li
                              key={dish.menu_item_id}
                              className="flex justify-between gap-4"
                            >
                              <span className="text-espresso">
                                {language === 'kk' ? dish.name_kk : dish.name_ru} ×{' '}
                                {dish.quantity}
                              </span>
                              <span className="font-semibold text-gold-dark shrink-0">
                                {formatKzt(dish.quantity * dish.unit_price_kzt)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Block 4: Additional services */}
                    <div className="rounded-2xl border border-beige bg-cream p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-xl font-semibold text-espresso">
                          {t.orderPage.summaryExtrasBlock}
                        </h3>
                        <button
                          type="button"
                          onClick={() => goToStep(4)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:text-espresso"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          {t.orderPage.editStepBtn}
                        </button>
                      </div>
                      {additionalServicesPayload.length === 0 ? (
                        <p className="text-xs text-umber">{t.orderPage.noExtrasSelected}</p>
                      ) : (
                        <ul className="space-y-2 text-sm">
                          {additionalServicesPayload.map((srv) => (
                            <li
                              key={srv.service_id}
                              className="flex justify-between gap-4"
                            >
                              <span className="text-espresso">
                                {language === 'kk' ? srv.title_kk : srv.title_ru} ×{' '}
                                {srv.quantity}
                              </span>
                              <span className="font-semibold text-gold-dark shrink-0">
                                {formatKzt(srv.quantity * srv.unit_price_kzt)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Block 5: Client contacts */}
                    <div className="rounded-2xl border border-beige bg-cream p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-xl font-semibold text-espresso">
                          {t.orderPage.summaryClientBlock}
                        </h3>
                        <button
                          type="button"
                          onClick={() => goToStep(5)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:text-espresso"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          {t.orderPage.editStepBtn}
                        </button>
                      </div>
                      <div className="grid gap-1.5 text-sm">
                        <div>
                          <span className="text-umber">{t.orderPage.customerNameLabel.replace(' *', '')}: </span>
                          <span className="font-semibold text-espresso">{customerName}</span>
                        </div>
                        <div>
                          <span className="text-umber">{t.orderPage.customerPhoneLabel.replace(' *', '')}: </span>
                          <span className="font-semibold text-espresso">{customerPhone}</span>
                        </div>
                        {customerEmail && (
                          <div>
                            <span className="text-umber">Email: </span>
                            <span className="font-medium text-espresso">{customerEmail}</span>
                          </div>
                        )}
                        {notes && (
                          <div>
                            <span className="text-umber">{t.orderPage.notesLabel}: </span>
                            <span className="text-cocoa">{notes}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP VALIDATION / DB ERROR MESSAGES */}
              {stepError && (
                <div className="flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
                  <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
                  <span>{stepError}</span>
                </div>
              )}

              {submitError && (
                <div className="flex items-start gap-3 rounded-xl border border-red-400 bg-red-50 px-4 py-3.5 text-sm text-red-950">
                  <AlertTriangle className="h-5 w-5 text-red-700 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* STEP NAVIGATION CONTROLS */}
              <div className="pt-4 border-t border-beige flex flex-wrap items-center justify-between gap-4">
                {currentStep > 1 ? (
                  <Button type="button" variant="secondary" onClick={handlePrev}>
                    <ArrowLeft className="h-4 w-4" />
                    {t.orderPage.prevStepBtn}
                  </Button>
                ) : (
                  <div />
                )}

                {currentStep < 6 ? (
                  <Button type="button" variant="gold" size="lg" onClick={handleNext}>
                    {t.orderPage.nextStepBtn}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="gold"
                    size="lg"
                    disabled={submitting}
                    onClick={handleConfirmSubmit}
                  >
                    <Sparkles className="h-4 w-4" />
                    {submitting ? t.orderPage.submittingBtn : t.orderPage.submitBtn}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT LIVE ESTIMATE SIDEBAR */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="rounded-2xl border border-gold/40 qyz-jibek-gradient text-cream p-6 sm:p-7 shadow-luxury space-y-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="gold">
                  {eventType ? t.orderPage.eventTypes[eventType] : t.orderPage.steps.step1}
                </Badge>
                <span className="text-xs text-gold-light font-semibold">
                  {t.orderPage.stepOf} {currentStep} / 6
                </span>
              </div>

              <h3 className="font-display text-3xl font-semibold text-cream">
                {t.orderPage.summaryTitle}
              </h3>

              <div className="space-y-2.5 text-sm border-y border-gold/25 py-4">
                <div className="flex justify-between text-beige">
                  <span>{t.orderPage.guestsCountLabel.replace(' *', '')}</span>
                  <span className="font-semibold text-cream">{guestsCount}</span>
                </div>
                {eventDate && (
                  <div className="flex justify-between text-beige">
                    <span>{t.orderPage.eventDateLabel.replace(' *', '')}</span>
                    <span className="font-medium text-cream">
                      {eventDate} • {eventTime}
                    </span>
                  </div>
                )}

                {selectedDishesPayload.map((dish) => (
                  <div
                    key={dish.menu_item_id}
                    className="flex justify-between gap-2 text-xs text-beige/90"
                  >
                    <span className="truncate">
                      {language === 'kk' ? dish.name_kk : dish.name_ru} × {dish.quantity}
                    </span>
                    <span className="shrink-0 font-medium text-gold-light">
                      {formatKzt(dish.quantity * dish.unit_price_kzt)}
                    </span>
                  </div>
                ))}

                {additionalServicesPayload.map((srv) => (
                  <div
                    key={srv.service_id}
                    className="flex justify-between gap-2 text-xs text-beige/90"
                  >
                    <span className="truncate">
                      {language === 'kk' ? srv.title_kk : srv.title_ru} × {srv.quantity}
                    </span>
                    <span className="shrink-0 font-medium text-gold-light">
                      {formatKzt(srv.quantity * srv.unit_price_kzt)}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-gold-light">
                  {t.orderPage.estimatedLabel}
                </div>
                <div className="mt-1 font-display text-4xl font-semibold text-cream">
                  {formatKzt(estimatedTotalKzt)}
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-beige/80 pt-1">
                <ShieldCheck className="h-4 w-4 text-gold-light" />
                <span>{t.common.halalBadge}</span>
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
