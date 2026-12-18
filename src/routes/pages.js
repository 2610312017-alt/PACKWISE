import { Router } from 'express';
import * as pages from '../controllers/pageController.js';

const router = Router();

router.get('/', pages.renderHome);
router.get('/play', pages.renderGame);
router.get('/clothing', pages.renderGame);
router.get('/results', pages.renderResults);
router.get('/results/:id', pages.renderResults);
router.get('/warehouse', pages.renderWarehouse);
router.get('/upgrades', pages.renderUpgrades);
router.get('/statistics', pages.renderStatistics);
router.get('/settings', pages.renderSettings);

export default router;
