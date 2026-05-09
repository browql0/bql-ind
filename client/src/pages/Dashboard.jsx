import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, Fuel, Wallet, MapPin, Car, Plus, 
  AlertCircle, RotateCcw, Activity, ArrowUpRight, Banknote, CreditCard, Award, Settings 
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

/* ── Fuel Arc Gauge (Refined) ── */
function FuelArc({ liters, maxLiters = 45 }) {
  const pct   = Math.min(100, Math.max(0, (liters / maxLiters) * 100));
  const color = pct > 50 ? '#00D4AA' : pct > 20 ? '#FEB019' : '#FF4560';
  const R = 40, cx = 50, cy = 50;
  const circ = Math.PI * R;
  const offset = circ * (1 - pct / 100);
  return (
    <svg width="100" height="60" viewBox="0 0 100 60" fill="none">
      <path d={`M 10 50 A ${R} ${R} 0 0 1 90 50`}
        stroke="rgba(255,255,255,0.06)" strokeWidth="6" strokeLinecap="round" />
      <path d={`M 10 50 A ${R} ${R} 0 0 1 90 50`}
        stroke={color} strokeWidth="6" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.34,1.5,.64,1), stroke .5s' }} />
      <text x="50" y="42" textAnchor="middle" fontSize="16" fontWeight="900" fill={color}>{liters.toFixed(1)}</text>
      <text x="50" y="54" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--text-3)" letterSpacing="1">LITRES</text>
    </svg>
  );
}

