/**
 * Interactive 2D Packing Workbench Controller for PackWise: The Packing Depot.
 * Uses the exact same OOP classes (Order, PackingBox, Product subclasses, PackingAlgorithm)
 * as the Node.js backend, with separate visual SVG rendering and mathematical collision bounds.
 */

import { Order } from './core/Order.js';
import { PackingBox } from './core/PackingBox.js';
import { PackingAlgorithm } from './core/PackingAlgorithm.js';
import { BOX_MAP, RARITY_CONFIG } from './data/catalog.js';
import { BFD_SCORING_FORMULA } from './algorithms/bfd.js';
import { getProductSvg } from './art/products.js';
import { getAvatarSvg, STAMP_DEFS, getStampIconSvg } from './art/avatars.js';
import { sound } from './audio/sound.js';

const bootstrapEl = document.getElementById('gameBootstrap');
if (!bootstrapEl) throw new Error('Missing game bootstrap payload');
const BOOT = JSON.parse(bootstrapEl.textContent);

const MODE = BOOT.mode === 'clothing' ? 'clothing' : 'depot';
const LEVEL_CFG = BOOT.levelConfig;
const CUSTOMERS = Object.fromEntries(BOOT.customers.map((c) => [c.id, c]));

// ---------- Game State Machine ----------
const state = {
  phase: 'PLAYING', // PLAYING | PAUSED | SUBMITTING | SHIFT_DONE
  user: structuredClone(BOOT.user),
  queue: [], // Array of { order, box, completed, resultId, algorithmUsed }
  activeIndex: 0,
  selectedId: null,
  activeTool: null, // null | 'bubble' | 'leak' | 'fold' | 'filler' | 'tape' | 'label' | 'approved' | 'stamp:<id>'
  previewAlgo: 'Manual', // 'Manual' | 'FFD' | 'BFD'
  cellSize: 48,
  timeLimit: 180,
  timeRemaining: 180,
  orderStartedAt: 0,
  timerHandle: null,
  toastHandle: null,
  drag: null,
};

sound.setEnabled(state.user.settings?.soundEnabled !== false);

// ---------- DOM References ----------
const dom = {
  conveyorZone: document.getElementById('conveyorZone'),
  customerCard: document.getElementById('customerCard'),
  customerAvatar: document.getElementById('customerAvatar'),
  customerName: document.getElementById('customerName'),
  customerRarity: document.getElementById('customerRarity'),
  customerTitle: document.getElementById('customerTitle'),
  timerFill: document.getElementById('timerFill'),
  timerClock: document.getElementById('timerClock'),
  btnPrevOrder: document.getElementById('btnPrevOrder'),
  btnNextOrder: document.getElementById('btnNextOrder'),
  btnPause: document.getElementById('btnPause'),
  btnDispatch: document.getElementById('btnDispatch'),
  btnDeliverBottom: document.getElementById('btnDeliverBottom'),
  ledPacked: document.getElementById('ledPacked'),
  ledSafe: document.getElementById('ledSafe'),
  ledSeal: document.getElementById('ledSeal'),
  stampRow: document.getElementById('stampRow'),
  corkboard: document.getElementById('corkboard'),
  orderCounter: document.getElementById('orderCounter'),
  printerSlip: document.getElementById('printerSlip'),
  btnPrinter: document.getElementById('btnPrinter'),
  cuttingMat: document.getElementById('cuttingMat'),
  matToast: document.getElementById('matToast'),
  stagingItems: document.getElementById('stagingItems'),
  stagingCount: document.getElementById('stagingCount'),
  boxWrapper: document.getElementById('boxWrapper'),
  boxInterior: document.getElementById('boxInterior'),
  boxFillerLayer: document.getElementById('boxFillerLayer'),
  boxGridLines: document.getElementById('boxGridLines'),
  boxGhostLayer: document.getElementById('boxGhostLayer'),
  dropPreview: document.getElementById('dropPreview'),
  dropPreviewTag: document.getElementById('dropPreviewTag'),
  placedItemsLayer: document.getElementById('placedItemsLayer'),
  boxLidOverlay: document.getElementById('boxLidOverlay'),
  lidTape: document.getElementById('lidTape'),
  lidLabel: document.getElementById('lidLabel'),
  lidLabelCode: document.getElementById('lidLabelCode'),
  lidLabelName: document.getElementById('lidLabelName'),
  lidApproved: document.getElementById('lidApproved'),
  lidStamps: document.getElementById('lidStamps'),
  lidHintText: document.getElementById('lidHintText'),
  btnRotate: document.getElementById('btnRotate'),
  btnFoldSelected: document.getElementById('btnFoldSelected'),
  btnToggleLid: document.getElementById('btnToggleLid'),
  btnRecycle: document.getElementById('btnRecycle'),
  boxStackList: document.getElementById('boxStackList'),
  tabletBoxName: document.getElementById('tabletBoxName'),
  tabletBoxDims: document.getElementById('tabletBoxDims'),
  metricSU: document.getElementById('metricSU'),
  barSU: document.getElementById('barSU'),
  metricWeight: document.getElementById('metricWeight'),
  barWeight: document.getElementById('barWeight'),
  metricWaste: document.getElementById('metricWaste'),
  metricCost: document.getElementById('metricCost'),
  metricSafety: document.getElementById('metricSafety'),
  btnCompareMath: document.getElementById('btnCompareMath'),
  calDay: document.getElementById('calDay'),
  cashBill: document.getElementById('cashBill'),
  productTray: document.getElementById('productTray'),
  trayTitle: document.getElementById('trayTitle'),
  compareModal: document.getElementById('compareModal'),
  compareBody: document.getElementById('compareBody'),
  btnCloseCompare: document.getElementById('btnCloseCompare'),
  pauseModal: document.getElementById('pauseModal'),
  btnResume: document.getElementById('btnResume'),
  dispatchModal: document.getElementById('dispatchModal'),
  dispatchBody: document.getElementById('dispatchBody'),
  qtyPeanuts: document.getElementById('qtyPeanuts'),
  qtyLabels: document.getElementById('qtyLabels'),
  qtyBubble: document.getElementById('qtyBubble'),
  qtySecondary: document.getElementById('qtySecondary'),
  qtyTape: document.getElementById('qtyTape'),
};

function current() {
  return state.queue[state.activeIndex];
}

function getAllowedBoxIds(order) {
  if (order.hasLivePet()) {
    return ['pet_carrier'];
  }
  if (BOOT.customOrder) {
    return ['small', 'medium', 'large', 'xlarge'];
  }
  return LEVEL_CFG.allowedBoxes.filter((id) => id !== 'pet_carrier');
}

