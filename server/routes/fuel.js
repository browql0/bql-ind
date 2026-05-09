const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// GET /api/fuel
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('fuel_expenses')
      .select('*')
      .order('expense_date', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/fuel
router.post('/', async (req, res) => {
  try {
    const { amount, liters, mileage, expense_date } = req.body;
    if (!amount) return res.status(400).json({ error: 'amount is required' });

    const { data, error } = await supabase
      .from('fuel_expenses')
      .insert([{ amount, liters, mileage, expense_date }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/fuel/budget - current week budget remaining
router.get('/budget', async (req, res) => {
  try {
    const WEEKLY_BUDGET = 300;
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from('fuel_expenses')
      .select('amount')
      .gte('expense_date', monday.toISOString().split('T')[0]);

    if (error) throw error;

    const spent = data.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    res.json({ budget: WEEKLY_BUDGET, spent, remaining: Math.max(0, WEEKLY_BUDGET - spent) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/fuel/:id
router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase.from('fuel_expenses').delete().eq('id', req.params.id);
    if (error) throw error;
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
