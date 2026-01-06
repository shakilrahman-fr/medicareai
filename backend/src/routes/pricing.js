const express = require('express');
const { db } = require('../models/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET / - Get all pricing plans
router.get('/', (req, res) => {
  try {
    const plans = db.prepare('SELECT * FROM pricing ORDER BY sort_order').all();

    // Parse features JSON string for each plan
    const plansWithParsedFeatures = plans.map(plan => ({
      ...plan,
      features: plan.features ? JSON.parse(plan.features) : [],
      is_popular: Boolean(plan.is_popular)
    }));

    res.json(plansWithParsedFeatures);
  } catch (error) {
    console.error('Error fetching pricing plans:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /:id - Update pricing plan (protected)
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, period, features, is_popular, sort_order } = req.body;

    // Check if plan exists
    const existingPlan = db.prepare('SELECT * FROM pricing WHERE id = ?').get(id);

    if (!existingPlan) {
      return res.status(404).json({ error: 'Pricing plan not found' });
    }

    // Build update query dynamically based on provided fields
    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (price !== undefined) {
      updates.push('price = ?');
      values.push(price);
    }
    if (period !== undefined) {
      updates.push('period = ?');
      values.push(period);
    }
    if (features !== undefined) {
      updates.push('features = ?');
      values.push(JSON.stringify(features));
    }
    if (is_popular !== undefined) {
      updates.push('is_popular = ?');
      values.push(is_popular ? 1 : 0);
    }
    if (sort_order !== undefined) {
      updates.push('sort_order = ?');
      values.push(sort_order);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);

    const query = `UPDATE pricing SET ${updates.join(', ')} WHERE id = ?`;
    db.prepare(query).run(...values);

    // Fetch and return updated plan
    const updatedPlan = db.prepare('SELECT * FROM pricing WHERE id = ?').get(id);
    const planWithParsedFeatures = {
      ...updatedPlan,
      features: updatedPlan.features ? JSON.parse(updatedPlan.features) : [],
      is_popular: Boolean(updatedPlan.is_popular)
    };

    res.json(planWithParsedFeatures);
  } catch (error) {
    console.error('Error updating pricing plan:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
