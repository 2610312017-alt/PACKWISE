/**
 * Best Fit Decreasing (BFD) heuristic for 2D Bin Packing.
 *
 * Procedure:
 * 1. Sort products by decreasing area (A = w * h).
 * 2. Enumerate all feasible candidate placements (x, y, rotation) inside the box.
 * 3. Score each candidate deterministically with:
 *      Score = 45 * contactRatio
 *            + 25 * (1 - bboxGrowthRatio)
 *            + 20 * positionBias        (bottom-left bias for heavy items, top-left for normal)
 *            + 10 * tightSideFitBonus   (rewards leaving 0-unit sliver or >=2-unit reusable gap)
 * 4. Choose the highest-scoring feasible candidate.
 *
 * Note: BFD is a greedy scoring heuristic; it does not claim global optimality
 * unless the entire box area is filled (SU = 100%) in a single box.
 */

import { isWithinBounds, hasCollision, computeContactPerimeter } from './collision.js';

export const BFD_SCORING_FORMULA =
  'Score = 45*(contactPerimeter / perimeter) + 25*(1 - bboxArea/boxArea) + 20*gravityBias + 10*edgeFit';

function getOrientations(item) {
  const base = { width: item.width, height: item.height, rotation: 0 };
  const canRot = typeof item.canRotate === 'function' ? item.canRotate() : Boolean(item.rotationAllowed);
  if (!canRot || item.width === item.height) return [base];
  return [base, { width: item.height, height: item.width, rotation: 90 }];
}

function scoreCandidate(rect, placed, boxWidth, boxHeight, isHeavy) {
  const perimeter = 2 * (rect.width + rect.height);
  const contact = computeContactPerimeter(rect, placed, boxWidth, boxHeight);
  const contactRatio = perimeter > 0 ? contact / perimeter : 0;

  // Compactness: combined bounding box of all packed items including candidate
  let maxX = rect.x + rect.width;
  let maxY = rect.y + rect.height;
  for (const p of placed) {
    if (p.x + p.width > maxX) maxX = p.x + p.width;
    if (p.y + p.height > maxY) maxY = p.y + p.height;
  }
  const bboxRatio = (maxX * maxY) / (boxWidth * boxHeight);

  // Gravity / corner preference
  const xBias = boxWidth > rect.width ? 1 - rect.x / (boxWidth - rect.width) : 1;
  const yNorm = boxHeight > rect.height ? rect.y / (boxHeight - rect.height) : 0;
  const yBias = isHeavy ? yNorm : 1 - yNorm;
  const positionBias = 0.65 * yBias + 0.35 * xBias;

  // Edge fit: penalize leaving an awkward 1-unit margin against the far wall
  const remRight = boxWidth - (rect.x + rect.width);
  const remBottom = boxHeight - (rect.y + rect.height);
  const edgeFit =
    (remRight === 0 ? 0.5 : remRight >= 2 ? 0.25 : 0) +
    (remBottom === 0 ? 0.5 : remBottom >= 2 ? 0.25 : 0);

  return 45 * contactRatio + 25 * (1 - bboxRatio) + 20 * positionBias + 10 * edgeFit;
}

