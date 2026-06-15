import { ReturnedCandy, DamageLevel, CandyType, Train, QualityLoad } from '@/types';
import { REWORK_COST, DAMAGE_CONFIG } from '@/data/config';

export function generateReturnedCandies(
  mismatches: { candyType: CandyType; quantity: number }[],
  extraLoaded: { candyType: CandyType; quantity: number }[],
  success: boolean
): ReturnedCandy[] {
  const result: ReturnedCandy[] = [];
  const returnRate = success ? 0.2 : 0.6;

  const allItems = [
    ...mismatches.map(m => ({ ...m })),
    ...extraLoaded.map(e => ({ ...e })),
  ];

  for (const item of allItems) {
    const returnQty = Math.max(1, Math.floor(item.quantity * returnRate));
    if (returnQty <= 0) continue;

    const damageRoll = Math.random();
    let damageLevel: DamageLevel;
    if (success) {
      damageLevel = damageRoll < 0.6 ? 1 : damageRoll < 0.9 ? 2 : 3;
    } else {
      damageLevel = damageRoll < 0.3 ? 1 : damageRoll < 0.7 ? 2 : 3;
    }

    result.push({
      id: `return-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      type: item.candyType,
      quantity: returnQty,
      damageLevel,
    });
  }

  return result;
}

export function mergeReturnedInventory(
  existing: ReturnedCandy[],
  newItems: ReturnedCandy[]
): ReturnedCandy[] {
  const merged = [...existing];

  for (const item of newItems) {
    const existingIndex = merged.findIndex(
      e => e.type === item.type && e.damageLevel === item.damageLevel
    );
    if (existingIndex >= 0) {
      merged[existingIndex] = {
        ...merged[existingIndex],
        quantity: merged[existingIndex].quantity + item.quantity,
      };
    } else {
      merged.push({ ...item });
    }
  }

  return merged;
}

export function cleanCandy(item: ReturnedCandy): { updated: ReturnedCandy | null; cost: number } {
  if (item.damageLevel === 0) {
    return { updated: null, cost: 0 };
  }

  const cost = REWORK_COST.clean * item.quantity;
  const newDamageLevel = (item.damageLevel - 1) as DamageLevel;

  return {
    updated: {
      ...item,
      damageLevel: newDamageLevel,
    },
    cost,
  };
}

export function reboilCandy(item: ReturnedCandy): { updated: ReturnedCandy; cost: number } {
  const cost = REWORK_COST.reboil * item.quantity;

  return {
    updated: {
      ...item,
      damageLevel: 0,
    },
    cost,
  };
}

export function downgradeSellCandy(item: ReturnedCandy): { coins: number; sold: ReturnedCandy } {
  const baseValue = REWORK_COST.downgradeSell;
  const damageMultiplier = DAMAGE_CONFIG[item.damageLevel].coefficient;
  const coins = Math.floor(baseValue * item.quantity * damageMultiplier);

  return {
    coins,
    sold: item,
  };
}

export function getReworkCost(item: ReturnedCandy, action: 'clean' | 'reboil' | 'downgrade_sell'): number {
  switch (action) {
    case 'clean':
      return item.damageLevel === 0 ? 0 : REWORK_COST.clean * item.quantity;
    case 'reboil':
      return REWORK_COST.reboil * item.quantity;
    case 'downgrade_sell':
      return 0;
  }
}

export function loadReturnedToCarriage(
  train: Train,
  item: ReturnedCandy
): { train: Train; loaded: number; overflow: number } {
  const carriageIndex = train.carriages.findIndex(c => c.candyType === item.type);
  if (carriageIndex < 0) {
    return { train, loaded: 0, overflow: item.quantity };
  }

  const carriage = train.carriages[carriageIndex];
  const available = carriage.capacity - carriage.currentLoad;
  const toLoad = Math.min(available, item.quantity);
  const overflow = item.quantity - toLoad;

  if (toLoad <= 0) {
    return { train, loaded: 0, overflow };
  }

  let qualityKey: keyof QualityLoad;
  switch (item.damageLevel) {
    case 0:
      qualityKey = 'perfect';
      break;
    case 1:
      qualityKey = 'clean';
      break;
    case 2:
      qualityKey = 'normal';
      break;
    case 3:
      qualityKey = 'damaged';
      break;
  }

  const newCarriages = [...train.carriages];
  newCarriages[carriageIndex] = {
    ...carriage,
    currentLoad: carriage.currentLoad + toLoad,
    qualityLoad: {
      ...carriage.qualityLoad,
      [qualityKey]: carriage.qualityLoad[qualityKey] + toLoad,
    },
  };

  return {
    train: { ...train, carriages: newCarriages },
    loaded: toLoad,
    overflow,
  };
}

export function removeFromInventory(
  inventory: ReturnedCandy[],
  itemId: string,
  quantity: number
): ReturnedCandy[] {
  const index = inventory.findIndex(i => i.id === itemId);
  if (index < 0) return inventory;

  const item = inventory[index];
  const newQty = item.quantity - quantity;

  if (newQty <= 0) {
    return [...inventory.slice(0, index), ...inventory.slice(index + 1)];
  }

  const updated = [...inventory];
  updated[index] = { ...item, quantity: newQty };
  return updated;
}

export function updateInventoryItem(
  inventory: ReturnedCandy[],
  itemId: string,
  updatedItem: Partial<ReturnedCandy>
): ReturnedCandy[] {
  const index = inventory.findIndex(i => i.id === itemId);
  if (index < 0) return inventory;

  const updated = [...inventory];
  updated[index] = { ...updated[index], ...updatedItem };

  return mergeReturnedInventory(
    [...updated.slice(0, index), ...updated.slice(index + 1)],
    [updated[index]]
  );
}

export function getTotalReturnedCount(inventory: ReturnedCandy[]): number {
  return inventory.reduce((sum, item) => sum + item.quantity, 0);
}
