/**
 * PackingBox OOP class.
 * Models a 2D cardboard carton (or ventilated Pet Carrier), manages placed Product instances,
 * enforces boundary/collision/weight constraints, and calculates space utilization & wasted space.
 */

import { validateItemPlacement, evaluateWeightDistribution } from '../algorithms/validation.js';

export class PackingBox {
  constructor(spec) {
    if (!spec || spec.width <= 0 || spec.height <= 0) {
      throw new Error('PackingBox requires positive width and height');
    }
    this.id = spec.id || 'medium';
    this.name = spec.name || 'Box Medium';
    this.shortName = spec.shortName || this.name;
    this.width = Math.round(Number(spec.width));
    this.height = Math.round(Number(spec.height));
    this.maxWeight = Number(spec.maxWeight) || 10;
    this.cost = Number(spec.cost) || 4;
    this.category = spec.category || 'medium';
    this.isPetCarrier = Boolean(spec.isPetCarrier);
    this.items = [];
  }

  getTotalArea() {
    return this.width * this.height;
  }

  getPackedArea() {
    return this.items.reduce((sum, item) => sum + item.area, 0);
  }

  getWastedSpace() {
    return Math.max(0, this.getTotalArea() - this.getPackedArea());
  }

  getAvailableSpace() {
    return this.getWastedSpace();
  }

  /**
   * Space Utilization: SU = (Total Area of Packed Items / Total Box Area) * 100%
   */
  getSpaceUtilization() {
    const total = this.getTotalArea();
    if (total <= 0) return 0;
    return Number(((this.getPackedArea() / total) * 100).toFixed(2));
  }

  getTotalWeight(ignoreInstanceId = null) {
    return Number(
      this.items
        .filter((i) => !ignoreInstanceId || i.instanceId !== ignoreInstanceId)
        .reduce((sum, item) => sum + item.weight, 0)
        .toFixed(2)
    );
  }

  getRemainingWeight(ignoreInstanceId = null) {
    return Number((this.maxWeight - this.getTotalWeight(ignoreInstanceId)).toFixed(2));
  }

  canPlace(product, x, y, options = {}) {
    return validateItemPlacement(product, this, x, y, options);
  }

  placeItem(product, x, y, options = {}) {
    const check = this.canPlace(product, x, y, options);
    if (!check.valid) {
      return { placed: false, ...check };
    }
    this.removeItem(product.instanceId);
    product.setPosition(check.rect.x, check.rect.y);
    this.items.push(product);
    return { placed: true, ...check };
  }

  removeItem(instanceId) {
    const idx = this.items.findIndex((i) => i.instanceId === instanceId);
    if (idx === -1) return null;
    const [removed] = this.items.splice(idx, 1);
    removed.clearPosition();
    return removed;
  }

  clear() {
    for (const item of this.items) {
      item.clearPosition();
    }
    this.items = [];
  }

  getWeightDistribution() {
    return evaluateWeightDistribution(this);
  }

  toSpec() {
    return {
      id: this.id,
      name: this.name,
      shortName: this.shortName,
      width: this.width,
      height: this.height,
      maxWeight: this.maxWeight,
      cost: this.cost,
      category: this.category,
      isPetCarrier: this.isPetCarrier,
    };
  }
}
