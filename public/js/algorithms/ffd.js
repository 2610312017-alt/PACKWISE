/**
 * First Fit Decreasing (FFD) heuristic for 2D Bin Packing.
 *
 * Procedure:
 * 1. Sort products by decreasing area (A = w * h), breaking ties by max side then weight.
 *    Heavy items are prioritized onto bottom rows (y scanned from bottom to top).
 * 2. For each product, scan feasible coordinates (y, x) and permitted 90° orientations.
 * 3. Place into the FIRST feasible non-overlapping, in-bounds, weight-safe position.
 * 4. If no feasible position exists in the box, record the product as unplaced (never fake success).
 *
 * Note: FFD is a polynomial-time constructive heuristic; it does NOT claim global optimality
 * unless space utilization reaches 100% with zero unplaced items.
 */

import { isWithinBounds, hasCollision } from './collision.js';

function getOrientations(item) {
  const base = { width: item.width, height: item.height, rotation: 0 };
  const canRot = typeof item.canRotate === 'function' ? item.canRotate() : Boolean(item.rotationAllowed);
  if (!canRot || item.width === item.height) return [base];
  return [base, { width: item.height, height: item.width, rotation: 90 }];
}

export function runFFD(items, boxSpec, options = {}) {
  const allowMultiBox = Boolean(options.allowMultiBox);
  const hasLivePet = items.some((i) => i.category === 'live_pet');

  // Reject impossible carrier pairing immediately
  if ((hasLivePet && !boxSpec.isPetCarrier) || (!hasLivePet && boxSpec.isPetCarrier)) {
    return {
      algorithm: 'FFD',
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

  // Sort by decreasing area (A = w * h), then heavy items slightly favored, then longest side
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
    let placed = false;

    const tryBin = (bin, binIndex) => {
      if (bin.weight + item.weight > boxSpec.maxWeight + 1e-6) return false;
      const isHeavy = item.category === 'heavy';

      for (const orient of orientations) {
        if (orient.width > boxSpec.width || orient.height > boxSpec.height) continue;
        const maxY = boxSpec.height - orient.height;
        const maxX = boxSpec.width - orient.width;

        // Heavy items scan bottom-to-top for low center of gravity; standard items scan top-to-bottom
        for (let step = 0; step <= maxY; step++) {
          const y = isHeavy ? maxY - step : step;
          for (let x = 0; x <= maxX; x++) {
            const rect = { x, y, width: orient.width, height: orient.height };
            if (!isWithinBounds(rect, boxSpec.width, boxSpec.height)) continue;
            if (!hasCollision(rect, bin.placements).colliding) {
              bin.placements.push({
                instanceId: item.instanceId,
                catalogId: item.catalogId || item.id,
                name: item.name,
                category: item.category,
                x,
                y,
                width: orient.width,
                height: orient.height,
                rotation: orient.rotation,
                weight: item.weight,
                binIndex,
              });
              bin.weight += item.weight;
              return true;
            }
          }
        }
      }
      return false;
    };

    for (let b = 0; b < bins.length; b++) {
      if (tryBin(bins[b], b)) {
        placed = true;
        break;
      }
    }

    if (!placed && allowMultiBox && item.weight <= boxSpec.maxWeight) {
      const fitsEmpty = orientations.some((o) => o.width <= boxSpec.width && o.height <= boxSpec.height);
      if (fitsEmpty) {
        const newBin = { placements: [], weight: 0 };
        bins.push(newBin);
        placed = tryBin(newBin, bins.length - 1);
      }
    }

    if (!placed) {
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
    algorithm: 'FFD',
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
