-- ================================================
-- InDrive Finance Pro — Supabase Schema v3 (Fixed)
-- Mitsubishi Lancer Driver App
-- ================================================
-- Paste this in: Supabase Dashboard → SQL Editor → New Query → Run

-- ─── Extensions ──────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Drop old tables (clean slate) ──────────────────────────
DROP TABLE IF EXISTS wallet_transactions CASCADE;
DROP TABLE IF EXISTS fuel_expenses CASCADE;
DROP TABLE IF EXISTS rides CASCADE;
DROP TABLE IF EXISTS fuel_settings CASCADE;
DROP VIEW  IF EXISTS driver_stats CASCADE;

-- ─── Rides Table ─────────────────────────────────────────────
CREATE TABLE rides (
  id                  UUID          DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id             UUID,   -- REFERENCES auth.users(id) ON DELETE CASCADE (uncomment when auth is enabled)
  -- Distances
  distance_to_client  NUMERIC(8,2)  DEFAULT 0,
  ride_distance       NUMERIC(8,2)  NOT NULL CHECK (ride_distance >= 0),
  total_distance      NUMERIC(8,2)  DEFAULT 0,  -- computed by app: distance_to_client + ride_distance
  -- Money
  price               NUMERIC(10,2) NOT NULL CHECK (price > 0),
  tip                 NUMERIC(10,2) DEFAULT 0,
  commission          NUMERIC(10,2) NOT NULL DEFAULT 0,   -- price * 10.9%
  fuel_cost           NUMERIC(10,2) DEFAULT 0,
  net_profit          NUMERIC(10,2) NOT NULL DEFAULT 0,
  cost_per_km         NUMERIC(10,4) DEFAULT 0,
  -- Fuel
  liters_consumed     NUMERIC(8,3)  DEFAULT 0,
  fuel_price_at_time  NUMERIC(6,2)  DEFAULT 13.5,
  -- Meta
  payment_method      VARCHAR(10)   DEFAULT 'cash' CHECK (payment_method IN ('cash', 'card')),
  notes               TEXT,
  ride_date           TIMESTAMPTZ   DEFAULT NOW(),
  created_at          TIMESTAMPTZ   DEFAULT NOW()
);

-- ─── Fuel Expenses Table ──────────────────────────────────────
CREATE TABLE fuel_expenses (
  id           UUID          DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id      UUID,
  amount       NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  liters       NUMERIC(8,2)  DEFAULT 0,
  fuel_price   NUMERIC(6,2)  DEFAULT 13.5,
  mileage      INTEGER,
  station      VARCHAR(100),
  expense_date DATE          DEFAULT CURRENT_DATE,
  created_at   TIMESTAMPTZ   DEFAULT NOW()
);

-- ─── Wallet Transactions Table ────────────────────────────────
CREATE TABLE wallet_transactions (
  id               UUID          DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id          UUID,
  type             VARCHAR(20)   NOT NULL CHECK (type IN ('recharge', 'deduction')),
  amount           NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  note             TEXT,
  ride_id          UUID          REFERENCES rides(id) ON DELETE SET NULL,
  transaction_date TIMESTAMPTZ   DEFAULT NOW(),
  created_at       TIMESTAMPTZ   DEFAULT NOW()
);

-- ─── Fuel Settings Table ──────────────────────────────────────
CREATE TABLE fuel_settings (
  id               UUID         DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id          UUID         UNIQUE,
  fuel_type        VARCHAR(20)  DEFAULT 'SP95',
  fuel_price       NUMERIC(6,2) DEFAULT 13.5,
  avg_consumption  NUMERIC(5,2) DEFAULT 10.5,
  updated_at       TIMESTAMPTZ  DEFAULT NOW()
);

-- ─── Indexes ──────────────────────────────────────────────────
CREATE INDEX idx_rides_date    ON rides(ride_date DESC);
CREATE INDEX idx_fuel_date     ON fuel_expenses(expense_date DESC);
CREATE INDEX idx_wallet_date   ON wallet_transactions(transaction_date DESC);

-- ─── Helper View: Driver Stats ────────────────────────────────
CREATE OR REPLACE VIEW driver_stats AS
SELECT
  user_id,
  COUNT(*)                          AS total_rides,
  SUM(price)                        AS total_gross,
  SUM(COALESCE(tip, 0))             AS total_tips,
  SUM(net_profit)                   AS total_net,
  SUM(commission)                   AS total_commission,
  SUM(COALESCE(total_distance, 0))  AS total_km,
  SUM(COALESCE(ride_distance, 0))   AS paid_km,
  SUM(COALESCE(distance_to_client, 0)) AS empty_km,
  SUM(COALESCE(fuel_cost, 0))       AS total_fuel_cost,
  AVG(net_profit)                   AS avg_net_per_ride,
  AVG(COALESCE(tip, 0))             AS avg_tip
FROM rides
GROUP BY user_id;

-- ─── Row Level Security (enable when auth is active) ─────────
-- Uncomment these blocks when you add Supabase Auth:

-- ALTER TABLE rides               ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE fuel_expenses       ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE fuel_settings       ENABLE ROW LEVEL SECURITY;

-- CREATE POLICY "own_rides"   ON rides               FOR ALL USING (auth.uid() = user_id);
-- CREATE POLICY "own_fuel"    ON fuel_expenses        FOR ALL USING (auth.uid() = user_id);
-- CREATE POLICY "own_wallet"  ON wallet_transactions  FOR ALL USING (auth.uid() = user_id);
-- CREATE POLICY "own_settings" ON fuel_settings       FOR ALL USING (auth.uid() = user_id);

-- ─── Verify ───────────────────────────────────────────────────
SELECT 
  table_name, 
  column_name, 
  data_type 
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('rides','fuel_expenses','wallet_transactions','fuel_settings')
ORDER BY table_name, ordinal_position;