export function runBFD(items, boxSpec, options = {}) {
  const allowMultiBox = Boolean(options.allowMultiBox);
  const hasLivePet = items.some((i) => i.category === 'live_pet');

  if ((hasLivePet && !boxSpec.isPetCarrier) || (!hasLivePet && boxSpec.isPetCarrier)) {
    return {
      algorithm: 'BFD',
      formula: BFD_SCORING_FORMULA,
      feasible: false,
      reason: hasLivePet ? 'Live pet requires a ventilated Pet Carrier' : 'Use a cardboard carton for non-pet parcels',
      boxId: boxSpec.id,
      boxWidth: boxSpec.width,
      boxHeight: boxSpec.height,
      boxesUsed: 0,
      placements: [],
      unplaced: items.map((i) => ({ instanceId: i.instanceId, name: i.name, width: i.width, height: i.height })),
      packedArea: 0,
      boxArea: boxSpec.width * boxSpec.height,
      wastedSpace: boxSpec.width * boxSpec.height,
      spaceUtilization: 0,
      materialCost: boxSpec.cost,
      isProvenOptimal: false,
    };
  }

  const sorted = [...items].sort((a, b) => {
    const areaDiff = b.width * b.height - a.width * a.height;
    if (areaDiff !== 0) return areaDiff;
    const heavyDiff = (b.category === 'heavy' ? 1 : 0) - (a.category === 'heavy' ? 1 : 0);
    if (heavyDiff !== 0) return heavyDiff;
    return Math.max(b.width, b.height) - Math.max(a.width, a.height);
  });

  const bins = [{ placements: [], weight: 0 }];
  const unplaced = [];

  for (const item of sorted) {
    const orientations = getOrientations(item);
    const isHeavy = item.category === 'heavy';
    let best = null;

    const searchBin = (bin, binIndex) => {
      if (bin.weight + item.weight > boxSpec.maxWeight + 1e-6) return;
      for (const orient of orientations) {
        if (orient.width > boxSpec.width || orient.height > boxSpec.height) continue;
        for (let y = 0; y <= boxSpec.height - orient.height; y++) {
          for (let x = 0; x <= boxSpec.width - orient.width; x++) {
            const rect = { x, y, width: orient.width, height: orient.height };
            if (!isWithinBounds(rect, boxSpec.width, boxSpec.height)) continue;
            if (hasCollision(rect, bin.placements).colliding) continue;
            const score = scoreCandidate(rect, bin.placements, boxSpec.width, boxSpec.height, isHeavy);
            if (!best || score > best.score + 1e-9) {
              best = { bin, binIndex, rect, rotation: orient.rotation, score };
            }
          }
        }
      }
    };

    for (let b = 0; b < bins.length; b++) {
      searchBin(bins[b], b);
    }

    if (!best && allowMultiBox && item.weight <= boxSpec.maxWeight) {
      const fitsEmpty = orientations.some((o) => o.width <= boxSpec.width && o.height <= boxSpec.height);
      if (fitsEmpty) {
        const newBin = { placements: [], weight: 0 };
        bins.push(newBin);
        searchBin(newBin, bins.length - 1);
      }
    }

    if (best) {
      best.bin.placements.push({
        instanceId: item.instanceId,
        catalogId: item.catalogId || item.id,
        name: item.name,
        category: item.category,
        x: best.rect.x,
        y: best.rect.y,
        width: best.rect.width,
        height: best.rect.height,
        rotation: best.rotation,
        weight: item.weight,
        binIndex: best.binIndex,
        candidateScore: Number(best.score.toFixed(2)),
      });
      best.bin.weight += item.weight;
    } else {
      unplaced.push({
        instanceId: item.instanceId,
        name: item.name,
        width: item.width,
        height: item.height,
        weight: item.weight,
      });
    }
  }

  const allPlacements = bins.flatMap((b) => b.placements);
  const packedArea = allPlacements.reduce((sum, p) => sum + p.width * p.height, 0);
  const boxesUsed = allPlacements.length > 0 ? bins.filter((b) => b.placements.length > 0).length : 0;
  const effectiveBoxes = Math.max(1, boxesUsed);
  const totalBoxArea = effectiveBoxes * boxSpec.width * boxSpec.height;
  const wastedSpace = Math.max(0, totalBoxArea - packedArea);
  const spaceUtilization = totalBoxArea > 0 ? Number(((packedArea / totalBoxArea) * 100).toFixed(2)) : 0;
  const feasible = unplaced.length === 0 && (allowMultiBox || boxesUsed <= 1);

  return {
    algorithm: 'BFD',
    formula: BFD_SCORING_FORMULA,
    feasible,
    reason: feasible ? 'All items placed feasibly' : `${unplaced.length} item(s) could not fit in ${boxSpec.name}`,
    boxId: boxSpec.id,
    boxWidth: boxSpec.width,
    boxHeight: boxSpec.height,
    boxesUsed: boxesUsed || 1,
    placements: allowMultiBox ? allPlacements : bins[0].placements,
    unplaced,
    packedArea,
    boxArea: totalBoxArea,
    wastedSpace,
    spaceUtilization,
    materialCost: Number((effectiveBoxes * boxSpec.cost).toFixed(2)),
    isProvenOptimal: feasible && boxesUsed === 1 && wastedSpace === 0,
  };
}
