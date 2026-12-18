/**
 * Space optimization benchmarking & "Smaller Box, Bigger Pay" economic engine.
 */

import { runFFD } from './ffd.js';
import { runBFD } from './bfd.js';
import { RARITY_CONFIG } from '../data/catalog.js';

export function findSmallestFeasibleBox(items, candidateBoxes) {
  const hasLivePet = items.some((i) => i.category === 'live_pet');
  const pool = candidateBoxes
    .filter((b) => (hasLivePet ? b.isPetCarrier : !b.isPetCarrier))
    .sort((a, b) => a.width * a.height - b.width * b.height);

  for (const box of pool) {
    const bfd = runBFD(items, box);
    if (bfd.feasible) {
      return { box, result: bfd, method: 'BFD' };
    }
    const ffd = runFFD(items, box);
    if (ffd.feasible) {
      return { box, result: ffd, method: 'FFD' };
    }
  }
  return null;
}

export function compareStrategies(items, selectedBox, allBoxes, manualSummary = null) {
  const ffd = runFFD(items, selectedBox);
  const bfd = runBFD(items, selectedBox);
  const smallest = findSmallestFeasibleBox(items, allBoxes);

  const manual = manualSummary || {
    algorithm: 'Manual',
    feasible: false,
    spaceUtilization: 0,
    wastedSpace: selectedBox.width * selectedBox.height,
    packedArea: 0,
    boxArea: selectedBox.width * selectedBox.height,
    boxesUsed: 1,
    materialCost: selectedBox.cost,
    isProvenOptimal: false,
  };

  return {
    selectedBox: {
      id: selectedBox.id,
      name: selectedBox.name,
      width: selectedBox.width,
      height: selectedBox.height,
      area: selectedBox.width * selectedBox.height,
      cost: selectedBox.cost,
      maxWeight: selectedBox.maxWeight,
    },
    manual,
    ffd,
    bfd,
    smallestHeuristicBox: smallest
      ? {
          id: smallest.box.id,
          name: smallest.box.name,
          width: smallest.box.width,
          height: smallest.box.height,
          area: smallest.box.width * smallest.box.height,
          cost: smallest.box.cost,
          spaceUtilization: smallest.result.spaceUtilization,
          foundBy: smallest.method,
        }
      : null,
    note: 'FFD and BFD are constructive heuristics (not AI). A packing is marked proven-optimal only when Space Utilization reaches 100% in a single box.',
  };
}

/**
 * Computes balanced 0–100 score, 1–3 star rating, and payout under "Smaller Box, Bigger Pay".
 * Unsafe packages are strictly capped at score <= 54 and 1 star regardless of space utilization.
 */
export function calculateOrderScore({
  items,
  selectedBox,
  allBoxes,
  spaceUtilization,
  materialCost,
  completionTime,
  timeLimit,
  isSafe,
  safetyIssues = [],
  rarity = 'common',
  upgrades = {},
}) {
  const rarityInfo = RARITY_CONFIG[rarity] || RARITY_CONFIG.common;
  const smallest = findSmallestFeasibleBox(items, allBoxes);
  const selectedArea = selectedBox.width * selectedBox.height;
  const smallestArea = smallest ? smallest.box.width * smallest.box.height : selectedArea;

  // Component 1: Space Utilization (0–40 pts)
  const suScore = Math.min(40, (spaceUtilization / 100) * 40);

  // Component 2: Safety & Handling (0–25 pts; severe penalty per issue)
  const safetyScore = isSafe ? 25 : Math.max(0, 12 - safetyIssues.length * 6);

  // Component 3: Box Selection / Smaller Box (0–20 pts)
  const areaRatio = Math.min(1, smallestArea / Math.max(1, selectedArea));
  const usedSmallest = selectedArea <= smallestArea;
  const boxScore = usedSmallest ? 20 : Math.round(areaRatio * 18);

  // Component 4: Completion Speed (0–15 pts)
  const safeLimit = Math.max(30, timeLimit || 180);
  const remainingRatio = Math.max(0, Math.min(1, (safeLimit - completionTime) / safeLimit));
  const speedBonusMultiplier = 1 + (upgrades.station || 0) * 0.12;
  const speedScore = Math.min(15, Math.round(remainingRatio * 15 * speedBonusMultiplier));

  let performanceScore = Math.round(suScore + safetyScore + boxScore + speedScore);
  // Critical rule: unsafe packages cannot earn a high score or 3 stars
  if (!isSafe) {
    performanceScore = Math.min(performanceScore, 54);
  }
  performanceScore = Math.max(10, Math.min(100, performanceScore));

  let starRating = 1;
  if (isSafe && performanceScore >= 82) starRating = 3;
  else if (isSafe && performanceScore >= 62) starRating = 2;

  // Economics: Smaller Box, Bigger Pay
  const baseValue = items.reduce((sum, i) => sum + (Number(i.baseValue) || 8), 0);
  const basePay = Math.round(baseValue * rarityInfo.payoutMultiplier);
  const smallestBoxBonus = isSafe && usedSmallest ? Math.round(12 * rarityInfo.payoutMultiplier) : 0;
  const suBonus = isSafe ? Math.round((spaceUtilization / 100) * 18 * rarityInfo.payoutMultiplier) : 0;
  const speedBonus = isSafe ? Math.round(remainingRatio * 10) : 0;
  const deliveryMult = 1 + (upgrades.delivery || 0) * 0.15;

  const efficiencyBonus = Math.round((smallestBoxBonus + suBonus + speedBonus) * deliveryMult);
  const safetyPenalty = isSafe ? 0 : Math.min(basePay * 0.45, safetyIssues.length * 8);
  const grossEarnings = Math.round(basePay * deliveryMult) + efficiencyBonus - Math.round(safetyPenalty);
  const netEarnings = Math.max(5, Math.round(grossEarnings - materialCost));

  const xpEarned = Math.round((starRating * 20 + rarityInfo.xpBonus) * (isSafe ? 1 : 0.4));

  return {
    performanceScore,
    starRating,
    usedSmallestBox: usedSmallest,
    basePay,
    efficiencyBonus,
    safetyPenalty: Math.round(safetyPenalty),
    materialCost: Number(materialCost.toFixed(2)),
    totalEarnings: netEarnings,
    xpEarned,
    breakdown: {
      spaceUtilizationPoints: Number(suScore.toFixed(1)),
      safetyPoints: safetyScore,
      boxSelectionPoints: boxScore,
      speedPoints: speedScore,
    },
  };
}
