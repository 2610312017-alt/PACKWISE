import { Product } from './Product.js';

/**
 * LivePetProduct subclass (extends Product).
 * Must be packed upright inside a dedicated ventilated Pet Carrier (never cardboard).
 */
export class LivePetProduct extends Product {
  constructor(spec) {
    super({ ...spec, category: 'live_pet', rotationAllowed: false, rotation: 0 });
    this.rotationRule = 'Upright only (0°)';
  }

  canRotate() {
    return false;
  }

  rotate90() {
    return { rotated: false, reason: `${this.name} must stay upright and comfortable` };
  }

  getRequiredStamps() {
    return ['pet'];
  }

  getPlacementWarnings(box) {
    if (!box.isPetCarrier) {
      return ['Switch to the ventilated Pet Carrier!'];
    }
    return [];
  }

  checkSafety(box, context = {}) {
    const issues = [];
    if (!box.isPetCarrier) {
      issues.push(`${this.name} cannot be shipped in ordinary cardboard — use a Pet Carrier`);
    }
    if (!context.hasFiller) {
      issues.push(`Add soft bedding filler inside the carrier for ${this.name}`);
    }
    if (context.requireStamp) {
      const stamps = context.appliedStamps || new Set();
      if (!stamps.has('pet')) {
        issues.push(`Missing yellow Live Pet stamp for ${this.name}`);
      }
    }
    return { safe: issues.length === 0, issues };
  }
}
