import { models, getOrCreatePrimaryUser, serializeUser } from '../models/index.js';
import { computeStatistics } from '../services/statsService.js';
import { readConfig, listReports } from '../services/fileService.js';
import {
  BOX_CATALOG,
  PRODUCT_CATALOG,
  SUPPLY_CATALOG,
  UPGRADE_CATALOG,
  RARITY_CONFIG,
  CUSTOMER_ROSTER,
} from '../../public/js/data/catalog.js';
import { LEVELS, CLOTHING_LEVELS, getLevelConfig } from '../../public/js/data/levels.js';
import { safeJson, parsePositiveInt, formatDuration } from '../utils/safeJson.js';

function sharedLocals(user, activeNav, pageTitle) {
  return {
    pageTitle,
    activeNav,
    user: serializeUser(user),
    safeJson,
    formatDuration,
    RARITY_CONFIG,
  };
}

export async function renderHome(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    if (req.query.autostart === '1') {
      return res.redirect(`/play?level=${user.currentLevel}`);
    }
    const stats = await computeStatistics();
    res.render('home', {
      ...sharedLocals(user, 'home', 'PackWise: The Packing Depot'),
      bodyClass: 'page-home',
      stats,
      levels: LEVELS,
      clothingLevels: CLOTHING_LEVELS,
      productCount: PRODUCT_CATALOG.length,
    });
  } catch (err) {
    next(err);
  }
}

export async function renderGame(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    const mode = req.path === '/clothing' || req.query.mode === 'clothing' ? 'clothing' : 'depot';
    const maxLvl = mode === 'clothing' ? CLOTHING_LEVELS.length : LEVELS.length;
    const requestedLevel = Math.max(1, Math.min(maxLvl, Number(req.query.level) || (mode === 'depot' ? user.currentLevel : 1)));
    const levelConfig = getLevelConfig(requestedLevel, mode);

    let customOrder = null;
    const orderId = parsePositiveInt(req.query.orderId);
    if (orderId) {
      const found = await models.Order.findByPk(orderId, {
        include: [{ model: models.Product, as: 'products' }],
      });
      if (found) {
        customOrder = found.toJSON();
      }
    }

    const effectiveMode = customOrder ? customOrder.gameMode : mode;
    const userData = serializeUser(user);
    const bootstrap = {
      mode: effectiveMode,
      levelConfig,
      customOrder,
      user: userData,
      boxes: BOX_CATALOG,
      customers: CUSTOMER_ROSTER,
      rarities: RARITY_CONFIG,
    };

    res.render('game', {
      ...sharedLocals(user, effectiveMode === 'clothing' ? 'clothing' : 'play', effectiveMode === 'clothing' ? 'Clothing Shop — PackWise' : `Level ${levelConfig.level}: ${levelConfig.title} — PackWise`),
      mode: effectiveMode,
      levelConfig,
      boxes: BOX_CATALOG,
      customOrder,
      bootstrap,
      bodyClass: effectiveMode === 'clothing' ? 'page-game theme-clothing' : 'page-game theme-depot',
    });
  } catch (err) {
    next(err);
  }
}

export async function renderResults(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    let id = parsePositiveInt(req.params.id);
    let order = null;

    if (id) {
      order = await models.Order.findByPk(id, {
        include: [
          { model: models.Product, as: 'products' },
          { model: models.PackingResult, as: 'packingResult' },
        ],
      });
    } else {
      order = await models.Order.findOne({
        where: { orderStatus: 'completed' },
        include: [
          { model: models.Product, as: 'products' },
          { model: models.PackingResult, as: 'packingResult' },
        ],
        order: [['createdAt', 'DESC']],
      });
    }

    const result = order?.packingResult || null;
    const comparison = result?.comparisonJson || {};
    const safetyIssues = result?.safetyIssuesJson || [];
    const nextLevel = order && order.gameMode === 'depot'
      ? Math.min(LEVELS.length, order.levelNumber + 1)
      : Math.min(CLOTHING_LEVELS.length, (order?.levelNumber || 1) + 1);

    res.render('results', {
      ...sharedLocals(user, 'statistics', order ? `Order #${order.orderCode} Report — PackWise` : 'Order Report — PackWise'),
      order,
      result,
      comparison,
      safetyIssues,
      nextLevel,
      hasNextLevel: order ? (order.gameMode === 'depot' ? order.levelNumber < LEVELS.length : order.levelNumber < CLOTHING_LEVELS.length) : false,
    });
  } catch (err) {
    next(err);
  }
}

export async function renderWarehouse(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    const orders = await models.Order.findAll({
      include: [
        { model: models.Product, as: 'products' },
        { model: models.PackingResult, as: 'packingResult' },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.render('warehouse', {
      ...sharedLocals(user, 'warehouse', 'My Warehouse & Orders — PackWise'),
      boxes: BOX_CATALOG,
      supplies: SUPPLY_CATALOG,
      products: PRODUCT_CATALOG,
      orders,
    });
  } catch (err) {
    next(err);
  }
}

export async function renderUpgrades(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    res.render('upgrades', {
      ...sharedLocals(user, 'upgrades', 'Warehouse Upgrades — PackWise'),
      upgrades: UPGRADE_CATALOG,
    });
  } catch (err) {
    next(err);
  }
}

export async function renderStatistics(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    const stats = await computeStatistics();
    const reports = await listReports();
    res.render('statistics', {
      ...sharedLocals(user, 'statistics', 'Statistics & Reports — PackWise'),
      stats,
      reports,
    });
  } catch (err) {
    next(err);
  }
}

export async function renderSettings(req, res, next) {
  try {
    const user = await getOrCreatePrimaryUser();
    const config = await readConfig();
    const reports = await listReports();
    res.render('settings', {
      ...sharedLocals(user, 'settings', 'Settings — PackWise'),
      config,
      reports,
    });
  } catch (err) {
    next(err);
  }
}
