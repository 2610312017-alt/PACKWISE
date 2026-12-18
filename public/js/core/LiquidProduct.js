import { Product } from './Product.js';

/**
 * LiquidProduct subclass (extends Product).
 * Strictly locked upright (0° rotation), requires a leakproof seal and upright stamp.
 */
export class LiquidProduct extends Product {
  constructor(spec) {
    super({ ...spec, category: 'liquid', rotationAllowed: false, rotation: 0 });
    this.rotationRule = 'Upright only (0°)';
  }

  canRotate() {
    return false;
  }

  rotate90() {
    return { rotated: false, reason: `${this.name} is liquid and must remain upright (0°)` };
  }

  getRequiredStamps() {
    return ['upright'];
  }

  getPlacementWarnings() {
    const warnings = [];
    if (!this.isSealed) {
      warnings.push('Apply Leakproof Seal before sealing box');
    }
    return warnings;
  }

  checkSafety(_box, context = {}) {
    const issues = [];
    if (this.rotation !== 0) {
      issues.push(`${this.name} (Liquid) is tilted — must remain upright`);
    }
    if (!this.isSealed) {
      issues.push(`${this.name} (Liquid) is missing a blue leakproof seal`);
    }
    if (context.requireStamp && context.gameMode !== 'clothing') {
      const stamps = context.appliedStamps || new Set();
      if (!stamps.has('upright') && !stamps.has('leak')) {
        issues.push(`Missing orange Upright or blue Leak stamp for ${this.name}`);
      }
    }
    return { safe: issues.length === 0, issues };
  }
}
