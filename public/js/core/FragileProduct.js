import { Product } from './Product.js';

/**
 * FragileProduct subclass (extends Product).
 * Requires bubble wrap cushioning and (when requested) a Fragile handling stamp.
 */
export class FragileProduct extends Product {
  constructor(spec) {
    super({ ...spec, category: 'fragile' });
  }

  getRequiredStamps() {
    return ['fragile'];
  }

  getPlacementWarnings(_box, _x, _y, _w, _h) {
    const warnings = [];
    if (!this.isWrapped) {
      warnings.push('Wrap with bubble wrap before sealing');
    }
    return warnings;
  }

  checkSafety(_box, context = {}) {
    const issues = [];
    if (!this.isWrapped) {
      issues.push(`${this.name} (Fragile) was not wrapped in bubble wrap`);
    }
    if (context.requireStamp && context.gameMode !== 'clothing') {
      const stamps = context.appliedStamps || new Set();
      if (!stamps.has('fragile')) {
        issues.push(`Missing red Fragile stamp for ${this.name}`);
      }
    }
    return { safe: issues.length === 0, issues };
  }
}
