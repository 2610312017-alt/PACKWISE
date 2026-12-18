import { sequelize as defaultSequelize } from '../config/database.js';
import { defineUserModel, DEFAULT_INVENTORY, DEFAULT_UPGRADES, DEFAULT_SETTINGS } from './User.js';
import { defineOrderModel } from './Order.js';
import { defineProductModel } from './Product.js';
import { definePackingResultModel } from './PackingResult.js';
import { BOX_CATALOG, PRODUCT_MAP } from '../../public/js/data/catalog.js';
import { createProduct } from '../../public/js/core/ProductFactory.js';
import { PackingBox } from '../../public/js/core/PackingBox.js';
import { PackingAlgorithm } from '../../public/js/core/PackingAlgorithm.js';

export function buildModels(seq = defaultSequelize) {
  const User = defineUserModel(seq);
  const Order = defineOrderModel(seq);
  const Product = defineProductModel(seq);
  const PackingResult = definePackingResultModel(seq);

  // Required relational associations
  User.hasMany(Order, { foreignKey: 'userId', as: 'orders', onDelete: 'CASCADE' });
  Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  Order.hasMany(Product, { foreignKey: 'orderId', as: 'products', onDelete: 'CASCADE' });
  Product.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

  Order.hasOne(PackingResult, { foreignKey: 'orderId', as: 'packingResult', onDelete: 'CASCADE' });
  PackingResult.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

  return { sequelize: seq, User, Order, Product, PackingResult };
}

export const models = buildModels(defaultSequelize);
export const { User, Order, Product, PackingResult } = models;

export async function getOrCreatePrimaryUser(targetModels = models) {
  let user = await targetModels.User.findOne({ order: [['id', 'ASC']] });
  if (!user) {
    user = await targetModels.User.create({
      username: 'Packer #1',
      currency: 475,
      currentLevel: 1,
      experience: 0,
      dayNumber: 1,
      inventoryJson: structuredClone(DEFAULT_INVENTORY),
      upgradesJson: { ...DEFAULT_UPGRADES },
      settingsJson: { ...DEFAULT_SETTINGS },
    });
  }
  return user;
}

export function serializeUser(user) {
  const upgrades = user.upgradesJson;
  const maxStorage = 30 + (upgrades.shelving || 0) * 15;
  return {
    id: user.id,
    username: user.username,
    currency: user.currency,
    currentLevel: user.currentLevel,
    experience: user.experience,
    dayNumber: user.dayNumber,
    inventory: user.inventoryJson,
    upgrades,
    settings: user.settingsJson,
    maxStorage,
  };
}

export async function initDatabase(targetModels = models, { seed = true } = {}) {
  await targetModels.sequelize.sync();
  const user = await getOrCreatePrimaryUser(targetModels);

  if (seed) {
    const existingOrders = await targetModels.Order.count();
    if (existingOrders === 0) {
      // Seed 1 realistic completed starter order so Statistics & Results pages show real data
      const sampleIds = ['notebook', 'notebook', 'chocolate', 'socks', 'candy', 'sharpener'];
      const sampleItems = sampleIds.map((id, idx) => createProduct(id, { instanceId: `seed_${id}_${idx}` }));
      const smallBox = new PackingBox(BOX_CATALOG[0]);
      const algo = new PackingAlgorithm('BFD');
      const bfdRes = algo.execute(sampleItems, smallBox);
      for (const p of bfdRes.placements) {
        const inst = sampleItems.find((i) => i.instanceId === p.instanceId);
        if (inst) {
          inst.rotation = p.rotation;
          smallBox.placeItem(inst, p.x, p.y);
        }
      }
      const comparison = algo.compare(sampleItems, smallBox, BOX_CATALOG);

      const completed = await targetModels.Order.create({
        userId: user.id,
        orderCode: '098',
        customerName: 'Maya Lin',
        customerType: 'common',
        gameMode: 'depot',
        levelNumber: 1,
        orderStatus: 'completed',
        boxUsed: 'small',
        totalEarnings: 42,
        efficiencyBonus: 18,
        completionTime: 48,
        timeLimit: 180,
        notes: 'Training shift parcel',
      });

      await targetModels.Product.bulkCreate(
        sampleItems.map((i) => ({
          orderId: completed.id,
          catalogId: i.catalogId,
          name: i.name,
          width: i.width,
          height: i.height,
          weight: i.weight,
          category: i.category,
          rotationAllowed: i.canRotate(),
          isWrapped: false,
          isSealed: false,
          isFolded: false,
          posX: i.x,
          posY: i.y,
          rotation: i.rotation,
        }))
      );

      await targetModels.PackingResult.create({
        orderId: completed.id,
        spaceUtilization: smallBox.getSpaceUtilization(),
        wastedSpace: smallBox.getWastedSpace(),
        packedArea: smallBox.getPackedArea(),
        boxArea: smallBox.getTotalArea(),
        boxesUsed: 1,
        materialCost: 3.0,
        performanceScore: 91,
        starRating: 3,
        isSafe: true,
        safetyIssuesJson: [],
        algorithmUsed: 'Manual',
        comparisonJson: comparison,
      });

      // Seed 2 pending custom orders inside My Warehouse CRUD board
      const pendingDefs = [
        {
          orderCode: 'W402',
          customerName: 'Clara Ortiz',
          customerType: 'uncommon',
          gameMode: 'depot',
          notes: 'Wrap the glazed donut & mug carefully!',
          items: ['mug', 'donut', 'cookie_box', 'chocolate'],
        },
        {
          orderCode: 'W405',
          customerName: 'Nadia Putri',
          customerType: 'rare',
          gameMode: 'clothing',
          notes: 'Fold garments and include pastel tissue.',
          items: ['tshirt', 'skirt', 'hat', 'socks'],
        },
      ];

      for (const def of pendingDefs) {
        const ord = await targetModels.Order.create({
          userId: user.id,
          orderCode: def.orderCode,
          customerName: def.customerName,
          customerType: def.customerType,
          gameMode: def.gameMode,
          levelNumber: 1,
          orderStatus: 'pending',
          notes: def.notes,
        });
        await targetModels.Product.bulkCreate(
          def.items.map((cid) => {
            const c = PRODUCT_MAP[cid];
            return {
              orderId: ord.id,
              catalogId: c.id,
              name: c.name,
              width: c.width,
              height: c.height,
              weight: c.weight,
              category: c.category,
              rotationAllowed: c.rotationAllowed,
            };
          })
        );
      }

      // Unlock Level 1 & Level 2 since training order is completed, keep Level 1 highlighted
      await user.update({ experience: 75, dayNumber: 2 });
    }
  }

  return user;
}
