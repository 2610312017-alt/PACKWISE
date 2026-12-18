import { models } from '../models/index.js';

export async function computeStatistics(targetModels = models) {
  const completedOrders = await targetModels.Order.findAll({
    where: { orderStatus: 'completed' },
    include: [
      { model: targetModels.Product, as: 'products' },
      { model: targetModels.PackingResult, as: 'packingResult' },
    ],
    order: [['createdAt', 'DESC']],
  });

  const totalOrders = completedOrders.length;
  let totalEarnings = 0;
  let sumSU = 0;
  let bestScore = 0;
  let totalWastedSpace = 0;
  let sumTime = 0;
  let unsafeOrders = 0;
  const productFreq = new Map();
  const levelBestStars = {};
  const clothingBestStars = {};

  for (const ord of completedOrders) {
    totalEarnings += Number(ord.totalEarnings) || 0;
    sumTime += Number(ord.completionTime) || 0;
    const res = ord.packingResult;
    if (res) {
      sumSU += Number(res.spaceUtilization) || 0;
      totalWastedSpace += Number(res.wastedSpace) || 0;
      if (res.performanceScore > bestScore) bestScore = res.performanceScore;
      if (!res.isSafe) unsafeOrders += 1;

      const map = ord.gameMode === 'clothing' ? clothingBestStars : levelBestStars;
      const prev = map[ord.levelNumber] || 0;
      if (res.starRating > prev) map[ord.levelNumber] = res.starRating;
    }
    for (const prod of ord.products || []) {
      const key = prod.catalogId || prod.name;
      const entry = productFreq.get(key) || { catalogId: prod.catalogId, name: prod.name, count: 0 };
      entry.count += 1;
      productFreq.set(key, entry);
    }
  }

  const topProducts = [...productFreq.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return {
    totalOrders,
    totalEarnings,
    avgSpaceUtilization: totalOrders > 0 ? Number((sumSU / totalOrders).toFixed(1)) : 0,
    bestScore,
    totalWastedSpace,
    avgCompletionTime: totalOrders > 0 ? Math.round(sumTime / totalOrders) : 0,
    unsafeOrders,
    safeRate: totalOrders > 0 ? Number((((totalOrders - unsafeOrders) / totalOrders) * 100).toFixed(1)) : 100,
    topProducts,
    levelBestStars,
    clothingBestStars,
    recentOrders: completedOrders.slice(0, 25),
  };
}
