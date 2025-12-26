import express from 'express';
import Timer from '../models/Timer.js';
import TimerAnalytics from '../models/TimerAnalytics.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/timers - List all timers for the shop
router.get('/', authenticateAdmin, async (req, res) => {
  try {
    const timers = await Timer.find({ shop: req.shop })
      .sort({ createdAt: -1 });

    res.json({ timers });
  } catch (error) {
    console.error('Error fetching timers:', error);
    res.status(500).json({ error: 'Failed to fetch timers' });
  }
});

// GET /api/timers/:id - Get a specific timer
router.get('/:id', authenticateAdmin, async (req, res) => {
  try {
    const timer = await Timer.findOne({
      _id: req.params.id,
      shop: req.shop
    });

    if (!timer) {
      return res.status(404).json({ error: 'Timer not found' });
    }

    res.json({ timer });
  } catch (error) {
    console.error('Error fetching timer:', error);
    res.status(500).json({ error: 'Failed to fetch timer' });
  }
});

// POST /api/timers - Create a new timer
router.post('/', authenticateAdmin, async (req, res) => {
  try {
    const {
      name,
      type,
      startDate,
      endDate,
      duration,
      targetType,
      productIds,
      collectionIds,
      backgroundColor,
      textColor,
      position,
      message,
      isActive
    } = req.body;

    // Validation
    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type are required' });
    }

    if (type === 'fixed') {
      if (!startDate || !endDate) {
        return res.status(400).json({
          error: 'Start date and end date are required for fixed timers'
        });
      }
      if (new Date(startDate) >= new Date(endDate)) {
        return res.status(400).json({
          error: 'End date must be after start date'
        });
      }
    } else if (type === 'evergreen') {
      if (!duration || duration <= 0) {
        return res.status(400).json({
          error: 'Valid duration is required for evergreen timers'
        });
      }
    }

    if (!['all', 'products', 'collections'].includes(targetType)) {
      return res.status(400).json({ error: 'Invalid target type' });
    }

    if (targetType === 'products' && (!productIds || productIds.length === 0)) {
      return res.status(400).json({
        error: 'Product IDs required when targeting products'
      });
    }

    if (targetType === 'collections' && (!collectionIds || collectionIds.length === 0)) {
      return res.status(400).json({
        error: 'Collection IDs required when targeting collections'
      });
    }

    const timer = new Timer({
      shop: req.shop,
      name,
      type,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      duration: duration || null,
      targetType,
      productIds: productIds || [],
      collectionIds: collectionIds || [],
      backgroundColor: backgroundColor || '#000000',
      textColor: textColor || '#FFFFFF',
      position: position || 'top',
      message: message || 'Hurry! Sale ends in:',
      isActive: isActive !== undefined ? isActive : true
    });

    await timer.save();

    res.status(201).json({ timer });
  } catch (error) {
    console.error('Error creating timer:', error);
    res.status(500).json({
      error: 'Failed to create timer',
      details: error.message
    });
  }
});

// PUT /api/timers/:id - Update a timer
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const timer = await Timer.findOne({
      _id: req.params.id,
      shop: req.shop
    });

    if (!timer) {
      return res.status(404).json({ error: 'Timer not found' });
    }

    const {
      name,
      type,
      startDate,
      endDate,
      duration,
      targetType,
      productIds,
      collectionIds,
      backgroundColor,
      textColor,
      position,
      message,
      isActive
    } = req.body;

    // Validation
    if (type === 'fixed' && startDate && endDate) {
      if (new Date(startDate) >= new Date(endDate)) {
        return res.status(400).json({
          error: 'End date must be after start date'
        });
      }
    }

    if (type === 'evergreen' && duration !== undefined) {
      if (duration <= 0) {
        return res.status(400).json({
          error: 'Duration must be greater than 0'
        });
      }
    }

    // Update timer
    if (name !== undefined) timer.name = name;
    if (type !== undefined) timer.type = type;
    if (startDate !== undefined) timer.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) timer.endDate = endDate ? new Date(endDate) : null;
    if (duration !== undefined) timer.duration = duration || null;
    if (targetType !== undefined) timer.targetType = targetType;
    if (productIds !== undefined) timer.productIds = productIds;
    if (collectionIds !== undefined) timer.collectionIds = collectionIds;
    if (backgroundColor !== undefined) timer.backgroundColor = backgroundColor;
    if (textColor !== undefined) timer.textColor = textColor;
    if (position !== undefined) timer.position = position;
    if (message !== undefined) timer.message = message;
    if (isActive !== undefined) timer.isActive = isActive;

    await timer.save();

    res.json({ timer });
  } catch (error) {
    console.error('Error updating timer:', error);
    res.status(500).json({
      error: 'Failed to update timer',
      details: error.message
    });
  }
});

// DELETE /api/timers/:id - Delete a timer
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const timer = await Timer.findOneAndDelete({
      _id: req.params.id,
      shop: req.shop
    });

    if (!timer) {
      return res.status(404).json({ error: 'Timer not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting timer:', error);
    res.status(500).json({ error: 'Failed to delete timer' });
  }
});

export default router;

