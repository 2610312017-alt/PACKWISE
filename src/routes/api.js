import { Router } from 'express';
import * as api from '../controllers/apiController.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

router.get('/user', api.getUser);
router.put('/user', api.updateUser);
router.post('/user/reset', api.resetProgress);

// Full CRUD for Orders (and nested Products)
router.get('/orders', api.listOrders);
router.get('/orders/:id', api.getOrderById);
router.post('/orders', api.createOrder);
router.put('/orders/:id', api.updateOrder);
router.delete('/orders/:id', api.deleteOrder);

// 2D-BPP packing evaluation & order dispatch
router.post('/pack/compare', api.comparePacking);
router.post('/pack/complete', api.completeOrder);

// Warehouse shop & upgrades
router.post('/shop/buy', api.buySupply);
router.post('/upgrades/buy', api.buyUpgrade);

// Stats, async config & fs/promises reports
router.get('/stats', api.getStats);
router.get('/config', api.getConfig);
router.put('/config', api.updateConfig);
router.get('/reports', api.getReports);
router.post('/reports/export', api.triggerExport);
router.get('/reports/:filename', api.downloadReport);

export default router;
