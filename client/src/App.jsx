import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import AddRide from './pages/AddRide';
import FuelPage from './pages/Fuel';
import WalletPage from './pages/Wallet';
import History from './pages/History';
import Stats from './pages/Stats';
import CalendarView from './pages/CalendarView';

function GlobalSkeleton() {
  return (
    <div className="anim-in" style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100dvh - 88px)', background: 'var(--bg-0)', padding: '24px 20px', paddingTop: 'max(24px, calc(env(safe-area-inset-top) + 12px))' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 32 }}>
        <div className="skeleton" style={{ width: 140, height: 28, borderRadius: 8 }} />
        <div className="skeleton" style={{ width: 40, height: 40, borderRadius: '50%' }} />
      </div>
      
      <div className="skeleton" style={{ width: 120, height: 16, borderRadius: 6, margin: '0 auto 16px' }} />
      <div className="skeleton" style={{ width: 220, height: 60, borderRadius: 12, margin: '0 auto 32px' }} />
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 40 }}>
        <div className="skeleton" style={{ height: 80, borderRadius: 16 }} />
        <div className="skeleton" style={{ height: 80, borderRadius: 16 }} />
        <div className="skeleton" style={{ height: 80, borderRadius: 16 }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
        <div className="skeleton" style={{ height: 110, borderRadius: 16 }} />
        <div className="skeleton" style={{ height: 110, borderRadius: 16 }} />
      </div>

      <div className="skeleton" style={{ height: 140, borderRadius: 24, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 80, borderRadius: 16 }} />
    </div>
  );
}

function AppInner() {
  const { toast, isAppReady } = useApp();
  return (
    <div className="app-container">
      {toast && <Toast type={toast.type} message={toast.message} />}
      <main className="page-content">
        {!isAppReady ? (
          <GlobalSkeleton />
        ) : (
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/add-ride"  element={<AddRide />} />
            <Route path="/fuel"      element={<FuelPage />} />
            <Route path="/wallet"    element={<WalletPage />} />
            <Route path="/history"   element={<History />} />
            <Route path="/stats"     element={<Stats />} />
            <Route path="/calendar"  element={<CalendarView />} />
          </Routes>
        )}
      </main>
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppInner />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
