import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight, Award, Navigation, MapPin, Banknote, CreditCard, Fuel } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths, getDay } from 'date-fns';
import { fr } from 'date-fns/locale';

function DailyDetailCard({ day, rides, frLocale }) {
  const dayStr = format(day, 'yyyy-MM-dd');
  const dailyRides = rides.filter(r => format(new Date(r.date), 'yyyy-MM-dd') === dayStr);
  const dailyGross = dailyRides.reduce((s, r) => s + +r.price, 0);
  const dailyTips = dailyRides.reduce((s, r) => s + +(r.tip || 0), 0);
  const dailyNet = dailyRides.reduce((s, r) => s + +r.netProfit, 0);
  const dailyDist = dailyRides.reduce((s, r) => s + +(r.totalDistance || 0), 0);
  const dailyComm = dailyRides.reduce((s, r) => s + +(r.commission || 0), 0);
  const dailyFuel = dailyRides.reduce((s, r) => s + +(r.fuelCoveredByPersonal || 0), 0);

  return (
    <div className="anim-in" style={{ marginTop: 24, background: 'var(--bg-1)', borderRadius: 24, padding: '24px 20px', border: '1px solid var(--border)' }}>
      <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)', marginBottom: 20, textTransform: 'capitalize' }}>
        Détails du {format(day, 'EEEE d MMMM', { locale: frLocale })}
      </h3>

      {dailyRides.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--text-3)', textAlign: 'center', padding: '20px 0' }}>Aucune course enregistrée ce jour.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ background: 'var(--bg-2)', padding: '16px', borderRadius: 16, border: '1px solid var(--border)' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', marginBottom: 4 }}>Profit Net</p>
              <p style={{ fontSize: 22, fontWeight: 900, color: dailyNet >= 0 ? 'var(--green)' : 'var(--red)' }}>
                {dailyNet.toFixed(1)} <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)' }}>DH</span>
              </p>
            </div>
            <div style={{ background: 'var(--bg-2)', padding: '16px', borderRadius: 16, border: '1px solid var(--border)' }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', marginBottom: 4 }}>Gain Brut</p>
              <p style={{ fontSize: 22, fontWeight: 900, color: 'var(--text-1)' }}>
                {dailyGross.toFixed(1)} <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-3)' }}>DH</span>
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-2)', padding: '12px 16px', borderRadius: 16, border: '1px solid var(--border)' }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(254,176,25,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Award size={16} color="var(--yellow)" />
              </div>
              <div>
                <p style={{ fontSize: 10, color: 'var(--text-3)', fontWeight: 600 }}>Pourboires</p>
                <p style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-1)' }}>{dailyTips.toFixed(1)} DH</p>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-2)', padding: '12px 16px', borderRadius: 16, border: '1px solid var(--border)' }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(59,158,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Navigation size={16} color="var(--blue)" />
              </div>
              <div>
                <p style={{ fontSize: 10, color: 'var(--text-3)', fontWeight: 600 }}>Distance</p>
                <p style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-1)' }}>{dailyDist.toFixed(1)} km</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-2)', borderRadius: 16, border: '1px solid var(--border)' }}>
            <div>
              <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600 }}>Commissions</p>
              <p style={{ fontSize: 13, fontWeight: 800, color: 'var(--red)' }}>-{dailyComm.toFixed(1)} DH</p>
            </div>
            <div>
              <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600 }}>Essence (Perso)</p>
              <p style={{ fontSize: 13, fontWeight: 800, color: 'var(--orange)' }}>-{dailyFuel.toFixed(1)} DH</p>
            </div>
            <div>
              <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600 }}>Courses</p>
              <p style={{ fontSize: 13, fontWeight: 800, color: 'var(--text-1)' }}>{dailyRides.length}</p>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

export default function CalendarView() {
  const { rides } = useApp();
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState(null);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const daysInMonth = useMemo(() => {
    return eachDayOfInterval({
      start: startOfMonth(currentMonth),
      end: endOfMonth(currentMonth)
    });
  }, [currentMonth]);

  const blanks = Array.from({ length: (getDay(startOfMonth(currentMonth)) + 6) % 7 }).map((_, i) => <div key={`blank-${i}`} className="blank" />);

  const monthEarnings = useMemo(() => {
    let total = 0;
    daysInMonth.forEach(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const dailyRides = rides.filter(r => format(new Date(r.date), 'yyyy-MM-dd') === dayStr);
      total += dailyRides.reduce((s, r) => s + +r.netProfit, 0);
    });
    return total;
  }, [rides, daysInMonth]);

  return (
    <div className="anim-in" style={{ paddingBottom: 120, minHeight: '100dvh', background: 'var(--bg-0)' }}>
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
          <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: '0.02em', display: 'block' }}>Calendrier</span>
          <span style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600 }}>Gains Journaliers</span>
        </div>
        <div style={{ width: 40 }} />
      </header>

      <div style={{ padding: '0 20px' }}>
        <div style={{ background: 'var(--bg-1)', borderRadius: 24, padding: '24px 16px', border: '1px solid var(--border)' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <button onClick={prevMonth} style={{ background: 'var(--bg-2)', border: 'none', width: 36, height: 36, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-1)', cursor: 'pointer' }}><ChevronLeft size={18} /></button>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-1)', textTransform: 'capitalize' }}>
              {format(currentMonth, 'MMMM yyyy', { locale: fr })}
            </h2>
            <button onClick={nextMonth} style={{ background: 'var(--bg-2)', border: 'none', width: 36, height: 36, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-1)', cursor: 'pointer' }}><ChevronRight size={18} /></button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Total Net ce mois</p>
              <p style={{ fontSize: 28, fontWeight: 900, color: 'var(--green)' }}>{monthEarnings.toFixed(1)} <span style={{ fontSize: 14, color: 'var(--text-3)' }}>DH</span></p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 12 }}>
            {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: 'var(--text-3)' }}>{d}</div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
            {blanks}
            {daysInMonth.map(day => {
              const dayStr = format(day, 'yyyy-MM-dd');
              const dailyRides = rides.filter(r => format(new Date(r.date), 'yyyy-MM-dd') === dayStr);
              const netProfit = dailyRides.reduce((s, r) => s + +r.netProfit, 0);
              
              const isTodayDay = isToday(day);
              const isSelected = selectedDay && isSameDay(day, selectedDay);
              const hasEarnings = netProfit > 0;
              const hasLoss = netProfit < 0;

              return (
                <div key={dayStr} onClick={() => setSelectedDay(day)} style={{
                  aspectRatio: '1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  background: isSelected ? 'var(--green-dim)' : isTodayDay ? 'rgba(0, 212, 170, 0.15)' : hasEarnings ? 'var(--bg-2)' : 'transparent',
                  border: isSelected ? '2px solid var(--green)' : isTodayDay ? '1px solid var(--green)' : hasEarnings ? '1px solid var(--border)' : '1px dashed rgba(255,255,255,0.05)',
                  borderRadius: 12,
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: isSelected ? '0 4px 12px rgba(0,212,170,0.3)' : 'none',
                }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: isSelected || isTodayDay ? 'var(--green)' : 'var(--text-1)' }}>
                    {format(day, 'd')}
                  </span>
                  {hasEarnings && (
                    <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--green)', marginTop: 2 }}>{netProfit.toFixed(0)}</span>
                  )}
                  {hasLoss && (
                    <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--red)', marginTop: 2 }}>{netProfit.toFixed(0)}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {selectedDay && <DailyDetailCard day={selectedDay} rides={rides} frLocale={fr} />}
      </div>
    </div>
  );
}
