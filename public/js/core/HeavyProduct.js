import { Product } from './Product.js';

/**
 * HeavyProduct subclass (extends Product).
 * Enforces bottom-half placement guidance and Heavy handling stamp verification.
 */
export class HeavyProduct extends Product {
  constructor(spec) {
    super({ ...spec, category: 'heavy' });
  }

  getRequiredStamps() {
    return ['heavy'];
  }

  isPositionedLow(box, y, h) {
    const bottomEdge = y + h;
    const minBottom = Math.ceil(box.height * 0.55);
    return bottomEdge >= minBottom;
  }

  getPlacementWarnings(box, _x, y, _w, h) {
    const warnings = [];
    if (!this.isPositionedLow(box, y, h)) {
      warnings.push('Heavy item — place closer to the bottom rows');
    }
    return warnings;
  }

  checkSafety(box, context = {}) {
    const issues = [];
    if (this.isPlaced && !this.isPositionedLow(box, this.y, this.height)) {
      issues.push(`${this.name} (Heavy) should be placed on the bottom half of the box`);
    }
    if (context.requireStamp && context.gameMode !== 'clothing') {
      const stamps = context.appliedStamps || new Set();
      if (!stamps.has('heavy')) {
        issues.push(`Missing green Heavy stamp for ${this.name}`);
      }
    }
    return { safe: issues.length === 0, issues };
  }
}
