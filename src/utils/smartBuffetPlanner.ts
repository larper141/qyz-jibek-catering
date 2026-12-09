import type { BuffetMenuGroup, EventCategory, MenuItem } from '@/types/catering';

export type BuffetTierKey = 'economy' | 'standard' | 'premium';

export interface BuffetGroupMeta {
  key: BuffetMenuGroup;
  labelRu: string;
  labelKk: string;
}

export const BUFFET_GROUPS: BuffetGroupMeta[] = [
  { key: 'canapes', labelRu: 'Канапе и тарталетки', labelKk: 'Канапе және тарталеткалар' },
  { key: 'mini_sandwiches', labelRu: 'Мини-сэндвичи и бриоши', labelKk: 'Мини-сэндвичтер мен бриошь' },
  { key: 'meat_cheese', labelRu: 'Мясные и сырные нарезки', labelKk: 'Ет және ірімшік тілімдері' },
  { key: 'fruits', labelRu: 'Фрукты и ягоды', labelKk: 'Жемістер мен жидектер' },
  { key: 'salads', labelRu: 'Салаты и боулы', labelKk: 'Салаттар және боулдар' },
  { key: 'pastries', labelRu: 'Выпечка и круассаны', labelKk: 'Тоқаштар мен круассандар' },
  { key: 'desserts', labelRu: 'Десерты и торты', labelKk: 'Десерттер мен торттар' },
  { key: 'hot_appetizers', labelRu: 'Горячие закуски и блюда', labelKk: 'Ыстық тіскебасарлар мен тағамдар' },
  { key: 'drinks', labelRu: 'Напитки', labelKk: 'Сусындар' },
];

export interface PlannedDishLine {
  item: MenuItem;
  group: BuffetMenuGroup;
  quantity: number;
  lineTotalKzt: number;
}

export interface SmartBuffetTierPlan {
  tier: BuffetTierKey;
  available: boolean;
  items: PlannedDishLine[];
  totalCostKzt: number;
  perGuestKzt: number;
  remainingBudgetKzt: number;
  recommendedBudgetKzt: number;
}

export interface SmartBuffetPlanResult {
  canBuild: boolean;
  minRequiredBudgetKzt: number;
  tiers: Record<BuffetTierKey, SmartBuffetTierPlan>;
}

/** Infers the buffet group of a catalog item from its explicit group, slug, name, or category. */
export function inferBuffetGroup(item: MenuItem): BuffetMenuGroup {
  if (item.buffet_group) return item.buffet_group;

  const text = `${item.slug} ${item.name_ru}`.toLowerCase();
  if (text.includes('лимонад') || text.includes('кофе') || text.includes('чай') || item.category === 'drinks') {
    return 'drinks';
  }
  if (text.includes('бриош') || text.includes('сэндвич') || text.includes('брускет')) {
    return 'mini_sandwiches';
  }
  if (text.includes('круассан') || text.includes('выпеч') || text.includes('пирож') || item.category === 'coffee_break') {
    return 'pastries';
  }
  if (text.includes('нарезк') || text.includes('плато') || text.includes('сыр')) {
    return 'meat_cheese';
  }
  if (text.includes('фрукт') || text.includes('ягод')) {
    return 'fruits';
  }
  if (text.includes('салат')) {
    return 'salads';
  }
  if (text.includes('тарталет') || text.includes('канапе') || item.category === 'buffet') {
    return 'canapes';
  }
  if (text.includes('мильфей') || text.includes('торт') || text.includes('наполеон') || item.category === 'desserts') {
    return 'desserts';
  }
  return 'hot_appetizers';
}

/** Infers portion norm per guest when no admin override is specified. */
export function inferPortionPerGuest(item: MenuItem): number {
  if (typeof item.portion_per_guest === 'number' && item.portion_per_guest > 0) {
    return item.portion_per_guest;
  }
  const text = `${item.slug} ${item.name_ru}`.toLowerCase();
  // 1L carafes / large sharing platters serve ~4 guests per unit
  if (item.weight_grams >= 800 || text.includes('1 л') || text.includes('графин')) {
    return 0.25;
  }
  return 1;
}

