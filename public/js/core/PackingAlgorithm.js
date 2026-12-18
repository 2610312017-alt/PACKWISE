/**
 * PackingAlgorithm OOP class.
 * Encapsulates selectable 2D-BPP packing strategies (FFD, BFD, Manual evaluation)
 * and produces structured comparison reports across strategies.
 */

import { runFFD } from '../algorithms/ffd.js';
import { runBFD, BFD_SCORING_FORMULA } from '../algorithms/bfd.js';
import { compareStrategies } from '../algorithms/optimization.js';

export class PackingAlgorithm {
  constructor(strategy = 'BFD') {
    this.setStrategy(strategy);
  }

  setStrategy(strategy) {
    const norm = String(strategy || 'BFD').toUpperCase();
    if (!['FFD', 'BFD', 'MANUAL'].includes(norm)) {
      throw new Error(`Unsupported packing strategy: ${strategy}`);
    }
    this.strategy = norm;
  }

  getFormulaDescription() {
    if (this.strategy === 'BFD') return BFD_SCORING_FORMULA;
    if (this.strategy === 'FFD') {
      return 'Sort descending by A = w×h; place at first feasible (y, x, θ ∈ {0°, 90°})';
    }
    return 'Player-controlled placement validated by exact AABB & weight constraints';
  }

  execute(items, box, options = {}) {
    const boxSpec = typeof box.toSpec === 'function' ? box.toSpec() : box;
    if (this.strategy === 'FFD') {
      return runFFD(items, boxSpec, options);
    }
    if (this.strategy === 'BFD') {
      return runBFD(items, boxSpec, options);
    }
    return this.evaluateManual(items, box);
  }

  evaluateManual(items, box) {
    const packedIds = new Set(box.items.map((i) => i.instanceId));
    const unplaced = items.filter((i) => !packedIds.has(i.instanceId));
    const packedArea = box.getPackedArea();
    const boxArea = box.getTotalArea();
    const wastedSpace = box.getWastedSpace();
    const spaceUtilization = box.getSpaceUtilization();
    const feasible = unplaced.length === 0 && box.getTotalWeight() <= box.maxWeight + 1e-6;
    return {
      algorithm: 'Manual',
      feasible,
      reason: feasible ? 'All items packed manually' : `${unplaced.length} item(s) still unpacked`,
      boxId: box.id,
      boxWidth: box.width,
      boxHeight: box.height,
      boxesUsed: 1,
      placements: box.items.map((i) => i.toJSON()),
      unplaced: unplaced.map((i) => ({ instanceId: i.instanceId, name: i.name })),
      packedArea,
      boxArea,
      wastedSpace,
      spaceUtilization,
      materialCost: box.cost,
      isProvenOptimal: feasible && wastedSpace === 0,
    };
  }

  compare(items, box, allBoxes) {
    const boxSpec = typeof box.toSpec === 'function' ? box.toSpec() : box;
    const manual = typeof box.getSpaceUtilization === 'function' ? this.evaluateManual(items, box) : null;
    return compareStrategies(items, boxSpec, allBoxes, manual);
  }
}
