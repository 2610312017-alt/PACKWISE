import {
  models,
  getOrCreatePrimaryUser,
  serializeUser,
  initDatabase,
} from '../models/index.js';
import { DEFAULT_INVENTORY, DEFAULT_UPGRADES, DEFAULT_SETTINGS } from '../models/User.js';
import {
  BOX_CATALOG,
  BOX_MAP,
  PRODUCT_MAP,
  SUPPLY_CATALOG,
  UPGRADE_CATALOG,
  RARITY_CONFIG,
} from '../../public/js/data/catalog.js';
import { createProduct } from '../../public/js/core/ProductFactory.js';
import { PackingBox } from '../../public/js/core/PackingBox.js';
import { PackingAlgorithm } from '../../public/js/core/PackingAlgorithm.js';
import { Order as OrderEntity } from '../../public/js/core/Order.js';
import { computeStatistics } from '../services/statsService.js';
import {
  readConfig,
  saveConfig,
  writePackingReport,
  exportOrderHistory,
  saveSimulationSummary,
  listReports,
  readReportFile,
} from '../services/fileService.js';
import { parsePositiveInt, clampString } from '../utils/safeJson.js';

const VALID_MODES = new Set(['depot', 'clothing']);
const VALID_STATUSES = new Set(['pending', 'in_progress', 'completed', 'cancelled']);
const VALID_CATEGORIES = new Set(['normal', 'fragile', 'heavy', 'liquid', 'live_pet']);

function sanitizeItemInput(raw, index = 0) {
  const catalogId = typeof raw === 'string' ? raw : raw?.catalogId || raw?.id;
  const base = catalogId && PRODUCT_MAP[catalogId] ? PRODUCT_MAP[catalogId] : null;

  if (base && (typeof raw === 'string' || !raw.isCustom)) {
    return {
      instanceId: clampString(raw?.instanceId, 60, `item_${base.id}_${index}`),
      catalogId: base.id,
      name: base.name,
      width: base.width,
      height: base.height,
      foldedWidth: base.foldedWidth || base.width,
      foldedHeight: base.foldedHeight || base.height,
      foldable: Boolean(base.foldable),
      weight: base.weight,
      category: base.category,
      rotationAllowed: base.rotationAllowed,
      baseValue: base.baseValue,
      isFolded: Boolean(raw?.isFolded),
      isWrapped: Boolean(raw?.isWrapped),
      isSealed: Boolean(raw?.isSealed),
      rotation: Number(raw?.rotation) || 0,
      x: raw?.x !== undefined && raw?.x !== null ? Number(raw.x) : null,
      y: raw?.y !== undefined && raw?.y !== null ? Number(raw.y) : null,
    };
  }

  const width = Math.max(1, Math.min(8, Math.round(Number(raw?.width) || 2)));
  const height = Math.max(1, Math.min(6, Math.round(Number(raw?.height) || 2)));
  const weight = Math.max(0.1, Math.min(20, Number(raw?.weight) || 1));
  const category = VALID_CATEGORIES.has(raw?.category) ? raw.category : 'normal';
  const rotationAllowed = category === 'liquid' || category === 'live_pet'
    ? false
    : raw?.rotationAllowed !== false;

  return {
    instanceId: clampString(raw?.instanceId, 60, `custom_${index}`),
    catalogId: base ? base.id : 'blocks',
    name: clampString(raw?.name, 50, 'Custom Item'),
    width,
    height,
    foldedWidth: width,
    foldedHeight: height,
    foldable: false,
    weight: Number(weight.toFixed(2)),
    category,
    rotationAllowed,
    baseValue: 10,
    isFolded: false,
    isWrapped: Boolean(raw?.isWrapped),
    isSealed: Boolean(raw?.isSealed),
    rotation: rotationAllowed ? Number(raw?.rotation) || 0 : 0,
    x: raw?.x !== undefined && raw?.x !== null ? Number(raw.x) : null,
    y: raw?.y !== undefined && raw?.y !== null ? Number(raw.y) : null,
  };
}

