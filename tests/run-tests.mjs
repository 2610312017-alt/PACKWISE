import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { Product } from '../src/classes/Product.js';
import { FragileProduct } from '../src/classes/FragileProduct.js';
import { HeavyProduct } from '../src/classes/HeavyProduct.js';
import { LiquidProduct } from '../src/classes/LiquidProduct.js';
import { LivePetProduct } from '../src/classes/LivePetProduct.js';
import { PackingBox } from '../src/classes/PackingBox.js';
import { PackingAlgorithm } from '../src/classes/PackingAlgorithm.js';
import { Order } from '../src/classes/Order.js';
import { createProduct } from '../public/js/core/ProductFactory.js';
import { BOX_CATALOG } from '../public/js/data/catalog.js';
import { rectanglesOverlap, isWithinBounds } from '../src/algorithms/collision.js';
import { runFFD } from '../src/algorithms/ffd.js';
import { runBFD } from '../src/algorithms/bfd.js';
import { calculateOrderScore } from '../src/algorithms/optimization.js';
import { createSequelizeInstance } from '../src/config/database.js';
import { isNodeSqliteAvailable } from '../src/config/nodeSqliteAdapter.js';
import { buildModels, initDatabase } from '../src/models/index.js';

const smallBoxSpec = BOX_CATALOG.find((b) => b.id === 'small'); // 4x4, 5kg
const mediumBoxSpec = BOX_CATALOG.find((b) => b.id === 'medium'); // 6x5, 10kg
const carrierSpec = BOX_CATALOG.find((b) => b.id === 'pet_carrier'); // 6x5, 14kg

test('1. Product rotation & dimension swap (90° increments)', () => {
  const book = createProduct('book', { instanceId: 'b1' }); // 2x3
  assert.equal(book.width, 2);
  assert.equal(book.height, 3);
  assert.equal(book.area, 6);

  const r1 = book.rotate90();
  assert.equal(r1.rotated, true);
  assert.equal(book.rotation, 90);
  assert.equal(book.width, 3);
  assert.equal(book.height, 2);
  assert.equal(book.area, 6);

  // Edge case: liquid cannot be rotated (polymorphism)
  const bottle = createProduct('water_bottle', { instanceId: 'l1' });
  assert.ok(bottle instanceof LiquidProduct);
  assert.equal(bottle.canRotate(), false);
  const r2 = bottle.rotate90();
  assert.equal(r2.rotated, false);
  assert.equal(bottle.rotation, 0);
});

test('2. Box boundary validation & oversize item edge case', () => {
  assert.equal(isWithinBounds({ x: 0, y: 0, width: 4, height: 4 }, 4, 4), true);
  assert.equal(isWithinBounds({ x: -1, y: 0, width: 2, height: 2 }, 4, 4), false);
  assert.equal(isWithinBounds({ x: 3, y: 0, width: 2, height: 2 }, 4, 4), false);
  assert.equal(isWithinBounds({ x: 0, y: 3, width: 2, height: 2 }, 4, 4), false);

  const box = new PackingBox(smallBoxSpec);
  const huge = new Product({ name: 'Giant Sofa', width: 6, height: 2, weight: 2 });
  const res = box.placeItem(huge, 0, 0);
  assert.equal(res.placed, false);
  assert.match(res.errors[0], /Too large/i);
});

test('3 & 4. Collision detection & overlapping prevention', () => {
  assert.equal(rectanglesOverlap({ x: 0, y: 0, width: 2, height: 2 }, { x: 1, y: 1, width: 2, height: 2 }), true);
  assert.equal(rectanglesOverlap({ x: 0, y: 0, width: 2, height: 2 }, { x: 2, y: 0, width: 2, height: 2 }), false);

  const box = new PackingBox(smallBoxSpec);
  const a = createProduct('notebook', { instanceId: 'n1' }); // 2x2
  const b = createProduct('notebook', { instanceId: 'n2' }); // identical 2x2

  assert.equal(box.placeItem(a, 0, 0).placed, true);
  assert.equal(box.placeItem(b, 1, 0).placed, false);
  assert.equal(box.placeItem(b, 2, 0).placed, true);
});

