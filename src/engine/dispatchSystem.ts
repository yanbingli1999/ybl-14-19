import { Train, StationOrder, DispatchResult, OrderItem, CandyType } from '@/types';
import { GAME_CONFIG, QUALITY_WEIGHT } from '@/data/config';
import { getCandyLoad } from './loadingSystem';
import { generateReturnedCandies } from './reworkSystem';

export function calculateQualityScore(train: Train): number {
  let totalWeightedLoad = 0;
  let totalRawLoad = 0;

  for (const carriage of train.carriages) {
    if (carriage.currentLoad === 0) continue;
    const ql = carriage.qualityLoad;
    totalWeightedLoad +=
      ql.perfect * QUALITY_WEIGHT.perfect +
      ql.clean * QUALITY_WEIGHT.clean +
      ql.normal * QUALITY_WEIGHT.normal +
      ql.damaged * QUALITY_WEIGHT.damaged;
    totalRawLoad += carriage.currentLoad;
  }

  return totalRawLoad > 0 ? totalWeightedLoad / totalRawLoad : 1;
}

export function calculateDispatchResult(
  train: Train,
  order: StationOrder
): DispatchResult {
  const correctItems: OrderItem[] = [];
  const mismatches: OrderItem[] = [];
  const extraLoaded: OrderItem[] = [];
  let matchPoints = 0;
  let totalRequired = 0;

  for (const item of order.items) {
    const loaded = getCandyLoad(train, item.candyType);
    totalRequired += item.quantity;

    if (loaded >= item.quantity) {
      correctItems.push({ ...item });
      matchPoints += item.quantity;
      if (loaded > item.quantity) {
        extraLoaded.push({ candyType: item.candyType, quantity: loaded - item.quantity });
      }
    } else if (loaded > 0) {
      correctItems.push({ candyType: item.candyType, quantity: loaded });
      mismatches.push({ candyType: item.candyType, quantity: item.quantity - loaded });
      matchPoints += loaded;
    } else {
      mismatches.push({ ...item });
    }
  }

  for (const carriage of train.carriages) {
    const inOrder = order.items.find(i => i.candyType === carriage.candyType);
    if (!inOrder && carriage.currentLoad > 0) {
      extraLoaded.push({ candyType: carriage.candyType, quantity: carriage.currentLoad });
    }
  }

  const matchRate = totalRequired > 0 ? matchPoints / totalRequired : 0;
  const qualityScore = calculateQualityScore(train);
  const adjustedMatchRate = matchRate * qualityScore;
  const success = adjustedMatchRate >= 0.8;

  let reward = 0;
  if (success) {
    reward = order.reward;
    if (order.isUrgent) {
      reward += Math.floor(order.reward * GAME_CONFIG.URGENT_BONUS_RATE);
    }
    if (qualityScore >= GAME_CONFIG.QUALITY_BONUS_THRESHOLD) {
      reward += Math.floor(order.reward * 0.1);
    }
  }

  let penalty = 0;
  if (mismatches.length > 0) {
    penalty = Math.floor(order.reward * GAME_CONFIG.MISMATCH_PENALTY_RATE) * mismatches.length;
    penalty = Math.min(penalty, order.penalty);
    if (qualityScore < 0.6) {
      penalty = Math.floor(penalty * 1.2);
    }
  }

  const reputationChange = success
    ? GAME_CONFIG.REPUTATION_PER_SUCCESS + (qualityScore >= GAME_CONFIG.QUALITY_BONUS_THRESHOLD ? 2 : 0)
    : GAME_CONFIG.REPUTATION_PER_FAIL - (qualityScore < 0.5 ? 2 : 0);

  const returnedCandies = generateReturnedCandies(mismatches, extraLoaded, success);

  return {
    success,
    matchRate: adjustedMatchRate,
    reward,
    penalty,
    mismatches,
    correctItems,
    reputationChange,
    qualityScore,
    returnedCandies,
  };
}

export function canDispatch(train: Train): boolean {
  const totalLoad = train.carriages.reduce((sum, c) => sum + c.currentLoad, 0);
  return totalLoad > 0;
}

export function getMatchColor(matchRate: number): string {
  if (matchRate >= 0.9) return '#6BCB77';
  if (matchRate >= 0.7) return '#FFD93D';
  if (matchRate >= 0.5) return '#FF9F43';
  return '#FF4757';
}
