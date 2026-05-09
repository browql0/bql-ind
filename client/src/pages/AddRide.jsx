import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  ChevronLeft, TrendingUp, Navigation, MapPin, 
  DollarSign, Banknote, CreditCard, Calendar, Clock, FileText 
} from 'lucide-react';
import { format } from 'date-fns';

export default function AddRide() {
  const { addRide, fuelSettings, COMMISSION_RATE, getRemainingDadBudget } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    distanceToClient: '', rideDistance: '', price: '', tip: '',
    paymentMethod: 'cash',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: format(new Date(), 'HH:mm'),
    notes: '',
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const price      = +form.price  || 0;
  const tip        = +form.tip    || 0;
  const distTo     = +form.distanceToClient || 0;
  const distRide   = +form.rideDistance     || 0;
  const totalDist  = distTo + distRide;
  const commission = price * COMMISSION_RATE;
  const liters     = (totalDist * fuelSettings.avgConsumption) / 100;
  const fuelCost   = liters * fuelSettings.fuelPrice;

  const remainingDadBudget = getRemainingDadBudget(form.date);
  const fuelCoveredByDad = Math.min(remainingDadBudget, fuelCost);
  const fuelCoveredByPersonal = fuelCost - fuelCoveredByDad;
  const netProfit  = (price + tip) - commission - fuelCoveredByPersonal;
  const profitPos  = netProfit >= 0;

  const handleSubmit = e => {
    e.preventDefault();
    if (!price || !distRide) return;
    addRide({ ...form, date: `${form.date}T${form.time}` });
    navigate('/');
  };

  const Row = ({ label, val, color = 'var(--text-1)' }) => (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
      <span style={{ fontSize:12, color:'var(--text-3)', fontWeight:600 }}>{label}</span>
      <span style={{ fontSize:14, fontWeight:800, color }}>{val}</span>
    </div>
  );

  return (
    <div className="anim-in" style={{ paddingBottom: 32, minHeight: '100dvh', background: 'var(--bg-0)' }}>
      
      {/* ── HEADER ── */}
      <header style={{ 
        padding: '24px 20px 16px', 
        paddingTop: 'max(24px, calc(env(safe-area-inset-top) + 12px))',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center' 
      }}>
        <button onClick={() => navigate(-1)} style={{
          width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.05)',
          border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--text-1)', cursor: 'pointer', backdropFilter: 'blur(10px)'
        }}>
          <ChevronLeft size={20} />
        </button>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.02em', display: 'block' }}>Nouvelle course</span>
          <span style={{ fontSize: 10, color: 'var(--text-3)' }}>{fuelSettings.avgConsumption}L/100km</span>
        </div>
        <div style={{ width: 40 }} />
      </header>

      {/* ── LIVE PREVIEW AREA ── */}
      <div style={{ padding: '16px 20px 32px' }}>
        <div style={{
          background: 'var(--bg-1)', borderRadius: 24, padding: '24px 20px',
          border: `1px solid ${profitPos ? 'rgba(0,212,170,0.1)' : 'rgba(255,69,96,0.1)'}`,
          boxShadow: profitPos ? '0 12px 40px rgba(0,212,170,0.05)' : '0 12px 40px rgba(255,69,96,0.05)',
        }}>
          <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 12 }}>
            Profit Net Réel
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 6, marginBottom: 24 }}>
            <span style={{
              fontSize: '3.5rem', fontWeight: 900, lineHeight: 0.9, letterSpacing: '-0.04em',
              background: profitPos ? 'linear-gradient(180deg, #00D4AA, #008A6F)' : 'linear-gradient(180deg, #FF4560, #CC2040)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              {netProfit.toFixed(2)}
            </span>
            <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-3)', marginTop: 4 }}>DH</span>
          </div>

          <div style={{ background: 'var(--bg-2)', borderRadius: 16, padding: '0 16px' }}>
            <Row label="Distance totale" val={`${totalDist.toFixed(1)} km`} />
            <Row label={`Commission (${(COMMISSION_RATE*100).toFixed(1)}%)`} val={`-${commission.toFixed(2)} DH`} color="var(--red)" />
            
            <div style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600 }}>Carburant (~{liters.toFixed(2)} L)</span>
                {fuelCoveredByPersonal === 0 && fuelCost > 0 ? (
                  <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--green)' }}>Couvert</span>
                ) : (
                  <span style={{ fontSize: 14, fontWeight: 800, color: fuelCoveredByPersonal > 0 ? 'var(--orange)' : 'var(--text-3)' }}>
                    {fuelCoveredByPersonal > 0 ? `-${fuelCoveredByPersonal.toFixed(2)} DH` : '0.00 DH'}
                  </span>
                )}
              </div>
              
              {fuelCost > 0 && fuelCoveredByPersonal === 0 && (
                <p style={{ fontSize: 11, color: 'var(--green)', marginTop: 6, fontWeight: 500 }}>Budget père (économisé: {fuelCost.toFixed(2)} DH)</p>
              )}
              {fuelCost > 0 && fuelCoveredByPersonal > 0 && (
                <div style={{ marginTop: 6 }}>
                  {fuelCoveredByDad > 0 && <p style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 2 }}>+{fuelCoveredByDad.toFixed(2)} DH (budget père)</p>}
                  <p style={{ fontSize: 11, color: 'var(--orange)', fontWeight: 500 }}>Carburant payé de votre poche</p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600 }}>Coût/km effectif</span>
              <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-2)' }}>
                {totalDist > 0 ? ((commission + fuelCoveredByPersonal) / totalDist).toFixed(2) : '—'} DH
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── FORM SHEET ── */}
      <div style={{ background: 'var(--bg-1)', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: '32px 20px', minHeight: '50vh', borderTop: '1px solid var(--border)' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}><DollarSign size={12}/> PRIX (DH)</p>
              <input type="text" inputMode="decimal" placeholder="0.00" required value={form.price} onChange={e => set('price', e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.'))}
                style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px', color: 'var(--text-1)', fontSize: 18, fontWeight: 800, outline: 'none' }} />
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}><Banknote size={12}/> POURBOIRE</p>
              <input type="text" inputMode="decimal" placeholder="0.00" value={form.tip} onChange={e => set('tip', e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.'))}
                style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px', color: 'var(--text-1)', fontSize: 18, fontWeight: 800, outline: 'none' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}><Navigation size={12}/> VERS CLIENT (KM)</p>
              <input type="text" inputMode="decimal" placeholder="0.0" value={form.distanceToClient} onChange={e => set('distanceToClient', e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.'))}
                style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px', color: 'var(--text-1)', fontSize: 16, fontWeight: 600, outline: 'none' }} />
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12}/> TRAJET (KM)</p>
              <input type="text" inputMode="decimal" placeholder="0.0" required value={form.rideDistance} onChange={e => set('rideDistance', e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.'))}
                style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px', color: 'var(--text-1)', fontSize: 16, fontWeight: 600, outline: 'none' }} />
            </div>
          </div>

          <div>
            <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}><CreditCard size={12}/> PAIEMENT</p>
            <div style={{ display: 'flex', gap: 12 }}>
              {[['cash','Espèces'],['card','Carte']].map(([v, l]) => (
                <button key={v} type="button" onClick={() => set('paymentMethod', v)} style={{
                  flex: 1, padding: '14px', borderRadius: 12, fontWeight: 700, fontSize: 14,
                  border: form.paymentMethod === v ? '1px solid var(--green)' : '1px solid var(--border)',
                  background: form.paymentMethod === v ? 'var(--green-dim)' : 'var(--bg-2)',
                  color: form.paymentMethod === v ? 'var(--green)' : 'var(--text-2)',
                  cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit'
                }}>{l}</button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={12}/> DATE</p>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} required
                style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px', color: 'var(--text-1)', fontSize: 14, outline: 'none' }} />
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12}/> HEURE</p>
              <input type="time" value={form.time} onChange={e => set('time', e.target.value)} required
                style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px', color: 'var(--text-1)', fontSize: 14, outline: 'none' }} />
            </div>
          </div>

          <div>
            <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}><FileText size={12}/> NOTES</p>
            <textarea placeholder="Remarques..." value={form.notes} onChange={e => set('notes', e.target.value)}
              style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px', color: 'var(--text-1)', fontSize: 14, outline: 'none', minHeight: 80, resize: 'none' }} />
          </div>

          <button type="submit" style={{
            width: '100%', padding: '16px', borderRadius: 14, border: 'none',
            background: 'linear-gradient(135deg, var(--green) 0%, #00B894 100%)',
            color: '#000', fontSize: 16, fontWeight: 800, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            boxShadow: '0 8px 24px rgba(0,212,170,0.3)', marginTop: 8
          }}>
            <TrendingUp size={20} /> Valider la course
          </button>
        </form>
      </div>
    </div>
  );
}
