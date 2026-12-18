/**
 * Base Product class encapsulating mathematical dimensions, collision bounds,
 * rotation state, folding (for garments), and handling metadata.
 * Specialized subclasses override handling, rotation, and safety methods via polymorphism.
 */

export class Product {
  constructor(spec) {
    if (!spec || typeof spec !== 'object') {
      throw new Error('Product requires a specification object');
    }
    const baseWidth = Number(spec.baseWidth ?? spec.width);
    const baseHeight = Number(spec.baseHeight ?? spec.height);
    if (!Number.isFinite(baseWidth) || baseWidth <= 0 || !Number.isFinite(baseHeight) || baseHeight <= 0) {
      throw new Error(`Invalid product dimensions for ${spec.name || spec.id}`);
    }
    const weight = Number(spec.weight);
    if (!Number.isFinite(weight) || weight < 0) {
      throw new Error(`Invalid product weight for ${spec.name || spec.id}`);
    }

    this.instanceId = spec.instanceId || `${spec.id || spec.catalogId || 'item'}_${Math.random().toString(36).slice(2, 8)}`;
    this.id = spec.id || spec.catalogId || 'custom';
    this.catalogId = spec.catalogId || spec.id || 'book';
    this.name = String(spec.name || 'Unnamed Product');
    this.group = spec.group || 'General';
    this.baseWidth = Math.round(baseWidth);
    this.baseHeight = Math.round(baseHeight);
    this.foldedWidth = spec.foldedWidth ? Math.round(Number(spec.foldedWidth)) : this.baseWidth;
    this.foldedHeight = spec.foldedHeight ? Math.round(Number(spec.foldedHeight)) : this.baseHeight;
    this.foldable = Boolean(spec.foldable);
    this.isFolded = Boolean(spec.isFolded);
    this.weight = Number(weight.toFixed(2));
    this.category = spec.category || 'normal';
    this.rotationAllowed = spec.rotationAllowed !== undefined ? Boolean(spec.rotationAllowed) : true;
    this.rotationRule = spec.rotationRule || (this.rotationAllowed ? 'Free 90°' : 'Locked 0°');
    this.handlingReq = spec.handlingReq || 'Standard handling';
    this.packagingReq = spec.packagingReq || 'Any cardboard carton';
    this.visualAsset = spec.visualAsset || `svg:${this.catalogId}`;
    this.baseValue = Number(spec.baseValue) || 8;

    this.rotation = ((Number(spec.rotation) || 0) % 360 + 360) % 360;
    if (!this.canRotate()) {
      this.rotation = 0;
    }
    this.x = spec.x !== undefined && spec.x !== null ? Math.round(Number(spec.x)) : null;
    this.y = spec.y !== undefined && spec.y !== null ? Math.round(Number(spec.y)) : null;
    this.isWrapped = Boolean(spec.isWrapped);
    this.isSealed = Boolean(spec.isSealed);
  }

  get activeBaseWidth() {
    return this.isFolded && this.foldable ? this.foldedWidth : this.baseWidth;
  }

  get activeBaseHeight() {
    return this.isFolded && this.foldable ? this.foldedHeight : this.baseHeight;
  }

  get width() {
    return this.rotation % 180 === 90 ? this.activeBaseHeight : this.activeBaseWidth;
  }

  get height() {
    return this.rotation % 180 === 90 ? this.activeBaseWidth : this.activeBaseHeight;
  }

  get area() {
    return this.width * this.height;
  }

  get isPlaced() {
    return this.x !== null && this.y !== null;
  }

  canRotate() {
    return this.rotationAllowed;
  }

  getRotatedDimensions(nextRotation = (this.rotation + 90) % 360) {
    const norm = ((nextRotation % 360) + 360) % 360;
    return norm % 180 === 90
      ? { width: this.activeBaseHeight, height: this.activeBaseWidth, rotation: norm }
      : { width: this.activeBaseWidth, height: this.activeBaseHeight, rotation: norm };
  }

  rotate90(direction = 1) {
    if (!this.canRotate()) {
      return { rotated: false, reason: `${this.name} cannot be rotated (${this.rotationRule})` };
    }
    const delta = direction >= 0 ? 90 : 270;
    this.rotation = (this.rotation + delta) % 360;
    return { rotated: true, rotation: this.rotation, width: this.width, height: this.height };
  }

  toggleFold() {
    if (!this.foldable) return false;
    this.isFolded = !this.isFolded;
    return true;
  }

  getBoundingBox() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }

  setPosition(x, y) {
    this.x = Math.round(x);
    this.y = Math.round(y);
  }

  clearPosition() {
    this.x = null;
    this.y = null;
  }

  /** Overridden by subclasses to list required warning stamps. */
  getRequiredStamps() {
    return [];
  }

  /** Overridden by subclasses for live placement warnings (non-blocking soft guidance). */
  getPlacementWarnings(_box, _x, _y, _w, _h) {
    return [];
  }

  /** Overridden by subclasses to enforce safety before delivery. */
  checkSafety(_box, _context = {}) {
    return { safe: true, issues: [] };
  }

  getHandlingSummary() {
    return `${this.category.toUpperCase()} · ${this.width}×${this.height} (A=${this.area}) · ${this.weight} kg`;
  }

  toJSON() {
    return {
      instanceId: this.instanceId,
      id: this.id,
      catalogId: this.catalogId,
      name: this.name,
      group: this.group,
      baseWidth: this.baseWidth,
      baseHeight: this.baseHeight,
      foldedWidth: this.foldedWidth,
      foldedHeight: this.foldedHeight,
      foldable: this.foldable,
      isFolded: this.isFolded,
      width: this.width,
      height: this.height,
      area: this.area,
      weight: this.weight,
      category: this.category,
      rotationAllowed: this.canRotate(),
      rotationRule: this.rotationRule,
      handlingReq: this.handlingReq,
      packagingReq: this.packagingReq,
      visualAsset: this.visualAsset,
      baseValue: this.baseValue,
      rotation: this.rotation,
      x: this.x,
      y: this.y,
      isWrapped: this.isWrapped,
      isSealed: this.isSealed,
    };
  }
}
