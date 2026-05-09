import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Car, Fuel as FuelIcon, Navigation,
  DollarSign, ArrowDownRight, Banknote, Droplets, Clock
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function HistoryPage() {
  const { rides, gasExpenses } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('rides'); // 'rides' | 'gas'

  return (
    <div className="anim-in" style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100dvh - 88px)', background: 'var(--bg-0)' }}>
      
      {/* ── HEADER ── */}
      <header style={{ 
        padding: '24px 20px 16px', 
        paddingTop: 'max(24px, calc(env(safe-area-inset-top) + 12px))',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexShrink: 0
      }}>
        <button onClick={() => navigate(-1)} style={{
          width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.05)',
          border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--text-1)', cursor: 'pointer', backdropFilter: 'blur(10px)'
        }}>
          <ChevronLeft size={20} />
        </button>
        <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.02em' }}>Historique</span>
        <div style={{ width: 40 }} />
      </header>

      {/* ── TABS ── */}
      <div style={{ padding: '0 20px', marginBottom: 24, flexShrink: 0 }}>
        <div style={{ display: 'flex', background: 'var(--bg-1)', borderRadius: 16, padding: 4 }}>
          {[['rides',"Courses"],['gas',"Carburant"]].map(([v,l]) => (
            <button key={v} onClick={() => setTab(v)} style={{
              flex: 1, padding: '12px 0', border: 'none', borderRadius: 12,
              background: tab === v ? 'var(--bg-3)' : 'transparent',
              color: tab === v ? 'var(--text-1)' : 'var(--text-3)',
              fontSize: 13, fontWeight: tab === v ? 700 : 600, cursor: 'pointer',
              boxShadow: tab === v ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
              transition: 'all 0.2s'
            }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* ── LIST ── */}
      <div style={{ flex: 1, background: 'var(--bg-1)', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: '32px 20px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>
            {tab === 'rides' ? 'Vos courses' : 'Vos pleins'}
          </h2>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)', background: 'var(--bg-2)', padding: '4px 12px', borderRadius: 20 }}>
            {tab === 'rides' ? rides.length : gasExpenses.length}
          </span>
        </div>

        {tab === 'rides' && rides.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)' }}>
            <Car size={48} opacity={0.2} style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 15, fontWeight: 600 }}>Aucune course enregistrée</p>
          </div>
        )}

        {tab === 'gas' && gasExpenses.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)' }}>
            <FuelIcon size={48} opacity={0.2} style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 15, fontWeight: 600 }}>Aucun plein enregistré</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {tab === 'rides' && rides.map((ride, idx) => (
            <div key={ride.id} className="anim-in" style={{ animationDelay: `${Math.min(idx, 10) * 0.035}s` }}>
              <div style={{
                display: 'flex', flexDirection: 'column', gap: 12,
                padding: '20px 0', borderBottom: idx === rides.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.04)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: 16 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 16, flexShrink: 0,
                      background: 'rgba(0,212,170,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Car size={22} color="var(--green)" />
                    </div>
                    <div>
                      <p style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)', marginBottom: 2 }}>
                        {(+ride.rideDistance).toFixed(1)} km
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={12} /> {format(new Date(ride.date), "d MMM yyyy · HH:mm", { locale: fr })}
                      </p>
                      <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {(!ride.fuelCoveredByPersonal || ride.fuelCoveredByPersonal === 0) ? (
                          <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--green)', background: 'rgba(0,212,170,0.1)', padding: '2px 8px', borderRadius: 8 }}>
                            Budget Père utilisé ({(ride.fuelCost || 0).toFixed(1)} DH)
                          </span>
                        ) : (
                          <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--orange)', background: 'rgba(255,140,66,0.1)', padding: '2px 8px', borderRadius: 8 }}>
                            Payé personnellement ({(ride.fuelCoveredByPersonal || 0).toFixed(1)} DH)
                          </span>
                        )}
                        {+ride.tip > 0 && (
                          <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--blue)', background: 'rgba(59,158,255,0.1)', padding: '2px 8px', borderRadius: 8 }}>
                            Pourboire +{(+ride.tip).toFixed(1)} DH
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 18, fontWeight: 900, color: 'var(--text-1)', letterSpacing: '-0.02em' }}>
                      +{(+ride.netProfit).toFixed(2)}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, marginTop: 2 }}>
                      {(+ride.price).toFixed(2)} brut
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {tab === 'gas' && [...gasExpenses].sort((a,b)=>new Date(b.date)-new Date(a.date)).map((exp, idx) => (
            <div key={exp.id} className="anim-in" style={{ animationDelay: `${Math.min(idx, 10) * 0.035}s` }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '20px 0', borderBottom: idx === gasExpenses.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.04)',
              }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 16, flexShrink: 0,
                    background: 'linear-gradient(135deg, rgba(255,140,66,0.15) 0%, rgba(204,85,0,0.1) 100%)',
                    border: '1px solid rgba(255,140,66,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Droplets size={22} color="var(--orange)" />
                  </div>
                  <div>
                    <p style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)', marginBottom: 3 }}>
                      {exp.station ? exp.station : 'Plein d\'essence'}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                      {format(new Date(exp.date), "d MMM yyyy", { locale: fr })}
                      {exp.mileage && <span>· {parseInt(exp.mileage).toLocaleString()} km</span>}
                    </p>
                    <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-2)', background: 'var(--bg-2)', border: '1px solid var(--border)', padding: '2px 6px', borderRadius: 6 }}>
                        {(+exp.amount / +exp.liters).toFixed(2)} DH/L
                      </span>
                      {exp.paidBy === 'dad' && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--green)', background: 'rgba(0,212,170,0.1)', border: '1px solid rgba(0,212,170,0.2)', padding: '2px 6px', borderRadius: 6 }}>
                          Budget Père
                        </span>
                      )}
                      {exp.paidBy === 'personal' && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--orange)', background: 'rgba(255,140,66,0.1)', border: '1px solid rgba(255,140,66,0.2)', padding: '2px 6px', borderRadius: 6 }}>
                          Personnel
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 18, fontWeight: 900, color: 'var(--text-1)', letterSpacing: '-0.02em' }}>
                    -{(+exp.amount).toFixed(2)}
                  </p>
                  <p style={{ fontSize: 13, color: 'var(--orange)', fontWeight: 700, marginTop: 4 }}>
                    {(+exp.liters).toFixed(2)} L
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