/** Calculates recommended order quantity for a dish given the guest count and minimum order qty. */
export function calculateDishQty(item: MenuItem, guests: number): number {
  const safeGuests = Math.max(1, Math.round(guests));
  const norm = inferPortionPerGuest(item);
  return Math.max(item.min_order_qty || 1, Math.ceil(safeGuests * norm));
}

const EVENT_GROUP_PRIORITY: Record<EventCategory, BuffetMenuGroup[]> = {
  buffet: [
    'canapes',
    'mini_sandwiches',
    'drinks',
    'desserts',
    'pastries',
    'meat_cheese',
    'salads',
    'fruits',
    'hot_appetizers',
  ],
  coffee_break: [
    'pastries',
    'drinks',
    'desserts',
    'mini_sandwiches',
    'canapes',
    'fruits',
    'salads',
    'meat_cheese',
    'hot_appetizers',
  ],
  celebration: [
    'hot_appetizers',
    'canapes',
    'drinks',
    'desserts',
    'mini_sandwiches',
    'meat_cheese',
    'salads',
    'fruits',
    'pastries',
  ],
  corporate: [
    'canapes',
    'mini_sandwiches',
    'hot_appetizers',
    'drinks',
    'pastries',
    'desserts',
    'meat_cheese',
    'salads',
    'fruits',
  ],
};

interface CandidateDish {
  item: MenuItem;
  group: BuffetMenuGroup;
  qty: number;
  cost: number;
}

function pickTierLines(
  candidates: CandidateDish[],
  targetBudget: number,
  hardMaxBudget: number,
  eventType: EventCategory,
  mode: BuffetTierKey
): PlannedDishLine[] {
  const groupPriority = EVENT_GROUP_PRIORITY[eventType];
  const ordered = [...candidates].sort((a, b) => {
    const groupDiff = groupPriority.indexOf(a.group) - groupPriority.indexOf(b.group);
    if (mode === 'economy') {
      // Cheapest first to fit essentials smoothly within lower budget
      return a.cost - b.cost || groupDiff;
    }
    if (mode === 'premium') {
      // Flagship & higher-value items first, then category priority
      return b.cost - a.cost || groupDiff;
    }
    // Standard: balance category diversity with moderate cost
    return groupDiff || a.cost - b.cost;
  });

  const chosen: CandidateDish[] = [];
  const usedIds = new Set<string>();
  const usedGroups = new Set<BuffetMenuGroup>();
  let running = 0;

  // Pass 1: diversify across distinct groups up to targetBudget
  for (const cand of ordered) {
    if (usedGroups.has(cand.group)) continue;
    if (running + cand.cost <= targetBudget && running + cand.cost <= hardMaxBudget) {
      chosen.push(cand);
      usedIds.add(cand.item.id);
      usedGroups.add(cand.group);
      running += cand.cost;
    }
  }

  // Pass 2: if budget allows more variety (or pass 1 only picked 0-1 items), add remaining items
  const cap = mode === 'economy' ? Math.min(targetBudget, hardMaxBudget) : hardMaxBudget;
  for (const cand of ordered) {
    if (usedIds.has(cand.item.id)) continue;
    if (running + cand.cost <= cap) {
      chosen.push(cand);
      usedIds.add(cand.item.id);
      running += cand.cost;
    }
  }

  return chosen.map((c) => ({
    item: c.item,
    group: c.group,
    quantity: c.qty,
    lineTotalKzt: c.cost,
  }));
}

function buildPlanRecord(
  tier: BuffetTierKey,
  items: PlannedDishLine[],
  guests: number,
  budgetKzt: number,
  available: boolean,
  recommendedBudgetKzt: number
): SmartBuffetTierPlan {
  const totalCostKzt = items.reduce((sum, line) => sum + line.lineTotalKzt, 0);
  return {
    tier,
    available,
    items,
    totalCostKzt,
    perGuestKzt: guests > 0 ? Math.round(totalCostKzt / guests) : 0,
    remainingBudgetKzt: budgetKzt - totalCostKzt,
    recommendedBudgetKzt,
  };
}

