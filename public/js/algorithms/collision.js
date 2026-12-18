/**
 * 2D Axis-Aligned Bounding Box (AABB) collision & boundary geometry.
 * Separate from visual SVG illustrations so collision math remains exact.
 */

export function rectanglesOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function isWithinBounds(rect, boxWidth, boxHeight) {
  return (
    Number.isFinite(rect.x) &&
    Number.isFinite(rect.y) &&
    Number.isFinite(rect.width) &&
    Number.isFinite(rect.height) &&
    rect.width > 0 &&
    rect.height > 0 &&
    rect.x >= 0 &&
    rect.y >= 0 &&
    rect.x + rect.width <= boxWidth &&
    rect.y + rect.height <= boxHeight
  );
}

export function hasCollision(candidate, placedItems, ignoreInstanceId = null) {
  for (const item of placedItems) {
    if (ignoreInstanceId && item.instanceId === ignoreInstanceId) continue;
    const box = typeof item.getBoundingBox === 'function' ? item.getBoundingBox() : item;
    if (box.x === null || box.x === undefined || box.y === null || box.y === undefined) continue;
    if (rectanglesOverlap(candidate, box)) {
      return { colliding: true, blocker: item };
    }
  }
  return { colliding: false, blocker: null };
}

export function computeOverlapArea(a, b) {
  const ox = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const oy = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  return ox * oy;
}

/**
 * Computes shared edge perimeter between a candidate rect and either box walls
 * or already-placed neighbor items (used in BFD scoring).
 */
export function computeContactPerimeter(candidate, placedItems, boxWidth, boxHeight) {
  let contact = 0;
  if (candidate.x === 0) contact += candidate.height;
  if (candidate.x + candidate.width === boxWidth) contact += candidate.height;
  if (candidate.y === 0) contact += candidate.width;
  if (candidate.y + candidate.height === boxHeight) contact += candidate.width;

  for (const item of placedItems) {
    const b = typeof item.getBoundingBox === 'function' ? item.getBoundingBox() : item;
    if (b.x === null || b.y === null) continue;
    // Vertical touch (left/right)
    if (candidate.x === b.x + b.width || candidate.x + candidate.width === b.x) {
      contact += Math.max(0, Math.min(candidate.y + candidate.height, b.y + b.height) - Math.max(candidate.y, b.y));
    }
    // Horizontal touch (top/bottom)
    if (candidate.y === b.y + b.height || candidate.y + candidate.height === b.y) {
      contact += Math.max(0, Math.min(candidate.x + candidate.width, b.x + b.width) - Math.max(candidate.x, b.x));
    }
  }
  return contact;
}
