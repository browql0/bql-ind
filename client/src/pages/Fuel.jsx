import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Droplets, Settings, Plus, DollarSign,
  MapPin, Calendar, CheckCircle2, Fuel as FuelIcon, History
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const QUICK_AMOUNTS = [50, 100, 150, 200, 300];

export default function FuelPage() {
  const { addGasExpense, gasExpenses, fuelStatus, fuelSettings, updateFuelSettings, gasBudgetInfo } = useApp();
  const navigate  = useNavigate();
  
  const [view, setView] = useState('history'); // 'history' | 'add' | 'settings'

  const [fillForm, setFillForm] = useState({
    amount: '', liters: '', station: '', mileage: '', paidBy: 'personal',
    date: format(new Date(), 'yyyy-MM-dd'),
  });
  const [settings, setSettings] = useState({ ...fuelSettings });
  const [inputMode, setInputMode] = useState('dh'); // 'dh' | 'liters'
  
  const handleFill = e => {
    e.preventDefault();
    let amount, liters;
    if (inputMode === 'dh') {
      if (!fillForm.amount) return;
      amount = +fillForm.amount;
      liters = amount / fuelSettings.fuelPrice;
    } else {
      if (!fillForm.liters) return;
      liters = +fillForm.liters;
      amount = liters * fuelSettings.fuelPrice;
    }
    addGasExpense({ ...fillForm, amount, liters: +liters.toFixed(2) });
    setFillForm({ amount:'', liters:'', station:'', mileage:'', date:format(new Date(),'yyyy-MM-dd') });
    setView('history');
  };

  const handleSettings = e => {
    e.preventDefault();
    updateFuelSettings(settings);
    setView('history');
  };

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
        <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.02em' }}>Carburant</span>
        <div style={{ width: 40 }} />
      </header>

      {/* ── BALANCE AREA ── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 20px 40px', flexShrink: 0 }}>
        <span style={{ 
          fontSize: 12, fontWeight: 700, color: 'var(--text-3)', 
          textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 12 
        }}>
          Niveau Réservoir
        </span>
        
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 24 }}>
          <span style={{
            fontSize: '4.5rem', fontWeight: 900, lineHeight: 0.9, letterSpacing: '-0.04em',
            background: 'linear-gradient(180deg, #FF8C42, #CC5500)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            textShadow: '0 8px 32px rgba(255,140,66,0.2)'
          }}>
            {fuelStatus.currentLiters.toFixed(1)}
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-3)', marginTop: 8 }}>L</span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={() => setView(v => v === 'add' ? 'history' : 'add')} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer'
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: view === 'add' ? 'var(--bg-2)' : 'linear-gradient(135deg, var(--orange) 0%, #D9601A 100%)',
              border: view === 'add' ? '1px solid var(--border)' : 'none',
              boxShadow: view === 'add' ? 'none' : '0 8px 24px rgba(255,140,66,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: view === 'add' ? 'var(--text-1)' : '#fff', transition: 'all 0.2s'
            }}>
              {view === 'add' ? <History size={24} /> : <Plus size={24} />}
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>
              {view === 'add' ? 'Retour' : 'Ajouter'}
            </span>
          </button>

          <button onClick={() => setView(v => v === 'settings' ? 'history' : 'settings')} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer'
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%', background: view==='settings' ? 'var(--bg-3)' : 'var(--bg-2)', 
              border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-1)'
            }}>
              <Settings size={20} />
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)' }}>Paramètres</span>
          </button>
        </div>
      </div>

      {/* ── STATS SUMMARY ── */}
      {view === 'history' && (
        <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32, flexShrink: 0 }}>
          <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)' }}>Autonomie est.</span>
            <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>{fuelStatus.autonomy.toFixed(0)} <span style={{ fontSize: 12, color: 'var(--text-3)' }}>km</span></span>
          </div>

          <div style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)' }}>Coût/km actuel</span>
            <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>{fuelStatus.costPerKm.toFixed(2)} <span style={{ fontSize: 12, color: 'var(--text-3)' }}>DH</span></span>
          </div>
        </div>
      )}

      {/* ── VIEWS (ADD / SETTINGS / HISTORY) ── */}
      <div style={{ flex: 1, background: 'var(--bg-1)', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: '32px 20px', borderTop: '1px solid var(--border)' }}>
        
        {view === 'add' && (
          <form onSubmit={handleFill} className="anim-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>Ajouter du carburant</h2>
              <button type="button" onClick={() => { setInputMode(m => m==='dh'?'liters':'dh'); setFillForm(f=>({...f,amount:'',liters:''})); }} 
                style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '6px 12px', color: 'var(--orange)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                Saisir en {inputMode==='dh' ? 'Litres' : 'DH'}
              </button>
            </div>

            <div>
              <div style={{ position: 'relative' }}>
                <input
                  type="text" inputMode="decimal"
                  placeholder="0" value={inputMode === 'dh' ? fillForm.amount : fillForm.liters}
                  onChange={e => setFillForm(f => ({ ...f, [inputMode==='dh'?'amount':'liters']: e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.') }))}
                  required autoFocus
                  style={{
                    width: '100%', background: 'var(--bg-0)', border: '1px solid var(--border)',
                    borderRadius: 16, padding: '16px 20px', fontSize: 24, fontWeight: 800,
                    color: 'var(--text-1)', outline: 'none', textAlign: 'center'
                  }}
                />
                <span style={{ position: 'absolute', right: 24, top: '50%', transform: 'translateY(-50%)', fontSize: 16, fontWeight: 700, color: 'var(--text-3)' }}>
                  {inputMode === 'dh' ? 'DH' : 'L'}
                </span>
              </div>
            </div>

            {inputMode === 'dh' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                {QUICK_AMOUNTS.map(amt => (
                  <button key={amt} type="button" onClick={() => setFillForm(f => ({ ...f, amount: String(amt) }))} style={{
                    padding: '12px 4px', borderRadius: 12, cursor: 'pointer',
                    border: fillForm.amount === String(amt) ? '1px solid var(--orange)' : '1px solid var(--border)',
                    background: fillForm.amount === String(amt) ? 'var(--orange-dim)' : 'var(--bg-2)',
                    color: fillForm.amount === String(amt) ? 'var(--orange)' : 'var(--text-2)',
                    fontSize: 13, fontWeight: 700, fontFamily: 'inherit'
                  }}>
                    {amt}
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>KILOMÉTRAGE</p>
                <input type="number" placeholder="Ex: 154000" value={fillForm.mileage} onChange={e => setFillForm(f => ({ ...f, mileage: e.target.value }))}
                  style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 14px', color: 'var(--text-1)', fontSize: 14, outline: 'none' }} />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>DATE</p>
                <input type="date" value={fillForm.date} onChange={e => setFillForm(f => ({ ...f, date: e.target.value }))}
                  style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 14px', color: 'var(--text-1)', fontSize: 14, outline: 'none' }} />
              </div>
            </div>

            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>PAYÉ PAR</p>
              <div style={{ display: 'flex', gap: 12 }}>
                {[['personal','Personnel'],['dad','Budget Père']].map(([v, l]) => (
                  <button key={v} type="button" onClick={() => setFillForm(f => ({ ...f, paidBy: v }))} style={{
                    flex: 1, padding: '14px', borderRadius: 12, fontWeight: 700, fontSize: 14,
                    border: fillForm.paidBy === v ? '1px solid var(--orange)' : '1px solid var(--border)',
                    background: fillForm.paidBy === v ? 'rgba(255,140,66,0.1)' : 'var(--bg-2)',
                    color: fillForm.paidBy === v ? 'var(--orange)' : 'var(--text-2)',
                    cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit'
                  }}>{l}</button>
                ))}
              </div>
            </div>

            <button type="submit" style={{
              width: '100%', padding: '16px', borderRadius: 14, border: 'none',
              background: 'linear-gradient(135deg, var(--orange) 0%, #D9601A 100%)',
              color: '#fff', fontSize: 16, fontWeight: 800, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              boxShadow: '0 8px 20px rgba(255,140,66,0.3)', marginTop: 8
            }}>
              <Droplets size={20} /> Valider l'ajout
            </button>
          </form>
        )}

        {view === 'settings' && (
          <form onSubmit={handleSettings} className="anim-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>Paramètres Voiture</h2>
            
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>TYPE DE CARBURANT</p>
              <select value={settings.fuelType} onChange={e => setSettings(s => ({...s, fuelType: e.target.value}))}
                style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 14px', color: 'var(--text-1)', fontSize: 14, outline: 'none' }}>
                {['SP95','SP98','Diesel','Gasoil'].map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>PRIX DU LITRE (DH)</p>
                <input type="text" inputMode="decimal" value={settings.fuelPrice} onChange={e => setSettings(s => ({...s, fuelPrice: e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.')}))}
                  style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 14px', color: 'var(--text-1)', fontSize: 14, outline: 'none' }} />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>CONSO (L/100KM)</p>
                <input type="text" inputMode="decimal" value={settings.avgConsumption} onChange={e => setSettings(s => ({...s, avgConsumption: e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.')}))}
                  style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 14px', color: 'var(--text-1)', fontSize: 14, outline: 'none' }} />
              </div>
            </div>

            <button type="submit" style={{
              width: '100%', padding: '16px', borderRadius: 14, border: 'none',
              background: 'linear-gradient(135deg, var(--green) 0%, #00B894 100%)',
              color: '#000', fontSize: 16, fontWeight: 800, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8
            }}>
              <CheckCircle2 size={20} /> Sauvegarder
            </button>
          </form>
        )}

        {view === 'history' && (
          <div className="anim-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>Historique des pleins</h2>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)', background: 'var(--bg-2)', padding: '4px 12px', borderRadius: 20 }}>
                {gasExpenses.length}
              </span>
            </div>

            {gasExpenses.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)' }}>
                <FuelIcon size={48} opacity={0.2} style={{ margin: '0 auto 16px' }} />
                <p style={{ fontSize: 15, fontWeight: 600 }}>Aucun carburant ajouté</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {[...gasExpenses]
                  .sort((a,b)=>new Date(b.date)-new Date(a.date))
                  .map((exp, idx) => (
                    <div key={exp.id} className="anim-in" style={{ animationDelay: `${idx * 0.035}s` }}>
                      <div style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '20px 0',
                        borderBottom: idx === gasExpenses.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.04)',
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
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <p style={{ fontSize: 18, fontWeight: 900, color: 'var(--text-1)', letterSpacing: '-0.02em' }}>
                            -{(+exp.amount).toFixed(2)}
                          </p>
                          <p style={{ fontSize: 13, color: 'var(--orange)', fontWeight: 700, marginTop: 4 }}>
                            {(+exp.liters).toFixed(2)} L
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
