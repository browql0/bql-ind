import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, ArrowUpRight, ArrowDownLeft,
  Calendar, X, CreditCard, CheckCircle2, Banknote,
  Activity, Plus
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const QUICK_AMOUNTS = [50, 100, 150, 200, 300, 500];

export default function WalletPage() {
  const { walletBalance, walletTx, addWalletRecharge } = useApp();
  const navigate    = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ amount: '', note: '', date: format(new Date(), 'yyyy-MM-dd'), type: 'recharge' });

  const safeWalletTx = walletTx || [];
  const totalRecharged = safeWalletTx.filter(t => t.type === 'recharge').reduce((s, t) => s + (+t.amount), 0);
  const totalUsed      = safeWalletTx.filter(t => t.type === 'deduction').reduce((s, t) => s + (+t.amount), 0);
  const isLow = walletBalance < 20;

  const handleRecharge = e => {
    e.preventDefault();
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) return;
    addWalletRecharge({ ...form, amount: amt });
    setForm({ amount: '', note: '', date: format(new Date(), 'yyyy-MM-dd'), type: 'recharge' });
    setShowForm(false);
  };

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
        <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.02em' }}>InDrive Wallet</span>
        <div style={{ width: 40 }} /> {/* Spacer */}
      </header>

      {/* ── BALANCE AREA ── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 20px 40px' }}>
        <span style={{ 
          fontSize: 12, fontWeight: 700, color: 'var(--text-3)', 
          textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 12 
        }}>
          Solde Disponible
        </span>
        
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 24 }}>
          <span style={{
            fontSize: '4.5rem', fontWeight: 900, lineHeight: 0.9,
            letterSpacing: '-0.04em',
            background: isLow ? 'linear-gradient(180deg, #FF4560, #CC2040)' : 'linear-gradient(180deg, #FFFFFF, #A0A0B0)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            textShadow: isLow ? '0 8px 32px rgba(255,69,96,0.3)' : 'none'
          }}>
            {walletBalance.toFixed(2)}
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-3)', marginTop: 8 }}>DH</span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={() => setShowForm(v => !v)} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            background: 'none', border: 'none', cursor: 'pointer'
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: showForm ? 'var(--bg-2)' : 'linear-gradient(135deg, var(--green) 0%, #00B894 100%)',
              border: showForm ? '1px solid var(--border)' : 'none',
              boxShadow: showForm ? 'none' : '0 8px 24px rgba(0,212,170,0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: showForm ? 'var(--text-1)' : '#000', transition: 'all 0.2s'
            }}>
              {showForm ? <X size={24} /> : <Plus size={24} />}
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Recharger</span>
          </button>

          <button style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            background: 'none', border: 'none', cursor: 'default', opacity: 0.5
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: 'var(--bg-2)', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-1)'
            }}>
              <Activity size={20} />
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)' }}>Stats</span>
          </button>
        </div>
      </div>

      {/* ── STATS SUMMARY (Mini cards) ── */}
      <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32 }}>
        <div style={{
          background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 16,
          padding: '16px', display: 'flex', flexDirection: 'column', gap: 8
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 24, height: 24, borderRadius: 8, background: 'var(--green-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowUpRight size={14} color="var(--green)" />
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)' }}>Total Rechargé</span>
          </div>
          <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>{totalRecharged.toFixed(2)} <span style={{ fontSize: 12, color: 'var(--text-3)' }}>DH</span></span>
        </div>

        <div style={{
          background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 16,
          padding: '16px', display: 'flex', flexDirection: 'column', gap: 8
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 24, height: 24, borderRadius: 8, background: 'var(--red-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowDownLeft size={14} color="var(--red)" />
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)' }}>Commissions</span>
          </div>
          <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>{totalUsed.toFixed(2)} <span style={{ fontSize: 12, color: 'var(--text-3)' }}>DH</span></span>
        </div>
      </div>

      {/* ── RECHARGE FORM ── */}
      {showForm && (
        <div style={{ padding: '0 20px', marginBottom: 32 }}>
          <form onSubmit={handleRecharge} className="anim-scale" style={{
            background: 'var(--bg-1)', border: '1px solid var(--border-bright)',
            borderRadius: 24, padding: '24px',
            display: 'flex', flexDirection: 'column', gap: 20,
            boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
          }}>
            <div style={{ display: 'flex', background: 'var(--bg-0)', borderRadius: 12, padding: 4, marginBottom: 8 }}>
              {[['recharge', 'Recharge'], ['deduction', 'Déduction']].map(([v, l]) => (
                <button key={v} type="button" onClick={() => setForm(f => ({ ...f, type: v }))} style={{
                  flex: 1, padding: '8px', borderRadius: 8, border: 'none',
                  background: form.type === v ? 'var(--bg-2)' : 'transparent',
                  color: form.type === v ? 'var(--text-1)' : 'var(--text-3)',
                  fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s'
                }}>{l}</button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: form.type === 'recharge' ? 'var(--green-dim)' : 'var(--red-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {form.type === 'recharge' ? <CreditCard size={20} color="var(--green)" /> : <ArrowDownLeft size={20} color="var(--red)" />}
              </div>
              <div>
                <p style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)' }}>
                  {form.type === 'recharge' ? 'Montant à recharger' : 'Montant à déduire'}
                </p>
                <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Ajustez votre solde InDrive</p>
              </div>
            </div>

            <div>
              <div style={{ position: 'relative' }}>
                <input
                  type="text" inputMode="decimal"
                  placeholder="0.00" value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.') }))}
                  required autoFocus
                  style={{
                    width: '100%', background: 'var(--bg-0)', border: '1px solid var(--border)',
                    borderRadius: 16, padding: '16px 20px', fontSize: 24, fontWeight: 800,
                    color: 'var(--text-1)', outline: 'none', transition: 'border-color 0.2s',
                    textAlign: 'center'
                  }}
                />
                <span style={{ position: 'absolute', right: 24, top: '50%', transform: 'translateY(-50%)', fontSize: 16, fontWeight: 700, color: 'var(--text-3)' }}>DH</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {QUICK_AMOUNTS.map(amt => (
                  <button
                    key={amt} type="button"
                    onClick={() => setForm(f => ({ ...f, amount: String(amt) }))}
                    style={{
                      padding: '12px 8px', borderRadius: 12, cursor: 'pointer',
                      border: form.amount === String(amt) ? '1px solid var(--green)' : '1px solid var(--border)',
                      background: form.amount === String(amt) ? 'var(--green-dim)' : 'var(--bg-2)',
                      color: form.amount === String(amt) ? 'var(--green)' : 'var(--text-2)',
                      fontSize: 14, fontWeight: 700, fontFamily: 'inherit',
                      transition: 'all 0.15s',
                    }}
                  >
                    {amt}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>DATE</p>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 14px', color: 'var(--text-1)', fontSize: 14, outline: 'none' }} />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>NOTE</p>
                <input type="text" placeholder="Optionnel" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  style={{ width: '100%', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 14px', color: 'var(--text-1)', fontSize: 14, outline: 'none' }} />
              </div>
            </div>

            <button type="submit" style={{
              width: '100%', padding: '16px', borderRadius: 14, border: 'none',
              background: form.type === 'recharge' ? 'linear-gradient(135deg, var(--green) 0%, #00B894 100%)' : 'var(--red)',
              color: form.type === 'recharge' ? '#000' : '#fff', fontSize: 16, fontWeight: 800, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              boxShadow: form.type === 'recharge' ? '0 8px 20px rgba(0,212,170,0.3)' : '0 8px 20px rgba(255,69,96,0.3)', marginTop: 8
            }}>
              {form.type === 'recharge' ? <CheckCircle2 size={20} /> : <ArrowDownLeft size={20} />}
              {form.type === 'recharge' ? 'Valider la recharge' : 'Confirmer la déduction'}
            </button>
          </form>
        </div>
      )}

      {/* ── TRANSACTIONS LIST ── */}
      <div style={{ background: 'var(--bg-1)', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: '32px 20px', minHeight: '50vh', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-1)' }}>Activité récente</h2>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)', background: 'var(--bg-2)', padding: '4px 12px', borderRadius: 20 }}>
            {safeWalletTx.length}
          </span>
        </div>

        {safeWalletTx.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-3)' }}>
            <Banknote size={48} opacity={0.2} style={{ margin: '0 auto 16px' }} />
            <p style={{ fontSize: 15, fontWeight: 600 }}>Aucune transaction</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>Votre historique s'affichera ici</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {[...safeWalletTx]
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .map((t, idx) => {
                const isRecharge = t.type === 'recharge';
                const isDeduction = t.type === 'deduction';
                return (
                  <div key={t.id} className="anim-in" style={{ animationDelay: `${idx * 0.035}s` }}>
                    <div style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '16px 0',
                      borderBottom: idx === safeWalletTx.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.04)',
                    }}>
                      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                        <div style={{
                          width: 48, height: 48, borderRadius: 16, flexShrink: 0,
                          background: isRecharge ? 'rgba(0,212,170,0.08)' : 'rgba(255,69,96,0.08)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          {isRecharge
                            ? <ArrowUpRight size={22} color="var(--green)" />
                            : <ArrowDownLeft size={22} color="var(--red)" />
                          }
                        </div>
                        <div>
                          <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-1)', marginBottom: 2 }}>
                            {isRecharge ? 'Recharge Wallet' : isDeduction ? (t.note || 'Déduction / Ajustement') : 'Commission Course'}
                          </p>
                          <p style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500 }}>
                            {format(new Date(t.date), "d MMM yyyy", { locale: fr })}
                          </p>
                          {t.note && (
                            <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
                              {t.note}
                            </p>
                          )}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span style={{
                          fontSize: 16, fontWeight: 800,
                          color: isRecharge ? 'var(--green)' : 'var(--text-1)',
                        }}>
                          {isRecharge ? '+' : '−'}{(+t.amount).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
