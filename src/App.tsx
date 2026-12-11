import React, { useState, Suspense } from 'react';
import { useSession, signOut } from './lib/auth-client';
import { LoginScreen } from './components/LoginScreen';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { FrontOffice } from './components/FrontOffice';
import { Operations } from './components/Operations';
import { AIInsights } from './components/AIInsights';
import { POS } from './components/POS';
import { Rooms } from './components/Rooms';
import { Inventory } from './components/Inventory';
import { Finance } from './components/Finance';
import { HR } from './components/HR';
import { CRM } from './components/CRM';
import { Reports } from './components/Reports';
import { SystemAdmin } from './components/SystemAdmin';
import { OperationsMonitor } from "./components/OperationsMonitor";
import { DocumentCentre } from "./components/DocumentCentre";
import { ERPProvider, type UserRole } from './context/ERPContext';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Settings2, Database, Shield, Menu, LayoutDashboard, Hotel, ClipboardCheck, UtensilsCrossed, MoreHorizontal } from 'lucide-react';

function AppContent() {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <Dashboard />;
      case 'front-office':
      case 'operations':
        return <Operations />;
      case 'rooms':
        return <Rooms />;
      case 'restaurant':
        return <POS />;
      case 'inventory':
        return <Inventory />;
      case 'finance':
        return <Finance />;
      case 'hr':
        return <HR />;
      case 'crm':
        return <CRM />;
      case 'reports':
        return <Reports />;
      case 'ai-insights':
        return <AIInsights />;
      case 'operations-monitor':
        return <OperationsMonitor />;
      case 'document-centre':
        return <DocumentCentre />;
      case 'settings':
        return <SystemAdmin />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-slate-400">
            <h2 className="text-2xl font-bold text-slate-300">Module Under Construction</h2>
            <p>This enterprise component is currently being initialized.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 font-sans antialiased text-slate-800">
      <Sidebar 
        activeModule={activeModule} 
        setActiveModule={setActiveModule} 
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />
      
      <main className="flex-1 overflow-y-auto h-screen flex flex-col relative pb-16 md:pb-0">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-slate-950 text-white shadow-md z-20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 rounded-lg flex items-center justify-center font-black text-white shrink-0 shadow-lg shadow-indigo-900/20">
              WH
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-wide">White House Lodge</h1>
              <p className="text-[10px] text-slate-400">Management System</p>
            </div>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 bg-slate-800 rounded-md text-slate-300 hover:text-white"
          >
            <Menu size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto flex flex-col">
          <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15, ease: "easeInOut" }}
              className="min-h-full flex flex-col"
            >
              <Suspense fallback={
                <div className="flex items-center justify-center h-full min-h-[50vh]">
                  <Loader2 className="animate-spin text-blue-600" size={40} />
                </div>
              }>
                {renderModule()}
              </Suspense>
            </motion.div>
          </AnimatePresence>
          </div>
          <footer className="shrink-0 bg-slate-950 border-t border-slate-900 px-6 py-4 mt-auto select-none hidden md:block">
            <div className="flex items-center justify-between">
              <div className="flex gap-6">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">System Health</span>
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-mono text-emerald-400">CORE_ONLINE</span>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Business Date</span>
                  <span className="text-xs font-mono text-slate-300">2026-07-11</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Active Property</span>
                  <span className="text-xs font-mono text-slate-300">White House Lodge</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Pebbles Hospitality Cloud</span>
                <span className="text-xs font-bold text-slate-400">Powered by Purple Worth Studios</span>
              </div>
            </div>
          </footer>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-40 px-2 pb-1 pt-1 flex justify-around items-center h-16">
          <button 
            onClick={() => setActiveModule('dashboard')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeModule === 'dashboard' ? 'text-indigo-600' : 'text-slate-500'}`}
          >
            <LayoutDashboard size={20} />
            <span className="text-[10px] font-medium">Home</span>
          </button>
          <button 
            onClick={() => setActiveModule('front-office')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeModule === 'front-office' || activeModule === 'reservations' ? 'text-indigo-600' : 'text-slate-500'}`}
          >
            <Hotel size={20} />
            <span className="text-[10px] font-medium">Front Desk</span>
          </button>
          <button 
            onClick={() => setActiveModule('rooms')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeModule === 'rooms' ? 'text-indigo-600' : 'text-slate-500'}`}
          >
            <ClipboardCheck size={20} />
            <span className="text-[10px] font-medium">Rooms</span>
          </button>
          <button 
            onClick={() => setActiveModule('restaurant')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeModule === 'restaurant' ? 'text-indigo-600' : 'text-slate-500'}`}
          >
            <UtensilsCrossed size={20} />
            <span className="text-[10px] font-medium">POS</span>
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center w-full h-full space-y-1 text-slate-500"
          >
            <MoreHorizontal size={20} />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </main>
    </div>
  );
}

function AuthGate() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300"><Loader2 className="animate-spin mr-3" size={22} />Checking secure session...</div>;
  }

  if (!session?.user) return <LoginScreen />;

  const allowedRoles: UserRole[] = ['admin', 'manager', 'reception', 'housekeeping', 'chef', 'waiter', 'accountant', 'hr', 'maintenance'];
  const user = session.user;
  const role = allowedRoles.includes(user.staffRole as UserRole) ? user.role as UserRole : null;

  if (user.isActive === false || !role) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <Shield className="mx-auto mb-4 text-amber-400" size={32} />
          <h1 className="text-xl font-semibold text-white">Access unavailable</h1>
          <p className="mt-2 text-sm text-slate-400">This staff account is inactive or has no valid role. Please contact your system administrator.</p>
          <button onClick={() => signOut()} className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Sign out</button>
        </div>
      </div>
    );
  }

  return (
    <ERPProvider initialRole={role} initialProperty={user.propertyId || 'Lusaka_Branch_001'}>
      <div className="relative">
        <div className="fixed right-4 top-3 z-50 flex items-center gap-3 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur">
          <span className="max-w-[180px] truncate font-medium text-slate-700">{user.email}</span>
          <button onClick={() => signOut()} className="font-semibold text-indigo-600 hover:text-indigo-800">Sign out</button>
        </div>
        <AppContent />
      </div>
    </ERPProvider>
  );
}

export default function App() {
  return <AuthGate />;
}