export async function getUser(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    res.json({ user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    const updates = {};
    if (req.body.username !== undefined) {
      updates.username = clampString(req.body.username, 40, user.username);
    }
    if (req.body.settings && typeof req.body.settings === 'object') {
      const cur = user.settingsJson;
      updates.settingsJson = {
        soundEnabled: typeof req.body.settings.soundEnabled === 'boolean' ? req.body.settings.soundEnabled : cur.soundEnabled,
        showGridCoords: typeof req.body.settings.showGridCoords === 'boolean' ? req.body.settings.showGridCoords : cur.showGridCoords,
        showCollisionHints: typeof req.body.settings.showCollisionHints === 'boolean' ? req.body.settings.showCollisionHints : cur.showCollisionHints,
        reducedMotion: typeof req.body.settings.reducedMotion === 'boolean' ? req.body.settings.reducedMotion : cur.reducedMotion,
      };
    }
    await user.update(updates);
    res.json({ user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function resetProgress(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    await models.PackingResult.destroy({ where: {} });
    await models.Product.destroy({ where: {} });
    await models.Order.destroy({ where: {} });
    await user.update({
      currency: 475,
      currentLevel: 1,
      experience: 0,
      dayNumber: 1,
      inventoryJson: structuredClone(DEFAULT_INVENTORY),
      upgradesJson: { ...DEFAULT_UPGRADES },
      settingsJson: { ...DEFAULT_SETTINGS },
    });
    await initDatabase(models, { seed: true });
    const refreshed = await getOrCreatePrimaryUser();
    res.json({ ok: true, user: serializeUser(refreshed) });
  } catch (err) {
    next(err);
  }
}

export async function listOrders(req, res, next) {
  try {
    const where = {};
    if (req.query.status && VALID_STATUSES.has(req.query.status)) {
      where.orderStatus = req.query.status;
    }
    const orders = await models.Order.findAll({
      where,
      include: [
        { model: models.Product, as: 'products' },
        { model: models.PackingResult, as: 'packingResult' },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid order ID' });
    const order = await models.Order.findByPk(id, {
      include: [
        { model: models.Product, as: 'products' },
        { model: models.PackingResult, as: 'packingResult' },
      ],
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

export async function createOrder(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    const customerName = clampString(req.body.customerName, 60, 'Walk-in Customer');
    const customerType = RARITY_CONFIG[req.body.customerType] ? req.body.customerType : 'common';
    const gameMode = VALID_MODES.has(req.body.gameMode) ? req.body.gameMode : 'depot';
    const notes = clampString(req.body.notes, 200, '');
    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    if (rawItems.length === 0 || rawItems.length > 16) {
      return res.status(400).json({ error: 'Order must contain between 1 and 16 items' });
    }

    const orderCode = clampString(
      req.body.orderCode,
      12,
      `C${Math.floor(100 + Math.random() * 899)}`
    ).replace(/[^a-zA-Z0-9-]/g, '');

    const order = await models.Order.create({
      userId: user.id,
      orderCode: orderCode || 'C500',
      customerName,
      customerType,
      gameMode,
      levelNumber: Math.max(1, Math.min(8, Number(req.body.levelNumber) || 1)),
      orderStatus: 'pending',
      timeLimit: Math.max(60, Math.min(600, Number(req.body.timeLimit) || 180)),
      notes,
    });

    const sanitized = rawItems.map((it, idx) => sanitizeItemInput(it, idx));
    await models.Product.bulkCreate(
      sanitized.map((it) => ({
        orderId: order.id,
        catalogId: it.catalogId,
        name: it.name,
        width: it.width,
        height: it.height,
        weight: it.weight,
        category: it.category,
        rotationAllowed: it.rotationAllowed,
      }))
    );

    const created = await models.Order.findByPk(order.id, {
      include: [{ model: models.Product, as: 'products' }],
    });
    res.status(201).json({ order: created });
  } catch (err) {
    next(err);
  }
}

export async function updateOrder(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid order ID' });
    const order = await models.Order.findByPk(id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const updates = {};
    if (req.body.customerName !== undefined) {
      updates.customerName = clampString(req.body.customerName, 60, order.customerName);
    }
    if (req.body.customerType !== undefined && RARITY_CONFIG[req.body.customerType]) {
      updates.customerType = req.body.customerType;
    }
    if (req.body.gameMode !== undefined && VALID_MODES.has(req.body.gameMode)) {
      updates.gameMode = req.body.gameMode;
    }
    if (req.body.orderStatus !== undefined && VALID_STATUSES.has(req.body.orderStatus)) {
      updates.orderStatus = req.body.orderStatus;
    }
    if (req.body.notes !== undefined) {
      updates.notes = clampString(req.body.notes, 200, '');
    }

    await order.update(updates);

    if (Array.isArray(req.body.items) && req.body.items.length > 0 && req.body.items.length <= 16) {
      await models.Product.destroy({ where: { orderId: order.id } });
      const sanitized = req.body.items.map((it, idx) => sanitizeItemInput(it, idx));
      await models.Product.bulkCreate(
        sanitized.map((it) => ({
          orderId: order.id,
          catalogId: it.catalogId,
          name: it.name,
          width: it.width,
          height: it.height,
          weight: it.weight,
          category: it.category,
          rotationAllowed: it.rotationAllowed,
        }))
      );
    }

    const updated = await models.Order.findByPk(order.id, {
      include: [
        { model: models.Product, as: 'products' },
        { model: models.PackingResult, as: 'packingResult' },
      ],
    });
    res.json({ order: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteOrder(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid order ID' });
    const order = await models.Order.findByPk(id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    await order.destroy();
    res.json({ ok: true, deletedId: id });
  } catch (err) {
    next(err);
  }
}

export async function comparePacking(req, res, next) {
  try {
    const boxSpec = BOX_MAP[req.body.boxId];
    if (!boxSpec) return res.status(400).json({ error: 'Unknown box ID' });
    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    if (rawItems.length === 0 || rawItems.length > 24) {
      return res.status(400).json({ error: 'Provide 1 to 24 items to compare' });
    }

    const products = rawItems.map((raw, idx) => createProduct(sanitizeItemInput(raw, idx)));
    const box = new PackingBox(boxSpec);
    for (const p of products) {
      if (p.x !== null && p.y !== null) {
        box.placeItem(p, p.x, p.y, { hasLivePetInOrder: products.some((i) => i.category === 'live_pet') });
      }
    }

    const algo = new PackingAlgorithm('BFD');
    const comparison = algo.compare(products, box, BOX_CATALOG);
    res.json({ comparison });
  } catch (err) {
    next(err);
  }
}

export async function completeOrder(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    const inventory = user.inventoryJson;
    const upgrades = user.upgradesJson;

    const boxSpec = BOX_MAP[req.body.boxId];
    if (!boxSpec) return res.status(400).json({ error: 'Invalid box selection' });

    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    if (rawItems.length === 0 || rawItems.length > 24) {
      return res.status(400).json({ error: 'Order must include 1 to 24 items' });
    }

    const sanitizedItems = rawItems.map((raw, idx) => sanitizeItemInput(raw, idx));
    const products = sanitizedItems.map((s) => createProduct(s));
    const hasLivePet = products.some((p) => p.category === 'live_pet');

    const box = new PackingBox(boxSpec);
    const placementErrors = [];
    for (const p of products) {
      if (p.x === null || p.y === null) {
        placementErrors.push(`${p.name} is not placed inside the box`);
        continue;
      }
      const attempt = box.placeItem(p, p.x, p.y, { hasLivePetInOrder: hasLivePet });
      if (!attempt.placed) {
        placementErrors.push(`${p.name}: ${attempt.errors.join(', ')}`);
      }
    }
    if (placementErrors.length > 0) {
      return res.status(400).json({ error: 'Invalid packing layout', details: placementErrors });
    }

    const gameMode = VALID_MODES.has(req.body.gameMode) ? req.body.gameMode : 'depot';
    const rarity = RARITY_CONFIG[req.body.rarity] ? req.body.rarity : 'common';
    const levelNumber = Math.max(1, Math.min(8, Number(req.body.levelNumber) || 1));
    const orderCode = clampString(req.body.orderCode, 14, `${Math.floor(100 + Math.random() * 899)}`);
    const customerName = clampString(req.body.customerName, 60, 'Customer');
    const timeLimit = Math.max(30, Math.min(900, Number(req.body.timeLimit) || 180));
    const completionTime = Math.max(1, Math.min(timeLimit * 2, Math.round(Number(req.body.completionTime) || 30)));
    const algorithmUsed = ['Manual', 'FFD', 'BFD'].includes(req.body.algorithmUsed) ? req.body.algorithmUsed : 'Manual';

    const packaging = {
      isClosed: Boolean(req.body.packaging?.isClosed || req.body.packaging?.isTaped),
      isTaped: Boolean(req.body.packaging?.isTaped),
      hasLabel: Boolean(req.body.packaging?.hasLabel),
      hasFiller: Boolean(req.body.packaging?.hasFiller),
      hasApprovedStamp: Boolean(req.body.packaging?.hasApprovedStamp),
      stamps: Array.isArray(req.body.packaging?.stamps)
        ? req.body.packaging.stamps.map((s) => clampString(s, 20)).filter(Boolean).slice(0, 8)
        : [],
    };

    const orderEntity = new OrderEntity({
      orderCode,
      customerName,
      rarity,
      gameMode,
      levelNumber,
      timeLimit,
      requireStamp: Boolean(req.body.requireStamp),
      requireFiller: Boolean(req.body.requireFiller),
      items: products,
      packaging,
    });

    const validation = orderEntity.validate(box);
    if (!validation.canDeliver) {
      return res.status(400).json({ error: 'Order cannot be dispatched yet', details: validation.blocking });
    }

    // Calculate material cost with Pro Tape Dispenser upgrade discount
    const wrapCount = products.filter((p) => p.isWrapped).length;
    const sealCount = products.filter((p) => p.isSealed).length;
    const rawMatCost =
      boxSpec.cost +
      wrapCount * 1.5 +
      sealCount * 1.0 +
      (packaging.hasFiller ? 1.0 : 0) +
      0.5 + // tape
      0.5 + // label
      packaging.stamps.length * 0.25;
    const discount = Math.min(0.45, (upgrades.equipment || 0) * 0.15);
    const materialCost = Number((rawMatCost * (1 - discount)).toFixed(2));

    const score = orderEntity.score(box, {
      materialCost,
      completionTime,
      upgrades,
      allBoxes: BOX_CATALOG,
    });

    const algo = new PackingAlgorithm('BFD');
    const comparison = algo.compare(products, box, BOX_CATALOG);
    comparison.manual.algorithm = algorithmUsed;
    comparison.manual.materialCost = materialCost;

    // Persist to Sequelize (update existing pending DB order if dbOrderId given, otherwise create)
    const dbOrderId = parsePositiveInt(req.body.dbOrderId);
    let dbOrder = dbOrderId ? await models.Order.findByPk(dbOrderId) : null;
    if (dbOrder && dbOrder.orderStatus !== 'completed') {
      await dbOrder.update({
        orderStatus: 'completed',
        boxUsed: boxSpec.id,
        totalEarnings: score.totalEarnings,
        efficiencyBonus: score.efficiencyBonus,
        completionTime,
      });
      await models.Product.destroy({ where: { orderId: dbOrder.id } });
    } else {
      dbOrder = await models.Order.create({
        userId: user.id,
        orderCode,
        customerName,
        customerType: rarity,
        gameMode,
        levelNumber,
        orderStatus: 'completed',
        boxUsed: boxSpec.id,
        totalEarnings: score.totalEarnings,
        efficiencyBonus: score.efficiencyBonus,
        completionTime,
        timeLimit,
        notes: clampString(req.body.notes, 200, ''),
      });
    }

    await models.Product.bulkCreate(
      products.map((p) => ({
        orderId: dbOrder.id,
        catalogId: p.catalogId,
        name: p.name,
        width: p.width,
        height: p.height,
        weight: p.weight,
        category: p.category,
        rotationAllowed: p.canRotate(),
        isWrapped: p.isWrapped,
        isSealed: p.isSealed,
        isFolded: p.isFolded,
        posX: p.x,
        posY: p.y,
        rotation: p.rotation,
      }))
    );

    const reportPayload = {
      orderId: dbOrder.id,
      orderCode,
      customerName,
      rarity,
      gameMode,
      levelNumber,
      completedAt: new Date().toISOString(),
      box: box.toSpec(),
      metrics: {
        spaceUtilization: box.getSpaceUtilization(),
        wastedSpace: box.getWastedSpace(),
        packedArea: box.getPackedArea(),
        boxArea: box.getTotalArea(),
        totalWeight: box.getTotalWeight(),
        maxWeight: box.maxWeight,
        materialCost,
        completionTime,
      },
      validation,
      score,
      algorithmUsed,
      comparison,
    };

    // Genuine async fs/promises report write
    let reportFile = null;
    try {
      const config = await readConfig();
      if (config.autoExportReports !== false) {
        const written = await writePackingReport(reportPayload);
        reportFile = written.filename;
      }
    } catch {
      // Non-fatal if report directory is temporarily unwritable
    }

    const resultRow = await models.PackingResult.create({
      orderId: dbOrder.id,
      spaceUtilization: box.getSpaceUtilization(),
      wastedSpace: box.getWastedSpace(),
      packedArea: box.getPackedArea(),
      boxArea: box.getTotalArea(),
      boxesUsed: 1,
      materialCost,
      performanceScore: score.performanceScore,
      starRating: score.starRating,
      isSafe: validation.isSafe,
      safetyIssuesJson: validation.safetyIssues,
      algorithmUsed,
      comparisonJson: comparison,
      reportFile,
    });

    // Deduct used inventory (clamped at 0; never hard-locks player if they drop to 0)
    const maxCap = 30 + (upgrades.shelving || 0) * 15;
    const refill = upgrades.materials || 0;
    inventory.boxes[boxSpec.id] = Math.max(0, (inventory.boxes[boxSpec.id] || 0) - 1);
    inventory.supplies.bubbleWrap = Math.min(maxCap, Math.max(0, (inventory.supplies.bubbleWrap || 0) - wrapCount) + refill);
    inventory.supplies.peanuts = Math.min(maxCap, Math.max(0, (inventory.supplies.peanuts || 0) - (packaging.hasFiller ? 1 : 0)) + refill);
    inventory.supplies.leakSeal = Math.max(0, (inventory.supplies.leakSeal || 0) - sealCount);
    inventory.supplies.tape = Math.max(0, (inventory.supplies.tape || 0) - 1);
    inventory.supplies.labels = Math.max(0, (inventory.supplies.labels || 0) - 1);
    inventory.supplies.stamps = Math.max(0, (inventory.supplies.stamps || 0) - packaging.stamps.length);

    let nextLevel = user.currentLevel;
    if (gameMode === 'depot' && levelNumber >= user.currentLevel && levelNumber < 8 && score.starRating >= 1) {
      nextLevel = levelNumber + 1;
    }

    await user.update({
      currency: Math.max(0, user.currency + score.totalEarnings),
      experience: user.experience + score.xpEarned,
      currentLevel: nextLevel,
      dayNumber: user.dayNumber + 1,
      inventoryJson: inventory,
    });

    // Update simulation summary file asynchronously
    try {
      const stats = await computeStatistics();
      await saveSimulationSummary({
        username: user.username,
        currency: user.currency,
        currentLevel: user.currentLevel,
        totalOrders: stats.totalOrders,
        avgSpaceUtilization: stats.avgSpaceUtilization,
        bestScore: stats.bestScore,
        totalEarnings: stats.totalEarnings,
      });
    } catch {
      // Non-fatal
    }

    res.status(201).json({
      orderId: dbOrder.id,
      resultId: resultRow.id,
      validation,
      score,
      comparison,
      reportFile,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function buySupply(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    const kind = req.body.kind === 'box' ? 'box' : 'supply';
    const itemId = clampString(req.body.itemId, 30);
    const inventory = user.inventoryJson;
    const maxCap = 30 + (user.upgradesJson.shelving || 0) * 15;

    if (kind === 'box') {
      const spec = BOX_MAP[itemId];
      if (!spec) return res.status(400).json({ error: 'Unknown box type' });
      const current = inventory.boxes[itemId] || 0;
      if (current >= maxCap) return res.status(400).json({ error: 'Box shelf is at full capacity' });
      if (user.currency < spec.restockPrice) return res.status(400).json({ error: 'Not enough funds' });
      inventory.boxes[itemId] = Math.min(maxCap, current + spec.restockQty);
      await user.update({ currency: user.currency - spec.restockPrice, inventoryJson: inventory });
      return res.json({ ok: true, user: serializeUser(user), message: `Restocked +${spec.restockQty} ${spec.name}` });
    }

    const supply = SUPPLY_CATALOG.find((s) => s.id === itemId);
    if (!supply) return res.status(400).json({ error: 'Unknown supply item' });
    const current = inventory.supplies[itemId] || 0;
    if (current >= maxCap) return res.status(400).json({ error: 'Supply bin is full' });
    if (user.currency < supply.restockPrice) return res.status(400).json({ error: 'Not enough funds' });
    inventory.supplies[itemId] = Math.min(maxCap, current + supply.restockQty);
    await user.update({ currency: user.currency - supply.restockPrice, inventoryJson: inventory });
    res.json({ ok: true, user: serializeUser(user), message: `Restocked +${supply.restockQty} ${supply.name}` });
  } catch (err) {
    next(err);
  }
}

export async function buyUpgrade(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    const upgradeId = clampString(req.body.upgradeId, 30);
    const spec = UPGRADE_CATALOG.find((u) => u.id === upgradeId);
    if (!spec) return res.status(400).json({ error: 'Unknown upgrade' });

    const upgrades = user.upgradesJson;
    const currentTier = upgrades[upgradeId] || 0;
    if (currentTier >= spec.maxLevel) {
      return res.status(400).json({ error: 'Upgrade already at maximum tier' });
    }
    const price = Math.round(spec.baseCost * Math.pow(spec.costMultiplier, currentTier));
    if (user.currency < price) {
      return res.status(400).json({ error: `Need $${price} to purchase this tier` });
    }

    upgrades[upgradeId] = currentTier + 1;
    const inventory = user.inventoryJson;
    if (upgradeId === 'shelving') {
      const nextCap = 30 + upgrades.shelving * 15;
      for (const key of Object.keys(inventory.boxes)) {
        inventory.boxes[key] = Math.min(nextCap, (inventory.boxes[key] || 0) + 4);
      }
    }

    await user.update({
      currency: user.currency - price,
      upgradesJson: upgrades,
      inventoryJson: inventory,
    });
    res.json({ ok: true, user: serializeUser(user), tier: upgrades[upgradeId], price });
  } catch (err) {
    next(err);
  }
}

export async function getStats(req, res, next) {
  try {
    const stats = await computeStatistics();
    res.json({ stats });
  } catch (err) {
    next(err);
  }
}

export async function getConfig(req, res, next) {
  try {
    const config = await readConfig();
    res.json({ config });
  } catch (err) {
    next(err);
  }
}

export async function updateConfig(req, res, next) {
  try {
    const current = await readConfig();
    const nextConfig = {
      ...current,
      autoExportReports: typeof req.body.autoExportReports === 'boolean' ? req.body.autoExportReports : current.autoExportReports,
      defaultAlgorithm: ['Manual', 'FFD', 'BFD'].includes(req.body.defaultAlgorithm) ? req.body.defaultAlgorithm : current.defaultAlgorithm,
    };
    await saveConfig(nextConfig);
    res.json({ config: nextConfig });
  } catch (err) {
    next(err);
  }
}

export async function getReports(req, res, next) {
  try {
    const reports = await listReports();
    res.json({ reports });
  } catch (err) {
    next(err);
  }
}

export async function triggerExport(req, res, next) {
  try {
    const format = req.body.format === 'csv' ? 'csv' : 'json';
    const orders = await models.Order.findAll({
      include: [
        { model: models.Product, as: 'products' },
        { model: models.PackingResult, as: 'packingResult' },
      ],
      order: [['createdAt', 'DESC']],
    });
    const plain = orders.map((o) => o.toJSON());
    const exported = await exportOrderHistory(plain, format);
    res.json({ ok: true, filename: exported.filename, downloadUrl: `/api/reports/${encodeURIComponent(exported.filename)}` });
  } catch (err) {
    next(err);
  }
}

export async function downloadReport(req, res, next) {
  try {
    const { filename, content, mime } = await readReportFile(req.params.filename);
    res.setHeader('Content-Type', mime);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(content);
  } catch (err) {
    if (err && (err.code === 'ENOENT' || /Invalid|forbidden/i.test(err.message))) {
      return res.status(404).json({ error: 'Report file not found' });
    }
    next(err);
  }
}