function initQueue() {
  const conveyorBonus = 1 + (state.user.upgrades?.conveyor || 0) * 0.15;

  if (BOOT.customOrder) {
    const co = BOOT.customOrder;
    const customer = BOOT.customers.find((c) => c.name === co.customerName) || {
      name: co.customerName,
      title: 'Custom Warehouse Order',
      avatar: 'maya',
    };
    const timeLimit = Math.round((co.timeLimit || 200) * conveyorBonus);
    const order = new Order({
      dbId: co.id,
      orderCode: co.orderCode,
      customerName: co.customerName,
      customerTitle: customer.title,
      customerAvatar: customer.avatar,
      rarity: co.customerType || 'common',
      gameMode: co.gameMode || MODE,
      levelNumber: co.levelNumber || 1,
      timeLimit,
      requireStamp: ['rare', 'epic', 'legendary'].includes(co.customerType),
      notes: co.notes || '',
      items: (co.products || []).map((p, idx) => ({
        instanceId: `db_${p.id}_${idx}`,
        catalogId: p.catalogId,
        name: p.name,
        width: p.width,
        height: p.height,
        weight: p.weight,
        category: p.category,
        rotationAllowed: p.rotationAllowed,
      })),
    });
    const defBoxId = order.hasLivePet() ? 'pet_carrier' : 'medium';
    state.queue = [{ order, box: new PackingBox(BOX_MAP[defBoxId]), completed: false, resultId: null, algorithmUsed: 'Manual' }];
    state.timeLimit = timeLimit;
    state.timeRemaining = timeLimit;
    return;
  }

  const timeLimit = Math.round((LEVEL_CFG.timeLimit || 180) * conveyorBonus);
  state.timeLimit = timeLimit;
  state.timeRemaining = timeLimit;

  state.queue = LEVEL_CFG.orders.map((def) => {
    const customer = CUSTOMERS[def.customerId] || BOOT.customers[0];
    const order = new Order({
      orderCode: def.orderCode,
      customerName: customer.name,
      customerTitle: customer.title,
      customerAvatar: customer.avatar,
      rarity: def.rarity,
      gameMode: MODE,
      levelNumber: LEVEL_CFG.level,
      timeLimit,
      requireStamp: LEVEL_CFG.requireStamp || ['epic', 'legendary'].includes(def.rarity),
      items: def.items,
    });
    const defaultBoxId = order.hasLivePet() ? 'pet_carrier' : LEVEL_CFG.defaultBox;
    return {
      order,
      box: new PackingBox(BOX_MAP[defaultBoxId]),
      completed: false,
      resultId: null,
      algorithmUsed: 'Manual',
    };
  });
}

