import { useMemo, useState } from 'react';
import { Plus, Printer, Save, Trash2, X } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import type {
  CateringOrder,
  EmployeeRecord,
  EstimateLineItem,
  MenuItem,
  OrderStatus,
  ServicePackage,
} from '@/types/catering';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface OrderEditorModalProps {
  order: CateringOrder;
  employees: EmployeeRecord[];
  menuItems: MenuItem[];
  services: ServicePackage[];
  onClose: () => void;
  onSave: (params: {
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
  }) => Promise<void>;
}

const ALL_STATUSES: OrderStatus[] = [
  'new',
  'reviewing',
  'negotiation',
  'confirmed',
  'completed',
  'cancelled',
];

export function OrderEditorModal({
  order,
  employees,
  menuItems,
  services,
  onClose,
  onSave,
}: OrderEditorModalProps) {
  const { language, t } = useLanguage();

  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [eventDate, setEventDate] = useState(order.event_date);
  const [eventTime, setEventTime] = useState(order.event_time);
  const [guestsCount, setGuestsCount] = useState(order.guests_count);
  const [venueAddress, setVenueAddress] = useState(order.venue_address);
  const [assignedEmployeeId, setAssignedEmployeeId] = useState<string>(
    order.assigned_employee_id ?? ''
  );
  const [notes, setNotes] = useState(order.notes ?? '');

  const [items, setItems] = useState<EstimateLineItem[]>(() => {
    if (order.estimate_items && order.estimate_items.length > 0) {
      return order.estimate_items;
    }
    const fromMenu: EstimateLineItem[] = (order.selected_items ?? []).map((m) => ({
      item_kind: 'menu_item',
      menu_item_id: m.menu_item_id,
      service_id: null,
      title_ru: m.name_ru,
      title_kk: m.name_kk,
      quantity: m.quantity,
      unit_price_kzt: m.unit_price_kzt,
    }));
    const fromServices: EstimateLineItem[] = (order.additional_services ?? []).map((s) => ({
      item_kind: 'service',
      menu_item_id: null,
      service_id: s.service_id,
      title_ru: s.title_ru,
      title_kk: s.title_kk,
      quantity: s.quantity,
      unit_price_kzt: s.unit_price_kzt,
    }));
    return [...fromMenu, ...fromServices];
  });

  const [addTarget, setAddTarget] = useState('');
  const [saving, setSaving] = useState(false);

  const computedTotal = useMemo(() => {
    const sum = items.reduce((acc, i) => acc + i.quantity * i.unit_price_kzt, 0);
    return sum > 0 ? sum : order.final_total_kzt ?? order.estimated_total_kzt;
  }, [items, order.final_total_kzt, order.estimated_total_kzt]);

  const [manualFinalTotal, setManualFinalTotal] = useState<string>(
    String(order.final_total_kzt ?? order.estimated_total_kzt)
  );

  const formatKzt = (value: number) =>
    `${new Intl.NumberFormat(language === 'kk' ? 'kk-KZ' : 'ru-RU').format(value)} ${t.common.kzt}`;

  const handleAddCatalogItem = () => {
    if (!addTarget) return;
    const [kind, id] = addTarget.split(':');
    if (kind === 'menu') {
      const dish = menuItems.find((m) => m.id === id);
      if (!dish) return;
      setItems((prev) => [
        ...prev,
        {
          item_kind: 'menu_item',
          menu_item_id: dish.id,
          service_id: null,
          title_ru: dish.name_ru,
          title_kk: dish.name_kk,
          quantity: Math.max(dish.min_order_qty, guestsCount),
          unit_price_kzt: dish.price_kzt,
        },
      ]);
    } else if (kind === 'srv') {
      const srv = services.find((s) => s.id === id);
      if (!srv) return;
      setItems((prev) => [
        ...prev,
        {
          item_kind: 'service',
          menu_item_id: null,
          service_id: srv.id,
          title_ru: srv.title_ru,
          title_kk: srv.title_kk,
          quantity: srv.subcategory === 'buffet_decor' ? 1 : guestsCount,
          unit_price_kzt: srv.price_kzt,
        },
      ]);
    }
    setAddTarget('');
  };

  const updateItemField = (
    idx: number,
    patch: Partial<Pick<EstimateLineItem, 'quantity' | 'unit_price_kzt'>>
  ) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    if (!order.id) return;
    setSaving(true);
    try {
      const parsedFinal = Number(manualFinalTotal);
      await onSave({
        orderId: order.id,
        status,
        eventDate,
        eventTime,
        guestsCount,
        venueAddress,
        assignedEmployeeId: assignedEmployeeId || null,
        finalTotalKzt:
          items.length > 0
            ? computedTotal
            : Number.isFinite(parsedFinal)
              ? parsedFinal
              : computedTotal,
        notes,
        items,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-3xl border border-gold/40 bg-cream p-6 sm:p-8 shadow-luxury my-8 max-h-[92vh] overflow-y-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-beige pb-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <Badge variant="espresso">{order.order_number || order.id?.slice(0, 8)}</Badge>
              <Badge variant="gold">{t.orderPage.eventTypes[order.event_type]}</Badge>
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold text-espresso">
              {order.customer_name} — {order.customer_phone}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-beige bg-ivory p-2 text-espresso hover:border-gold"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Order Parameters */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1.5 text-xs font-semibold text-umber">
            <span>{t.adminPage.statusLabel}</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
              className="w-full rounded-xl border border-beige bg-ivory/70 px-3 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
            >
              {ALL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {t.adminPage.statuses[st]}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-semibold text-umber">
            <span>{t.orderPage.eventDateLabel.replace(' *', '')}</span>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full rounded-xl border border-beige bg-ivory/70 px-3 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 text-xs font-semibold text-umber">
            <span>{t.orderPage.eventTimeLabel.replace(' *', '')}</span>
            <input
              type="time"
              value={eventTime}
              onChange={(e) => setEventTime(e.target.value)}
              className="w-full rounded-xl border border-beige bg-ivory/70 px-3 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 text-xs font-semibold text-umber">
            <span>{t.orderPage.guestsCountLabel.replace(' *', '')}</span>
            <input
              type="number"
              min={5}
              value={guestsCount}
              onChange={(e) => setGuestsCount(Number(e.target.value) || 5)}
              className="w-full rounded-xl border border-beige bg-ivory/70 px-3 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 text-xs font-semibold text-umber">
            <span>{language === 'kk' ? 'Жауапты менеджер' : 'Ответственный менеджер'}</span>
            <select
              value={assignedEmployeeId}
              onChange={(e) => setAssignedEmployeeId(e.target.value)}
              className="w-full rounded-xl border border-beige bg-ivory/70 px-3 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
            >
              <option value="">—</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-semibold text-umber">
            <span>{language === 'kk' ? 'Қорытынды сома (₸)' : 'Итоговая сумма (₸)'}</span>
            <input
              type="number"
              min={0}
              value={items.length > 0 ? computedTotal : manualFinalTotal}
              readOnly={items.length > 0}
              onChange={(e) => setManualFinalTotal(e.target.value)}
              className="w-full rounded-xl border border-beige bg-ivory/70 px-3 py-2.5 text-sm font-semibold text-gold-dark focus:border-gold focus:outline-none"
            />
          </label>

          <label className="space-y-1.5 text-xs font-semibold text-umber sm:col-span-2 lg:col-span-3">
            <span>{t.orderPage.venueAddressLabel.replace(' *', '')}</span>
            <input
              type="text"
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
              className="w-full rounded-xl border border-beige bg-ivory/70 px-3 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none"
            />
          </label>
        </div>

        {/* ESTIMATE BUILDER (СМЕТА) */}
        <div className="rounded-2xl border border-beige bg-ivory/65 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-display text-2xl font-semibold text-espresso">
              {language === 'kk' ? 'Іс-шара сметасы' : 'Смета мероприятия'}
            </h3>
            <div className="flex items-center gap-2">
              <select
                value={addTarget}
                onChange={(e) => setAddTarget(e.target.value)}
                className="rounded-xl border border-beige bg-cream px-3 py-2 text-xs text-espresso focus:border-gold focus:outline-none max-w-xs"
              >
                <option value="">
                  {language === 'kk' ? '+ Позиция қосу...' : '+ Добавить в смету...'}
                </option>
                <optgroup label={t.adminPage.sections.services}>
                  {services.map((s) => (
                    <option key={s.id} value={`srv:${s.id}`}>
                      {language === 'kk' ? s.title_kk : s.title_ru} ({s.price_kzt} ₸)
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t.adminPage.sections.menu}>
                  {menuItems.map((m) => (
                    <option key={m.id} value={`menu:${m.id}`}>
                      {language === 'kk' ? m.name_kk : m.name_ru} ({m.price_kzt} ₸)
                    </option>
                  ))}
                </optgroup>
              </select>
              <Button type="button" variant="secondary" size="sm" onClick={handleAddCatalogItem}>
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {items.length === 0 ? (
            <p className="text-xs text-umber">
              {language === 'kk'
                ? 'Сметада әзірге позиция жоқ. Жоғарыдан тағам немесе қызмет қосыңыз.'
                : 'В смете пока нет строк. Добавьте блюда или услуги из списка выше.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {items.map((item, idx) => (
                <div
                  key={`${item.item_kind}-${idx}`}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-beige bg-cream p-3 text-xs sm:text-sm"
                >
                  <div className="col-span-12 sm:col-span-5 font-medium text-espresso">
                    {language === 'kk' ? item.title_kk : item.title_ru}
                  </div>
                  <div className="col-span-4 sm:col-span-2">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) =>
                        updateItemField(idx, {
                          quantity: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full rounded-lg border border-beige bg-ivory/60 px-2 py-1.5 text-center text-xs font-semibold"
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-2">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={item.unit_price_kzt}
                      onChange={(e) =>
                        updateItemField(idx, {
                          unit_price_kzt: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-lg border border-beige bg-ivory/60 px-2 py-1.5 text-right text-xs font-semibold"
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-2 text-right font-semibold text-gold-dark">
                    {formatKzt(item.quantity * item.unit_price_kzt)}
                  </div>
                  <div className="col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-umber hover:text-red-700"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-beige">
            <span className="text-sm font-medium text-umber">
              {language === 'kk' ? 'Смета бойынша жиыны:' : 'Итого по смете:'}
            </span>
            <span className="font-display text-3xl font-semibold text-gold-dark">
              {formatKzt(computedTotal)}
            </span>
          </div>
        </div>

        {/* Notes */}
        <label className="block space-y-1.5 text-xs font-semibold text-umber">
          <span>{t.orderPage.notesLabel}</span>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-beige bg-ivory/70 px-3 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none resize-none"
          />
        </label>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-beige">
          <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {language === 'kk' ? 'Сметаны басып шығару' : 'Печать сметы'}
          </Button>
          <div className="flex items-center gap-3">
            <Button type="button" variant="ghost" onClick={onClose}>
              {language === 'kk' ? 'Бас тарту' : 'Отмена'}
            </Button>
            <Button type="button" variant="gold" disabled={saving} onClick={handleSubmit}>
              <Save className="h-4 w-4" />
              {saving ? '...' : t.adminPage.savePriceBtn}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
