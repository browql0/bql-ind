import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { startOfWeek, isThisWeek, isToday, isThisMonth, isThisYear, format } from 'date-fns';

const AppContext = createContext();

const DEFAULT_FUEL_SETTINGS = {
  fuelType: 'SP95',
  fuelPrice: 13.5,
  avgConsumption: 10.5,
};

const INDRIVE_COMMISSION_RATE = 0.109;
const WEEKLY_FUEL_BUDGET = 300;

function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    if (!v) return fallback;
    const parsed = JSON.parse(v);
    return parsed === null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [rides, setRides]               = useState(() => load('idp_rides', []));
  const [gasExpenses, setGasExpenses]   = useState(() => load('idp_gas', []));
  const [walletTx, setWalletTx]         = useState(() => load('idp_wallet', []));
  const [fuelSettings, setFuelSettings] = useState(() => load('idp_fuelSettings', DEFAULT_FUEL_SETTINGS));
  const [dailyGoal, setDailyGoal]       = useState(() => load('idp_dailyGoal', 250));
  const [toast, setToast]               = useState(null);
  const [isAppReady, setIsAppReady]     = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIsAppReady(true), 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => { localStorage.setItem('idp_rides',        JSON.stringify(rides)); },        [rides]);
  useEffect(() => { localStorage.setItem('idp_gas',          JSON.stringify(gasExpenses)); },  [gasExpenses]);
  useEffect(() => { localStorage.setItem('idp_wallet',       JSON.stringify(walletTx)); },     [walletTx]);
  useEffect(() => { localStorage.setItem('idp_fuelSettings', JSON.stringify(fuelSettings)); }, [fuelSettings]);
  useEffect(() => { localStorage.setItem('idp_dailyGoal',    JSON.stringify(dailyGoal)); },    [dailyGoal]);

  /* ── Wallet ── */
  const walletBalance = useMemo(() => {
    const txTotal = walletTx.reduce((s, t) => t.type === 'recharge' ? s + +t.amount : s - +t.amount, 0);
    const commTotal = rides
      .filter(r => r.paymentMethod === 'cash')
      .reduce((s, r) => s + +(r.commission || 0), 0);
    return txTotal - commTotal;
  }, [walletTx, rides]);

  /* ── Get remaining Dad budget for a given date ── */
  const getRemainingDadBudget = (dateStr) => {
    const weekStart = startOfWeek(new Date(dateStr), { weekStartsOn: 1 });
    const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
    const spent = rides
      .filter(r => {
        const d = new Date(r.date);
        return d >= weekStart && d < weekEnd;
      })
      .reduce((s, r) => s + +(r.fuelCoveredByDad || 0), 0);
    return Math.max(0, WEEKLY_FUEL_BUDGET - spent);
  };

  /* ── Gas Budget (weekly 300 DH every Monday) ── */
  const gasBudgetInfo = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
    const spent = rides
      .filter(r => {
        const d = new Date(r.date);
        return d >= weekStart && d < weekEnd;
      })
      .reduce((s, r) => s + +(r.fuelCoveredByDad || 0), 0);
    
    const remaining = Math.max(0, WEEKLY_FUEL_BUDGET - spent);
    const autonomy = fuelSettings.avgConsumption > 0 && fuelSettings.fuelPrice > 0
      ? (remaining / fuelSettings.fuelPrice / fuelSettings.avgConsumption) * 100 
      : 0;

    return {
      total: WEEKLY_FUEL_BUDGET,
      spent,
      remaining,
      autonomy,
      pct: Math.min(100, (spent / WEEKLY_FUEL_BUDGET) * 100),
    };
  }, [rides, fuelSettings]);

  /* ── Fuel Status ── */
  const fuelStatus = useMemo(() => {
    const totalBought   = gasExpenses.reduce((s, g) => s + +(g.liters || 0), 0);
    const totalConsumed = rides.reduce((s, r) => s + +(r.litersConsumed || 0), 0);
    const currentLiters = Math.max(0, totalBought - totalConsumed);
    const autonomy      = fuelSettings.avgConsumption > 0
      ? (currentLiters / fuelSettings.avgConsumption) * 100 : 0;
    const costPerKm     = (fuelSettings.avgConsumption * fuelSettings.fuelPrice) / 100;
    return { currentLiters, autonomy, costPerKm };
  }, [rides, gasExpenses, fuelSettings]);

  /* ── Dashboard Stats ── */
  const stats = useMemo(() => {
    const compute = fn => {
      const f = rides.filter(r => fn(new Date(r.date)));
      return {
        grossEarnings:    f.reduce((s,r) => s + +r.price, 0),
        tips:             f.reduce((s,r) => s + +(r.tip||0), 0),
        netEarnings:      f.reduce((s,r) => s + +(r.netProfit||0), 0),
        commission:       f.reduce((s,r) => s + +(r.commission||0), 0),
        fuelCost:         f.reduce((s,r) => s + +(r.fuelCost||0), 0),
        fuelCoveredByPersonal: f.reduce((s,r) => s + +(r.fuelCoveredByPersonal||0), 0),
        fuelCoveredByDad: f.reduce((s,r) => s + +(r.fuelCoveredByDad||0), 0),
        distanceToClient: f.reduce((s,r) => s + +(r.distanceToClient||0), 0),
        rideDistance:     f.reduce((s,r) => s + +(r.rideDistance||0), 0),
        totalDistance:    f.reduce((s,r) => s + +(r.totalDistance||0), 0),
        cashGross:        f.reduce((s,r) => s + (r.paymentMethod === 'cash' ? +(r.price||0) + +(r.tip||0) : 0), 0),
        cardGross:        f.reduce((s,r) => s + (r.paymentMethod === 'card' ? +(r.price||0) + +(r.tip||0) : 0), 0),
        dailyRecord:      Object.values(f.reduce((acc, r) => {
          const day = format(new Date(r.date), 'yyyy-MM-dd');
          acc[day] = (acc[day] || 0) + +(r.netProfit || 0);
          return acc;
        }, {})).reduce((max, val) => Math.max(max, val), 0),
        count: f.length,
      };
    };
    return {
      today: compute(d => isToday(d)),
      week:  compute(d => isThisWeek(d, { weekStartsOn: 1 })),
      month: compute(d => isThisMonth(d)),
      year:  compute(d => isThisYear(d)),
      all:   compute(() => true),
    };
  }, [rides]);

  /* ── Actions ── */
  const addRide = ride => {
    const price          = +ride.price;
    const tip            = +(ride.tip || 0);
    const distanceToClient = +(ride.distanceToClient || 0);
    const rideDistance   = +(ride.rideDistance || 0);
    const totalDistance  = distanceToClient + rideDistance;
    const commission     = price * INDRIVE_COMMISSION_RATE;
    const litersConsumed = (totalDistance * fuelSettings.avgConsumption) / 100;
    const fuelCost       = litersConsumed * fuelSettings.fuelPrice;

    const rideDate = ride.date || new Date().toISOString();
    
    // NEW BUDGET LOGIC
    const remainingDadBudget = getRemainingDadBudget(rideDate);
    const fuelCoveredByDad = Math.min(remainingDadBudget, fuelCost);
    const fuelCoveredByPersonal = fuelCost - fuelCoveredByDad;
    const netProfit      = (price + tip) - commission - fuelCoveredByPersonal;

    const newRide = {
      ...ride, id: Date.now().toString(),
      commission, litersConsumed, fuelCost, 
      fuelCoveredByDad, fuelCoveredByPersonal,
      netProfit, totalDistance,
      costPerKm: totalDistance > 0 ? (commission + fuelCost) / totalDistance : 0,
      date: rideDate,
      timestamp: new Date().toISOString(),
    };

    setRides(p => [newRide, ...p]);

    // Auto-deduct commission from wallet
    setWalletTx(p => [{
      id: Date.now() + '_c', type: 'deduction',
      amount: commission,
      note: `Commission course #${(p||[]).filter(t => t.type==='deduction').length + 1}`,
      date: rideDate,
    }, ...(p||[])]);

    if (walletBalance - commission < 20)
      showToast('warning', '⚠️ Wallet faible — rechargez bientôt !');
    else
      showToast('success', `✅ Course +${netProfit.toFixed(2)} DH enregistrée`);
  };

  const addGasExpense = expense => {
    const liters = +expense.amount / fuelSettings.fuelPrice;
    setGasExpenses(p => [{
      ...expense, id: Date.now().toString(),
      liters: +liters.toFixed(2),
      fuelPrice: fuelSettings.fuelPrice,
      date: expense.date || new Date().toISOString(),
    }, ...p]);
    showToast('success', `⛽ Carburant ajouté : ${liters.toFixed(1)}L`);
  };

  const addWalletRecharge = tx => {
    const type = tx.type || 'recharge';
    setWalletTx(p => [{
      ...tx, id: Date.now().toString(), type,
      date: tx.date || new Date().toISOString(),
    }, ...(p||[])]);
    
    if (type === 'recharge') {
      showToast('success', `💳 +${tx.amount} DH ajouté au wallet`);
    } else {
      showToast('success', `💸 -${tx.amount} DH déduit du wallet`);
    }
  };

  const updateFuelSettings = settings => {
    setFuelSettings(p => ({ ...p, ...settings }));
    showToast('success', '✅ Paramètres carburant sauvegardés');
  };

  /* ── DEV: Reset All Data ── */
  const resetAllData = () => {
    setRides([]);
    setGasExpenses([]);
    setWalletTx([]);
    setFuelSettings(DEFAULT_FUEL_SETTINGS);
    localStorage.removeItem('idp_rides');
    localStorage.removeItem('idp_gas');
    localStorage.removeItem('idp_wallet');
    localStorage.removeItem('idp_fuelSettings');
    showToast('info', '🔄 Toutes les données réinitialisées');
  };

  const showToast = (type, message) => {
    setToast({ type, message, id: Date.now() });
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <AppContext.Provider value={{
      rides, gasExpenses, walletTx, fuelSettings,
      walletBalance, gasBudgetInfo, fuelStatus, stats,
      addRide, addGasExpense, addWalletRecharge,
      updateFuelSettings, resetAllData, getRemainingDadBudget,
      toast, showToast,
      isAppReady,
      dailyGoal, setDailyGoal,
      COMMISSION_RATE: INDRIVE_COMMISSION_RATE,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() { return useContext(AppContext); }