// ---------- Helpers ----------
function showToast(message, variant = 'info', duration = 2200) {
  dom.matToast.textContent = message;
  dom.matToast.className = 'mat-status-toast is-visible';
  if (variant === 'error') dom.matToast.classList.add('is-error');
  if (variant === 'success') dom.matToast.classList.add('is-success');
  clearTimeout(state.toastHandle);
  state.toastHandle = setTimeout(() => {
    dom.matToast.classList.remove('is-visible');
  }, duration);
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function computeCellSize(box) {
  const stageWidth = dom.boxWrapper.parentElement ? dom.boxWrapper.parentElement.clientWidth - 128 : 420;
  const maxByWidth = Math.floor(Math.max(180, stageWidth) / box.width);
  const maxByHeight = Math.floor(300 / box.height);
  return Math.max(28, Math.min(58, maxByWidth, maxByHeight));
}

function getStagingCellSize() {
  return window.innerWidth < 680 ? 34 : 40;
}

function computeEstimatedMaterialCost(order, box) {
  const wrapCount = order.items.filter((i) => i.isWrapped).length;
  const sealCount = order.items.filter((i) => i.isSealed).length;
  const raw =
    box.cost +
    wrapCount * 1.5 +
    sealCount * 1.0 +
    (order.packaging.hasFiller ? 1.0 : 0) +
    0.5 +
    0.5 +
    order.packaging.stamps.length * 0.25;
  const discount = Math.min(0.45, (state.user.upgrades?.equipment || 0) * 0.15);
  return Number((raw * (1 - discount)).toFixed(2));
}

function setActiveTool(tool) {
  state.activeTool = state.activeTool === tool ? null : tool;
  if (state.activeTool) {
    const names = {
      bubble: 'Bubble Wrap: click a fragile item to wrap',
      leak: 'Leak Seal: click a liquid bottle or jar to seal',
      fold: 'Fold Tool: click a garment to fold it smaller',
      filler: MODE === 'clothing' ? 'Tissue Paper selected' : 'Packing Peanuts selected',
      tape: 'Packing Tape selected',
      label: 'Shipping Label selected',
      approved: 'Approved Stamp selected',
    };
    const msg = state.activeTool.startsWith('stamp:')
      ? `Stamp selected: click the closed box lid to apply`
      : names[state.activeTool] || '';
    if (msg) showToast(msg, 'info', 2000);
  }
  renderToolbarState();
}

// ---------- Rendering ----------
function renderStampShelf() {
  const defs = STAMP_DEFS[MODE];
  const { order } = current();
  const needed = new Set(MODE === 'depot' ? order.getRequiredStamps() : []);
  const stampStock = state.user.inventory?.supplies?.stamps ?? 20;

  dom.stampRow.innerHTML = '';
  defs.forEach((def) => {
    const toolKey = `stamp:${def.id}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stamp-slot';
    btn.dataset.tool = toolKey;
    btn.title = `${def.label} stamp/sticker`;
    if (state.activeTool === toolKey) btn.classList.add('is-active');
    if (needed.has(def.id) && !order.packaging.stamps.includes(def.id)) {
      btn.classList.add('is-needed');
    }

    const card = document.createElement('div');
    card.className = 'stamp-stack-card';
    card.style.background = def.color;
    card.style.setProperty('--stack-bg', def.bg);

    const icon = document.createElement('span');
    icon.className = 'stamp-stack-icon';
    icon.innerHTML = getStampIconSvg(def.id, MODE);

    const lbl = document.createElement('span');
    lbl.className = 'stamp-slot-name';
    lbl.textContent = def.label;

    const badge = document.createElement('span');
    badge.className = 'stock-badge' + (stampStock <= 3 ? ' is-low' : '');
    badge.textContent = String(stampStock);

    card.appendChild(icon);
    card.appendChild(lbl);
    btn.appendChild(card);
    btn.appendChild(badge);
    btn.addEventListener('click', () => handleStampClick(def));
    dom.stampRow.appendChild(btn);
  });
}

function renderToolbarState() {
  const sup = state.user.inventory?.supplies || {};
  dom.qtyPeanuts.textContent = String(sup.peanuts ?? 0);
  dom.qtyPeanuts.classList.toggle('is-low', (sup.peanuts ?? 0) <= 2);
  dom.qtyLabels.textContent = String(sup.labels ?? 0);
  dom.qtyLabels.classList.toggle('is-low', (sup.labels ?? 0) <= 2);
  dom.qtyBubble.textContent = String(sup.bubbleWrap ?? 0);
  dom.qtyBubble.classList.toggle('is-low', (sup.bubbleWrap ?? 0) <= 2);
  if (MODE === 'depot') {
    dom.qtySecondary.textContent = String(sup.leakSeal ?? 0);
    dom.qtySecondary.classList.toggle('is-low', (sup.leakSeal ?? 0) <= 2);
  }
  dom.qtyTape.textContent = String(sup.tape ?? 0);
  dom.qtyTape.classList.toggle('is-low', (sup.tape ?? 0) <= 2);

  document.querySelectorAll('[data-tool]').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.tool === state.activeTool);
  });

  renderStampShelf();
}

function renderCustomerHeader() {
  const { order } = current();
  const rarity = RARITY_CONFIG[order.rarity] || RARITY_CONFIG.common;
  dom.customerAvatar.innerHTML = getAvatarSvg(order.customerAvatar);
  dom.customerName.textContent = order.customerName;
  dom.customerRarity.textContent = rarity.label;
  dom.customerRarity.style.color = rarity.color;
  dom.customerTitle.textContent = `Order #${order.orderCode} · ${order.customerTitle}`;
  dom.customerCard.classList.toggle('is-legendary', order.rarity === 'legendary');

  dom.printerSlip.innerHTML = '';
  const c1 = document.createElement('span');
  c1.textContent = `#${order.orderCode}`;
  const c2 = document.createElement('span');
  c2.style.fontSize = '0.5rem';
  c2.style.letterSpacing = '1px';
  c2.textContent = '|||||||';
  dom.printerSlip.appendChild(c1);
  dom.printerSlip.appendChild(c2);
}

function renderTimer() {
  dom.timerClock.textContent = formatClock(state.timeRemaining);
  const ratio = state.timeLimit > 0 ? Math.max(0, Math.min(1, state.timeRemaining / state.timeLimit)) : 0;
  dom.timerFill.style.transform = `scaleX(${ratio})`;
  dom.timerFill.classList.toggle('is-warn', ratio <= 0.45 && ratio > 0.2);
  dom.timerFill.classList.toggle('is-danger', ratio <= 0.2);
}

function renderCorkboard() {
  dom.orderCounter.textContent = `${state.activeIndex + 1}/${state.queue.length}`;
  dom.corkboard.innerHTML = '';

  state.queue.forEach((entry, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'invoice-ticket';
    if (idx === state.activeIndex) btn.classList.add('is-active');
    if (entry.completed) btn.classList.add('is-done');

    const head = document.createElement('div');
    head.className = 'invoice-head';
    const pin = document.createElement('span');
    pin.className = 'invoice-pin';
    pin.style.background = entry.completed ? '#16a34a' : (entry.order.rarity === 'legendary' ? '#f59e0b' : '#ef4444');
    const code = document.createElement('span');
    code.className = 'invoice-code';
    code.textContent = `#${entry.order.orderCode}`;
    head.appendChild(pin);
    head.appendChild(code);

    const list = document.createElement('ul');
    list.className = 'invoice-list';
    entry.order.items.forEach((it) => {
      const li = document.createElement('li');
      const tag = it.category === 'normal' ? '' : ` [${it.category[0].toUpperCase()}]`;
      li.textContent = `${it.isPlaced ? '✓ ' : '− '}${it.name}${tag}`;
      if (it.isPlaced) li.classList.add('is-packed');
      list.appendChild(li);
    });

    btn.appendChild(head);
    btn.appendChild(list);
    btn.addEventListener('click', () => switchOrder(idx));
    dom.corkboard.appendChild(btn);
  });
}

function renderBoxStack() {
  const { order, box } = current();
  const allowed = new Set(getAllowedBoxIds(order));
  const inv = state.user.inventory?.boxes || {};
  const displayOrder = ['xlarge', 'large', 'medium', 'small'];
  if (allowed.has('pet_carrier')) displayOrder.unshift('pet_carrier');

  dom.boxStackList.innerHTML = '';
  displayOrder.forEach((id) => {
    const spec = BOX_MAP[id];
    if (!spec) return;
    const isAllowed = allowed.has(id);
    const qty = inv[id] ?? 0;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'box-stack-btn' + (spec.isPetCarrier ? ' is-pet' : '');
    if (box.id === id) btn.classList.add('is-active');
    btn.disabled = !isAllowed;
    btn.title = `${spec.name}: ${spec.width}×${spec.height} (max ${spec.maxWeight}kg, $${spec.cost})`;

    const title = document.createElement('div');
    title.className = 'box-stack-title';
    title.textContent = spec.name;

    const meta = document.createElement('div');
    meta.className = 'box-stack-meta';
    meta.textContent = `${spec.width}×${spec.height} · ${spec.maxWeight}kg · $${spec.cost}`;

    const tag = document.createElement('span');
    tag.className = 'box-qty-tag';
    tag.textContent = String(qty);

    btn.appendChild(title);
    btn.appendChild(meta);
    btn.appendChild(tag);
    btn.addEventListener('click', () => selectBox(id));
    dom.boxStackList.appendChild(btn);
  });
}

function buildProductElement(item, cellSize, placed) {
  const el = document.createElement('div');
  el.className = 'product-piece' + (placed ? ' is-placed' : '');
  el.dataset.instanceId = item.instanceId;
  if (state.selectedId === item.instanceId) el.classList.add('is-selected');
  if (item.isWrapped) el.classList.add('is-wrapped');
  if (item.isSealed) el.classList.add('is-sealed');

  const wPx = item.width * cellSize;
  const hPx = item.height * cellSize;
  el.style.width = `${wPx}px`;
  el.style.height = `${hPx}px`;

  if (placed) {
    el.style.left = `${item.x * cellSize}px`;
    el.style.top = `${item.y * cellSize}px`;
  }

  // Synchronized rotated SVG inside collision bounding box
  const rotator = document.createElement('div');
  rotator.className = 'product-svg-rotator';
  rotator.style.width = `${item.activeBaseWidth * cellSize}px`;
  rotator.style.height = `${item.activeBaseHeight * cellSize}px`;
  rotator.style.transform = `rotate(${item.rotation}deg)`;
  rotator.innerHTML = getProductSvg(item.catalogId, { isFolded: item.isFolded });
  el.appendChild(rotator);

  if (item.category !== 'normal') {
    const badge = document.createElement('span');
    badge.className = `piece-corner-tag cat-${item.category}`;
    const letter = { fragile: 'F', liquid: '↑', heavy: 'H', live_pet: 'P' }[item.category] || '!';
    badge.textContent = letter;
    el.appendChild(badge);
  }

  const dim = document.createElement('span');
  dim.className = 'piece-dim-tag';
  dim.textContent = `${item.width}×${item.height}`;
  el.appendChild(dim);

  el.title = `${item.name} · ${item.width}×${item.height} (A=${item.area}) · ${item.weight} kg · ${item.handlingReq}`;

  el.addEventListener('pointerdown', (e) => onItemPointerDown(e, item));
  if (item.foldable && !placed) {
    el.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      toggleFoldItem(item);
    });
  }
  return el;
}

function renderBox() {
  const { order, box } = current();
  state.cellSize = computeCellSize(box);
  const cs = state.cellSize;

  dom.boxWrapper.classList.toggle('is-closed', order.packaging.isClosed);
  dom.boxWrapper.classList.toggle('is-pet-carrier', box.isPetCarrier);
  dom.boxInterior.style.width = `${box.width * cs}px`;
  dom.boxInterior.style.height = `${box.height * cs}px`;

  // Filler layer (peanuts or boutique tissue)
  dom.boxFillerLayer.className = 'box-filler-layer';
  if (order.packaging.hasFiller) {
    dom.boxFillerLayer.classList.add('is-active');
    if (MODE === 'clothing') {
      dom.boxFillerLayer.classList.add(`tissue-${order.packaging.tissueColor || 'blush'}`);
    }
  }

  // Grid cells
  dom.boxGridLines.innerHTML = '';
  const showCoords = state.user.settings?.showGridCoords !== false;
  const selectedItem = order.items.find((i) => i.instanceId === state.selectedId);
  const highlightHeavy = selectedItem && selectedItem.category === 'heavy';
  const heavyMinY = Math.max(0, Math.ceil(box.height * 0.55) - (selectedItem ? selectedItem.height : 1));

  for (let y = 0; y < box.height; y++) {
    for (let x = 0; x < box.width; x++) {
      const cell = document.createElement('div');
      cell.className = 'box-grid-cell';
      cell.style.left = `${x * cs}px`;
      cell.style.top = `${y * cs}px`;
      cell.style.width = `${cs}px`;
      cell.style.height = `${cs}px`;
      if (highlightHeavy && y >= heavyMinY) {
        cell.classList.add('is-heavy-zone');
      }
      if (showCoords && cs >= 36) {
        cell.textContent = `${x},${y}`;
      }
      dom.boxGridLines.appendChild(cell);
    }
  }

  // Algorithm ghost overlay (when FFD or BFD selected)
  renderAlgoGhosts();

  // Placed items
  dom.placedItemsLayer.innerHTML = '';
  box.items.forEach((item) => {
    dom.placedItemsLayer.appendChild(buildProductElement(item, cs, true));
  });

  // Closed lid visuals
  dom.lidTape.classList.toggle('is-applied', order.packaging.isTaped);
  dom.lidTape.textContent = box.isPetCarrier ? 'LATCHED' : '';
  dom.lidLabel.classList.toggle('is-applied', order.packaging.hasLabel);
  dom.lidLabelCode.textContent = `#${order.orderCode}`;
  dom.lidLabelName.textContent = order.customerName.slice(0, 14);
  dom.lidApproved.classList.toggle('is-applied', order.packaging.hasApprovedStamp);

  dom.lidStamps.innerHTML = '';
  const allDefs = [...STAMP_DEFS[MODE], ...STAMP_DEFS.depot, ...STAMP_DEFS.clothing];
  order.packaging.stamps.forEach((sid) => {
    const def = allDefs.find((d) => d.id === sid) || STAMP_DEFS.depot[0];
    const mark = document.createElement('span');
    mark.className = 'applied-stamp-mark';
    mark.style.background = def.color;
    mark.title = def.label;
    mark.innerHTML = getStampIconSvg(sid, MODE);
    dom.lidStamps.appendChild(mark);
  });

  const missingSteps = [];
  if (!order.packaging.isTaped) missingSteps.push(box.isPetCarrier ? 'latch (tape)' : 'tape');
  if (!order.packaging.hasLabel) missingSteps.push('label');
  if (missingSteps.length === 0) {
    dom.lidHintText.textContent = 'Ready — click Send > to deliver';
  } else {
    dom.lidHintText.textContent = `Add ${missingSteps.join(' & ')} (click lid to reopen)`;
  }

  dom.btnToggleLid.textContent = order.packaging.isClosed
    ? (box.isPetCarrier ? 'Open Door' : 'Reopen Box')
    : (box.isPetCarrier ? 'Close Door' : 'Close Flaps');
}

function renderAlgoGhosts() {
  dom.boxGhostLayer.innerHTML = '';
  const { order, box } = current();
  if (state.previewAlgo === 'Manual' || order.packaging.isClosed) return;

  const algo = new PackingAlgorithm(state.previewAlgo);
  const res = algo.execute(order.items, box);
  const cs = state.cellSize;

  res.placements.forEach((p, idx) => {
    const g = document.createElement('div');
    g.className = 'algo-ghost-rect';
    g.style.left = `${p.x * cs + 2}px`;
    g.style.top = `${p.y * cs + 2}px`;
    g.style.width = `${p.width * cs - 4}px`;
    g.style.height = `${p.height * cs - 4}px`;
    g.textContent = `${state.previewAlgo} #${idx + 1}`;
    dom.boxGhostLayer.appendChild(g);
  });
}

function renderStagingAndTray() {
  const { order } = current();
  const unpacked = order.items.filter((i) => !i.isPlaced);
  dom.stagingCount.textContent = `${unpacked.length} left`;
  dom.stagingItems.innerHTML = '';

  const sc = getStagingCellSize();
  if (unpacked.length === 0) {
    const done = document.createElement('div');
    done.className = 'staging-empty';
    done.textContent = 'All items packed! Fold flaps, apply tape & label, then deliver.';
    dom.stagingItems.appendChild(done);
  } else {
    unpacked.forEach((item) => {
      dom.stagingItems.appendChild(buildProductElement(item, sc, false));
    });
  }

  dom.trayTitle.textContent = `Order #${order.orderCode} (${order.items.length - unpacked.length}/${order.items.length})`;
  dom.productTray.innerHTML = '';

  order.items.forEach((item) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'tray-card';
    if (state.selectedId === item.instanceId) card.classList.add('is-selected');
    if (item.isPlaced) card.classList.add('is-packed');

    const thumb = document.createElement('span');
    thumb.className = 'tray-thumb';
    thumb.innerHTML = getProductSvg(item.catalogId, { isFolded: item.isFolded });

    const info = document.createElement('span');
    info.className = 'tray-info';
    const name = document.createElement('div');
    name.className = 'tray-name';
    name.textContent = item.name + (item.isFolded ? ' (Folded)' : '');

    const catText = item.category === 'normal' ? 'Standard' : item.category.replace('_', ' ');
    const flags = [
      `${item.width}×${item.height}`,
      `${item.weight}kg`,
      catText.charAt(0).toUpperCase() + catText.slice(1),
    ];
    if (item.isWrapped) flags.push('Wrapped');
    if (item.isSealed) flags.push('Sealed');
    if (item.isPlaced) flags.push('Packed');

    const meta = document.createElement('div');
    meta.className = 'tray-meta';
    meta.textContent = flags.join(' · ');

    info.appendChild(name);
    info.appendChild(meta);
    card.appendChild(thumb);
    card.appendChild(info);

    card.addEventListener('click', () => {
      if (state.activeTool && ['bubble', 'leak', 'fold'].includes(state.activeTool)) {
        applyToolToItem(item, state.activeTool);
        return;
      }
      state.selectedId = item.instanceId;
      renderAll();
      if (!item.isPlaced && !order.packaging.isClosed) {
        showToast(`${item.name} selected — drag onto grid, tap a box cell, or press R to rotate.`, 'info', 1800);
      }
    });
    dom.productTray.appendChild(card);
  });
}

