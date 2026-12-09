import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  Check,
  CreditCard,
  DollarSign,
  Edit3,
  ExternalLink,
  History,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  Save,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserCheck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { cateringService } from '@/services/cateringService';
import {
  BUFFET_GROUPS,
  inferBuffetGroup,
  inferPortionPerGuest,
} from '@/utils/smartBuffetPlanner';
import type {
  BuffetMenuGroup,
  CateringOrder,
  CompanySettings,
  CustomerRecord,
  EmployeeRecord,
  EstimateLineItem,
  EventCategory,
  GalleryItem,
  MenuItem,
  OrderStatus,
  PaymentRecord,
  PaymentStatus,
  ServicePackage,
  UserProfile,
} from '@/types/catering';
import { Container } from '@/components/ui/Container';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { OrderEditorModal } from '@/components/admin/OrderEditorModal';
import { CustomerHistoryModal } from '@/components/admin/CustomerHistoryModal';
import { AdminCalendarView } from '@/components/admin/AdminCalendarView';

type AdminSection =
  | 'overview'
  | 'new_orders'
  | 'orders'
  | 'customers'
  | 'calendar'
  | 'menu'
  | 'services'
  | 'prices'
  | 'employees'
  | 'gallery'
  | 'finance'
  | 'settings';

type OrderSort = 'newest' | 'event_date' | 'amount_desc' | 'guests_desc';

const ALL_STATUSES: OrderStatus[] = [
  'new',
  'reviewing',
  'negotiation',
  'confirmed',
  'completed',
  'cancelled',
];

