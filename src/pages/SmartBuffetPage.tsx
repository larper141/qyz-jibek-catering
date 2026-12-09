import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  MapPin,
  Minus,
  Phone,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  User,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cateringService } from '@/services/cateringService';
import type { EventCategory, MenuItem, ServicePackage } from '@/types/catering';
import {
  BUFFET_GROUPS,
  calculateDishQty,
  generateSmartBuffetPlans,
  inferBuffetGroup,
  type BuffetTierKey,
  type PlannedDishLine,
  type SmartBuffetPlanResult,
} from '@/utils/smartBuffetPlanner';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';

interface SelectedServiceLine {
  service: ServicePackage;
  quantity: number;
}

const PRIORITY_SERVICE_SLUGS = [
  'buffet-delivery',
  'buffet-waiters',
  'buffet-tableware',
  'buffet-decor',
];

function getDefaultServiceQty(service: ServicePackage, guests: number): number {
  const unit = service.price_unit_ru.toLowerCase();
  if (unit.includes('персон')) return Math.max(1, guests);
  if (unit.includes('официант')) return Math.max(1, Math.ceil(guests / 20));
  return 1;
}

export function SmartBuffetPage() {
  const { language, t } = useLanguage();

  const [catalog, setCatalog] = useState<MenuItem[]>([]);
  const [servicesCatalog, setServicesCatalog] = useState<ServicePackage[]>([]);
  const [loading, setLoading] = useState(true);

  // Builder inputs
  const [guests, setGuests] = useState<number>(30);
  const [budgetKzt, setBudgetKzt] = useState<number>(250000);
  const [eventType, setEventType] = useState<EventCategory>('buffet');
  const [eventDate, setEventDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });

  // Generated plans & active editable state
  const [planResult, setPlanResult] = useState<SmartBuffetPlanResult | null>(null);
  const [activeTier, setActiveTier] = useState<BuffetTierKey>('standard');
  const [selectedDishes, setSelectedDishes] = useState<PlannedDishLine[]>([]);
  const [selectedServices, setSelectedServices] = useState<Record<string, SelectedServiceLine>>({});

  // Dish picker modal (for adding or replacing a dish)
  const [pickerMode, setPickerMode] = useState<{
    open: boolean;
    replaceItemId: string | null;
  }>({ open: false, replaceItemId: null });
  const [pickerSearch, setPickerSearch] = useState('');

  // Order modal state
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [orderComment, setOrderComment] = useState('');
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderNumber: string;
    totalKzt: number;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([cateringService.getMenuItems(), cateringService.getServicePackages()])
      .then(([menu, srvs]) => {
        if (!mounted) return;
        setCatalog(menu);
        const activeServices = srvs.filter((s) => s.is_active);
        const sortedServices = [...activeServices].sort((a, b) => {
          const idxA = PRIORITY_SERVICE_SLUGS.indexOf(a.slug);
          const idxB = PRIORITY_SERVICE_SLUGS.indexOf(b.slug);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return a.sort_order - b.sort_order;
        });
        setServicesCatalog(sortedServices);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const formatKzt = (value: number) =>
    `${new Intl.NumberFormat(language === 'kk' ? 'kk-KZ' : 'ru-RU').format(Math.round(value))} ${t.common.kzt}`;

  const getGroupLabel = (groupKey: string) => {
    const found = BUFFET_GROUPS.find((g) => g.key === groupKey);
    if (!found) return groupKey;
    return language === 'kk' ? found.labelKk : found.labelRu;
  };

  const handleGenerateMenu = (e?: FormEvent) => {
    if (e) e.preventDefault();
    const safeGuests = Math.max(1, Number(guests) || 1);
    const safeBudget = Math.max(0, Number(budgetKzt) || 0);

    const result = generateSmartBuffetPlans({
      guests: safeGuests,
      budgetKzt: safeBudget,
      eventType,
      catalog,
    });
    setPlanResult(result);
    setSubmittedOrder(null);

    if (!result.canBuild) {
      setSelectedDishes([]);
      return;
    }

    const preferredOrder: BuffetTierKey[] = ['standard', 'economy', 'premium'];
    const bestTier =
      preferredOrder.find((key) => result.tiers[key].available) ?? 'economy';
    setActiveTier(bestTier);
    setSelectedDishes(result.tiers[bestTier].items);
  };

  const handleSelectTier = (tier: BuffetTierKey) => {
    if (!planResult || !planResult.tiers[tier].available) return;
    setActiveTier(tier);
    setSelectedDishes(planResult.tiers[tier].items);
  };

  const handleUpdateDishQty = (itemId: string, nextQty: number) => {
    const qty = Math.max(1, Math.round(nextQty));
    setSelectedDishes((prev) =>
      prev.map((line) =>
        line.item.id === itemId
          ? { ...line, quantity: qty, lineTotalKzt: qty * line.item.price_kzt }
          : line
      )
    );
  };

  const handleRemoveDish = (itemId: string) => {
    setSelectedDishes((prev) => prev.filter((line) => line.item.id !== itemId));
  };

  const handlePickDish = (pickedItem: MenuItem) => {
    const qty = calculateDishQty(pickedItem, guests);
    const newLine: PlannedDishLine = {
      item: pickedItem,
      group: inferBuffetGroup(pickedItem),
      quantity: qty,
      lineTotalKzt: qty * pickedItem.price_kzt,
    };

    setSelectedDishes((prev) => {
      if (pickerMode.replaceItemId) {
        const alreadyExists = prev.some(
          (l) => l.item.id === pickedItem.id && l.item.id !== pickerMode.replaceItemId
        );
        if (alreadyExists) {
          return prev.filter((l) => l.item.id !== pickerMode.replaceItemId);
        }
        return prev.map((l) => (l.item.id === pickerMode.replaceItemId ? newLine : l));
      }
      if (prev.some((l) => l.item.id === pickedItem.id)) {
        return prev.map((l) =>
          l.item.id === pickedItem.id
            ? {
                ...l,
                quantity: l.quantity + 1,
                lineTotalKzt: (l.quantity + 1) * l.item.price_kzt,
              }
            : l
        );
      }
      return [...prev, newLine];
    });
    setPickerMode({ open: false, replaceItemId: null });
    setPickerSearch('');
  };

  const toggleService = (service: ServicePackage) => {
    setSelectedServices((prev) => {
      const next = { ...prev };
      if (next[service.id]) {
        delete next[service.id];
      } else {
        next[service.id] = {
          service,
          quantity: getDefaultServiceQty(service, guests),
        };
      }
      return next;
    });
  };

  const updateServiceQty = (serviceId: string, nextQty: number) => {
    const qty = Math.max(1, Math.round(nextQty));
    setSelectedServices((prev) => {
      const existing = prev[serviceId];
      if (!existing) return prev;
      return {
        ...prev,
        [serviceId]: { ...existing, quantity: qty },
      };
    });
  };

  const dishesTotalKzt = useMemo(
    () => selectedDishes.reduce((sum, l) => sum + l.lineTotalKzt, 0),
    [selectedDishes]
  );

  const servicesTotalKzt = useMemo(
    () =>
      Object.values(selectedServices).reduce(
        (sum, s) => sum + s.service.price_kzt * s.quantity,
        0
      ),
    [selectedServices]
  );

  const grandTotalKzt = dishesTotalKzt + servicesTotalKzt;
  const safeGuestsCount = Math.max(1, guests);
  const perGuestKzt = Math.round(grandTotalKzt / safeGuestsCount);
  const remainingBudgetKzt = budgetKzt - grandTotalKzt;
  const isOverBudget = remainingBudgetKzt < 0;

  const availablePickerItems = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return catalog.filter((item) => {
      if (!item.is_available) return false;
      if (!q) return true;
      return (
        item.name_ru.toLowerCase().includes(q) ||
        item.name_kk.toLowerCase().includes(q) ||
        getGroupLabel(inferBuffetGroup(item)).toLowerCase().includes(q)
      );
    });
  }, [catalog, pickerSearch, language]);

  const handleOrderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setOrderError(null);

    if (!customerName.trim() || !customerPhone.trim() || !venueAddress.trim() || !eventDate) {
      setOrderError(
        language === 'kk'
          ? 'Аты-жөніңізді, телефонды, күнді және мекенжайды толтырыңыз.'
          : 'Заполните имя, телефон, дату и адрес мероприятия.'
      );
      return;
    }

    if (selectedDishes.length === 0) {
      setOrderError(
        language === 'kk'
          ? 'Тапсырыс беру үшін кемінде 1 тағам таңдаңыз.'
          : 'Выберите хотя бы одно блюдо для оформления заказа.'
      );
      return;
    }

    setOrderSubmitting(true);
    try {
      const result = await cateringService.createOrder({
        event_type: eventType,
        event_date: eventDate,
        event_time: '18:00',
        venue_address: venueAddress.trim(),
        guests_count: safeGuestsCount,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        notes:
          orderComment.trim() ||
          `${language === 'kk' ? 'Ақылды фуршет' : 'Умный подбор фуршета'} · ${activeTier.toUpperCase()} · ${
            language === 'kk' ? 'Бюджет' : 'Бюджет'
          }: ${formatKzt(budgetKzt)}`,
        selected_items: selectedDishes.map((line) => ({
          menu_item_id: line.item.id,
          name_ru: line.item.name_ru,
          name_kk: line.item.name_kk,
          quantity: line.quantity,
          unit_price_kzt: line.item.price_kzt,
        })),
        additional_services: Object.values(selectedServices).map((s) => ({
          service_id: s.service.id,
          slug: s.service.slug,
          title_ru: s.service.title_ru,
          title_kk: s.service.title_kk,
          quantity: s.quantity,
          unit_price_kzt: s.service.price_kzt,
        })),
        estimated_total_kzt: grandTotalKzt,
        language,
        status: 'new',
      });

      setSubmittedOrder({
        orderNumber: result.data.order_number || result.data.id || 'NEW',
        totalKzt: grandTotalKzt,
      });
      setOrderModalOpen(false);
    } catch (err) {
      setOrderError(
        err instanceof Error
          ? err.message
          : language === 'kk'
            ? 'Тапсырысты сақтау кезінде қате шықты.'
            : 'Ошибка при сохранении заявки. Попробуйте снова.'
      );
    } finally {
      setOrderSubmitting(false);
    }
  };

  const tierLabels: Record<BuffetTierKey, { title: string; desc: string }> = {
    economy: {
      title: language === 'kk' ? 'Эконом' : 'Эконом',
      desc:
        language === 'kk'
          ? 'Оңтайлы базалық жиынтық'
          : 'Оптимальный базовый набор без лишних затрат',
    },
    standard: {
      title: language === 'kk' ? 'Стандарт' : 'Стандарт',
      desc:
        language === 'kk'
          ? 'Теңгерімді фуршет мәзірі'
          : 'Сбалансированное меню с лучшим разнообразием',
    },
    premium: {
      title: language === 'kk' ? 'Премиум' : 'Премиум',
      desc:
        language === 'kk'
          ? 'Гала-ұсыныс және деликатестер'
          : 'Максимум деликатесов и авторских позиций в бюджете',
    },
  };

  const eventOptions: { key: EventCategory; label: string }[] = [
    { key: 'buffet', label: t.nav.buffets },
    { key: 'coffee_break', label: t.nav.coffeeBreaks },
    { key: 'celebration', label: t.nav.celebrations },
    {
      key: 'corporate',
      label: language === 'kk' ? 'Корпоративтік шара' : 'Корпоративное мероприятие',
    },
  ];

  return (
    <div className="bg-cream min-h-screen pb-24">
      {/* Header banner */}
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
                {language === 'kk' ? 'Ақылды фуршет конструкторы' : 'Умный конструктор меню'}
              </span>
              <h1 className="mt-3 font-display text-4xl sm:text-6xl font-normal leading-[0.98] text-espresso">
                {language === 'kk' ? 'Фуршет мәзірін таңдау' : 'Подобрать фуршет'}
              </h1>
              <p className="mt-4 font-display text-lg sm:text-xl text-cocoa leading-relaxed">
                {language === 'kk'
                  ? 'Қонақтар саны мен бюджетті көрсетіңіз — жүйе каталогтағы нақты бағалар мен порция нормасы бойынша 3 дайын нұсқаны есептейді.'
                  : 'Укажите количество гостей, бюджет и дату — система автоматически подберёт сбалансированное меню из реального каталога QYZ JIBEK с точным расчётом порций и стоимости.'}
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      <Container className="mt-10 space-y-10">
        {/* Submitted confirmation banner */}
        {submittedOrder && (
          <div className="rounded-3xl border border-gold bg-ivory p-6 sm:p-8 shadow-luxury flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-dark">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold">
                  {language === 'kk' ? 'Өтінім сақталды' : 'Заявка подтверждена'}
                </div>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl text-espresso">
                  {language === 'kk'
                    ? `Тапсырыс №${submittedOrder.orderNumber}`
                    : `Заявка №${submittedOrder.orderNumber} успешно отправлена`}
                </h2>
                <p className="mt-1 text-sm text-umber">
                  {language === 'kk'
                    ? `Жалпы сомасы: ${formatKzt(submittedOrder.totalKzt)}. Менеджер сізбен жақын арада хабарласады.`
                    : `Итоговая сумма: ${formatKzt(submittedOrder.totalKzt)}. Заказ уже отображается в админ-панели, менеджер свяжется с вами для подтверждения деталей.`}
                </p>
              </div>
            </div>
            <Button variant="secondary" onClick={() => setSubmittedOrder(null)}>
              {language === 'kk' ? 'Тағы таңдау' : 'Собрать ещё вариант'}
            </Button>
          </div>
        )}

        {/* Parameters Form */}
        <form
          onSubmit={handleGenerateMenu}
          className="rounded-3xl border border-beige bg-ivory p-6 sm:p-8 shadow-luxury-sm"
        >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Guests */}
            <div>
              <label className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-umber font-semibold mb-2">
                <Users className="h-3.5 w-3.5 text-gold-dark" />
                {language === 'kk' ? 'Қонақтар саны' : 'Количество гостей'}
              </label>
              <input
                type="number"
                min={5}
                max={1500}
                required
                value={guests}
                onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-2xl border border-sand bg-cream px-4 py-3 text-base font-medium text-espresso focus:border-gold focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[15, 30, 50, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setGuests(preset)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                      guests === preset
                        ? 'bg-espresso text-cream'
                        : 'bg-cream text-umber border border-beige hover:border-gold'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Budget */}
            <div>
              <label className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-umber font-semibold mb-2">
                <Wallet className="h-3.5 w-3.5 text-gold-dark" />
                {language === 'kk' ? 'Жалпы бюджет (₸)' : 'Общий бюджет (₸)'}
              </label>
              <input
                type="number"
                min={1000}
                step={1000}
                required
                value={budgetKzt}
                onChange={(e) => setBudgetKzt(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-2xl border border-sand bg-cream px-4 py-3 text-base font-medium text-espresso focus:border-gold focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[120000, 250000, 450000, 800000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBudgetKzt(preset)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                      budgetKzt === preset
                        ? 'bg-espresso text-cream'
                        : 'bg-cream text-umber border border-beige hover:border-gold'
                    }`}
                  >
                    {Math.round(preset / 1000)}k
                  </button>
                ))}
              </div>
            </div>

            {/* Event Type */}
            <div>
              <label className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-umber font-semibold mb-2">
                <UtensilsCrossed className="h-3.5 w-3.5 text-gold-dark" />
                {language === 'kk' ? 'Шара түрі' : 'Тип мероприятия'}
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventCategory)}
                className="w-full rounded-2xl border border-sand bg-cream px-4 py-3 text-base text-espresso focus:border-gold focus:outline-none"
              >
                {eventOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Event Date */}
            <div>
              <label className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-umber font-semibold mb-2">
                <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                {language === 'kk' ? 'Өтетін күні' : 'Дата мероприятия'}
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-2xl border border-sand bg-cream px-4 py-3 text-base text-espresso focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-beige">
            <p className="text-xs sm:text-sm text-umber">
              {language === 'kk'
                ? `Каталогта қолжетімді тағамдар: ${catalog.filter((i) => i.is_available).length}`
                : `В расчёте участвуют только реальные блюда из каталога (${catalog.filter((i) => i.is_available && i.auto_select_enabled !== false).length} активных позиций).`}
            </p>
            <Button type="submit" variant="gold" size="lg" disabled={loading || catalog.length === 0}>
              <Sparkles className="h-4 w-4" />
              {language === 'kk' ? 'Мәзірді таңдау' : 'Подобрать меню'}
            </Button>
          </div>
        </form>

        {/* Results Section */}
        {planResult && !planResult.canBuild && (
          <div className="rounded-3xl border border-wine/35 bg-ivory p-7 sm:p-9 shadow-luxury-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-wine/10 text-wine">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl text-espresso">
                    {language === 'kk'
                      ? 'Бұл бюджетке сәйкес мәзір табылмады'
                      : 'Для указанного бюджета подходящего меню нет'}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-cocoa leading-relaxed max-w-2xl">
                    {language === 'kk'
                      ? `${guests} қонаққа арналған ең төменгі тапсырыс сомасы ${formatKzt(planResult.minRequiredBudgetKzt)} басталады.`
                      : `Честно предупреждаем: с учётом минимальных порций и реальных цен каталога на ${guests} гостей минимальная стоимость даже одной позиции составляет ${formatKzt(planResult.minRequiredBudgetKzt)}. Увеличьте бюджет или уменьшите количество гостей.`}
                  </p>
                </div>
              </div>
              {planResult.minRequiredBudgetKzt > 0 && (
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => {
                    const nextBudget = Math.ceil(planResult.minRequiredBudgetKzt / 1000) * 1000;
                    setBudgetKzt(nextBudget);
                    const updated = generateSmartBuffetPlans({
                      guests,
                      budgetKzt: nextBudget,
                      eventType,
                      catalog,
                    });
                    setPlanResult(updated);
                    if (updated.canBuild) {
                      const tier =
                        (['standard', 'economy', 'premium'] as BuffetTierKey[]).find(
                          (k) => updated.tiers[k].available
                        ) ?? 'economy';
                      setActiveTier(tier);
                      setSelectedDishes(updated.tiers[tier].items);
                    }
                  }}
                >
                  {language === 'kk'
                    ? `Бюджетті ${formatKzt(planResult.minRequiredBudgetKzt)} ету`
                    : `Поставить ${formatKzt(Math.ceil(planResult.minRequiredBudgetKzt / 1000) * 1000)}`}
                </Button>
              )}
            </div>
          </div>
        )}

        {planResult && planResult.canBuild && (
          <>
            {/* 3 Tier Options */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">
                    {language === 'kk' ? '3 дайын нұсқа' : 'Варианты под ваш бюджет'}
                  </span>
                  <h2 className="mt-1 font-display text-3xl text-espresso">
                    {language === 'kk'
                      ? 'Сәйкес форматты таңдаңыз'
                      : 'Выберите уровень фуршета'}
                  </h2>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setPickerMode({ open: true, replaceItemId: null })}
                >
                  <Plus className="h-4 w-4" />
                  {language === 'kk' ? 'Тағам қосу' : 'Добавить блюдо'}
                </Button>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {(['economy', 'standard', 'premium'] as BuffetTierKey[]).map((tierKey) => {
                  const tierPlan = planResult.tiers[tierKey];
                  const isActive = activeTier === tierKey && tierPlan.available;
                  const meta = tierLabels[tierKey];

                  return (
                    <button
                      key={tierKey}
                      type="button"
                      disabled={!tierPlan.available}
                      onClick={() => handleSelectTier(tierKey)}
                      className={`text-left rounded-3xl border p-6 transition-all duration-300 ${
                        !tierPlan.available
                          ? 'border-beige/70 bg-ivory/40 opacity-65 cursor-not-allowed'
                          : isActive
                            ? 'border-gold bg-ivory shadow-luxury ring-1 ring-gold/50'
                            : 'border-beige bg-ivory/80 hover:border-gold/70 hover:bg-ivory'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={isActive ? 'gold' : 'espresso'}>{meta.title}</Badge>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark">
                            <Check className="h-3.5 w-3.5" />
                            {language === 'kk' ? 'Таңдалды' : 'Выбрано'}
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-xs text-umber leading-relaxed">{meta.desc}</p>

                      {tierPlan.available ? (
                        <div className="mt-5 pt-4 border-t border-beige flex items-end justify-between">
                          <div>
                            <div className="text-[11px] uppercase tracking-[0.16em] text-umber">
                              {tierPlan.items.length}{' '}
                              {language === 'kk' ? 'тағам' : 'позиций'} ·{' '}
                              {formatKzt(tierPlan.perGuestKzt)} /{' '}
                              {language === 'kk' ? 'қонақ' : 'гость'}
                            </div>
                            <div className="mt-1 font-display text-2xl font-semibold text-espresso">
                              {formatKzt(tierPlan.totalCostKzt)}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-5 pt-4 border-t border-beige text-xs text-wine font-medium">
                          {language === 'kk'
                            ? `Бюджет жеткіліксіз (шамамен ${formatKzt(tierPlan.recommendedBudgetKzt)} бастап)`
                            : `Не укладывается в бюджет (ориентир от ${formatKzt(tierPlan.recommendedBudgetKzt)})`}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Live Cost & Budget Metrics */}
            <section
              className={`rounded-3xl border p-6 sm:p-7 transition-colors ${
                isOverBudget
                  ? 'border-wine/60 bg-wine/5'
                  : 'border-gold/45 bg-ivory shadow-luxury-sm'
              }`}
            >
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-umber font-semibold">
                    {language === 'kk' ? 'Жалпы құны' : 'Общая стоимость'}
                  </div>
                  <div className="mt-1 font-display text-3xl font-semibold text-espresso">
                    {formatKzt(grandTotalKzt)}
                  </div>
                  <div className="text-xs text-umber mt-0.5">
                    {language === 'kk' ? 'Тағамдар' : 'Блюда'}: {formatKzt(dishesTotalKzt)}
                    {servicesTotalKzt > 0 &&
                      ` + ${language === 'kk' ? 'Қызметтер' : 'Услуги'}: ${formatKzt(servicesTotalKzt)}`}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-umber font-semibold">
                    {language === 'kk' ? 'Бір қонаққа бағасы' : 'Цена на одного гостя'}
                  </div>
                  <div className="mt-1 font-display text-3xl font-semibold text-espresso">
                    {formatKzt(perGuestKzt)}
                  </div>
                  <div className="text-xs text-umber mt-0.5">
                    {safeGuestsCount} {t.common.guestsLabel}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-umber font-semibold">
                    {isOverBudget
                      ? language === 'kk'
                        ? 'Бюджеттен асу'
                        : 'Превышение бюджета'
                      : language === 'kk'
                        ? 'Бюджет қалдығы'
                        : 'Остаток бюджета'}
                  </div>
                  <div
                    className={`mt-1 font-display text-3xl font-semibold ${
                      isOverBudget ? 'text-wine' : 'text-gold-dark'
                    }`}
                  >
                    {isOverBudget
                      ? `+${formatKzt(Math.abs(remainingBudgetKzt))}`
                      : formatKzt(remainingBudgetKzt)}
                  </div>
                  <div className="text-xs text-umber mt-0.5">
                    {language === 'kk' ? 'Лимит' : 'Лимит'}: {formatKzt(budgetKzt)}
                  </div>
                </div>

                <div className="flex items-center lg:justify-end">
                  <Button
                    type="button"
                    variant="gold"
                    size="lg"
                    className="w-full lg:w-auto"
                    disabled={selectedDishes.length === 0}
                    onClick={() => {
                      setOrderError(null);
                      setOrderModalOpen(true);
                    }}
                  >
                    {language === 'kk' ? 'Осы фуршетке тапсырыс беру' : 'Заказать этот фуршет'}
                  </Button>
                </div>
              </div>

              {isOverBudget && (
                <div className="mt-4 pt-4 border-t border-wine/20 flex items-center gap-2.5 text-sm text-wine font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    {language === 'kk'
                      ? 'Назар аударыңыз: таңдалған тағамдар немесе қосымша қызметтер көрсетілген бюджеттен асып кетті.'
                      : 'Предупреждение: после ручных изменений или добавления услуг итоговая сумма превышает указанный бюджет.'}
                  </span>
                </div>
              )}
            </section>

            {/* Selected Dishes Grid */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-3xl text-espresso">
                  {language === 'kk' ? 'Таңдалған тағамдар' : 'Состав фуршетного меню'} (
                  {selectedDishes.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setPickerMode({ open: true, replaceItemId: null })}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-gold-dark hover:text-espresso transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  {language === 'kk' ? 'Каталогтан қосу' : 'Добавить из каталога'}
                </button>
              </div>

              {selectedDishes.length === 0 ? (
                <div className="rounded-3xl border border-beige bg-ivory p-8 text-center">
                  <p className="text-umber">
                    {language === 'kk'
                      ? 'Тағамдар тізімі бос. Каталогтан қосыңыз.'
                      : 'Список блюд пуст. Добавьте блюда из каталога или выберите вариант выше.'}
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {selectedDishes.map((line) => {
                    const name = language === 'kk' ? line.item.name_kk : line.item.name_ru;
                    return (
                      <article
                        key={line.item.id}
                        className="rounded-3xl border border-beige bg-ivory p-4 sm:p-5 shadow-luxury-sm flex flex-col sm:flex-row gap-4 transition-all hover:border-gold/60"
                      >
                        <img
                          src={line.item.image_url}
                          alt={name}
                          className="h-40 sm:h-auto sm:w-36 rounded-2xl object-cover shrink-0 bg-sand"
                        />
                        <div className="flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] uppercase tracking-[0.18em] text-gold-dark font-semibold">
                                {getGroupLabel(line.group)}
                              </span>
                              <span className="text-xs text-umber">
                                {line.item.weight_grams} {t.common.grams}
                              </span>
                            </div>
                            <h3 className="mt-1 font-display text-xl font-medium text-espresso leading-snug">
                              {name}
                            </h3>
                            <div className="mt-1 text-xs text-umber">
                              {formatKzt(line.item.price_kzt)} / {t.common.pcs}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-beige flex flex-wrap items-center justify-between gap-3">
                            <div className="inline-flex items-center gap-2 rounded-full border border-sand bg-cream px-2 py-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateDishQty(line.item.id, line.quantity - 1)
                                }
                                className="h-7 w-7 rounded-full flex items-center justify-center text-espresso hover:bg-beige transition-colors"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[2.5rem] text-center text-sm font-semibold text-espresso">
                                {line.quantity} {t.common.pcs}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateDishQty(line.item.id, line.quantity + 1)
                                }
                                className="h-7 w-7 rounded-full flex items-center justify-center text-espresso hover:bg-beige transition-colors"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="font-display text-xl font-semibold text-wine">
                              {formatKzt(line.lineTotalKzt)}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                setPickerMode({ open: true, replaceItemId: line.item.id })
                              }
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-espresso hover:text-gold-dark transition-colors"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              {language === 'kk' ? 'Ауыстыру' : 'Заменить'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveDish(line.item.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-umber hover:text-wine transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {language === 'kk' ? 'Өшіру' : 'Удалить'}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Additional Services */}
            <section className="space-y-5">
              <div>
                <span className="text-[11px] uppercase tracking-[0.24em] text-gold-dark font-semibold">
                  {language === 'kk' ? 'Сервис және безендіру' : 'Сервис и оформление'}
                </span>
                <h2 className="mt-1 font-display text-3xl text-espresso">
                  {language === 'kk'
                    ? 'Қосымша қызметтер'
                    : 'Дополнительные услуги (доставка, официанты, посуда, декор)'}
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {servicesCatalog.map((service) => {
                  const selected = selectedServices[service.id];
                  const title = language === 'kk' ? service.title_kk : service.title_ru;
                  const unitLabel =
                    language === 'kk' ? service.price_unit_kk : service.price_unit_ru;

                  return (
                    <div
                      key={service.id}
                      className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                        selected
                          ? 'border-gold bg-ivory shadow-luxury-sm'
                          : 'border-beige bg-ivory/75 hover:border-gold/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <label className="flex items-start gap-3 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={Boolean(selected)}
                            onChange={() => toggleService(service)}
                            className="mt-1 h-4 w-4 rounded border-sand text-wine focus:ring-gold"
                          />
                          <div>
                            <div className="font-display text-xl font-medium text-espresso leading-snug">
                              {title}
                            </div>
                            <div className="mt-1 text-xs text-umber">
                              {formatKzt(service.price_kzt)} · {unitLabel}
                            </div>
                          </div>
                        </label>

                        {selected && (
                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-cream px-2 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateServiceQty(service.id, selected.quantity - 1)}
                                className="h-6 w-6 rounded-full flex items-center justify-center text-espresso hover:bg-beige"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[1.5rem] text-center text-xs font-semibold text-espresso">
                                {selected.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateServiceQty(service.id, selected.quantity + 1)}
                                className="h-6 w-6 rounded-full flex items-center justify-center text-espresso hover:bg-beige"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold text-wine">
                              {formatKzt(service.price_kzt * selected.quantity)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Bottom Sticky / Action CTA */}
            <div className="flex justify-center pt-4">
              <Button
                type="button"
                variant="gold"
                size="lg"
                disabled={selectedDishes.length === 0}
                onClick={() => {
                  setOrderError(null);
                  setOrderModalOpen(true);
                }}
              >
                {language === 'kk' ? 'Осы фуршетке тапсырыс беру' : 'Заказать этот фуршет'} ·{' '}
                {formatKzt(grandTotalKzt)}
              </Button>
            </div>
          </>
        )}
      </Container>

      {/* Catalog Dish Picker Modal (Add / Replace) */}
      {pickerMode.open && (
        <div className="fixed inset-0 z-50 bg-obsidian/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[85vh] rounded-3xl border border-beige bg-cream shadow-luxury flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-beige px-6 py-4 bg-ivory">
              <h3 className="font-display text-2xl text-espresso">
                {pickerMode.replaceItemId
                  ? language === 'kk'
                    ? 'Тағамды ауыстыру'
                    : 'Выберите блюдо на замену'
                  : language === 'kk'
                    ? 'Каталогтан тағам қосу'
                    : 'Добавить блюдо из каталога'}
              </h3>
              <button
                type="button"
                onClick={() => setPickerMode({ open: false, replaceItemId: null })}
                className="h-9 w-9 rounded-full border border-beige flex items-center justify-center text-espresso hover:bg-beige"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-6 py-3 border-b border-beige bg-cream">
              <input
                type="text"
                placeholder={
                  language === 'kk' ? 'Тағам атауы бойынша іздеу...' : 'Поиск по названию или категории...'
                }
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                className="w-full rounded-xl border border-sand bg-ivory px-4 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
              />
            </div>

            <div className="overflow-y-auto p-6 space-y-3">
              {availablePickerItems.map((item) => {
                const qty = calculateDishQty(item, guests);
                const name = language === 'kk' ? item.name_kk : item.name_ru;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickDish(item)}
                    className="w-full text-left rounded-2xl border border-beige bg-ivory p-3.5 flex items-center justify-between gap-4 hover:border-gold transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.image_url}
                        alt={name}
                        className="h-14 w-16 rounded-xl object-cover shrink-0"
                      />
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.16em] text-gold-dark font-semibold">
                          {getGroupLabel(inferBuffetGroup(item))}
                        </div>
                        <div className="font-display text-lg font-medium text-espresso">{name}</div>
                        <div className="text-xs text-umber">
                          {formatKzt(item.price_kzt)} · {item.weight_grams} {t.common.grams} ·{' '}
                          {language === 'kk' ? 'ұсынылады' : 'расчёт'}: {qty} {t.common.pcs}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-display text-lg font-semibold text-wine">
                      {formatKzt(qty * item.price_kzt)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Order Confirmation Modal */}
      {orderModalOpen && (
        <div className="fixed inset-0 z-50 bg-obsidian/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] rounded-3xl border border-beige bg-cream shadow-luxury flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-beige px-6 py-4 bg-ivory">
              <h3 className="font-display text-2xl sm:text-3xl text-espresso">
                {language === 'kk' ? 'Фуршетке тапсырыс беру' : 'Оформление этого фуршета'}
              </h3>
              <button
                type="button"
                onClick={() => setOrderModalOpen(false)}
                className="h-9 w-9 rounded-full border border-beige flex items-center justify-center text-espresso hover:bg-beige"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleOrderSubmit} className="overflow-y-auto p-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-umber font-semibold mb-1.5">
                    <User className="h-3.5 w-3.5 text-gold-dark" />
                    {language === 'kk' ? 'Аты-жөніңіз' : 'Ваше имя'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={language === 'kk' ? 'Айгерім Нұрланова' : 'Айгерим Нурланова'}
                    className="w-full rounded-xl border border-sand bg-ivory px-3.5 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-umber font-semibold mb-1.5">
                    <Phone className="h-3.5 w-3.5 text-gold-dark" />
                    {language === 'kk' ? 'Телефон' : 'Телефон'} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+7 (702) 000-00-00"
                    className="w-full rounded-xl border border-sand bg-ivory px-3.5 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-umber font-semibold mb-1.5">
                    <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                    {language === 'kk' ? 'Өтетін күні' : 'Дата мероприятия'} *
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-xl border border-sand bg-ivory px-3.5 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-umber font-semibold mb-1.5">
                    <MapPin className="h-3.5 w-3.5 text-gold-dark" />
                    {language === 'kk' ? 'Мекенжайы' : 'Адрес площадки'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={venueAddress}
                    onChange={(e) => setVenueAddress(e.target.value)}
                    placeholder={
                      language === 'kk' ? 'Қызылорда, Абай даңғ., 24' : 'Кызылорда, пр. Абая, 24'
                    }
                    className="w-full rounded-xl border border-sand bg-ivory px-3.5 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.16em] text-umber font-semibold mb-1.5">
                  {language === 'kk' ? 'Пікір немесе тілектер' : 'Комментарий к заказу'}
                </label>
                <textarea
                  rows={2}
                  value={orderComment}
                  onChange={(e) => setOrderComment(e.target.value)}
                  placeholder={
                    language === 'kk'
                      ? 'Уақыты, зал ерекшеліктері...'
                      : 'Желаемое время подачи, пожелания по сервировке...'
                  }
                  className="w-full rounded-xl border border-sand bg-ivory px-3.5 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
                />
              </div>

              {/* Ready-made order composition */}
              <div className="rounded-2xl border border-beige bg-ivory p-4 space-y-2.5">
                <div className="text-xs uppercase tracking-[0.16em] text-gold-dark font-semibold">
                  {language === 'kk' ? 'Дайын тапсырыс құрамы' : 'Готовый состав заказа'} (
                  {safeGuestsCount} {t.common.guestsLabel})
                </div>
                <ul className="space-y-1.5 text-xs text-espresso max-h-40 overflow-y-auto pr-1">
                  {selectedDishes.map((l) => (
                    <li key={l.item.id} className="flex justify-between gap-2">
                      <span>
                        {language === 'kk' ? l.item.name_kk : l.item.name_ru} × {l.quantity}
                      </span>
                      <span className="font-semibold shrink-0">{formatKzt(l.lineTotalKzt)}</span>
                    </li>
                  ))}
                  {Object.values(selectedServices).map((s) => (
                    <li key={s.service.id} className="flex justify-between gap-2 text-umber">
                      <span>
                        + {language === 'kk' ? s.service.title_kk : s.service.title_ru} ×{' '}
                        {s.quantity}
                      </span>
                      <span className="font-semibold shrink-0">
                        {formatKzt(s.service.price_kzt * s.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2 border-t border-beige flex items-center justify-between font-display text-xl font-semibold text-espresso">
                  <span>{language === 'kk' ? 'Жиыны' : 'Итого'}</span>
                  <span className="text-wine">{formatKzt(grandTotalKzt)}</span>
                </div>
              </div>

              {orderError && (
                <div className="rounded-xl border border-wine/40 bg-wine/10 px-4 py-2.5 text-xs text-wine font-medium">
                  {orderError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setOrderModalOpen(false)}
                >
                  {language === 'kk' ? 'Жабу' : 'Отмена'}
                </Button>
                <Button type="submit" variant="gold" disabled={orderSubmitting}>
                  {orderSubmitting
                    ? language === 'kk'
                      ? 'Сақталуда...'
                      : 'Сохранение...'
                    : language === 'kk'
                      ? 'Тапсырысты растау'
                      : 'Подтвердить и отправить'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