test('5 & 6. Space utilization (SU) & wasted space calculations', () => {
  const box = new PackingBox(smallBoxSpec); // area 16
  assert.equal(box.getTotalArea(), 16);
  assert.equal(box.getSpaceUtilization(), 0);
  assert.equal(box.getWastedSpace(), 16);

  box.placeItem(createProduct('notebook', { instanceId: 'n1' }), 0, 0); // 4
  box.placeItem(createProduct('notebook', { instanceId: 'n2' }), 2, 0); // 4
  box.placeItem(createProduct('chocolate', { instanceId: 'c1' }), 0, 2); // 2
  assert.equal(box.getPackedArea(), 10);
  assert.equal(box.getWastedSpace(), 6);
  assert.equal(box.getSpaceUtilization(), 62.5);
});

test('7 & 8. FFD and BFD algorithms (feasible, identical items, and infeasible edge case)', () => {
  // Exact 100% fill of 4x4 box with four 2x2 notebooks
  const four = [1, 2, 3, 4].map((n) => createProduct('notebook', { instanceId: `nb${n}` }));
  const ffd = runFFD(four, smallBoxSpec);
  const bfd = runBFD(four, smallBoxSpec);

  assert.equal(ffd.feasible, true);
  assert.equal(ffd.spaceUtilization, 100);
  assert.equal(ffd.wastedSpace, 0);
  assert.equal(ffd.isProvenOptimal, true);

  assert.equal(bfd.feasible, true);
  assert.equal(bfd.spaceUtilization, 100);
  assert.equal(bfd.isProvenOptimal, true);

  // Multiple products competing for limited space -> must report infeasible, never fake success
  const tooMany = [1, 2, 3, 4, 5].map((n) => createProduct('notebook', { instanceId: `ov${n}` }));
  const ffdFail = runFFD(tooMany, smallBoxSpec);
  const bfdFail = runBFD(tooMany, smallBoxSpec);
  assert.equal(ffdFail.feasible, false);
  assert.equal(ffdFail.unplaced.length, 1);
  assert.equal(bfdFail.feasible, false);
  assert.equal(bfdFail.unplaced.length, 1);

  // PackingAlgorithm wrapper
  const algo = new PackingAlgorithm('BFD');
  const box = new PackingBox(mediumBoxSpec);
  const comp = algo.compare(tooMany, box, BOX_CATALOG);
  assert.equal(comp.bfd.feasible, true);
  assert.equal(comp.ffd.feasible, true);
});

test('9. Weight restrictions & HeavyProduct bottom-half guidance', () => {
  const box = new PackingBox(smallBoxSpec); // max 5kg
  const kettle = createProduct('kettle', { instanceId: 'h1' }); // 4.5kg
  const dumbbell = createProduct('dumbbell', { instanceId: 'h2' }); // 5.0kg
  assert.ok(kettle instanceof HeavyProduct);

  assert.equal(box.placeItem(kettle, 0, 2).placed, true);
  const over = box.placeItem(dumbbell, 0, 0);
  assert.equal(over.placed, false);
  assert.match(over.errors.join(' '), /max weight/i);
});

test('10. FragileProduct, LivePetProduct & Order safety/scoring cap', () => {
  const mug = createProduct('mug', { instanceId: 'f1' });
  assert.ok(mug instanceof FragileProduct);

  const box = new PackingBox(smallBoxSpec);
  box.placeItem(mug, 0, 0);

  const order = new Order({
    orderCode: 'T1',
    items: [mug],
    packaging: { isClosed: true, isTaped: true, hasLabel: true },
  });

  const unsafeCheck = order.validate(box);
  assert.equal(unsafeCheck.canDeliver, true);
  assert.equal(unsafeCheck.isSafe, false);

  // Unsafe score must be capped <= 54 and 1 star even with 100% SU
  const capped = calculateOrderScore({
    items: [mug],
    selectedBox: smallBoxSpec,
    allBoxes: BOX_CATALOG,
    spaceUtilization: 100,
    materialCost: 3,
    completionTime: 10,
    timeLimit: 180,
    isSafe: false,
    safetyIssues: unsafeCheck.safetyIssues,
  });
  assert.ok(capped.performanceScore <= 54);
  assert.equal(capped.starRating, 1);

  // Wrap mug -> now safe!
  mug.isWrapped = true;
  assert.equal(order.validate(box).isSafe, true);

  // Live pet rejected from ordinary cardboard box, accepted in Pet Carrier
  const kitten = createProduct('pet_kitten', { instanceId: 'p1' });
  assert.ok(kitten instanceof LivePetProduct);
  const cardboard = new PackingBox(mediumBoxSpec);
  assert.equal(cardboard.placeItem(kitten, 0, 0).placed, false);
  const carrier = new PackingBox(carrierSpec);
  assert.equal(carrier.placeItem(kitten, 0, 0, { hasLivePetInOrder: true }).placed, true);
});

