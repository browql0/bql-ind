const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const INDRIVE_COMMISSION = 0.109;

// GET /api/rides
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rides')
      .select('*')
      .order('ride_date', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/rides
router.post('/', async (req, res) => {
  try {
    const { price, distance, payment_method, notes, ride_date } = req.body;
    if (!price) return res.status(400).json({ error: 'price is required' });

    const commission = parseFloat(price) * INDRIVE_COMMISSION;
    const net_profit = parseFloat(price) - commission;

    const { data, error } = await supabase
      .from('rides')
      .insert([{ price, distance, payment_method, notes, ride_date, commission, net_profit }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/rides/:id
router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase.from('rides').delete().eq('id', req.params.id);
    if (error) throw error;
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
