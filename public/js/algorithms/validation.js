/**
 * Mathematical constraint validation for 2D Bin Packing placements,
 * weight distribution, and full order completion safety checks.
 */

import { isWithinBounds, hasCollision } from './collision.js';

export function validateItemPlacement(product, box, x, y, options = {}) {
  const { width, height } = options.dimensions || { width: product.width, height: product.height };
  const rotation = options.rotation ?? product.rotation ?? 0;
  const candidate = { x: Math.round(x), y: Math.round(y), width, height };
  const errors = [];
  const warnings = [];

  // Live pet carrier exclusivity
  if (product.category === 'live_pet' && !box.isPetCarrier) {
    errors.push('Live pets must go in a ventilated Pet Carrier');
  }
  if (product.category !== 'live_pet' && box.isPetCarrier && !options.allowPetCompanion) {
    // Allow small companion accessories if order contains a live pet
    if (!options.hasLivePetInOrder) {
      errors.push('Use a cardboard box for standard parcels');
    }
  }

  // Rotation constraint (e.g., liquids & live pets)
  const normalizedRot = ((rotation % 360) + 360) % 360;
  if (normalizedRot % 90 !== 0) {
    errors.push('Rotation must be a 90° increment');
  }
  if (!product.canRotate() && normalizedRot !== 0) {
    errors.push('Must stay upright (rotation locked)');
  }

  // Oversize check
  if (width > box.width || height > box.height) {
    errors.push(`Too large (${width}×${height}) for ${box.width}×${box.height} box`);
  } else if (!isWithinBounds(candidate, box.width, box.height)) {
    errors.push('Out of box boundaries');
  }

  // Non-overlapping constraint
  if (errors.length === 0) {
    const col = hasCollision(candidate, box.items, product.instanceId);
    if (col.colliding) {
      errors.push(`Overlaps ${col.blocker.name}`);
    }
  }

  // Weight constraint
  const existingWeight = box.getTotalWeight(product.instanceId);
  if (existingWeight + product.weight > box.maxWeight + 1e-6) {
    errors.push(`Exceeds ${box.maxWeight} kg max weight`);
  }

  // Delegate polymorphic subclass warnings (does not block physical drop except pet/liquid/weight)
  if (typeof product.getPlacementWarnings === 'function') {
    warnings.push(...product.getPlacementWarnings(box, candidate.x, candidate.y, candidate.width, candidate.height));
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    rect: candidate,
  };
}

export function evaluateWeightDistribution(box) {
  if (!box.items.length) {
    return { balanced: true, centerXRatio: 0.5, centerYRatio: 0.5, heavyLowOk: true };
  }
  let totalW = 0;
  let sumX = 0;
  let sumY = 0;
  let heavyLowOk = true;
  const bottomThreshold = Math.ceil(box.height * 0.5);

  for (const item of box.items) {
    const cx = item.x + item.width / 2;
    const cy = item.y + item.height / 2;
    totalW += item.weight;
    sumX += cx * item.weight;
    sumY += cy * item.weight;

    if (item.category === 'heavy' && item.y + item.height < bottomThreshold) {
      heavyLowOk = false;
    }
  }

  const centerXRatio = totalW > 0 ? sumX / (totalW * box.width) : 0.5;
  const centerYRatio = totalW > 0 ? sumY / (totalW * box.height) : 0.5;
  const balanced = Math.abs(centerXRatio - 0.5) <= 0.3;
  return {
    balanced,
    centerXRatio: Number(centerXRatio.toFixed(3)),
    centerYRatio: Number(centerYRatio.toFixed(3)),
    heavyLowOk,
  };
}

export function validateOrderCompletion(order, box, packagingState = {}) {
  const blocking = [];
  const safetyIssues = [];

  if (!box) {
    blocking.push('Select a cardboard box first');
    return { canDeliver: false, isSafe: false, blocking, safetyIssues };
  }

  const packedIds = new Set(box.items.map((i) => i.instanceId));
  for (const item of order.items) {
    if (!packedIds.has(item.instanceId)) {
      blocking.push(`Pack missing item: ${item.name}`);
    }
  }

  if (box.getTotalWeight() > box.maxWeight + 1e-6) {
    blocking.push(`Box overweight (${box.getTotalWeight().toFixed(1)} / ${box.maxWeight} kg)`);
  }

  // Re-verify all items are strictly inside bounds and non-overlapping
  for (let i = 0; i < box.items.length; i++) {
    const a = box.items[i].getBoundingBox();
    if (!isWithinBounds(a, box.width, box.height)) {
      blocking.push(`${box.items[i].name} is outside box bounds`);
    }
    for (let j = i + 1; j < box.items.length; j++) {
      const b = box.items[j].getBoundingBox();
      if (a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y) {
        blocking.push(`${box.items[i].name} overlaps ${box.items[j].name}`);
      }
    }
  }

  const hasLivePet = order.items.some((i) => i.category === 'live_pet');
  if (hasLivePet && !box.isPetCarrier) {
    blocking.push('Live pet orders must use the ventilated Pet Carrier');
  }

  // Workflow seal checks (can warn or block)
  if (!packagingState.isTaped) {
    blocking.push('Close and tape the package (or latch carrier)');
  }
  if (!packagingState.hasLabel) {
    blocking.push('Apply the printed shipping label');
  }

  // Safety checks (polymorphic per item — affects score & fragile safety report!)
  const appliedStamps = new Set(packagingState.stamps || []);
  for (const item of box.items) {
    const check = item.checkSafety(box, { ...packagingState, appliedStamps });
    if (!check.safe) {
      safetyIssues.push(...check.issues);
    }
  }

  // Weight distribution check for heavy loads
  const hasHeavy = box.items.some((i) => i.category === 'heavy');
  if (hasHeavy) {
    const dist = evaluateWeightDistribution(box);
    if (!dist.balanced) {
      safetyIssues.push('Uneven horizontal weight balance in heavy box');
    }
  }

  // Premium rarity / clothing mode finishing checks
  if (packagingState.requireFiller && !packagingState.hasFiller) {
    safetyIssues.push(
      order.gameMode === 'clothing'
        ? 'Missing tissue paper lining for this boutique order'
        : 'Missing packing peanut filler for high-rarity order'
    );
  }
  if (packagingState.requireApprovedStamp && !packagingState.hasApprovedStamp) {
    safetyIssues.push('Approved inspection stamp not applied');
  }
  if (order.gameMode === 'clothing') {
    const unfolded = box.items.filter((i) => i.foldable && !i.isFolded);
    if (unfolded.length > 0) {
      safetyIssues.push(`${unfolded.length} garment(s) packed unfolded`);
    }
    if (appliedStamps.size === 0 && packagingState.requireStamp) {
      safetyIssues.push('Add a personal boutique sticker to finish the box');
    }
  }

  return {
    canDeliver: blocking.length === 0,
    isSafe: blocking.length === 0 && safetyIssues.length === 0,
    blocking,
    safetyIssues,
  };
}