/**
 * Generates up to 3 buffet menu tiers (Economy, Standard, Premium) strictly from real catalog items
 * without ever exceeding the specified budget.
 */
export function generateSmartBuffetPlans(params: {
  guests: number;
  budgetKzt: number;
  eventType: EventCategory;
  catalog: MenuItem[];
}): SmartBuffetPlanResult {
  const guests = Math.max(1, Math.round(params.guests));
  const budgetKzt = Math.max(0, Math.round(params.budgetKzt));

  const eligible: CandidateDish[] = params.catalog
    .filter((item) => item.is_available && item.auto_select_enabled !== false && item.price_kzt > 0)
    .map((item) => {
      const qty = calculateDishQty(item, guests);
      return {
        item,
        group: inferBuffetGroup(item),
        qty,
        cost: qty * item.price_kzt,
      };
    });

  if (eligible.length === 0) {
    const emptyPlan = (tier: BuffetTierKey) =>
      buildPlanRecord(tier, [], guests, budgetKzt, false, 0);
    return {
      canBuild: false,
      minRequiredBudgetKzt: 0,
      tiers: {
        economy: emptyPlan('economy'),
        standard: emptyPlan('standard'),
        premium: emptyPlan('premium'),
      },
    };
  }

  const sortedByCost = [...eligible].sort((a, b) => a.cost - b.cost);
  const minSingleCost = sortedByCost[0].cost;
  const minTwoCost =
    sortedByCost.length >= 2 ? sortedByCost[0].cost + sortedByCost[1].cost : minSingleCost;
  const minThreeCost =
    sortedByCost.length >= 3
      ? sortedByCost[0].cost + sortedByCost[1].cost + sortedByCost[2].cost
      : minTwoCost;

  if (budgetKzt < minSingleCost) {
    return {
      canBuild: false,
      minRequiredBudgetKzt: minSingleCost,
      tiers: {
        economy: buildPlanRecord('economy', [], guests, budgetKzt, false, minSingleCost),
        standard: buildPlanRecord('standard', [], guests, budgetKzt, false, minTwoCost),
        premium: buildPlanRecord('premium', [], guests, budgetKzt, false, minThreeCost),
      },
    };
  }

  const economyItems = pickTierLines(
    eligible,
    Math.round(budgetKzt * 0.72),
    budgetKzt,
    params.eventType,
    'economy'
  );
  // Guarantee at least 1 dish if budgetKzt >= minSingleCost
  if (economyItems.length === 0) {
    const cheapest = sortedByCost[0];
    economyItems.push({
      item: cheapest.item,
      group: cheapest.group,
      quantity: cheapest.qty,
      lineTotalKzt: cheapest.cost,
    });
  }

  const standardItems = pickTierLines(
    eligible,
    Math.round(budgetKzt * 0.88),
    budgetKzt,
    params.eventType,
    'standard'
  );
  const premiumItems = pickTierLines(
    eligible,
    budgetKzt,
    budgetKzt,
    params.eventType,
    'premium'
  );

  const signature = (lines: PlannedDishLine[]) =>
    lines
      .map((l) => l.item.id)
      .sort()
      .join(',');

  const econSig = signature(economyItems);
  const stdSig = signature(standardItems);
  const premSig = signature(premiumItems);

  const econPlan = buildPlanRecord(
    'economy',
    economyItems,
    guests,
    budgetKzt,
    economyItems.length > 0,
    minSingleCost
  );

  const standardAvailable = standardItems.length >= 2 && stdSig !== econSig;
  const stdPlan = buildPlanRecord(
    'standard',
    standardAvailable ? standardItems : [],
    guests,
    budgetKzt,
    standardAvailable,
    minTwoCost
  );

  const premiumAvailable =
    premiumItems.length >= 3 && premSig !== econSig && premSig !== stdSig;
  const premPlan = buildPlanRecord(
    'premium',
    premiumAvailable ? premiumItems : [],
    guests,
    budgetKzt,
    premiumAvailable,
    minThreeCost
  );

  return {
    canBuild: true,
    minRequiredBudgetKzt: minSingleCost,
    tiers: {
      economy: econPlan,
      standard: stdPlan,
      premium: premPlan,
    },
  };
}