test('11. Order completion validation rejects incomplete/unsealed orders', () => {
  const a = createProduct('candy', { instanceId: 'c1' });
  const b = createProduct('candy', { instanceId: 'c2' });
  const box = new PackingBox(smallBoxSpec);
  box.placeItem(a, 0, 0);

  const order = new Order({
    orderCode: 'T2',
    items: [a, b],
    packaging: { isClosed: false, isTaped: false, hasLabel: false },
  });
  const check = order.validate(box);
  assert.equal(check.canDeliver, false);
  assert.ok(check.blocking.length >= 3);
});

test('12. Sequelize relational CRUD operations (User, Order, Product, PackingResult)', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'packwise-db-'));
  const dbPath = path.join(tmpDir, 'test.sqlite');
  const seq = createSequelizeInstance(dbPath);
  const m = buildModels(seq);

  try {
    const user = await initDatabase(m, { seed: false });
    assert.equal(user.currency, 475);

    // CREATE
    const created = await m.Order.create({
      userId: user.id,
      orderCode: 'TST1',
      customerName: 'Unit Tester',
      customerType: 'rare',
      orderStatus: 'pending',
    });
    await m.Product.create({
      orderId: created.id,
      catalogId: 'mug',
      name: 'Ceramic Mug',
      width: 2,
      height: 2,
      weight: 0.6,
      category: 'fragile',
      rotationAllowed: true,
    });
    await m.PackingResult.create({
      orderId: created.id,
      spaceUtilization: 25,
      wastedSpace: 12,
      materialCost: 3.5,
      performanceScore: 78,
      starRating: 2,
      algorithmUsed: 'Manual',
    });

    // READ with associations
    const fetched = await m.Order.findByPk(created.id, {
      include: [
        { model: m.Product, as: 'products' },
        { model: m.PackingResult, as: 'packingResult' },
      ],
    });
    assert.equal(fetched.customerName, 'Unit Tester');
    assert.equal(fetched.products.length, 1);
    assert.equal(fetched.packingResult.performanceScore, 78);

    // UPDATE
    await fetched.update({ orderStatus: 'completed', totalEarnings: 55 });
    const reloaded = await m.Order.findByPk(created.id);
    assert.equal(reloaded.orderStatus, 'completed');
    assert.equal(reloaded.totalEarnings, 55);

    // DELETE
    await reloaded.destroy();
    const gone = await m.Order.findByPk(created.id);
    assert.equal(gone, null);
  } finally {
    await seq.close();
    await fs.rm(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
});

test('13. Asynchronous fs/promises file operations & path confinement', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'packwise-fs-'));
  process.env.PACKWISE_DATA_DIR = path.join(tmpDir, 'data');
  process.env.PACKWISE_REPORTS_DIR = path.join(tmpDir, 'reports');

  // Dynamic import after setting isolated temp env dirs
  const fileService = await import(`../src/services/fileService.js?test=${Date.now()}`);

  try {
    const cfg = await fileService.readConfig();
    assert.equal(cfg.startingCurrency, 475);

    await fileService.saveConfig({ ...cfg, defaultAlgorithm: 'FFD' });
    const cfg2 = await fileService.readConfig();
    assert.equal(cfg2.defaultAlgorithm, 'FFD');

    const written = await fileService.writePackingReport({ orderCode: 'UT99', score: 92 });
    assert.match(written.filename, /^order-UT99-.*\.json$/);

    const readBack = await fileService.readReportFile(written.filename);
    assert.equal(JSON.parse(readBack.content).score, 92);

    const csv = await fileService.exportOrderHistory([{ id: 1, orderCode: 'UT99', customerName: 'Ada', totalEarnings: 40, completionTime: 30 }], 'csv');
    assert.match(csv.filename, /\.csv$/);
    assert.match(csv.content, /UT99/);

    // Path traversal must be rejected
    await assert.rejects(() => fileService.readReportFile('../config.json'), /Invalid|forbidden/i);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
});

test('14. SQLite adapter availability probe & :memory: Sequelize instance', async () => {
  assert.equal(typeof isNodeSqliteAvailable(), 'boolean');
  const memSeq = createSequelizeInstance(':memory:');
  try {
    assert.equal(memSeq.options.storage, ':memory:');
    await memSeq.authenticate();
  } finally {
    await memSeq.close();
  }
});