function renderMetrics() {
  const entry = current();
  const { order, box } = entry;
  const su = box.getSpaceUtilization();
  const waste = box.getWastedSpace();
  const weight = box.getTotalWeight();
  const cost = computeEstimatedMaterialCost(order, box);
  const validation = order.validate(box);
  const allPacked = box.items.length === order.items.length;

  dom.tabletBoxName.textContent = box.shortName || box.name;
  dom.tabletBoxDims.textContent = `${box.width}×${box.height}`;
  dom.metricSU.textContent = `${su.toFixed(1)}%`;
  dom.barSU.style.transform = `scaleX(${Math.min(1, su / 100)})`;
  dom.barSU.className = 'mini-bar-fill' + (su >= 70 ? ' is-good' : su >= 45 ? '' : ' is-warn');

  dom.metricWeight.textContent = `${weight.toFixed(1)} / ${box.maxWeight} kg`;
  dom.barWeight.style.transform = `scaleX(${Math.min(1, weight / Math.max(0.1, box.maxWeight))})`;
  dom.barWeight.className = 'mini-bar-fill' + (weight > box.maxWeight ? ' is-over' : weight > box.maxWeight * 0.85 ? ' is-warn' : ' is-good');

  dom.metricWaste.textContent = `${waste} u²`;
  dom.metricCost.textContent = `$${cost.toFixed(2)}`;

  if (validation.safetyIssues.length === 0 && allPacked) {
    dom.metricSafety.textContent = 'Handling Safe';
    dom.metricSafety.classList.remove('has-issues');
  } else if (validation.safetyIssues.length > 0) {
    dom.metricSafety.textContent = `${validation.safetyIssues.length} safety note(s)`;
    dom.metricSafety.title = validation.safetyIssues.join('\n');
    dom.metricSafety.classList.add('has-issues');
  } else {
    dom.metricSafety.textContent = `Pack ${order.items.length - box.items.length} more item(s)`;
    dom.metricSafety.classList.remove('has-issues');
  }

  // Conveyor 3 readiness LEDs (real gameplay state)
  dom.ledPacked.className = 'led-lamp ' + (allPacked ? 'on-green' : 'on-amber');
  dom.ledSafe.className = 'led-lamp ' + (validation.safetyIssues.length === 0 ? 'on-green' : 'on-red');
  const sealed = order.packaging.isTaped && order.packaging.hasLabel;
  dom.ledSeal.className = 'led-lamp ' + (sealed ? 'on-green' : '');

  dom.calDay.textContent = String(state.user.dayNumber);
  dom.cashBill.textContent = `$${state.user.currency}`;

  dom.btnDispatch.disabled = entry.completed || state.phase === 'SUBMITTING';
  dom.btnDeliverBottom.disabled = entry.completed || state.phase === 'SUBMITTING';
  dom.btnDeliverBottom.textContent = entry.completed ? 'Delivered' : 'Deliver Order';
}

function renderAll() {
  renderCustomerHeader();
  renderCorkboard();
  renderBoxStack();
  renderBox();
  renderStagingAndTray();
  renderToolbarState();
  renderMetrics();
  renderTimer();
}

