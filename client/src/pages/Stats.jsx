import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { TrendingUp, Fuel as FuelIcon, Award, Clock, Lightbulb, Activity } from 'lucide-react';

const COLORS = ['#00D4AA','#7B6CF6','#FF8C42','#3B9EFF','#FEB019','#FF4560'];

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p style={{ fontSize:11, color:'var(--text-3)', marginBottom:4 }}>{label}</p>
      {payload.map((p,i) => <p key={i} style={{ fontSize:13, fontWeight:800, color:p.color }}>{p.name}: {(+p.value).toFixed(2)} DH</p>)}
    </div>
  );
};

function SectionTitle({ icon: Icon, color, title, sub }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
      <div style={{ width:34, height:34, borderRadius:10, background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <Icon size={16} color={color} />
      </div>
      <div>
        <p style={{ fontSize:14, fontWeight:800, color:'var(--text-1)' }}>{title}</p>
        {sub && <p style={{ fontSize:11, color:'var(--text-3)' }}>{sub}</p>}
      </div>
    </div>
  );
}

export default function Stats() {
  const { rides, gasExpenses, stats } = useApp();
  const [period, setPeriod] = useState('7');

  const days = +period;

  const revenueData = useMemo(() =>
    eachDayOfInterval({ start: subDays(new Date(), days-1), end: new Date() }).map(day => {
      const key = format(day,'yyyy-MM-dd');
      const dr  = rides.filter(r => format(new Date(r.date),'yyyy-MM-dd')===key);
      return { day: format(day,'dd/MM'), Brut: dr.reduce((s,r)=>s+(+r.price),0), Net: dr.reduce((s,r)=>s+(+r.netProfit),0), Tips: dr.reduce((s,r)=>s+(+(r.tip||0)),0) };
    }), [rides, period]);

  const gasData = useMemo(() =>
    eachDayOfInterval({ start: subDays(new Date(), days-1), end: new Date() }).map(day => {
      const key = format(day,'yyyy-MM-dd');
      const dg  = gasExpenses.filter(g => format(new Date(g.date),'yyyy-MM-dd')===key);
      return { day: format(day,'dd/MM'), Essence: dg.reduce((s,g)=>s+(+g.amount),0) };
    }), [gasExpenses, period]);

  const hourData = useMemo(() => {
    const h = Array.from({length:24},(_,i)=>({hour:`${i}h`,gain:0,count:0}));
    rides.forEach(r => { const i=new Date(r.date).getHours(); h[i].gain+=(+r.netProfit); h[i].count++; });
    return h.filter(x=>x.count>0).sort((a,b)=>b.gain-a.gain).slice(0,8);
  }, [rides]);

  const dowData = useMemo(() => {
    const days = ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
    const b = days.map(n=>({name:n,gain:0,count:0}));
    rides.forEach(r => { const d=new Date(r.date).getDay(); b[d].gain+=(+r.netProfit); b[d].count++; });
    return b;
  }, [rides]);

  const totalGross    = rides.reduce((s,r)=>s+(+r.price),0);
  const totalNet      = rides.reduce((s,r)=>s+(+r.netProfit),0);
  const totalTips     = rides.reduce((s,r)=>s+(+(r.tip||0)),0);
  const totalComm     = rides.reduce((s,r)=>s+(+r.commission),0);
  const totalFuelCost = rides.reduce((s,r)=>s+(+(r.fuelCost||0)),0);
  const totalGasExp   = gasExpenses.reduce((s,g)=>s+(+g.amount),0);
  const trueProfit    = totalNet - totalGasExp;
  const avgPerRide    = rides.length ? totalNet/rides.length : 0;
  const totalKm       = rides.reduce((s,r)=>s+(+(r.totalDistance||0)),0);

  const insights = useMemo(() => {
    const list = [];
    if (!rides.length) return list;
    const shortR = rides.filter(r=>(+r.rideDistance)<3);
    if (shortR.length/rides.length>0.4) list.push({e:'💡',t:`${Math.round(shortR.length/rides.length*100)}% de vos courses sont courtes (<3km) — moins rentables`});
    const eveningR = rides.filter(r=>{const h=new Date(r.date).getHours();return h>=18&&h<=22;});
    if (eveningR.length&&eveningR.reduce((s,r)=>s+(+r.netProfit),0)/eveningR.length>avgPerRide*1.15)
      list.push({e:'🌙',t:'Le soir (18h-22h) vous rapporte +15% par course — privilégiez ces horaires'});
    const friSat=rides.filter(r=>{const d=new Date(r.date).getDay();return d===5||d===6;});
    if (friSat.length&&friSat.reduce((s,r)=>s+(+r.netProfit),0)/friSat.length>avgPerRide)
      list.push({e:'🎉',t:'Vendredi & Samedi sont vos jours les plus rentables'});
    if (totalFuelCost/(totalGross||1)>0.25) list.push({e:'⛽',t:`Le carburant représente ${Math.round(totalFuelCost/totalGross*100)}% de vos gains bruts — élevé`});
    return list.slice(0,4);
  }, [rides, totalGross, totalFuelCost, avgPerRide]);

  const KPI = ({ label, value, sub, color='var(--text-1)', bg='var(--bg-2)', delay=0 }) => (
    <div className="stat-card anim-in" style={{ animationDelay:`${delay}s` }}>
      <p style={{ fontSize:11, color:'var(--text-3)', fontWeight:600, lineHeight:1.3 }}>{label}</p>
      <p style={{ fontSize:18, fontWeight:900, color, marginTop:5 }}>{typeof value==='number' ? value.toFixed(2) : value}<span style={{fontSize:11,color:'var(--text-3)',marginLeft:3,fontWeight:600}}>DH</span></p>
      {sub && <p style={{ fontSize:10, color:'var(--text-3)', marginTop:3 }}>{sub}</p>}
    </div>
  );

  return (
    <div className="anim-in">
      <header className="page-header" style={{ paddingBottom:12 }}>
        <h1 style={{ fontSize:22, fontWeight:900, color:'var(--text-1)' }}>Statistiques</h1>
        <p style={{ fontSize:12, color:'var(--text-3)', marginTop:4 }}>{rides.length} courses analysées</p>
      </header>

      <div style={{ padding:'0 16px', display:'flex', flexDirection:'column', gap:16, paddingBottom:24 }}>
        {/* KPI Grid */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <KPI label="Gain Brut Total"     value={totalGross}  sub={`+${totalTips.toFixed(2)} DH pourboires`}  color="var(--text-1)" delay={0} />
          <KPI label="Gain Net Total"      value={totalNet}    sub={`${rides.length} courses`}                  color="var(--green)"  delay={0.05} />
          <KPI label="Total Commissions"   value={totalComm}   sub="10.9% InDrive"                              color="var(--red)"    delay={0.1} />
          <KPI label="Profit Réel"         value={trueProfit}  sub="net − essence payée"                        color={trueProfit>=0?'var(--green)':'var(--red)'} delay={0.15} />
        </div>

        {/* Extra row */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
          {[
            {l:'Km total',    v:`${totalKm.toFixed(0)} km`},
            {l:'Moy/course',  v:`${avgPerRide.toFixed(2)} DH`},
            {l:'Litres achts',v:`${gasExpenses.reduce((s,g)=>s+(+(g.liters||0)),0).toFixed(1)} L`},
          ].map((x,i) => (
            <div key={i} className="glass" style={{ padding:'12px 10px', textAlign:'center' }}>
              <p style={{ fontSize:10, color:'var(--text-3)', fontWeight:600 }}>{x.l}</p>
              <p style={{ fontSize:13, fontWeight:800, color:'var(--text-1)', marginTop:5 }}>{x.v}</p>
            </div>
          ))}
        </div>

        {/* Period */}
        <div className="tab-bar">
          {[['7','7j'],['14','14j'],['30','30j'],['90','90j'],['365','1 an']].map(([v,l]) => (
            <button key={v} className={`tab-btn${period===v?' active':''}`} onClick={()=>setPeriod(v)}>{l}</button>
          ))}
        </div>

        {/* Revenue Chart */}
        <div className="glass" style={{ padding:'18px 14px' }}>
          <SectionTitle icon={TrendingUp} color="var(--green)" title="Revenus par Jour" sub="Brut / Net / Pourboires" />
          <ResponsiveContainer width="100%" height={170}>
            <AreaChart data={revenueData} margin={{top:4,right:4,left:-24,bottom:0}}>
              <defs>
                {[['Brut','#7B6CF6'],['Net','#00D4AA'],['Tips','#FEB019']].map(([k,c])=>(
                  <linearGradient key={k} id={`g${k}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={c} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={c} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{fontSize:10,fill:'var(--text-3)'}} />
              <YAxis tick={{fontSize:10,fill:'var(--text-3)'}} />
              <Tooltip content={<Tip/>} />
              <Area type="monotone" dataKey="Brut" stroke="#7B6CF6" fill="url(#gBrut)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="Net"  stroke="#00D4AA" fill="url(#gNet)"  strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="Tips" stroke="#FEB019" fill="url(#gTips)" strokeWidth={1.5} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Gas Chart */}
        <div className="glass" style={{ padding:'18px 14px' }}>
          <SectionTitle icon={FuelIcon} color="var(--orange)" title="Dépenses Essence" sub="Par jour (DH)" />
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={gasData} margin={{top:4,right:4,left:-24,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{fontSize:10,fill:'var(--text-3)'}} />
              <YAxis tick={{fontSize:10,fill:'var(--text-3)'}} />
              <Tooltip content={<Tip/>} />
              <Bar dataKey="Essence" fill="#FF8C42" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Best Hours */}
        {hourData.length > 0 && (
          <div className="glass" style={{ padding:'18px 14px' }}>
            <SectionTitle icon={Clock} color="var(--blue)" title="Meilleures Heures" sub="Gain net par créneau" />
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={hourData} margin={{top:4,right:4,left:-24,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="hour" tick={{fontSize:10,fill:'var(--text-3)'}} />
                <YAxis tick={{fontSize:10,fill:'var(--text-3)'}} />
                <Tooltip content={<Tip/>} />
                <Bar dataKey="gain" radius={[5,5,0,0]}>{hourData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Best Days */}
        <div className="glass" style={{ padding:'18px 14px' }}>
          <SectionTitle icon={Award} color="var(--yellow)" title="Gains / Jour de la Semaine" sub="Quel jour travailler ?" />
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={dowData} margin={{top:4,right:4,left:-24,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{fontSize:10,fill:'var(--text-3)'}} />
              <YAxis tick={{fontSize:10,fill:'var(--text-3)'}} />
              <Tooltip content={<Tip/>} />
              <Bar dataKey="gain" radius={[5,5,0,0]}>{dowData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Insights */}
        {insights.length > 0 && (
          <div className="glass" style={{ padding:'18px' }}>
            <SectionTitle icon={Lightbulb} color="var(--yellow)" title="Analyse Intelligente" sub="Basée sur vos données" />
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {insights.map((ins,i) => (
                <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:12, paddingTop:i>0?12:0, borderTop:i>0?'1px solid var(--border)':'none' }}>
                  <span style={{ fontSize:22 }}>{ins.e}</span>
                  <p style={{ fontSize:12, color:'var(--text-2)', lineHeight:1.6 }}>{ins.t}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