export function AdminPage() {
  const { language, t } = useLanguage();
  const [section, setSection] = useState<AdminSection>('overview');

  // Server-verified auth state
  const [authChecked, setAuthChecked] = useState(!isSupabaseConfigured);
  const [adminUser, setAdminUser] = useState<UserProfile | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Core entities
  const [orders, setOrders] = useState<CateringOrder[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<CompanySettings>(() =>
    cateringService.getCompanySettings()
  );

  // Filters & sorting for Orders & Customers
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | EventCategory>('all');
  const [orderSort, setOrderSort] = useState<OrderSort>('newest');
  const [customerSearch, setCustomerSearch] = useState('');

  // Modals
  const [editingOrder, setEditingOrder] = useState<CateringOrder | null>(null);
  const [historyCustomer, setHistoryCustomer] = useState<CustomerRecord | null>(null);

  // Price drafts & feedback
  const [serviceDrafts, setServiceDrafts] = useState<Record<string, string>>({});
  const [menuDrafts, setMenuDrafts] = useState<Record<string, string>>({});
  const [smartMenuDrafts, setSmartMenuDrafts] = useState<
    Record<
      string,
      {
        price_kzt: string;
        weight_grams: string;
        portion_per_guest: string;
        buffet_group: BuffetMenuGroup;
        category: MenuItem['category'];
        auto_select_enabled: boolean;
      }
    >
  >({});
  const [savedId, setSavedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  // Quick-add forms (Menu, Employee, Gallery)
  const [newDish, setNewDish] = useState({
    categorySlug: 'buffet',
    name_ru: '',
    name_kk: '',
    description_ru: '',
    description_kk: '',
    price_kzt: 1500,
    weight_grams: 100,
    min_order_qty: 10,
    image_url: '/images/service-buffet.jpg',
  });
  const [newEmp, setNewEmp] = useState({
    full_name: '',
    role_title_ru: '',
    role_title_kk: '',
    phone: '',
  });
  const [newPhoto, setNewPhoto] = useState({
    eventTypeSlug: 'buffet' as EventCategory,
    title_ru: '',
    title_kk: '',
    event_location_ru: 'Кызылорда',
    event_location_kk: 'Қызылорда',
    guests_count: 80,
    image_url: '/images/service-buffet.jpg',
  });

  const loadDashboardData = useCallback(async () => {
    const [orderList, custList, pkgList, dishList, empList, pmtList, galList] =
      await Promise.all([
        cateringService.getOrders().catch(() => []),
        cateringService.getCustomers().catch(() => []),
        cateringService.getServicePackages().catch(() => []),
        cateringService.getMenuItems().catch(() => []),
        cateringService.getEmployees().catch(() => []),
        cateringService.getPayments().catch(() => []),
        cateringService.getGalleryItems().catch(() => []),
      ]);
    setOrders(orderList);
    setCustomers(custList);
    setServices(pkgList);
    setMenuItems(dishList);
    setEmployees(empList);
    setPayments(pmtList);
    setGalleryItems(galList);

    const sDrafts: Record<string, string> = {};
    pkgList.forEach((p) => {
      sDrafts[p.id] = String(p.price_kzt);
    });
    setServiceDrafts(sDrafts);

    const mDrafts: Record<string, string> = {};
    const smDrafts: Record<
      string,
      {
        price_kzt: string;
        weight_grams: string;
        portion_per_guest: string;
        buffet_group: BuffetMenuGroup;
        category: MenuItem['category'];
        auto_select_enabled: boolean;
      }
    > = {};
    dishList.forEach((m) => {
      mDrafts[m.id] = String(m.price_kzt);
      smDrafts[m.id] = {
        price_kzt: String(m.price_kzt),
        weight_grams: String(m.weight_grams),
        portion_per_guest: String(inferPortionPerGuest(m)),
        buffet_group: inferBuffetGroup(m),
        category: m.category,
        auto_select_enabled: m.auto_select_enabled !== false,
      };
    });
    setMenuDrafts(mDrafts);
    setSmartMenuDrafts(smDrafts);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function init() {
      if (isSupabaseConfigured) {
        const profile = await cateringService.getCurrentAdmin();
        if (!mounted) return;
        setAdminUser(profile);
        setAuthChecked(true);
        if (profile) {
          await loadDashboardData();
        }
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [loadDashboardData]);

  const flashSaved = (id: string) => {
    setSavedId(id);
    window.setTimeout(() => {
      setSavedId((curr) => (curr === id ? null : curr));
    }, 2200);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const profile = await cateringService.signInAdmin(loginEmail, loginPassword);
      setAdminUser(profile);
      await loadDashboardData();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Authorization failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await cateringService.signOutAdmin();
    setAdminUser(null);
    setOrders([]);
    setCustomers([]);
    setPayments([]);
    setEmployees([]);
  };

  const formatKzt = (value: number) =>
    `${new Intl.NumberFormat(language === 'kk' ? 'kk-KZ' : 'ru-RU').format(value)} ${t.common.kzt}`;

  // Filtered & sorted orders
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    const list = orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (typeFilter !== 'all' && o.event_type !== typeFilter) return false;
      if (!q) return true;
      return (
        (o.order_number ?? '').toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.venue_address.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (orderSort === 'event_date') return a.event_date.localeCompare(b.event_date);
      if (orderSort === 'amount_desc') {
        return (
          (b.final_total_kzt ?? b.estimated_total_kzt) -
          (a.final_total_kzt ?? a.estimated_total_kzt)
        );
      }
      if (orderSort === 'guests_desc') return b.guests_count - a.guests_count;
      return (b.created_at ?? '').localeCompare(a.created_at ?? '');
    });
  }, [orders, orderSearch, statusFilter, typeFilter, orderSort]);

  const newOrdersQueue = useMemo(
    () => orders.filter((o) => o.status === 'new' || o.status === 'reviewing'),
    [orders]
  );

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.full_name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email ?? '').toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  // Financial KPIs
  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const forecastTotal = activeOrders.reduce(
      (sum, o) => sum + (o.final_total_kzt ?? o.estimated_total_kzt),
      0
    );
    const paidSum = payments
      .filter((p) => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount_kzt, 0);
    const pendingSum = payments
      .filter((p) => p.status === 'pending')
      .reduce((sum, p) => sum + p.amount_kzt, 0);
    const avgCheck = activeOrders.length > 0 ? Math.round(forecastTotal / activeOrders.length) : 0;
    return {
      totalOrders: orders.length,
      newCount: orders.filter((o) => o.status === 'new').length,
      forecastTotal,
      paidSum,
      pendingSum,
      avgCheck,
    };
  }, [orders, payments]);

  // Handlers
  const handleQuickStatus = async (orderId: string, status: OrderStatus) => {
    setActionError('');
    try {
      const updated = await cateringService.updateOrderStatus(orderId, status);
      setOrders(updated);
      flashSaved(orderId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleSaveOrderAndEstimate = async (params: {
    orderId: string;
    status: OrderStatus;
    eventDate: string;
    eventTime: string;
    guestsCount: number;
    venueAddress: string;
    assignedEmployeeId: string | null;
    finalTotalKzt: number;
    notes: string;
    items: EstimateLineItem[];
  }) => {
    setActionError('');
    try {
      const updated = await cateringService.saveOrderAndEstimate(params);
      setOrders(updated);
      flashSaved(params.orderId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Order update failed');
    }
  };

  const handleSaveServicePrice = async (id: string) => {
    setActionError('');
    const parsed = Number(serviceDrafts[id]);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    try {
      const updated = await cateringService.updateServicePackage(id, {
        price_kzt: Math.round(parsed),
      });
      setServices(updated);
      flashSaved(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update price');
    }
  };

  const handleSaveMenuPrice = async (id: string) => {
    setActionError('');
    const parsed = Number(menuDrafts[id]);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    try {
      const updated = await cateringService.updateMenuItemPrice(id, Math.round(parsed));
      setMenuItems(updated);
      flashSaved(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update price');
    }
  };

  const handleSaveSmartMenuSettings = async (id: string) => {
    setActionError('');
    const draft = smartMenuDrafts[id];
    if (!draft) return;
    const price = Math.max(100, Math.round(Number(draft.price_kzt) || 0));
    const weight = Math.max(10, Math.round(Number(draft.weight_grams) || 0));
    const portion = Math.max(0.1, Number(draft.portion_per_guest) || 1);
    try {
      const updated = await cateringService.updateMenuItemSettings(id, {
        price_kzt: price,
        weight_grams: weight,
        portion_per_guest: Number(portion.toFixed(2)),
        categorySlug: draft.category,
        buffet_group: draft.buffet_group,
        auto_select_enabled: draft.auto_select_enabled,
      });
      setMenuItems(updated);
      setMenuDrafts((prev) => ({ ...prev, [id]: String(price) }));
      flashSaved(`smart-${id}`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save dish settings');
    }
  };

  const handleCreateMenuItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!newDish.name_ru.trim()) return;
    setActionError('');
    try {
      const updated = await cateringService.createMenuItem({
        ...newDish,
        name_kk: newDish.name_kk.trim() || newDish.name_ru.trim(),
        description_kk: newDish.description_kk.trim() || newDish.description_ru.trim(),
      });
      setMenuItems(updated);
      setNewDish({ ...newDish, name_ru: '', name_kk: '', description_ru: '', description_kk: '' });
      flashSaved('new-dish');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create dish');
    }
  };

  const handleCreateEmployee = async (e: FormEvent) => {
    e.preventDefault();
    if (!newEmp.full_name.trim() || !newEmp.phone.trim()) return;
    setActionError('');
    try {
      const updated = await cateringService.createEmployee({
        ...newEmp,
        role_title_kk: newEmp.role_title_kk.trim() || newEmp.role_title_ru.trim(),
      });
      setEmployees(updated);
      setNewEmp({ full_name: '', role_title_ru: '', role_title_kk: '', phone: '' });
      flashSaved('new-emp');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to add employee');
    }
  };

  const handleCreateGalleryItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPhoto.title_ru.trim()) return;
    setActionError('');
    try {
      const updated = await cateringService.createGalleryItem({
        ...newPhoto,
        title_kk: newPhoto.title_kk.trim() || newPhoto.title_ru.trim(),
      });
      setGalleryItems(updated);
      setNewPhoto({ ...newPhoto, title_ru: '', title_kk: '' });
      flashSaved('new-photo');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to add photo');
    }
  };

  // ==============================================================
  // SERVER-VERIFIED AUTHENTICATION GATE (NO CLIENT-ONLY BYPASS)
  // ==============================================================
  if (!isSupabaseConfigured || (authChecked && !adminUser)) {
    return (
      <section className="py-20 lg:py-28 bg-cream min-h-[75vh] flex items-center">
        <Container className="max-w-xl">
          <div className="rounded-3xl border border-gold/45 bg-ivory/85 p-8 sm:p-10 shadow-luxury space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-espresso text-gold-light">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <Badge variant={isSupabaseConfigured ? 'gold' : 'espresso'}>
                  {isSupabaseConfigured
                    ? t.adminPage.storageSupabase
                    : t.adminPage.storageLocal}
                </Badge>
                <h1 className="mt-1.5 font-display text-3xl font-semibold text-espresso">
                  {t.adminPage.authTitle}
                </h1>
              </div>
            </div>

            <p className="text-sm text-umber leading-relaxed">{t.adminPage.authSubtitle}</p>

            {!isSupabaseConfigured ? (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 space-y-2 text-sm text-amber-950">
                <div className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                  {t.adminPage.authEnvMissingTitle}
                </div>
                <p className="text-xs leading-relaxed text-amber-900">
                  {t.adminPage.authEnvMissingBody}
                </p>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <label className="block space-y-1.5 text-sm">
                  <span className="font-medium text-espresso">{t.adminPage.authEmailLabel}</span>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full rounded-xl border border-beige bg-cream px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5 text-sm">
                  <span className="font-medium text-espresso">{t.adminPage.authPasswordLabel}</span>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full rounded-xl border border-beige bg-cream px-4 py-3 text-sm text-espresso focus:border-gold focus:outline-none"
                  />
                </label>

                {loginError && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
                    <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loginLoading}>
                  {loginLoading ? t.adminPage.authLoggingIn : t.adminPage.authLoginBtn}
                </Button>
              </form>
            )}

            <p className="text-xs text-umber leading-relaxed border-t border-beige pt-4">
              {t.adminPage.authRoleHint}
            </p>
          </div>
        </Container>
      </section>
    );
  }

  const sidebarItems: { key: AdminSection; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { key: 'overview', label: t.adminPage.sections.overview, icon: LayoutDashboard },
    {
      key: 'new_orders',
      label: t.adminPage.sections.new_orders,
      icon: Inbox,
      badge: newOrdersQueue.length,
    },
    { key: 'orders', label: t.adminPage.sections.orders, icon: ShoppingBag, badge: orders.length },
    { key: 'customers', label: t.adminPage.sections.customers, icon: Users },
    { key: 'calendar', label: t.adminPage.sections.calendar, icon: CalendarDays },
    { key: 'menu', label: t.adminPage.sections.menu, icon: UtensilsCrossed },
    { key: 'services', label: t.adminPage.sections.services, icon: ShieldCheck },
    { key: 'prices', label: t.adminPage.sections.prices, icon: DollarSign },
    { key: 'employees', label: t.adminPage.sections.employees, icon: UserCheck },
    { key: 'gallery', label: t.adminPage.sections.gallery, icon: ImageIcon },
    { key: 'finance', label: t.adminPage.sections.finance, icon: BarChart3 },
    { key: 'settings', label: t.adminPage.sections.settings, icon: SettingsIcon },
  ];

  const renderOrderCard = (order: CateringOrder) => (
    <div
      key={order.id}
      className="rounded-2xl border border-beige bg-ivory/75 p-5 sm:p-6 space-y-4 hover:border-gold/60 transition-colors"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            {order.order_number && <Badge variant="espresso">{order.order_number}</Badge>}
            <Badge variant="gold">{t.orderPage.eventTypes[order.event_type]}</Badge>
            <span className="text-xs font-medium text-umber">
              {order.event_date} • {order.event_time}
            </span>
          </div>
          <h3 className="font-display text-2xl font-semibold text-espresso">
            {order.customer_name} — {order.customer_phone}
          </h3>
          <p className="text-xs text-umber">
            {order.venue_address} • {order.guests_count} {t.common.guestsLabel}
            {order.assigned_employee_name ? ` • ${order.assigned_employee_name}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-display text-2xl font-semibold text-gold-dark mr-2">
            {formatKzt(order.final_total_kzt ?? order.estimated_total_kzt)}
          </span>
          <select
            value={order.status}
            onChange={(e) =>
              order.id && handleQuickStatus(order.id, e.target.value as OrderStatus)
            }
            className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs font-semibold text-espresso focus:border-gold focus:outline-none"
          >
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {t.adminPage.statuses[st]}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setEditingOrder(order)}
          >
            <Edit3 className="h-3.5 w-3.5" />
            {t.adminPage.editOrderAndEstimate}
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <section className="py-10 lg:py-16 bg-cream min-h-screen">
      <Container>
        {/* Top bar */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-beige pb-6">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <Badge variant="gold">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.adminPage.storageSupabase}
              </Badge>
              {adminUser && (
                <span className="text-xs text-umber">
                  {adminUser.full_name || adminUser.email} ({adminUser.role})
                </span>
              )}
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-espresso">
              {t.adminPage.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button to="/" variant="secondary" size="sm">
              {t.adminPage.viewBuffetsLink}
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" />
              {t.adminPage.authLogoutBtn}
            </Button>
          </div>
        </div>

        {actionError && (
          <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
            <AlertTriangle className="h-4 w-4 text-red-700 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* 12-SECTION SIDEBAR */}
          <aside className="lg:col-span-3 rounded-2xl border border-beige bg-ivory/80 p-3 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSection(item.key)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                    active
                      ? 'bg-espresso text-cream shadow-luxury-sm'
                      : 'text-espresso hover:bg-cream'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-gold-light' : 'text-gold-dark'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        active ? 'bg-gold text-obsidian' : 'bg-beige text-espresso'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* WORKSPACE */}
          <div className="lg:col-span-9 space-y-6">
            {/* 1. OVERVIEW */}
            {section === 'overview' && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl border border-beige qyz-jibek-gradient text-cream p-5">
                    <div className="text-xs text-gold-light uppercase tracking-wider">
                      {t.adminPage.sections.new_orders}
                    </div>
                    <div className="mt-2 font-display text-4xl font-semibold">{stats.newCount}</div>
                  </div>
                  <div className="rounded-2xl border border-beige bg-ivory/80 p-5">
                    <div className="text-xs text-umber uppercase tracking-wider">
                      {t.adminPage.sections.orders}
                    </div>
                    <div className="mt-2 font-display text-4xl font-semibold text-espresso">
                      {stats.totalOrders}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-beige bg-ivory/80 p-5">
                    <div className="text-xs text-umber uppercase tracking-wider">
                      {language === 'kk' ? 'Төленген табыс' : 'Оплачено'}
                    </div>
                    <div className="mt-2 font-display text-3xl font-semibold text-gold-dark">
                      {formatKzt(stats.paidSum)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-beige bg-ivory/80 p-5">
                    <div className="text-xs text-umber uppercase tracking-wider">
                      {language === 'kk' ? 'Орташа чек' : 'Средний чек'}
                    </div>
                    <div className="mt-2 font-display text-3xl font-semibold text-espresso">
                      {formatKzt(stats.avgCheck)}
                    </div>
                  </div>
                </div>

                {/* Status breakdown */}
                <div className="rounded-2xl border border-beige bg-ivory/70 p-6 space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-espresso">
                    {language === 'kk' ? 'Мәртебелер бойынша бөлу' : 'Воронка статусов заказов'}
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {ALL_STATUSES.map((st) => (
                      <div key={st} className="rounded-xl border border-beige bg-cream p-3.5 text-center">
                        <div className="font-display text-2xl font-bold text-espresso">
                          {orders.filter((o) => o.status === st).length}
                        </div>
                        <div className="text-[11px] text-umber mt-1">{t.adminPage.statuses[st]}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. NEW ORDERS */}
            {section === 'new_orders' && (
              <div className="space-y-4">
                <h2 className="font-display text-3xl font-semibold text-espresso">
                  {t.adminPage.sections.new_orders} ({newOrdersQueue.length})
                </h2>
                {newOrdersQueue.length === 0 ? (
                  <div className="rounded-2xl border border-beige bg-ivory/60 p-10 text-center text-sm text-umber">
                    {t.adminPage.noOrders}
                  </div>
                ) : (
                  newOrdersQueue.map(renderOrderCard)
                )}
              </div>
            )}

            {/* 3. ALL ORDERS (SEARCH, FILTER, SORT, EDIT, ESTIMATE) */}
            {section === 'orders' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-beige bg-ivory/75 p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="relative sm:col-span-2 lg:col-span-1">
                    <Search className="h-4 w-4 text-umber absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder={t.adminPage.searchPlaceholder}
                      className="w-full rounded-xl border border-beige bg-cream pl-9 pr-3 py-2 text-xs text-espresso focus:border-gold focus:outline-none"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
                    className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs font-medium text-espresso focus:border-gold focus:outline-none"
                  >
                    <option value="all">{t.adminPage.allStatuses}</option>
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {t.adminPage.statuses[st]}
                      </option>
                    ))}
                  </select>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as 'all' | EventCategory)}
                    className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs font-medium text-espresso focus:border-gold focus:outline-none"
                  >
                    <option value="all">{t.adminPage.allEventTypes}</option>
                    <option value="buffet">{t.orderPage.eventTypes.buffet}</option>
                    <option value="coffee_break">{t.orderPage.eventTypes.coffee_break}</option>
                    <option value="celebration">{t.orderPage.eventTypes.celebration}</option>
                    <option value="corporate">{t.orderPage.eventTypes.corporate}</option>
                  </select>
                  <select
                    value={orderSort}
                    onChange={(e) => setOrderSort(e.target.value as OrderSort)}
                    className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs font-medium text-espresso focus:border-gold focus:outline-none"
                  >
                    <option value="newest">{t.adminPage.sortNewest}</option>
                    <option value="event_date">{t.adminPage.sortEventDate}</option>
                    <option value="amount_desc">{t.adminPage.sortAmountDesc}</option>
                    <option value="guests_desc">{t.adminPage.sortGuestsDesc}</option>
                  </select>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="rounded-2xl border border-beige bg-ivory/60 p-10 text-center text-sm text-umber">
                    {t.adminPage.noOrders}
                  </div>
                ) : (
                  <div className="space-y-4">{filteredOrders.map(renderOrderCard)}</div>
                )}
              </div>
            )}

            {/* 4. CUSTOMERS & ORDER HISTORY */}
            {section === 'customers' && (
              <div className="space-y-5">
                <div className="relative max-w-md">
                  <Search className="h-4 w-4 text-umber absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder={t.adminPage.searchPlaceholder}
                    className="w-full rounded-xl border border-beige bg-ivory/75 pl-10 pr-4 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {filteredCustomers.map((cust) => {
                    const custOrders = orders.filter((o) => o.customer_id === cust.id);
                    const total = custOrders.reduce(
                      (s, o) => s + (o.final_total_kzt ?? o.estimated_total_kzt),
                      0
                    );
                    return (
                      <div
                        key={cust.id}
                        className="rounded-2xl border border-beige bg-ivory/75 p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <h3 className="font-display text-2xl font-semibold text-espresso">
                            {cust.full_name}
                          </h3>
                          <p className="text-xs text-umber mt-1">
                            {cust.phone} {cust.email ? `• ${cust.email}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-beige">
                          <div className="text-xs text-umber">
                            {custOrders.length} •{' '}
                            <span className="font-semibold text-gold-dark">{formatKzt(total)}</span>
                          </div>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setHistoryCustomer(cust)}
                          >
                            <History className="h-3.5 w-3.5" />
                            {t.adminPage.viewHistory}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. CALENDAR */}
            {section === 'calendar' && (
              <AdminCalendarView orders={orders} onSelectOrder={(o) => setEditingOrder(o)} />
            )}

            {/* 6. MENU */}
            {section === 'menu' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateMenuItem}
                  className="rounded-2xl border border-beige bg-ivory/75 p-5 space-y-4"
                >
                  <h3 className="font-display text-2xl font-semibold text-espresso">
                    {language === 'kk' ? 'Жаңа тағам қосу' : 'Добавить блюдо в меню'}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <select
                      value={newDish.categorySlug}
                      onChange={(e) => setNewDish({ ...newDish, categorySlug: e.target.value })}
                      className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs text-espresso"
                    >
                      <option value="buffet">Фуршет</option>
                      <option value="coffee_break">Кофе-брейк</option>
                      <option value="celebration">Банкет</option>
                      <option value="national">Национальная</option>
                      <option value="desserts">Десерты</option>
                      <option value="drinks">Напитки</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Название (RU)"
                      value={newDish.name_ru}
                      onChange={(e) => setNewDish({ ...newDish, name_ru: e.target.value })}
                      className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs text-espresso"
                    />
                    <input
                      type="number"
                      min={100}
                      placeholder="Цена (₸)"
                      value={newDish.price_kzt}
                      onChange={(e) =>
                        setNewDish({ ...newDish, price_kzt: Number(e.target.value) || 100 })
                      }
                      className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs text-espresso"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Описание (RU)"
                      value={newDish.description_ru}
                      onChange={(e) => setNewDish({ ...newDish, description_ru: e.target.value })}
                      className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs text-espresso"
                    />
                    <Button type="submit" variant="gold" size="sm">
                      <Plus className="h-4 w-4" />
                      {language === 'kk' ? 'Қосу' : 'Добавить позицию'}
                    </Button>
                  </div>
                </form>

                <div className="grid gap-4">
                  {menuItems.map((item) => {
                    const draft = smartMenuDrafts[item.id] ?? {
                      price_kzt: String(item.price_kzt),
                      weight_grams: String(item.weight_grams),
                      portion_per_guest: String(inferPortionPerGuest(item)),
                      buffet_group: inferBuffetGroup(item),
                      category: item.category,
                      auto_select_enabled: item.auto_select_enabled !== false,
                    };
                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-beige bg-ivory/75 p-4 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={item.image_url}
                              alt={item.name_ru}
                              className="h-14 w-16 rounded-xl object-cover shrink-0 border border-beige"
                            />
                            <div>
                              <div className="font-display text-xl font-semibold text-espresso">
                                {language === 'kk' ? item.name_kk : item.name_ru}
                              </div>
                              <div className="text-xs text-umber">
                                {formatKzt(item.price_kzt)} • {item.weight_grams} {t.common.grams} •{' '}
                                {language === 'kk' ? 'Норма' : 'Норма'}:{' '}
                                {inferPortionPerGuest(item)} /{' '}
                                {language === 'kk' ? 'қонақ' : 'гость'}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setSmartMenuDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: {
                                    ...draft,
                                    auto_select_enabled: !draft.auto_select_enabled,
                                  },
                                }))
                              }
                              className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                                draft.auto_select_enabled
                                  ? 'border-espresso/30 bg-espresso text-cream'
                                  : 'border-sand bg-cream text-umber'
                              }`}
                            >
                              {language === 'kk' ? 'Автотаңдау' : 'Автоподбор'}:{' '}
                              {draft.auto_select_enabled
                                ? language === 'kk'
                                  ? 'Қосулы'
                                  : 'Вкл'
                                : language === 'kk'
                                  ? 'Өшірулі'
                                  : 'Выкл'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const updated = await cateringService.updateMenuItemSettings(
                                  item.id,
                                  { is_available: !item.is_available }
                                );
                                setMenuItems(updated);
                              }}
                              className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                                item.is_available
                                  ? 'border-gold/50 bg-gold/15 text-gold-dark'
                                  : 'border-sand bg-cream text-umber'
                              }`}
                            >
                              {item.is_available
                                ? t.adminPage.activeLabel
                                : t.adminPage.hiddenLabel}
                            </button>
                          </div>
                        </div>

                        {/* Smart Buffet settings row: price, weight, portion norm, category, buffet group */}
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 pt-3 border-t border-beige/70 items-end">
                          <div>
                            <label className="block text-[10px] uppercase tracking-[0.14em] text-umber mb-1">
                              {language === 'kk' ? 'Бағасы (₸)' : 'Цена (₸)'}
                            </label>
                            <input
                              type="number"
                              min={100}
                              value={draft.price_kzt}
                              onChange={(e) =>
                                setSmartMenuDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: { ...draft, price_kzt: e.target.value },
                                }))
                              }
                              className="w-full rounded-xl border border-beige bg-cream px-3 py-1.5 text-xs text-espresso"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase tracking-[0.14em] text-umber mb-1">
                              {language === 'kk' ? 'Салмағы (г)' : 'Вес (г)'}
                            </label>
                            <input
                              type="number"
                              min={10}
                              value={draft.weight_grams}
                              onChange={(e) =>
                                setSmartMenuDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: { ...draft, weight_grams: e.target.value },
                                }))
                              }
                              className="w-full rounded-xl border border-beige bg-cream px-3 py-1.5 text-xs text-espresso"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase tracking-[0.14em] text-umber mb-1">
                              {language === 'kk' ? 'Норма / қонақ' : 'Норма / гость'}
                            </label>
                            <input
                              type="number"
                              min={0.1}
                              max={10}
                              step={0.05}
                              value={draft.portion_per_guest}
                              onChange={(e) =>
                                setSmartMenuDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: { ...draft, portion_per_guest: e.target.value },
                                }))
                              }
                              className="w-full rounded-xl border border-beige bg-cream px-3 py-1.5 text-xs text-espresso"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase tracking-[0.14em] text-umber mb-1">
                              {language === 'kk' ? 'Санат' : 'Категория'}
                            </label>
                            <select
                              value={draft.category}
                              onChange={(e) =>
                                setSmartMenuDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: {
                                    ...draft,
                                    category: e.target.value as MenuItem['category'],
                                  },
                                }))
                              }
                              className="w-full rounded-xl border border-beige bg-cream px-2.5 py-1.5 text-xs text-espresso"
                            >
                              <option value="buffet">Фуршет</option>
                              <option value="coffee_break">Кофе-брейк</option>
                              <option value="celebration">Банкет</option>
                              <option value="national">Национальная</option>
                              <option value="desserts">Десерты</option>
                              <option value="drinks">Напитки</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase tracking-[0.14em] text-umber mb-1">
                              {language === 'kk' ? 'Фуршет тобы' : 'Группа подбора'}
                            </label>
                            <select
                              value={draft.buffet_group}
                              onChange={(e) =>
                                setSmartMenuDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: {
                                    ...draft,
                                    buffet_group: e.target.value as BuffetMenuGroup,
                                  },
                                }))
                              }
                              className="w-full rounded-xl border border-beige bg-cream px-2.5 py-1.5 text-xs text-espresso"
                            >
                              {BUFFET_GROUPS.map((g) => (
                                <option key={g.key} value={g.key}>
                                  {language === 'kk' ? g.labelKk : g.labelRu}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <Button
                              type="button"
                              variant="gold"
                              size="sm"
                              className="w-full"
                              onClick={() => handleSaveSmartMenuSettings(item.id)}
                            >
                              {savedId === `smart-${item.id}` ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  {language === 'kk' ? 'Сақталды' : 'Сохранено'}
                                </>
                              ) : (
                                <>
                                  <Save className="h-3.5 w-3.5" />
                                  {language === 'kk' ? 'Сақтау' : 'Сохранить'}
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 7. SERVICES */}
            {section === 'services' && (
              <div className="grid gap-4">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-beige bg-ivory/75 p-5"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={srv.image_url}
                        alt={srv.title_ru}
                        className="h-16 w-20 rounded-xl object-cover shrink-0 border border-beige"
                      />
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-espresso">
                          {language === 'kk' ? srv.title_kk : srv.title_ru}
                        </h3>
                        <p className="text-xs text-umber mt-0.5">
                          {formatKzt(srv.price_kzt)} •{' '}
                          {language === 'kk' ? srv.price_unit_kk : srv.price_unit_ru}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const updated = await cateringService.updateServicePackage(srv.id, {
                          is_active: !srv.is_active,
                        });
                        setServices(updated);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border ${
                        srv.is_active
                          ? 'border-gold/50 bg-gold/15 text-gold-dark'
                          : 'border-sand bg-cream text-umber'
                      }`}
                    >
                      {srv.is_active ? t.adminPage.activeLabel : t.adminPage.hiddenLabel}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 8. PRICES MATRIX */}
            {section === 'prices' && (
              <div className="space-y-8">
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-espresso">
                    {t.adminPage.sections.services}
                  </h2>
                  {services.map((srv) => {
                    const isSaved = savedId === srv.id;
                    return (
                      <div
                        key={srv.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-beige bg-ivory/75 p-4"
                      >
                        <div className="font-display text-xl font-semibold text-espresso">
                          {language === 'kk' ? srv.title_kk : srv.title_ru}
                        </div>
                        <div className="flex items-center gap-2.5">
                          <input
                            type="number"
                            min={0}
                            step={100}
                            value={serviceDrafts[srv.id] ?? String(srv.price_kzt)}
                            onChange={(e) =>
                              setServiceDrafts((prev) => ({
                                ...prev,
                                [srv.id]: e.target.value,
                              }))
                            }
                            className="w-32 rounded-xl border border-beige bg-cream px-3 py-2 text-sm font-semibold text-espresso"
                          />
                          <Button
                            type="button"
                            variant={isSaved ? 'primary' : 'gold'}
                            size="sm"
                            onClick={() => handleSaveServicePrice(srv.id)}
                          >
                            {isSaved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                            {isSaved ? t.adminPage.savedBadge : t.adminPage.savePriceBtn}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-espresso">
                    {t.adminPage.sections.menu}
                  </h2>
                  {menuItems.map((item) => {
                    const isSaved = savedId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-beige bg-ivory/75 p-4"
                      >
                        <div className="font-display text-xl font-semibold text-espresso">
                          {language === 'kk' ? item.name_kk : item.name_ru}
                        </div>
                        <div className="flex items-center gap-2.5">
                          <input
                            type="number"
                            min={100}
                            step={50}
                            value={menuDrafts[item.id] ?? String(item.price_kzt)}
                            onChange={(e) =>
                              setMenuDrafts((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            className="w-32 rounded-xl border border-beige bg-cream px-3 py-2 text-sm font-semibold text-espresso"
                          />
                          <Button
                            type="button"
                            variant={isSaved ? 'primary' : 'gold'}
                            size="sm"
                            onClick={() => handleSaveMenuPrice(item.id)}
                          >
                            {isSaved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                            {isSaved ? t.adminPage.savedBadge : t.adminPage.savePriceBtn}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 9. EMPLOYEES */}
            {section === 'employees' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateEmployee}
                  className="rounded-2xl border border-beige bg-ivory/75 p-5 grid gap-3 sm:grid-cols-4"
                >
                  <input
                    type="text"
                    required
                    placeholder="ФИО сотрудника"
                    value={newEmp.full_name}
                    onChange={(e) => setNewEmp({ ...newEmp, full_name: e.target.value })}
                    className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Должность (RU)"
                    value={newEmp.role_title_ru}
                    onChange={(e) => setNewEmp({ ...newEmp, role_title_ru: e.target.value })}
                    className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="+7 (701) ..."
                    value={newEmp.phone}
                    onChange={(e) => setNewEmp({ ...newEmp, phone: e.target.value })}
                    className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs"
                  />
                  <Button type="submit" variant="gold" size="sm">
                    <Plus className="h-4 w-4" />
                    {language === 'kk' ? 'Қосу' : 'Добавить'}
                  </Button>
                </form>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {employees.map((emp) => (
                    <div
                      key={emp.id}
                      className="rounded-2xl border border-beige bg-ivory/75 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant={emp.is_active ? 'gold' : 'espresso'}>
                          {emp.is_active ? t.adminPage.activeLabel : t.adminPage.hiddenLabel}
                        </Badge>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await cateringService.toggleEmployeeActive(
                              emp.id,
                              !emp.is_active
                            );
                            setEmployees(updated);
                          }}
                          className="text-xs font-semibold text-gold-dark hover:underline"
                        >
                          {emp.is_active ? t.adminPage.hiddenLabel : t.adminPage.activeLabel}
                        </button>
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-espresso">
                        {emp.full_name}
                      </h3>
                      <p className="text-xs text-umber">
                        {language === 'kk' ? emp.role_title_kk : emp.role_title_ru}
                      </p>
                      <p className="text-xs font-semibold text-gold-dark">{emp.phone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 10. GALLERY */}
            {section === 'gallery' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateGalleryItem}
                  className="rounded-2xl border border-beige bg-ivory/75 p-5 grid gap-3 sm:grid-cols-4"
                >
                  <select
                    value={newPhoto.eventTypeSlug}
                    onChange={(e) =>
                      setNewPhoto({ ...newPhoto, eventTypeSlug: e.target.value as EventCategory })
                    }
                    className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs"
                  >
                    <option value="buffet">Фуршет</option>
                    <option value="coffee_break">Кофе-брейк</option>
                    <option value="celebration">Праздник</option>
                    <option value="corporate">Корпоратив</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Название события"
                    value={newPhoto.title_ru}
                    onChange={(e) => setNewPhoto({ ...newPhoto, title_ru: e.target.value })}
                    className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="URL фото (/images/...)"
                    value={newPhoto.image_url}
                    onChange={(e) => setNewPhoto({ ...newPhoto, image_url: e.target.value })}
                    className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs"
                  />
                  <Button type="submit" variant="gold" size="sm">
                    <Plus className="h-4 w-4" />
                    {language === 'kk' ? 'Қосу' : 'Добавить фото'}
                  </Button>
                </form>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {galleryItems.map((photo) => (
                    <div
                      key={photo.id}
                      className="overflow-hidden rounded-2xl border border-beige bg-ivory/75"
                    >
                      <img
                        src={photo.image_url}
                        alt={photo.title_ru}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="p-4 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-display text-lg font-semibold text-espresso">
                            {language === 'kk' ? photo.title_kk : photo.title_ru}
                          </div>
                          <div className="text-xs text-umber">
                            {language === 'kk'
                              ? photo.event_location_kk
                              : photo.event_location_ru}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await cateringService.deleteGalleryItem(photo.id);
                            setGalleryItems(updated);
                          }}
                          className="text-umber hover:text-red-700"
                          aria-label="Delete photo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 11. FINANCIAL REPORTS */}
            {section === 'finance' && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-beige bg-ivory/80 p-5">
                    <div className="text-xs text-umber">
                      {language === 'kk' ? 'Төленген (Paid)' : 'Оплачено (Paid)'}
                    </div>
                    <div className="mt-1 font-display text-3xl font-semibold text-gold-dark">
                      {formatKzt(stats.paidSum)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-beige bg-ivory/80 p-5">
                    <div className="text-xs text-umber">
                      {language === 'kk' ? 'Күтілуде (Pending)' : 'Ожидается (Pending)'}
                    </div>
                    <div className="mt-1 font-display text-3xl font-semibold text-espresso">
                      {formatKzt(stats.pendingSum)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-beige bg-ivory/80 p-5">
                    <div className="text-xs text-umber">
                      {language === 'kk' ? 'Жалпы болжам' : 'Прогноз выручки'}
                    </div>
                    <div className="mt-1 font-display text-3xl font-semibold text-espresso">
                      {formatKzt(stats.forecastTotal)}
                    </div>
                  </div>
                </div>

                {payments.length === 0 ? (
                  <div className="rounded-2xl border border-beige bg-ivory/60 p-10 text-center text-sm text-umber">
                    {t.adminPage.noPayments}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {payments.map((pmt) => (
                      <div
                        key={pmt.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-beige bg-ivory/80 p-5"
                      >
                        <div className="flex items-center gap-3">
                          <CreditCard className="h-5 w-5 text-gold-dark shrink-0" />
                          <div>
                            <div className="font-display text-xl font-semibold text-espresso">
                              {pmt.order_number || pmt.order_id.slice(0, 8)} •{' '}
                              {pmt.method.toUpperCase()}
                            </div>
                            <div className="text-xs text-umber">
                              {pmt.notes || new Date(pmt.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-display text-2xl font-semibold text-gold-dark">
                            {formatKzt(pmt.amount_kzt)}
                          </span>
                          <select
                            value={pmt.status}
                            onChange={async (e) => {
                              const updated = await cateringService.updatePaymentStatus(
                                pmt.id,
                                e.target.value as PaymentStatus
                              );
                              setPayments(updated);
                            }}
                            className="rounded-xl border border-beige bg-cream px-3 py-1.5 text-xs font-semibold text-espresso"
                          >
                            {(Object.keys(t.adminPage.paymentStatuses) as PaymentStatus[]).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {t.adminPage.paymentStatuses[st]}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 12. SETTINGS */}
            {section === 'settings' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  cateringService.saveCompanySettings(settings);
                  flashSaved('settings');
                }}
                className="rounded-2xl border border-beige bg-ivory/75 p-6 space-y-5"
              >
                <h2 className="font-display text-3xl font-semibold text-espresso">
                  {t.adminPage.sections.settings}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5 text-xs font-semibold text-umber">
                    <span>Компания</span>
                    <input
                      type="text"
                      value={settings.companyName}
                      onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                      className="w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-espresso"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs font-semibold text-umber">
                    <span>Email</span>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      className="w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-espresso"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs font-semibold text-umber">
                    <span>Телефон</span>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      className="w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-espresso"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs font-semibold text-umber">
                    <span>WhatsApp</span>
                    <input
                      type="text"
                      value={settings.whatsapp}
                      onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                      className="w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-espresso"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs font-semibold text-umber sm:col-span-2">
                    <span>Адрес (RU)</span>
                    <input
                      type="text"
                      value={settings.addressRu}
                      onChange={(e) => setSettings({ ...settings, addressRu: e.target.value })}
                      className="w-full rounded-xl border border-beige bg-cream px-3.5 py-2.5 text-sm text-espresso"
                    />
                  </label>
                </div>

                <Button type="submit" variant={savedId === 'settings' ? 'primary' : 'gold'}>
                  {savedId === 'settings' ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                  {savedId === 'settings' ? t.adminPage.savedBadge : t.adminPage.savePriceBtn}
                </Button>
              </form>
            )}
          </div>
        </div>
      </Container>

      {editingOrder && (
        <OrderEditorModal
          order={editingOrder}
          employees={employees}
          menuItems={menuItems}
          services={services}
          onClose={() => setEditingOrder(null)}
          onSave={handleSaveOrderAndEstimate}
        />
      )}

      {historyCustomer && (
        <CustomerHistoryModal
          customer={historyCustomer}
          orders={orders.filter((o) => o.customer_id === historyCustomer.id)}
          onClose={() => setHistoryCustomer(null)}
          onSelectOrder={(o) => {
            setHistoryCustomer(null);
            setEditingOrder(o);
          }}
        />
      )}
    </section>
  );
}