function ResetModal({ onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel} style={{ zIndex: 9999 }}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()} style={{ borderRadius: '24px 24px 0 0', background: 'var(--bg-1)' }}>
        <div className="modal-handle" />
        <div style={{ textAlign: 'center', padding: '0 8px 8px' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--red-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <RotateCcw size={26} color="var(--red)" />
          </div>
          <h2 style={{ fontSize: 19, fontWeight: 800, color: 'var(--text-1)', marginBottom: 8 }}>Réinitialiser les données ?</h2>
          <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 24 }}>
            Toutes vos courses, pleins et transactions seront <strong style={{color:'var(--red)'}}>supprimés</strong>. Action réservée au développement.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn-secondary" style={{ flex: 1, minHeight: 48, background: 'var(--bg-2)', border: 'none' }} onClick={onCancel}>Annuler</button>
            <button onClick={onConfirm} style={{
              flex: 1, minHeight: 48, background: 'var(--red)',
              color: '#fff', fontWeight: 800, fontSize: 14, border: 'none', borderRadius: '12px',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}>
              <RotateCcw size={16} /> Confirmer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { stats, walletBalance, gasBudgetInfo, fuelStatus, rides, resetAllData, dailyGoal, setDailyGoal } = useApp();
  const navigate = useNavigate();
  const [period, setPeriod]       = useState('today');
  const [showReset, setShowReset] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [tempGoal, setTempGoal]           = useState(dailyGoal);

  const s   = stats[period];
  const now = new Date();
  const todayLabel = format(now, "EEEE d MMMM", { locale: fr });
  const walletLow  = walletBalance < 20;

  return (
    <div className="anim-in" style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100dvh - 88px)', background: 'var(--bg-0)' }}>
      {showReset && <ResetModal onConfirm={() => { resetAllData(); setShowReset(false); }} onCancel={() => setShowReset(false)} />}

      {/* ── GOAL MODAL ── */}
      {showGoalModal && (
        <div className="modal-overlay" onClick={() => setShowGoalModal(false)} style={{ zIndex: 10000 }}>
          <div className="modal-sheet anim-in" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <h2 style={{ fontSize: 20, fontWeight: 900, marginBottom: 8 }}>Objectif Journalier</h2>
            <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 24 }}>Fixez votre objectif de profit net pour rester motivé.</p>
            
            <div style={{ marginBottom: 32 }}>
              <label className="form-label">Montant (DH)</label>
              <div className="form-input-icon">
                <Wallet className="input-icon" size={18} />
                <input 
                  type="text" 
                  inputMode="decimal"
                  className="form-input" 
                  value={tempGoal} 
                  onChange={e => setTempGoal(e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.'))}
                  placeholder="Ex: 250"
                  autoFocus
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowGoalModal(false)}>Annuler</button>
              <button className="btn-primary" style={{ flex: 1 }} onClick={() => {
                if (tempGoal && !isNaN(tempGoal)) setDailyGoal(+tempGoal);
                setShowGoalModal(false);
              }}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <header style={{ 
        padding: '24px 20px 16px', paddingTop: 'max(24px, calc(env(safe-area-inset-top) + 12px))',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 36, height: 36, borderRadius: 12, background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Activity size={20} color="#000" />
          </div>
          <div>
            <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{todayLabel}</p>
            <h1 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)' }}>Dashboard</h1>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={() => {
            setTempGoal(dailyGoal);
            setShowGoalModal(true);
          }} style={{ 
            width: 36, height: 36, borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)', cursor: 'pointer' 
          }}>
            <Settings size={18} />
          </button>
          <button onClick={() => setShowReset(true)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer' }}>
            <RotateCcw size={18} />
          </button>
          <button onClick={() => navigate('/wallet')} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 20,
            background: walletLow ? 'var(--red-dim)' : 'rgba(255,255,255,0.05)',
            border: walletLow ? '1px solid rgba(255,69,96,0.3)' : '1px solid var(--border)',
            color: walletLow ? 'var(--red)' : 'var(--text-2)',
            fontSize: 12, fontWeight: 800, cursor: 'pointer',
          }}>
            {walletLow && <AlertCircle size={13} />}
            <Wallet size={13} color={walletLow ? "var(--red)" : "var(--purple)"} />
            {walletBalance.toFixed(0)} DH
          </button>
        </div>
      </header>

      {/* ── TABS ── */}
      <div style={{ padding: '0 20px', marginBottom: 16, flexShrink: 0 }}>
        <div style={{ display: 'flex', background: 'var(--bg-1)', borderRadius: 12, padding: 4 }}>
          {[['today',"Auj."],['week',"Sem."],['month',"Mois"],['year',"An."],['all',"Tout"]].map(([v,l]) => (
            <button key={v} onClick={() => setPeriod(v)} style={{
              flex: 1, padding: '8px 0', border: 'none', borderRadius: 10,
              background: period === v ? 'var(--bg-3)' : 'transparent',
              color: period === v ? 'var(--text-1)' : 'var(--text-3)',
              fontSize: 12, fontWeight: period === v ? 700 : 600, cursor: 'pointer',
              boxShadow: period === v ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
              transition: 'all 0.2s'
            }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* ── MAIN PROFIT ── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 20px 32px', flexShrink: 0 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 8 }}>
          Profit Net Réel
        </span>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 24 }}>
          <span style={{
            fontSize: '4.5rem', fontWeight: 900, lineHeight: 0.9, letterSpacing: '-0.04em',
            background: 'linear-gradient(180deg, #00D4AA, #008A6F)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            {s.netEarnings.toFixed(2)}
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-3)', marginTop: 8 }}>DH</span>
        </div>

        {/* Goal Progress */}
        {period === 'today' && (
          <div style={{ width: '100%', maxWidth: 240, marginBottom: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 11, fontWeight: 700 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: 'var(--text-3)', textTransform: 'uppercase' }}>Objectif du jour</span>
                <button onClick={() => {
                  setTempGoal(dailyGoal);
                  setShowGoalModal(true);
                }} style={{ background: 'none', border: 'none', color: 'var(--green)', fontSize: 10, padding: 0, cursor: 'pointer', textDecoration: 'underline' }}>Modifier</button>
              </div>
              <span style={{ color: s.netEarnings >= dailyGoal ? 'var(--green)' : 'var(--text-2)' }}>
                {Math.round((s.netEarnings / dailyGoal) * 100)}%
              </span>
            </div>
            <div className="progress-track" style={{ height: 6, background: 'rgba(255,255,255,0.05)' }}>
              <div className="progress-fill" style={{
                width: `${Math.min(100, (s.netEarnings / dailyGoal) * 100)}%`,
                background: s.netEarnings >= dailyGoal ? 'linear-gradient(90deg, #00D4AA, #00B894)' : 'var(--green)',
                boxShadow: s.netEarnings >= dailyGoal ? '0 0 12px rgba(0,212,170,0.4)' : 'none'
              }} />
            </div>
            <p style={{ textAlign: 'center', fontSize: 10, color: 'var(--text-3)', marginTop: 8 }}>
              {s.netEarnings >= dailyGoal ? 'Objectif atteint ! 🎉' : `Encore ${(dailyGoal - s.netEarnings).toFixed(0)} DH pour atteindre ${dailyGoal} DH`}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 24 }}>
          <button onClick={() => navigate('/add-ride')} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer'
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, var(--green) 0%, #00B894 100%)',
              boxShadow: '0 8px 24px rgba(0,212,170,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000'
            }}><Plus size={24} /></div>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Course</span>
          </button>
          
          <button onClick={() => navigate('/fuel')} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer'
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: 'var(--bg-2)', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--orange)'
            }}><Fuel size={24} /></div>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Plein</span>
          </button>

          <button onClick={() => navigate('/wallet')} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer'
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: 'var(--bg-2)', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--purple)'
            }}><Wallet size={24} /></div>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Wallet</span>
          </button>
        </div>
      </div>

      {/* ── STATS SUMMARY (Mini cards) ── */}
      <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32, flexShrink: 0 }}>
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase' }}>Courses Brut</span>
          </div>
          <span style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-1)' }}>{s.grossEarnings.toFixed(2)} <span style={{fontSize:11, color:'var(--text-3)'}}>DH</span></span>
          <span style={{ fontSize: 11, color: 'var(--green)' }}>+{s.tips.toFixed(2)} DH (pourboires)</span>
        </div>

        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase' }}>Commissions</span>
          </div>
          <span style={{ fontSize: 17, fontWeight: 800, color: 'var(--red)' }}>-{s.commission.toFixed(2)} <span style={{fontSize:11, color:'var(--text-3)'}}>DH</span></span>
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{s.count} course(s)</span>
        </div>

        {/* Dad Budget Mini Card */}
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px', display: 'flex', flexDirection: 'column', gap: 6, gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase' }}>Budget Père (Hebdo)</span>
            <span style={{ fontSize: 11, color: gasBudgetInfo.pct > 90 ? 'var(--red)' : 'var(--orange)' }}>{gasBudgetInfo.remaining.toFixed(0)} DH restants</span>
          </div>
          <div className="progress-track" style={{ height: 4, marginTop: 4 }}>
            <div className="progress-fill" style={{
              width:`${100-gasBudgetInfo.pct}%`,
              background: gasBudgetInfo.remaining < 60 ? 'var(--red)' : 'var(--orange)',
            }} />
          </div>
        </div>
      </div>

      {/* ── INSIGHTS / ANALYSES ── */}
      <div style={{ padding: '0 20px', marginBottom: 32, flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-1)' }}>Performance & Analyses</h3>
          <button onClick={() => navigate('/calendar')} style={{ fontSize: 11, fontWeight: 700, color: 'var(--green)', background: 'rgba(0,212,170,0.1)', padding: '4px 10px', borderRadius: 8, border: 'none', cursor: 'pointer' }}>📅 Calendrier</button>
        </div>

        {/* Row 0: Fuel Autonomy */}
        <div style={{ background: 'var(--bg-1)', borderRadius: 16, padding: '16px', border: '1px solid var(--border)', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
             <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,140,66,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <Fuel size={20} color="var(--orange)" />
             </div>
             <div>
               <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Autonomie Est.</p>
               <p style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)' }}>~{fuelStatus.autonomy.toFixed(0)} km</p>
             </div>
           </div>
           <div style={{ textAlign: 'right' }}>
             <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600 }}>Réservoir</p>
             <p style={{ fontSize: 14, fontWeight: 800, color: 'var(--orange)' }}>{fuelStatus.currentLiters.toFixed(1)} L</p>
           </div>
        </div>
        
        {/* Row 1: Moyenne & Ratio Pourboires */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div style={{ background: 'linear-gradient(135deg, rgba(0,212,170,0.08) 0%, rgba(0,138,111,0.02) 100%)', borderRadius: 16, padding: '16px', border: '1px solid rgba(0,212,170,0.2)' }}>
            <TrendingUp size={18} color="var(--green)" style={{ marginBottom: 12 }} />
            <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Moy. / Course</p>
            <p style={{ fontSize: 18, fontWeight: 900, color: 'var(--text-1)', marginTop: 4 }}>
              {s.count > 0 ? (s.netEarnings / s.count).toFixed(1) : '0.0'} <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 700 }}>DH</span>
            </p>
          </div>
          <div style={{ background: 'linear-gradient(135deg, rgba(59,158,255,0.08) 0%, rgba(29,78,128,0.02) 100%)', borderRadius: 16, padding: '16px', border: '1px solid rgba(59,158,255,0.2)' }}>
            <Activity size={18} color="var(--blue)" style={{ marginBottom: 12 }} />
            <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Total Pourboires</p>
            <p style={{ fontSize: 18, fontWeight: 900, color: 'var(--blue)', marginTop: 4 }}>
              {s.tips.toFixed(1)} <span style={{ fontSize: 12, color: 'var(--blue)', opacity: 0.7, fontWeight: 700 }}>DH</span>
            </p>
          </div>
        </div>

        {/* Row 2: Rentabilité au KM & Record */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div style={{ background: 'var(--bg-1)', borderRadius: 16, padding: '16px', border: '1px solid var(--border)' }}>
            <MapPin size={16} color="var(--orange)" style={{ marginBottom: 12 }} />
            <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Rentabilité Nette</p>
            <p style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)', marginTop: 4 }}>
              {s.totalDistance > 0 ? (s.netEarnings / s.totalDistance).toFixed(2) : '0.00'} <span style={{ fontSize: 11, color: 'var(--text-3)' }}>DH/km</span>
            </p>
          </div>
          <div style={{ background: 'var(--bg-1)', borderRadius: 16, padding: '16px', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <Award size={16} color="var(--yellow)" />
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Record Journalier</p>
            <p style={{ fontSize: 16, fontWeight: 800, color: 'var(--yellow)', marginTop: 4 }}>
              {s.dailyRecord.toFixed(0)} <span style={{ fontSize: 11, color: 'var(--text-3)' }}>DH</span>
            </p>
          </div>
        </div>

        {/* Row 3: Cash vs Carte & Courses Total */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div style={{ background: 'var(--bg-1)', borderRadius: 16, padding: '16px', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <Banknote size={16} color="var(--green)" />
              <CreditCard size={16} color="var(--purple)" />
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Cash / Carte</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
              <p style={{ fontSize: 14, fontWeight: 800, color: 'var(--green)' }}>{s.cashGross + s.cardGross > 0 ? Math.round((s.cashGross / (s.cashGross + s.cardGross)) * 100) : 0}%</p>
              <span style={{ color: 'var(--text-3)' }}>/</span>
              <p style={{ fontSize: 14, fontWeight: 800, color: 'var(--purple)' }}>{s.cashGross + s.cardGross > 0 ? Math.round((s.cardGross / (s.cashGross + s.cardGross)) * 100) : 0}%</p>
            </div>
          </div>
          <div style={{ background: 'var(--bg-1)', borderRadius: 16, padding: '16px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
             <p style={{ fontSize: 10, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>Courses Total</p>
             <p style={{ fontSize: 20, fontWeight: 900, color: 'var(--text-1)' }}>{s.count}</p>
          </div>
        </div>

        {/* Row 4: Répartition des gains (Barre) */}
        <div style={{ background: 'var(--bg-1)', borderRadius: 16, padding: '16px', border: '1px solid var(--border)' }}>
          <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 12 }}>Répartition du CA Brut ({(s.grossEarnings + s.tips).toFixed(1)} DH)</p>
          
          {s.grossEarnings + s.tips > 0 ? (
            <>
              <div style={{ display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ width: `${(Math.max(0, s.netEarnings) / (s.grossEarnings + s.tips)) * 100}%`, background: 'var(--green)' }} />
                <div style={{ width: `${(s.fuelCoveredByPersonal / (s.grossEarnings + s.tips)) * 100}%`, background: 'var(--orange)' }} />
                <div style={{ width: `${(s.commission / (s.grossEarnings + s.tips)) * 100}%`, background: 'var(--red)' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 600 }}>
                <span style={{ color: 'var(--green)' }}>Net: {Math.round((Math.max(0, s.netEarnings) / (s.grossEarnings + s.tips)) * 100)}%</span>
                <span style={{ color: 'var(--orange)' }}>Ess: {Math.round((s.fuelCoveredByPersonal / (s.grossEarnings + s.tips)) * 100)}%</span>
                <span style={{ color: 'var(--red)' }}>Comm: {Math.round((s.commission / (s.grossEarnings + s.tips)) * 100)}%</span>
              </div>
            </>
          ) : (
             <p style={{ fontSize: 12, color: 'var(--text-3)' }}>Aucune donnée</p>
          )}
        </div>
      </div>

      {/* ── RECENT ACTIVITY LIST ── */}
      <div style={{ flex: 1, background: 'var(--bg-1)', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: '32px 20px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>Dernières Courses</h2>
          <button onClick={() => navigate('/history')} style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)', background: 'none', border: 'none', cursor: 'pointer' }}>Voir tout</button>
        </div>

        {rides.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)' }}>
            <Car size={48} opacity={0.2} style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 15, fontWeight: 600 }}>Aucune course enregistrée</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {rides.slice(0,4).map((ride, idx) => (
              <div key={ride.id} className="anim-in" style={{ animationDelay: `${idx * 0.035}s` }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '16px 0',
                  borderBottom: idx === Math.min(rides.length,4) - 1 ? 'none' : '1px solid rgba(255,255,255,0.04)',
                }}>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 16, flexShrink: 0,
                      background: 'rgba(0,212,170,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Car size={22} color="var(--green)" />
                    </div>
                    <div>
                      <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-1)', marginBottom: 2 }}>
                        {(+ride.rideDistance).toFixed(1)} km
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500 }}>
                        {format(new Date(ride.date), "HH:mm", { locale: fr })} · {ride.paymentMethod==='cash'?'Espèces':'Carte'}
                      </p>
                      {(!ride.fuelCoveredByPersonal || ride.fuelCoveredByPersonal === 0) ? (
                        <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>Budget père : {(ride.fuelCost || 0).toFixed(1)} DH</p>
                      ) : (
                        <p style={{ fontSize: 11, color: 'var(--orange)', marginTop: 2 }}>Carburant : -{(ride.fuelCoveredByPersonal || 0).toFixed(1)} DH</p>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)' }}>
                      +{(+ride.netProfit).toFixed(2)}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
                      {(+ride.price).toFixed(2)} brut
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
