import { Product } from './Product.js';
import { FragileProduct } from './FragileProduct.js';
import { HeavyProduct } from './HeavyProduct.js';
import { LiquidProduct } from './LiquidProduct.js';
import { LivePetProduct } from './LivePetProduct.js';
import { PRODUCT_MAP } from '../data/catalog.js';

/**
 * Polymorphic factory instantiating the appropriate Product subclass from catalog or custom data.
 */
export function createProduct(input, overrides = {}) {
  const catalogBase = typeof input === 'string'
    ? PRODUCT_MAP[input]
    : (PRODUCT_MAP[input?.catalogId || input?.id] || {});
  const spec = {
    ...catalogBase,
    ...(typeof input === 'object' && input ? input : {}),
    ...overrides,
  };
  const cat = String(spec.category || 'normal').toLowerCase();
  switch (cat) {
    case 'fragile':
      return new FragileProduct(spec);
    case 'heavy':
      return new HeavyProduct(spec);
    case 'liquid':
      return new LiquidProduct(spec);
    case 'live_pet':
      return new LivePetProduct(spec);
    default:
      return new Product(spec);
  }
}

export function cloneProduct(product) {
  return createProduct(product.toJSON());
}