// ---------- Actions ----------
function switchOrder(idx) {
  if (idx < 0 || idx >= state.queue.length || idx === state.activeIndex) return;
  state.activeIndex = idx;
  state.selectedId = null;
  state.activeTool = null;
  state.orderStartedAt = state.timeRemaining;
  const { order } = current();
  if (order.rarity === 'legendary') sound.legendary();
  else sound.boxSelect();
  renderAll();
}

function selectBox(boxId) {
  const entry = current();
  if (entry.completed) return;
  const spec = BOX_MAP[boxId];
  if (!spec) return;
  if (entry.box.id === boxId) return;

  if (entry.order.hasLivePet() && !spec.isPetCarrier) {
    sound.invalid();
    showToast('Live pets must stay in a ventilated Pet Carrier!', 'error');
    return;
  }

  entry.box.clear();
  entry.box = new PackingBox(spec);
  entry.order.packaging.isClosed = false;
  entry.order.packaging.isTaped = false;
  entry.order.packaging.hasLabel = false;
  entry.order.packaging.hasFiller = false;
  entry.order.packaging.hasApprovedStamp = false;
  entry.order.packaging.stamps = [];
  entry.algorithmUsed = 'Manual';
  sound.boxSelect();
  showToast(`Switched to ${spec.name} (${spec.width}×${spec.height}, max ${spec.maxWeight} kg)`);
  renderAll();
}

function applyToolToItem(item, tool) {
  const { order } = current();
  if (order.packaging.isClosed) {
    showToast('Reopen the box first to modify items inside.', 'error');
    return;
  }
  if (tool === 'bubble') {
    if (item.isWrapped) {
      showToast(`${item.name} is already wrapped in bubble wrap.`);
      return;
    }
    item.isWrapped = true;
    sound.bubblePop();
    showToast(`Wrapped ${item.name} in bubble wrap!`, 'success');
    renderAll();
  } else if (tool === 'leak') {
    if (item.category !== 'liquid') {
      showToast('Leakproof seals are only needed for liquid bottles and jars.');
      return;
    }
    if (item.isSealed) {
      showToast(`${item.name} is already leak-sealed.`);
      return;
    }
    item.isSealed = true;
    sound.bubblePop();
    showToast(`Sealed ${item.name} against leaks!`, 'success');
    renderAll();
  } else if (tool === 'fold') {
    toggleFoldItem(item);
  }
}

function toggleFoldItem(item) {
  const { box, order } = current();
  if (!item.foldable) {
    showToast(`${item.name} cannot be folded.`);
    return;
  }
  if (order.packaging.isClosed) return;
  const wasPlaced = item.isPlaced;
  const oldX = item.x;
  const oldY = item.y;
  if (wasPlaced) box.removeItem(item.instanceId);

  item.toggleFold();
  sound.fold();

  if (wasPlaced) {
    const attempt = box.placeItem(item, oldX, oldY, { hasLivePetInOrder: order.hasLivePet() });
    if (!attempt.placed) {
      showToast(`${item.name} returned to mat after unfolding (${item.width}×${item.height}).`);
    }
  } else {
    showToast(`${item.name} ${item.isFolded ? 'folded' : 'unfolded'} → ${item.width}×${item.height}`, 'success');
  }
  renderAll();
}

function rotateSelected() {
  const { order, box } = current();
  if (order.packaging.isClosed) return;
  if (state.drag && state.drag.started) {
    const item = state.drag.item;
    if (!item.canRotate()) {
      sound.invalid();
      showToast(`${item.name} cannot be rotated (${item.rotationRule}).`, 'error');
      return;
    }
    item.rotate90();
    const cs = state.cellSize;
    state.drag.el.style.width = `${item.width * cs}px`;
    state.drag.el.style.height = `${item.height * cs}px`;
    const rot = state.drag.el.querySelector('.product-svg-rotator');
    if (rot) rot.style.transform = `rotate(${item.rotation}deg)`;
    const dim = state.drag.el.querySelector('.piece-dim-tag');
    if (dim) dim.textContent = `${item.width}×${item.height}`;
    state.drag.offsetX = (item.width * cs) / 2;
    state.drag.offsetY = (item.height * cs) / 2;
    sound.rotate();
    return;
  }
  if (!state.selectedId) {
    showToast('Select an item first, then press R to rotate 90°.');
    return;
  }
  const item = order.items.find((i) => i.instanceId === state.selectedId);
  if (!item) return;

  if (!item.canRotate()) {
    sound.invalid();
    showToast(`${item.name} cannot be rotated (${item.rotationRule}).`, 'error');
    return;
  }

  const prevRot = item.rotation;
  const wasPlaced = item.isPlaced;
  const oldX = item.x;
  const oldY = item.y;

  item.rotate90();
  if (wasPlaced) {
    box.removeItem(item.instanceId);
    // Try original cell or gentle nudge inward from right/bottom wall
    const candidates = [
      [oldX, oldY],
      [Math.max(0, box.width - item.width), oldY],
      [oldX, Math.max(0, box.height - item.height)],
      [Math.max(0, box.width - item.width), Math.max(0, box.height - item.height)],
    ];
    let fitted = false;
    for (const [cx, cy] of candidates) {
      if (box.placeItem(item, cx, cy, { hasLivePetInOrder: order.hasLivePet() }).placed) {
        fitted = true;
        break;
      }
    }
    if (!fitted) {
      item.rotation = prevRot;
      box.placeItem(item, oldX, oldY, { hasLivePetInOrder: order.hasLivePet() });
      sound.invalid();
      showToast('Not enough room to rotate there — move it first.', 'error');
      return;
    }
  }
  sound.rotate();
  renderAll();
}

function applyFiller() {
  const { order } = current();
  if (order.packaging.isClosed) {
    showToast('Reopen the box to add protective filler.', 'error');
    return;
  }
  order.packaging.hasFiller = !order.packaging.hasFiller;
  sound.filler();
  showToast(
    order.packaging.hasFiller
      ? (MODE === 'clothing' ? 'Added pastel tissue paper lining!' : 'Filled box with packing peanuts!')
      : 'Removed protective filler.',
    'success'
  );
  renderAll();
}

function toggleLid() {
  const { order, box } = current();
  if (order.packaging.isClosed) {
    order.packaging.isClosed = false;
    order.packaging.isTaped = false;
    sound.fold();
    showToast('Box reopened — adjust items or wrapping freely.');
    renderAll();
    return;
  }
  if (box.items.length < order.items.length) {
    sound.invalid();
    showToast(`Pack the remaining ${order.items.length - box.items.length} item(s) before closing!`, 'error');
    return;
  }
  order.packaging.isClosed = true;
  sound.fold();
  showToast(box.isPetCarrier ? 'Carrier door closed — click Tape to latch!' : 'Flaps folded — apply tape & shipping label!');
  renderAll();
}

function applyTape() {
  const { order, box } = current();
  if (box.items.length < order.items.length) {
    sound.invalid();
    showToast(`Pack all items before taping (${order.items.length - box.items.length} left).`, 'error');
    return;
  }
  order.packaging.isClosed = true;
  order.packaging.isTaped = true;
  state.activeTool = null;
  sound.tape();
  showToast(box.isPetCarrier ? 'Pet Carrier latched securely!' : 'Packing tape applied!', 'success');
  renderAll();
}

function applyLabel() {
  const { order } = current();
  if (!order.packaging.isClosed) {
    sound.invalid();
    showToast('Close the box flaps before sticking on the shipping label.', 'error');
    return;
  }
  order.packaging.hasLabel = true;
  state.activeTool = null;
  sound.stamp();
  showToast(`Applied shipping label #${order.orderCode}!`, 'success');
  renderAll();
}

function applyApprovedStamp() {
  const { order } = current();
  if (!order.packaging.isClosed) {
    sound.invalid();
    showToast('Close the box before applying the Approved stamp.', 'error');
    return;
  }
  order.packaging.hasApprovedStamp = true;
  state.activeTool = null;
  sound.stamp();
  showToast('Stamped APPROVED!', 'success');
  renderAll();
}

