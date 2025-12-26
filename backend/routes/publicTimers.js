import express from 'express';
import Timer from '../models/Timer.js';
import TimerAnalytics from '../models/TimerAnalytics.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { shop, productId, collectionId } = req.query;

    if (!shop) {
      return res.status(400).json({ error: 'Shop parameter is required' });
    }

    const allTimers = await Timer.find({
      shop: shop,
      isActive: true
    });

    const now = new Date();
    const activeTimers = [];

    for (const timer of allTimers) {
      let isCurrentlyActive = false;

      if (timer.type === 'fixed') {
        const startDate = timer.startDate;
        const endDate = timer.endDate;

        if (startDate && endDate) {
          isCurrentlyActive = now >= startDate && now <= endDate;
        } else if (endDate) {
          isCurrentlyActive = now <= endDate;
        }
      } else if (timer.type === 'evergreen') {
        isCurrentlyActive = true;
      }

      if (!isCurrentlyActive) continue;

      if (timer.targetType === 'all') {
        activeTimers.push(timer);
      } else if (timer.targetType === 'products' && productId) {
        if (timer.productIds.includes(productId)) {
          activeTimers.push(timer);
        }
      } else if (timer.targetType === 'collections' && collectionId) {
        if (timer.collectionIds.includes(collectionId)) {
          activeTimers.push(timer);
        }
      }
    }

    for (const timer of activeTimers) {
      await Timer.findByIdAndUpdate(timer._id, {
        $inc: { impressions: 1 }
      });

      await TimerAnalytics.create({
        timerId: timer._id,
        shop: shop,
        productId: productId || null
      });
    }

    const formattedTimers = activeTimers.map(timer => ({
      id: timer._id.toString(),
      shop: timer.shop,
      name: timer.name,
      type: timer.type,
      startDate: timer.startDate?.toISOString() || null,
      endDate: timer.endDate?.toISOString() || null,
      duration: timer.duration,
      targetType: timer.targetType,
      productIds: timer.productIds,
      collectionIds: timer.collectionIds,
      backgroundColor: timer.backgroundColor,
      textColor: timer.textColor,
      position: timer.position,
      message: timer.message,
      isActive: timer.isActive,
      impressions: timer.impressions,
      createdAt: timer.createdAt.toISOString(),
      updatedAt: timer.updatedAt.toISOString()
    }));

    res.set({
      'Cache-Control': 'public, max-age=300',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });

    res.json({ timers: formattedTimers });
  } catch (error) {
    console.error('Error fetching public timers:', error);
    res.status(500).json({
      error: 'Failed to fetch timers',
      details: error.message
    });
  }
});

router.options('/', (req, res) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.sendStatus(200);
});

export default router;
