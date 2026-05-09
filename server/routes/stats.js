const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// GET /api/stats/summary
router.get('/summary', async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now); todayStart.setHours(0,0,0,0);
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
    weekStart.setHours(0,0,0,0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const { data: rides, error } = await supabase
      .from('rides')
      .select('price, net_profit, commission, distance, ride_date');

    if (error) throw error;

    const calc = (filter) => rides
      .filter(r => new Date(r.ride_date) >= filter)
      .reduce((acc, r) => ({
        gross: acc.gross + parseFloat(r.price),
        net: acc.net + parseFloat(r.net_profit),
        comm: acc.comm + parseFloat(r.commission),
        km: acc.km + parseFloat(r.distance || 0),
        count: acc.count + 1,
      }), { gross: 0, net: 0, comm: 0, km: 0, count: 0 });

    res.json({
      today: calc(todayStart),
      week: calc(weekStart),
      month: calc(monthStart),
      all: calc(new Date(0)),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/stats/by-day?days=7
router.get('/by-day', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const from = new Date();
    from.setDate(from.getDate() - days);

    const { data, error } = await supabase
      .from('rides')
      .select('price, net_profit, ride_date')
      .gte('ride_date', from.toISOString());

    if (error) throw error;

    const grouped = {};
    data.forEach(r => {
      const day = r.ride_date.split('T')[0];
      if (!grouped[day]) grouped[day] = { date: day, gross: 0, net: 0, rides: 0 };
      grouped[day].gross += parseFloat(r.price);
      grouped[day].net   += parseFloat(r.net_profit);
      grouped[day].rides += 1;
    });

    res.json(Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