function handleStampClick(def) {
  const { order } = current();
  if (order.packaging.isClosed) {
    if (!order.packaging.stamps.includes(def.id)) {
      order.packaging.stamps.push(def.id);
      sound.stamp();
      showToast(`Applied ${def.label} stamp!`, 'success');
    } else {
      showToast(`${def.label} stamp is already on this box.`);
    }
    state.activeTool = null;
    renderAll();
    return;
  }
  setActiveTool(`stamp:${def.id}`);
}

function recycleBox() {
  const entry = current();
  if (entry.completed) return;
  entry.box.clear();
  entry.order.packaging = {
    isClosed: false,
    isTaped: false,
    hasLabel: false,
    hasFiller: false,
    hasApprovedStamp: false,
    tissueColor: entry.order.packaging.tissueColor || 'blush',
    stamps: [],
  };
  entry.algorithmUsed = 'Manual';
  state.selectedId = null;
  sound.fold();
  showToast('Unpacked box — all items returned to the cutting mat.');
  renderAll();
}

// ---------- Pointer Drag & Drop ----------
function onItemPointerDown(e, item) {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  const entry = current();
  if (entry.completed || entry.order.packaging.isClosed) return;

  if (state.activeTool && ['bubble', 'leak', 'fold'].includes(state.activeTool)) {
    e.preventDefault();
    e.stopPropagation();
    applyToolToItem(item, state.activeTool);
    return;
  }

  e.preventDefault();
  e.stopPropagation();

  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  state.selectedId = item.instanceId;

  state.drag = {
    item,
    el,
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    offsetX: e.clientX - rect.left,
    offsetY: e.clientY - rect.top,
    started: false,
    wasPlaced: item.isPlaced,
    originX: item.x,
    originY: item.y,
    hoverGrid: null,
  };

  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
}

function onPointerMove(e) {
  const d = state.drag;
  if (!d) return;
  const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);

  if (!d.started && dist > 5) {
    d.started = true;
    const { box } = current();
    if (d.wasPlaced) {
      box.removeItem(d.item.instanceId);
    }
    sound.pickup();
    // Scale dragged element to match box grid cell size for true 1:1 snapping feel
    const cs = state.cellSize;
    d.el.style.width = `${d.item.width * cs}px`;
    d.el.style.height = `${d.item.height * cs}px`;
    const rot = d.el.querySelector('.product-svg-rotator');
    if (rot) {
      rot.style.width = `${d.item.activeBaseWidth * cs}px`;
      rot.style.height = `${d.item.activeBaseHeight * cs}px`;
    }
    d.offsetX = (d.item.width * cs) / 2;
    d.offsetY = (d.item.height * cs) / 2;
    d.el.classList.add('is-dragging');
    document.body.appendChild(d.el);
  }

  if (!d.started) return;

  const left = e.clientX - d.offsetX;
  const top = e.clientY - d.offsetY;
  d.el.style.left = `${left}px`;
  d.el.style.top = `${top}px`;

  // Compute grid snap inside #boxInterior
  const boxRect = dom.boxInterior.getBoundingClientRect();
  const cs = state.cellSize;
  const overBox =
    e.clientX >= boxRect.left - cs * 0.5 &&
    e.clientX <= boxRect.right + cs * 0.5 &&
    e.clientY >= boxRect.top - cs * 0.5 &&
    e.clientY <= boxRect.bottom + cs * 0.5;

  if (overBox) {
    const gx = Math.round((left - boxRect.left) / cs);
    const gy = Math.round((top - boxRect.top) / cs);
    const { order, box } = current();
    const check = box.canPlace(d.item, gx, gy, { hasLivePetInOrder: order.hasLivePet() });
    d.hoverGrid = { gx, gy, check };

    dom.dropPreview.style.left = `${gx * cs}px`;
    dom.dropPreview.style.top = `${gy * cs}px`;
    dom.dropPreview.style.width = `${d.item.width * cs}px`;
    dom.dropPreview.style.height = `${d.item.height * cs}px`;
    dom.dropPreview.classList.add('is-visible');
    dom.dropPreview.classList.toggle('is-invalid', !check.valid);
    if (check.valid) {
      dom.dropPreviewTag.textContent = check.warnings[0] ? 'Note' : `(${gx},${gy})`;
    } else {
      dom.dropPreviewTag.textContent = check.errors[0] || 'Invalid';
    }
  } else {
    d.hoverGrid = null;
    dom.dropPreview.classList.remove('is-visible');
  }
}

function onPointerUp() {
  const d = state.drag;
  if (!d) return;
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerup', onPointerUp);
  window.removeEventListener('pointercancel', onPointerUp);
  dom.dropPreview.classList.remove('is-visible');

  const entry = current();
  if (d.started) {
    d.el.remove();
    if (d.hoverGrid) {
      const { gx, gy, check } = d.hoverGrid;
      if (check.valid) {
        entry.box.placeItem(d.item, gx, gy, { hasLivePetInOrder: entry.order.hasLivePet() });
        entry.algorithmUsed = 'Manual';
        sound.place();
        if (check.warnings.length && state.user.settings?.showCollisionHints !== false) {
          showToast(check.warnings[0], 'info', 2200);
        }
      } else {
        sound.invalid();
        showToast(check.errors[0] || 'Cannot place there', 'error');
        if (d.wasPlaced) {
          entry.box.placeItem(d.item, d.originX, d.originY, { hasLivePetInOrder: entry.order.hasLivePet() });
        }
      }
    } else {
      // Dropped back on staging mat
      d.item.clearPosition();
      sound.fold();
    }
  }

  state.drag = null;
  renderAll();
}

// Tap-to-place on box interior (great for touch & mobile!)
dom.boxInterior.addEventListener('click', (e) => {
  const entry = current();
  if (entry.completed || entry.order.packaging.isClosed) return;
  if (state.drag?.started || !state.selectedId) return;
  if (e.target.closest('.product-piece')) return;

  const item = entry.order.items.find((i) => i.instanceId === state.selectedId);
  if (!item) return;

  const rect = dom.boxInterior.getBoundingClientRect();
  const cs = state.cellSize;
  const gx = Math.floor((e.clientX - rect.left) / cs);
  const gy = Math.floor((e.clientY - rect.top) / cs);

  const attempt = entry.box.placeItem(item, gx, gy, { hasLivePetInOrder: entry.order.hasLivePet() });
  if (attempt.placed) {
    entry.algorithmUsed = 'Manual';
    sound.place();
    if (attempt.warnings.length) showToast(attempt.warnings[0], 'info');
  } else {
    sound.invalid();
    showToast(attempt.errors[0] || 'Cannot place item there', 'error');
  }
  renderAll();
});

// ---------- Algorithm Comparison & Auto-Arrange ----------
function applyAlgorithmLayout(algoName) {
  const entry = current();
  if (entry.completed) return;
  if (entry.order.packaging.isClosed) {
    entry.order.packaging.isClosed = false;
    entry.order.packaging.isTaped = false;
  }

  const algo = new PackingAlgorithm(algoName);
  const res = algo.execute(entry.order.items, entry.box);
  entry.box.clear();

  res.placements.forEach((p) => {
    const inst = entry.order.items.find((i) => i.instanceId === p.instanceId);
    if (inst) {
      inst.rotation = inst.canRotate() ? p.rotation : 0;
      entry.box.placeItem(inst, p.x, p.y, { hasLivePetInOrder: entry.order.hasLivePet() });
    }
  });

  entry.algorithmUsed = algoName;
  state.previewAlgo = algoName;
  document.querySelectorAll('.algo-seg-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.algo === algoName);
  });
  dom.compareModal.classList.remove('is-open');

  if (res.feasible) {
    sound.place();
    showToast(`Applied ${algoName}: SU ${res.spaceUtilization}% (wasted ${res.wastedSpace} u²). Remember to wrap & seal!`, 'success', 3200);
  } else {
    sound.invalid();
    showToast(`${algoName}: ${res.unplaced.length} item(s) could not fit — try a larger box!`, 'error', 3400);
  }
  renderAll();
}

