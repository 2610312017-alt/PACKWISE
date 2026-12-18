/**
 * Order OOP class.
 * Manages customer order details, product instances, packaging workflow flags,
 * completion validation, and performance scoring.
 */

import { createProduct } from './ProductFactory.js';
import { validateOrderCompletion } from '../algorithms/validation.js';
import { calculateOrderScore } from '../algorithms/optimization.js';
import { RARITY_CONFIG, BOX_CATALOG } from '../data/catalog.js';

export class Order {
  constructor(spec) {
    this.dbId = spec.dbId || null;
    this.orderCode = String(spec.orderCode || '100');
    this.customerName = spec.customerName || 'Walk-in Customer';
    this.customerTitle = spec.customerTitle || 'Customer';
    this.customerAvatar = spec.customerAvatar || 'maya';
    this.rarity = RARITY_CONFIG[spec.rarity] ? spec.rarity : 'common';
    this.gameMode = spec.gameMode === 'clothing' ? 'clothing' : 'depot';
    this.levelNumber = Number(spec.levelNumber) || 1;
    this.status = spec.status || 'pending';
    this.timeLimit = Number(spec.timeLimit) || 180;
    this.requireStamp = Boolean(spec.requireStamp || RARITY_CONFIG[this.rarity].requireStamp);
    this.requireFiller = Boolean(
      spec.requireFiller !== undefined
        ? spec.requireFiller
        : (RARITY_CONFIG[this.rarity].requireFiller || this.gameMode === 'clothing')
    );
    this.notes = spec.notes || '';

    this.items = (spec.items || []).map((raw, idx) => {
      if (typeof raw === 'object' && typeof raw.getBoundingBox === 'function') {
        return raw;
      }
      const key = typeof raw === 'string' ? raw : (raw.catalogId || raw.id);
      return createProduct(raw, {
        instanceId: (typeof raw === 'object' && raw.instanceId) || `${this.orderCode}_${key}_${idx}`,
      });
    });

    this.packaging = {
      isClosed: false,
      isTaped: false,
      hasLabel: false,
      hasFiller: false,
      hasApprovedStamp: false,
      tissueColor: spec.tissueColor || 'blush',
      stamps: [],
      ...(spec.packaging || {}),
    };
  }

  getTotalItemArea() {
    return this.items.reduce((sum, i) => sum + i.area, 0);
  }

  getTotalWeight() {
    return Number(this.items.reduce((sum, i) => sum + i.weight, 0).toFixed(2));
  }

  hasLivePet() {
    return this.items.some((i) => i.category === 'live_pet');
  }

  getItemCounts() {
    const map = new Map();
    for (const item of this.items) {
      map.set(item.name, (map.get(item.name) || 0) + 1);
    }
    return Object.fromEntries(map);
  }

  getRequiredStamps() {
    const set = new Set();
    for (const item of this.items) {
      for (const s of item.getRequiredStamps()) set.add(s);
    }
    if ((this.rarity === 'epic' || this.rarity === 'legendary') && this.gameMode !== 'clothing') {
      set.add('pet'); // Yellow star/VIP/pet slot
    }
    return [...set];
  }

  validate(box) {
    return validateOrderCompletion(this, box, {
      ...this.packaging,
      requireStamp: this.requireStamp,
      requireFiller: this.requireFiller,
      requireApprovedStamp: this.rarity === 'epic' || this.rarity === 'legendary',
      gameMode: this.gameMode,
    });
  }

  score(box, { materialCost, completionTime, upgrades = {}, allBoxes = BOX_CATALOG }) {
    const validation = this.validate(box);
    return calculateOrderScore({
      items: this.items,
      selectedBox: typeof box.toSpec === 'function' ? box.toSpec() : box,
      allBoxes,
      spaceUtilization: box.getSpaceUtilization(),
      materialCost,
      completionTime,
      timeLimit: this.timeLimit,
      isSafe: validation.isSafe,
      safetyIssues: validation.safetyIssues,
      rarity: this.rarity,
      upgrades,
    });
  }
}