async function openCompareModal() {
  const { order, box } = current();
  dom.compareBody.textContent = 'Running FFD and BFD on the server...';
  dom.compareModal.classList.add('is-open');

  try {
    const res = await fetch('/api/pack/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        boxId: box.id,
        items: order.items.map((i) => i.toJSON()),
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Comparison failed');
    renderCompareContent(json.comparison);
  } catch {
    // Offline fallback using exact same local OOP PackingAlgorithm
    const algo = new PackingAlgorithm('BFD');
    renderCompareContent(algo.compare(order.items, box, BOOT.boxes));
  }
}

function renderCompareContent(comp) {
  dom.compareBody.innerHTML = '';

  const intro = document.createElement('p');
  intro.style.margin = '0 0 12px';
  intro.style.fontSize = '0.9rem';
  intro.style.color = 'var(--muted)';
  intro.textContent = `Comparing layouts inside ${comp.selectedBox.name} (${comp.selectedBox.width}×${comp.selectedBox.height} = ${comp.selectedBox.area} u², max ${comp.selectedBox.maxWeight} kg).`;
  dom.compareBody.appendChild(intro);

  if (comp.smallestHeuristicBox) {
    const sb = comp.smallestHeuristicBox;
    const rec = document.createElement('div');
    rec.className = 'formula-box';
    rec.style.marginBottom = '14px';
    rec.textContent = `Smallest feasible box found by heuristic (${sb.foundBy}): ${sb.name} (${sb.width}×${sb.height}, $${sb.cost}) — ${sb.spaceUtilization}% SU.`;
    dom.compareBody.appendChild(rec);
  }

  const rows = [
    { name: 'Manual (Current)', d: comp.manual },
    { name: 'First Fit Decreasing (FFD)', d: comp.ffd },
    { name: 'Best Fit Decreasing (BFD)', d: comp.bfd },
  ];

  const wrap = document.createElement('div');
  wrap.className = 'data-table-wrap';
  const table = document.createElement('table');
  table.className = 'data-table';
  table.innerHTML = '<thead><tr><th>Strategy</th><th>Feasible</th><th>SU %</th><th>Wasted</th><th>Boxes</th><th>Cost</th><th>Optimality</th></tr></thead>';
  const tbody = document.createElement('tbody');
  rows.forEach(({ name, d }) => {
    const tr = document.createElement('tr');
    const cells = [
      name,
      d.feasible ? 'Feasible' : `No (${(d.unplaced || []).length} left)`,
      `${d.spaceUtilization}%`,
      `${d.wastedSpace} u²`,
      String(d.boxesUsed),
      `$${Number(d.materialCost).toFixed(2)}`,
      d.isProvenOptimal ? 'Proven (100%)' : 'Heuristic',
    ];
    cells.forEach((txt, i) => {
      const td = document.createElement('td');
      if (i === 0) td.style.fontWeight = '700';
      if (i === 1) td.className = d.feasible ? 'status-text-ok' : 'status-text-bad';
      if (i >= 2 && i <= 5) td.className = 'mono';
      td.textContent = txt;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  dom.compareBody.appendChild(wrap);

  const formula = document.createElement('div');
  formula.className = 'formula-box';
  formula.style.margin = '14px 0';
  formula.style.fontSize = '0.78rem';
  formula.textContent = `BFD Scoring: ${BFD_SCORING_FORMULA}`;
  dom.compareBody.appendChild(formula);

  const note = document.createElement('p');
  note.style.fontSize = '0.8rem';
  note.style.color = 'var(--muted)';
  note.style.margin = '0 0 16px';
  note.textContent = comp.note;
  dom.compareBody.appendChild(note);

  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '10px';
  actions.style.flexWrap = 'wrap';

  ['FFD', 'BFD'].forEach((name) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm ' + (name === 'BFD' ? 'btn-primary' : '');
    btn.textContent = `Apply ${name} Layout`;
    btn.addEventListener('click', () => applyAlgorithmLayout(name));
    actions.appendChild(btn);
  });

  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'btn btn-sm btn-ghost';
  clearBtn.textContent = 'Hide Ghost Guides';
  clearBtn.addEventListener('click', () => {
    state.previewAlgo = 'Manual';
    document.querySelectorAll('.algo-seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.algo === 'Manual'));
    renderAlgoGhosts();
    dom.compareModal.classList.remove('is-open');
  });
  actions.appendChild(clearBtn);
  dom.compareBody.appendChild(actions);
}

// ---------- Dispatch & Save to Sequelize ----------
async function dispatchCurrentOrder() {
  const entry = current();
  if (entry.completed || state.phase === 'SUBMITTING') return;
  const { order, box } = entry;
  const validation = order.validate(box);

  if (!validation.canDeliver) {
    sound.invalid();
    showToast(validation.blocking[0], 'error', 2800);
    return;
  }

  state.phase = 'SUBMITTING';
  dom.conveyorZone.classList.add('is-running');
  renderMetrics();

  const elapsed = Math.max(5, Math.round(state.orderStartedAt - state.timeRemaining) || Math.round(state.timeLimit - state.timeRemaining));

  try {
    const res = await fetch('/api/pack/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dbOrderId: order.dbId,
        orderCode: order.orderCode,
        customerName: order.customerName,
        rarity: order.rarity,
        gameMode: order.gameMode,
        levelNumber: order.levelNumber,
        boxId: box.id,
        timeLimit: order.timeLimit,
        completionTime: elapsed,
        requireStamp: order.requireStamp,
        requireFiller: order.requireFiller,
        notes: order.notes,
        algorithmUsed: entry.algorithmUsed,
        packaging: order.packaging,
        items: order.items.map((i) => i.toJSON()),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error((json.details && json.details[0]) || json.error || 'Dispatch failed');
    }

    entry.completed = true;
    entry.resultId = json.orderId;
    state.user = json.user;

    if (order.rarity === 'legendary') sound.legendary();
    else sound.success(json.score.starRating);

    const remainingIdx = state.queue.findIndex((q) => !q.completed);
    state.phase = remainingIdx === -1 ? 'SHIFT_DONE' : 'PAUSED';
    renderAll();
    showDispatchModal(json, remainingIdx);
  } catch (err) {
    state.phase = 'PLAYING';
    sound.invalid();
    showToast(err.message || 'Could not dispatch order.', 'error', 3200);
    renderMetrics();
  } finally {
    setTimeout(() => dom.conveyorZone.classList.remove('is-running'), 1200);
  }
}

function showDispatchModal(payload, nextPendingIdx) {
  const { score, validation, orderId, reportFile } = payload;
  const { order } = current();
  dom.dispatchBody.innerHTML = '';

  const stars = document.createElement('div');
  stars.className = 'star-row stars-lg';
  stars.style.justifyContent = 'center';
  for (let s = 1; s <= 3; s++) {
    const sp = document.createElement('span');
    sp.className = s <= score.starRating ? 'star-on' : 'star-off';
    sp.textContent = '★';
    stars.appendChild(sp);
  }
  dom.dispatchBody.appendChild(stars);

  const title = document.createElement('h2');
  title.id = 'dispatchTitle';
  title.style.fontFamily = 'var(--font-display)';
  title.style.margin = '8px 0 4px';
  title.textContent = order.rarity === 'legendary'
    ? `Legendary Order #${order.orderCode} Shipped!`
    : `Order #${order.orderCode} Delivered!`;
  dom.dispatchBody.appendChild(title);

  const sub = document.createElement('p');
  sub.style.color = 'var(--muted)';
  sub.style.margin = '0 0 16px';
  sub.textContent = `Score ${score.performanceScore}/100 · Net +$${score.totalEarnings} (Efficiency bonus +$${score.efficiencyBonus}) · +${score.xpEarned} XP`;
  dom.dispatchBody.appendChild(sub);

  if (validation.safetyIssues.length > 0) {
    const warn = document.createElement('div');
    warn.style.background = '#fef2f2';
    warn.style.border = '1.5px solid #fca5a5';
    warn.style.borderRadius = '8px';
    warn.style.padding = '10px 12px';
    warn.style.marginBottom = '16px';
    warn.style.textAlign = 'left';
    warn.style.fontSize = '0.84rem';
    warn.style.color = '#991b1b';
    warn.textContent = `Safety deductions: ${validation.safetyIssues.join(' · ')}`;
    dom.dispatchBody.appendChild(warn);
  } else if (score.usedSmallestBox) {
    const good = document.createElement('div');
    good.style.background = '#dcfce7';
    good.style.border = '1.5px solid #86efac';
    good.style.borderRadius = '8px';
    good.style.padding = '8px 12px';
    good.style.marginBottom = '16px';
    good.style.fontSize = '0.84rem';
    good.style.color = '#166534';
    good.style.fontWeight = '700';
    good.textContent = 'Smaller Box, Bigger Pay bonus earned — safe & compact!';
    dom.dispatchBody.appendChild(good);
  }

  if (reportFile) {
    const rf = document.createElement('p');
    rf.className = 'mono';
    rf.style.fontSize = '0.72rem';
    rf.style.color = 'var(--muted)';
    rf.style.margin = '0 0 16px';
    rf.textContent = `Report saved: reports/${reportFile}`;
    dom.dispatchBody.appendChild(rf);
  }

  const btns = document.createElement('div');
  btns.style.display = 'flex';
  btns.style.justifyContent = 'center';
  btns.style.gap = '10px';
  btns.style.flexWrap = 'wrap';

  if (nextPendingIdx !== -1) {
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn btn-primary';
    nextBtn.textContent = `Pack Next (#${state.queue[nextPendingIdx].order.orderCode})`;
    nextBtn.addEventListener('click', () => {
      dom.dispatchModal.classList.remove('is-open');
      state.phase = 'PLAYING';
      switchOrder(nextPendingIdx);
    });
    btns.appendChild(nextBtn);
  } else {
    const repLink = document.createElement('a');
    repLink.href = `/results/${orderId}`;
    repLink.className = 'btn btn-primary';
    repLink.textContent = 'View Full Report & Math';
    btns.appendChild(repLink);
  }

  const homeLink = document.createElement('a');
  homeLink.href = '/';
  homeLink.className = 'btn';
  homeLink.textContent = 'Home';
  btns.appendChild(homeLink);

  dom.dispatchBody.appendChild(btns);
  dom.dispatchModal.classList.add('is-open');
}

// ---------- Timer ----------
function startTimer() {
  clearInterval(state.timerHandle);
  state.orderStartedAt = state.timeRemaining;
  state.timerHandle = setInterval(() => {
    if (state.phase !== 'PLAYING') return;
    if (state.timeRemaining > 0) {
      state.timeRemaining -= 1;
      renderTimer();
      if (state.timeRemaining === 20) {
        showToast('20 seconds left on the shift clock!', 'error', 2400);
      }
      if (state.timeRemaining === 0) {
        showToast('Time expired — finish dispatching for base pay!', 'error', 3500);
      }
    }
  }, 1000);
}

// ---------- Event Listeners ----------
document.getElementById('toolFiller').addEventListener('click', applyFiller);
document.getElementById('toolTape').addEventListener('click', applyTape);
document.getElementById('toolLabel').addEventListener('click', applyLabel);
dom.btnPrinter.addEventListener('click', applyLabel);
document.getElementById('toolApproved').addEventListener('click', applyApprovedStamp);
document.getElementById('toolBubble').addEventListener('click', () => setActiveTool('bubble'));
document.getElementById('toolSecondary').addEventListener('click', () => setActiveTool(MODE === 'clothing' ? 'fold' : 'leak'));

dom.boxLidOverlay.addEventListener('click', () => {
  if (state.activeTool === 'tape') return applyTape();
  if (state.activeTool === 'label') return applyLabel();
  if (state.activeTool === 'approved') return applyApprovedStamp();
  if (state.activeTool && state.activeTool.startsWith('stamp:')) {
    const id = state.activeTool.slice(6);
    const def = STAMP_DEFS[MODE].find((s) => s.id === id) || STAMP_DEFS.depot[0];
    return handleStampClick(def);
  }
  toggleLid();
});

document.querySelectorAll('[data-action="toggle-lid"]').forEach((flap) => {
  flap.addEventListener('click', toggleLid);
});

dom.btnRotate.addEventListener('click', rotateSelected);
if (dom.btnFoldSelected) {
  dom.btnFoldSelected.addEventListener('click', () => {
    const item = current().order.items.find((i) => i.instanceId === state.selectedId);
    if (!item) return showToast('Select a garment first to fold it.');
    toggleFoldItem(item);
  });
}

document.querySelectorAll('[data-tissue]').forEach((sw) => {
  sw.addEventListener('click', () => {
    current().order.packaging.tissueColor = sw.dataset.tissue;
    document.querySelectorAll('[data-tissue]').forEach((b) => b.classList.toggle('is-active', b === sw));
    if (!current().order.packaging.hasFiller) {
      current().order.packaging.hasFiller = true;
      sound.filler();
    }
    renderBox();
    renderMetrics();
  });
});

dom.btnToggleLid.addEventListener('click', toggleLid);
dom.btnRecycle.addEventListener('click', recycleBox);
dom.btnDispatch.addEventListener('click', dispatchCurrentOrder);
dom.btnDeliverBottom.addEventListener('click', dispatchCurrentOrder);

dom.btnPrevOrder.addEventListener('click', () => {
  const prev = (state.activeIndex - 1 + state.queue.length) % state.queue.length;
  switchOrder(prev);
});
dom.btnNextOrder.addEventListener('click', () => {
  const next = (state.activeIndex + 1) % state.queue.length;
  switchOrder(next);
});

dom.btnPause.addEventListener('click', () => {
  state.phase = 'PAUSED';
  dom.pauseModal.classList.add('is-open');
});
dom.btnResume.addEventListener('click', () => {
  dom.pauseModal.classList.remove('is-open');
  state.phase = 'PLAYING';
});

document.querySelectorAll('.algo-seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.previewAlgo = btn.dataset.algo;
    document.querySelectorAll('.algo-seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderAlgoGhosts();
    if (state.previewAlgo !== 'Manual') {
      showToast(`Showing ${state.previewAlgo} ghost guide. Click Compare Algorithms to apply.`, 'info', 2400);
    }
  });
});

dom.btnCompareMath.addEventListener('click', openCompareModal);
dom.btnCloseCompare.addEventListener('click', () => dom.compareModal.classList.remove('is-open'));
dom.compareModal.addEventListener('click', (e) => {
  if (e.target === dom.compareModal) dom.compareModal.classList.remove('is-open');
});

window.addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea, select')) return;
  if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    rotateSelected();
  } else if (e.key === 'f' || e.key === 'F') {
    const item = current().order.items.find((i) => i.instanceId === state.selectedId);
    if (item && item.foldable) {
      e.preventDefault();
      toggleFoldItem(item);
    }
  } else if (e.key === 'Escape') {
    state.activeTool = null;
    dom.compareModal.classList.remove('is-open');
    if (state.phase === 'PAUSED' && dom.pauseModal.classList.contains('is-open')) {
      dom.pauseModal.classList.remove('is-open');
      state.phase = 'PLAYING';
    }
    renderToolbarState();
  }
});

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => renderAll(), 120);
});

// ---------- Boot ----------
initQueue();
renderAll();
startTimer();
