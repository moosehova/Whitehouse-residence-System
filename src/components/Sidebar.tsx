import React, { useState, useRef, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Hotel, 
  CalendarDays, 
  Calendar, 
  ClipboardCheck, 
  RefreshCw, 
  Wrench, 
  AlertCircle,
  UtensilsCrossed, 
  Beer, 
  Monitor, 
  
  Bookmark, 
  ConciergeBell,
  Package, 
  Archive, 
  ShoppingBag, 
  Truck, 
  ShoppingCart, 
  ArrowLeftRight,
  Wallet, 
  BookOpen, 
  Receipt, 
  Building, 
  Landmark, 
  PiggyBank, 
  Briefcase, 
  Percent, 
  FileCheck,
  Users, 
  UserPlus, 
  Fingerprint, 
  CalendarOff, 
  Award, 
  GraduationCap,
  UserCheck, 
  ShieldCheck, 
  Globe, 
  Star, 
  Mail, 
  Megaphone, 
  Tag,
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  PieChart, 
  Database, 
  HardDrive,
  Shield, 
  UserX, 
  Lock, 
  Settings2, 
  Key, 
  ListCollapse, 
  Search, 
  Activity,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  LogOut,
  Settings,
  Circle,
  CheckCircle,
  Clock
, FileText } from 'lucide-react';
import { motion, AnimatePresence  } from 'motion/react';
import { cn  } from '../lib/utils';
import { useERP, UserRole  } from '../context/ERPContext';

interface SidebarProps {
  isMobileMenuOpen?: boolean;
  setIsMobileMenuOpen?: (open: boolean) => void;
  activeModule: string;
  setActiveModule: (module: string) => void;
}

// Full Enterprise ERP Modules mapping with Role Access and Custom Icons
interface ERPModule {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
  badgeKey?: 'reservations' | 'housekeeping' | 'inventory' | 'maintenance';
  roles: UserRole[];
}

interface ERPCategory {
  id: string;
  name: string;
  modules: ERPModule[];
}

const erpMenuConfig: ERPCategory[] = [
  {
    id: 'core',
    name: 'CORE',
    modules: [
      { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, color: 'text-slate-400', roles: ['admin', 'manager', 'reception', 'housekeeping', 'chef', 'waiter', 'accountant', 'hr', 'maintenance'] },
      { id: 'front-office', name: 'Operations', icon: ConciergeBell, color: 'text-slate-400', badgeKey: 'reservations', roles: ['admin', 'manager', 'reception', 'housekeeping', 'maintenance'] },
      { id: 'finance', name: 'Finance', icon: Wallet, color: 'text-slate-400', roles: ['admin', 'manager', 'accountant'] },
      { id: 'inventory', name: 'Inventory', icon: Package, color: 'text-slate-400', badgeKey: 'inventory', roles: ['admin', 'manager', 'housekeeping', 'chef', 'maintenance', 'accountant'] },
      { id: 'restaurant', name: 'Restaurant', icon: UtensilsCrossed, color: 'text-slate-400', roles: ['admin', 'manager', 'chef', 'waiter', 'reception'] },
      { id: 'hr', name: 'HR', icon: Users, color: 'text-slate-400', roles: ['admin', 'manager', 'hr', 'accountant'] },
      { id: 'crm', name: 'CRM', icon: UserCheck, color: 'text-slate-400', roles: ['admin', 'manager', 'reception'] },
      { id: 'document-centre', name: 'Document Centre', icon: FileText, color: 'text-slate-400', roles: ['admin', 'manager', 'reception', 'accountant', 'hr'] },
      { id: 'reports', name: 'Reports', icon: BarChart3, color: 'text-slate-400', roles: ['admin', 'manager', 'reception', 'accountant', 'hr'] },
      { id: 'settings', name: 'Administration', icon: Settings, color: 'text-slate-400', roles: ['admin', 'manager'] },
    ]
  }
];


export function Sidebar({ activeModule, setActiveModule, isMobileMenuOpen, setIsMobileMenuOpen }: SidebarProps) {
  const { 
    rooms, 
    reservations, 
    inventory, 
    maintenanceRequests, 
    housekeepingTasks,
    financeTransactions,
    currentRole, 
    setCurrentRole, 
    currentProperty, 
    setCurrentProperty,
    addNotification 
  } = useERP();

  // Sidebar compact state (minimized view) with local storage persistence
  const [isCollapsed, setIsCollapsed] = useState(() => localStorage.getItem('sidebar_collapsed') === 'true');

  // Expanded categories map
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    operations: true,
    food_beverage: true,
    finance: true,
    system: true
  });

  // Property Switcher state
  const [showPropertyDropdown, setShowPropertyDropdown] = useState(false);
  const propertyDropdownRef = useRef<HTMLDivElement>(null);

  // Role Switcher state
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const roleDropdownRef = useRef<HTMLDivElement>(null);

  // Universal Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    guests: any[];
    rooms: any[];
    inventory: any[];
    staff: any[];
  } | null>(null);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  // Selected Detail Modal state (for quick search interactions)
  const [selectedDetail, setSelectedDetail] = useState<{
    type: 'guest' | 'room' | 'inventory';
    data: any;
  } | null>(null);

  // Dynamic badge counts computed directly from ERP State!
  const badges = {
    reservations: reservations.filter(r => r.status === 'confirmed' || r.status === 'vip' || r.status === 'pending-payment').length,
    housekeeping: housekeepingTasks.filter(t => t.status === 'pending' || t.status === 'cleaning').length,
    inventory: inventory.filter(i => i.quantity < i.minLevel).length,
    maintenance: maintenanceRequests.filter(req => req.status === 'pending' || req.status === 'in-progress').length
  };

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (propertyDropdownRef.current && !propertyDropdownRef.current.contains(event.target as Node)) {
        setShowPropertyDropdown(false);
      }
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target as Node)) {
        setShowRoleDropdown(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle universal search queries
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    const query = searchQuery.toLowerCase();

    // 1. Search guests & reservations
    const matchedGuests = reservations.filter(res => 
      res.guestName.toLowerCase().includes(query) || 
      res.id.toLowerCase().includes(query) || 
      res.roomNumber.includes(query)
    ).slice(0, 4);

    // 2. Search rooms
    const matchedRooms = rooms.filter(room => 
      room.number.includes(query) || 
      room.type.toLowerCase().includes(query) || 
      room.housekeepingStatus.toLowerCase().includes(query)
    ).slice(0, 4);

    // 3. Search inventory
    const matchedInventory = inventory.filter(item => 
      item.name.toLowerCase().includes(query) || 
      item.category.toLowerCase().includes(query)
    ).slice(0, 4);

    // 4. Search staff
    const matchedStaff = [
      { name: 'Mary Phiri', department: 'Housekeeping', position: 'Supervisor' },
      { name: 'Chanda Kapwepwe', department: 'Front Office', position: 'Duty Manager' },
      { name: 'Michael Tembo', department: 'Maintenance', position: 'Lead Tech' },
      { name: 'Brighton Zulu', department: 'Kitchen', position: 'Head Chef' },
      { name: 'Musole Chitoti', department: 'Management', position: 'General Manager' }
    ].filter(staff => 
      staff.name.toLowerCase().includes(query) || 
      staff.department.toLowerCase().includes(query) || 
      staff.position.toLowerCase().includes(query)
    ).slice(0, 4);

    setSearchResults({
      guests: matchedGuests,
      rooms: matchedRooms,
      inventory: matchedInventory,
      staff: matchedStaff
    });
  }, [searchQuery, reservations, rooms, inventory]);

  const toggleCategory = (catId: string) => {
    if (isCollapsed) {
      setIsCollapsed(false);
    }
    setExpandedCategories(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const handlePropertySwitch = (propName: string) => {
    setCurrentProperty(propName);
    setShowPropertyDropdown(false);
    addNotification(`⚡ ERP DATABASE SWITCHED: Connected to ${propName} ledger core.`);
  };

  const handleRoleSwitch = (role: UserRole) => {
    setCurrentRole(role);
    setShowRoleDropdown(false);
    addNotification(`👤 ROLE SHIFT: Active profile updated to [${role.toUpperCase()}]. Permissions applied.`);
  };

  // Compute stats for top card
  const occupiedCount = rooms.filter(r => r.status === 'occupied').length;
  const occupancyPercent = ((occupiedCount / rooms.length) * 100).toFixed(0);
  const roomsAvailable = rooms.filter(r => r.status === 'available').length;
  const guestsInHouse = reservations
    .filter(r => r.status === 'checked-in' || r.status === 'vip')
    .reduce((acc, curr) => acc + curr.adults + curr.children, 0);
  const totalRevenueZMW = financeTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  // Role names lookup
  const roleDisplayNames: Record<UserRole, string> = {
    admin: 'Super Admin',
    manager: 'General Manager',
    reception: 'Front Office Lead',
    housekeeping: 'Housekeeping Lead',
    chef: 'F&B Head Chef',
    waiter: 'POS Waiter',
    accountant: 'Chief Accountant',
    hr: 'HR Director',
    maintenance: 'Facilities Lead'
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen?.(false)}
            className="md:hidden fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "bg-slate-950 text-slate-300 h-screen flex flex-col border-r border-slate-900 shadow-2xl shrink-0 transition-all duration-300 z-50 select-none overflow-hidden",
        "fixed md:relative top-0 left-0 bottom-0",
        isMobileMenuOpen ? "translate-x-0 w-[290px]" : "-translate-x-full md:translate-x-0",
        isCollapsed && !isMobileMenuOpen ? "md:w-[88px]" : "md:w-[290px]"
      )}>
        
        {/* Collapse Toggle Arrow (Desktop Only) */}
        <button 
          onClick={() => {
            const next = !isCollapsed;
            setIsCollapsed(next);
            localStorage.setItem('sidebar_collapsed', String(next));
          }}
          className="hidden md:flex absolute top-5 -right-3 w-6 h-6 bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-full items-center justify-center text-slate-400 hover:text-white transition-all shadow-md z-40 cursor-pointer"
        >
          {isCollapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
        </button>

        {/* SINGLE CONTINUOUS SCROLLABLE PANEL */}
        <div className="flex-1 overflow-y-auto scrollbar-thin flex flex-col">

          {/* 1. Brand Logo & Multi-Property Selector */}
          <div ref={propertyDropdownRef} className="shrink-0 p-4 border-b border-slate-900 relative z-20">
            <div className="flex items-center justify-between mb-4 md:hidden">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Menu</span>
              <button onClick={() => setIsMobileMenuOpen?.(false)} className="text-slate-400 hover:text-white">
                <LogOut size={18} />
              </button>
            </div>
            
            <button 
              onClick={() => (!isCollapsed || isMobileMenuOpen) && setShowPropertyDropdown(!showPropertyDropdown)}
              className={cn(
                "w-full flex items-center gap-3 py-2 px-2 rounded-xl transition-all text-left",
                (isCollapsed && !isMobileMenuOpen) ? "justify-center cursor-default" : "hover:bg-slate-900/60 cursor-pointer border border-transparent hover:border-slate-800"
              )}
            >
              <div className={cn(
                "bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center font-black text-white shrink-0 shadow-lg shadow-blue-900/20",
                (isCollapsed && !isMobileMenuOpen) ? "w-10 h-10 text-sm" : "w-12 h-12 text-lg"
              )}>
                WH
              </div>
              {(!isCollapsed || isMobileMenuOpen) && (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-white tracking-wide truncate">White House Lodge</span>
                    <ChevronDown size={14} className="text-slate-500 shrink-0" />
                  </div>
                  <p className="text-[11px] text-indigo-400 mt-0.5 truncate font-medium">{currentProperty}</p>
                </div>
              )}
            </button>

            {/* Property Dropdown Dialog */}
            <AnimatePresence>
              {showPropertyDropdown && !isCollapsed && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-3 right-3 top-20 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 z-50 overflow-hidden"
                >
                  <div className="px-2 py-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800">
                    Select Active Property
                  </div>
                  {[
                    'White House Lodge (Lusaka)',
                    'White House 2 (Copperbelt)',
                    'Pebbles Guest House (Livingstone)'
                  ].map((prop) => (
                    <button
                      key={prop}
                      onClick={() => handlePropertySwitch(prop)}
                      className={cn(
                        "w-full text-left text-xs font-medium px-2.5 py-2 mt-1 rounded-md transition-colors flex items-center justify-between",
                        currentProperty === prop 
                          ? "bg-indigo-600/20 text-indigo-300 font-bold" 
                          : "text-slate-300 hover:bg-slate-800/80"
                      )}
                    >
                      <span>{prop}</span>
                      {currentProperty === prop && <Circle className="fill-indigo-400 text-indigo-400" size={6} />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 2. Operational Control Panel */}
          {(!isCollapsed || isMobileMenuOpen) && (
            <div className="px-4 py-4 bg-slate-950 border-b border-slate-900 shrink-0">
              <div className="space-y-3">
                {/* Top Row: Date & Weather */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Business Date</span>
                    <span className="font-bold text-white">12 Jul 2026</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Weather</span>
                    <span className="font-bold text-amber-400">☀️ 26°C</span>
                  </div>
                </div>

                {/* Main KPIs */}
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex flex-col justify-between hover:bg-slate-800/80 transition-colors cursor-pointer">
                    <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Revenue Today</span>
                    <span className="font-black text-emerald-400 text-sm mt-1">K{totalRevenueZMW.toLocaleString()}</span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex flex-col justify-between hover:bg-slate-800/80 transition-colors cursor-pointer">
                    <div className="flex justify-between items-start">
                      <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">Occupancy</span>
                      <span className="text-[8px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded uppercase font-bold">{occupiedCount}/{rooms.length}</span>
                    </div>
                    <span className="font-black text-white text-sm mt-1">{occupancyPercent}%</span>
                  </div>
                </div>

                {/* Operational Metrics */}
                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 text-center hover:bg-slate-800/80 transition-colors cursor-pointer">
                    <span className="block text-[8px] uppercase tracking-wider text-slate-500">Guests</span>
                    <span className="font-bold text-indigo-400 block mt-0.5 text-xs">{guestsInHouse}</span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 text-center hover:bg-slate-800/80 transition-colors cursor-pointer">
                    <span className="block text-[8px] uppercase tracking-wider text-slate-500">Arr/Dep</span>
                    <span className="font-bold text-white block mt-0.5 text-xs">8 <span className="text-slate-600">/</span> 5</span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 text-center hover:bg-slate-800/80 transition-colors cursor-pointer">
                    <span className="block text-[8px] uppercase tracking-wider text-slate-500">Dirty</span>
                    <span className="font-bold text-amber-400 block mt-0.5 text-xs">{rooms.filter(r => r.housekeepingStatus === 'dirty').length}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. Universal Search Bar */}
          <div ref={searchContainerRef} className="p-4 relative border-b border-slate-900 shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
              <input 
                type="text"
                placeholder={(isCollapsed && !isMobileMenuOpen) ? "🔍" : "Search anything..."}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => setShowSearchResults(true)}
                className={cn(
                  "w-full bg-slate-900 text-sm text-white rounded-xl pl-9 pr-3 py-2 border border-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-500",
                  (isCollapsed && !isMobileMenuOpen) && "pl-3 text-center"
                )}
              />
            </div>

            {/* Quick Search Floating Panel */}
            <AnimatePresence>
              {showSearchResults && searchQuery.trim() && !isCollapsed && searchResults && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-3 right-3 top-13 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 z-50 max-h-80 overflow-y-auto"
                >
                  {/* Guests/Res Section */}
                  {searchResults.guests.length > 0 && (
                    <div className="mb-2">
                      <div className="px-2 py-1 text-[8px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-850">
                        Guests & Reservations
                      </div>
                      {searchResults.guests.map(g => (
                        <button 
                          key={g.id}
                          onClick={() => {
                            setSelectedDetail({ type: 'guest', data: g });
                            setShowSearchResults(false);
                          }}
                          className="w-full text-left p-1.5 hover:bg-slate-800 rounded mt-1 flex justify-between items-center text-xs text-slate-300"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-white truncate">{g.guestName}</p>
                            <p className="text-[10px] text-slate-500 truncate">{g.id} • Room {g.roomNumber}</p>
                          </div>
                          <span className="text-[9px] px-1.5 py-0.5 bg-blue-900/30 text-blue-300 rounded uppercase font-bold shrink-0">{g.status}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Rooms Section */}
                  {searchResults.rooms.length > 0 && (
                    <div className="mb-2">
                      <div className="px-2 py-1 text-[8px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-850">
                        Rooms Matrix
                      </div>
                      {searchResults.rooms.map(r => (
                        <button 
                          key={r.id}
                          onClick={() => {
                            setSelectedDetail({ type: 'room', data: r });
                            setShowSearchResults(false);
                          }}
                          className="w-full text-left p-1.5 hover:bg-slate-800 rounded mt-1 flex justify-between items-center text-xs text-slate-300"
                        >
                          <div>
                            <p className="font-bold text-white">Room {r.number}</p>
                            <p className="text-[10px] text-slate-500">{r.type} Floor {r.floor}</p>
                          </div>
                          <span className={cn(
                            "text-[9px] px-1.5 py-0.5 rounded uppercase font-bold shrink-0",
                            r.status === 'available' ? 'bg-emerald-900/30 text-emerald-300' :
                            r.status === 'occupied' ? 'bg-indigo-900/30 text-indigo-300' : 'bg-rose-900/30 text-rose-300'
                          )}>{r.status}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Inventory Section */}
                  {searchResults.inventory.length > 0 && (
                    <div className="mb-2">
                      <div className="px-2 py-1 text-[8px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-850">
                        Inventory Items
                      </div>
                      {searchResults.inventory.map(item => (
                        <button 
                          key={item.id}
                          onClick={() => {
                            setSelectedDetail({ type: 'inventory', data: item });
                            setShowSearchResults(false);
                          }}
                          className="w-full text-left p-1.5 hover:bg-slate-800 rounded mt-1 flex justify-between items-center text-xs text-slate-300"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-white truncate">{item.name}</p>
                            <p className="text-[10px] text-slate-500 truncate">{item.category} • Stock: {item.quantity} {item.unit}</p>
                          </div>
                          {item.quantity < item.minLevel && (
                            <span className="text-[8px] px-1.5 py-0.5 bg-rose-950 text-rose-300 rounded font-bold shrink-0">LOW</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Staff Section */}
                  {searchResults.staff.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[8px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-850">
                        Staff Directory
                      </div>
                      {searchResults.staff.map(st => (
                        <div 
                          key={st.name}
                          className="p-1.5 mt-1 text-xs"
                        >
                          <p className="font-bold text-white">{st.name}</p>
                          <p className="text-[10px] text-slate-500">{st.department} • {st.position}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* No Results Fallback */}
                  {searchResults.guests.length === 0 && searchResults.rooms.length === 0 && searchResults.inventory.length === 0 && searchResults.staff.length === 0 && (
                    <div className="p-4 text-center text-slate-500 text-xs">
                      No active assets matching query
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 4. Collapsible dynamic role-based Menu Grid */}
          <nav className="px-3 py-6 space-y-8 flex-1">
            {erpMenuConfig.map((category) => {
              // Filter modules inside this category by checking user role permissions!
              const allowedModules = category.modules.filter(mod => 
                mod.roles.includes(currentRole)
              );

              // Hide entire category if no modules are accessible to this role
              if (allowedModules.length === 0) return null;

              const isOpen = expandedCategories[category.id];

              return (
                <div key={category.id} className="space-y-2">
                  {/* Category Header (collapsible) */}
                  {(!isCollapsed || isMobileMenuOpen) ? (
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className="w-full flex items-center justify-between px-2 pb-1 text-[11px] font-bold text-slate-500 uppercase tracking-widest hover:text-slate-300 transition-colors text-left select-none"
                    >
                      <span>{category.name}</span>
                      {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  ) : (
                    <div className="h-[1px] bg-slate-900 my-4" />
                  )}

                  {/* Modules Grid */}
                  <AnimatePresence initial={false}>
                    {(isOpen || (isCollapsed && !isMobileMenuOpen)) && (
                      <motion.div
                        initial={(isCollapsed && !isMobileMenuOpen) ? undefined : { height: 0, opacity: 0 }}
                        animate={(isCollapsed && !isMobileMenuOpen) ? undefined : { height: "auto", opacity: 1 }}
                        exit={(isCollapsed && !isMobileMenuOpen) ? undefined : { height: 0, opacity: 0 }}
                        className="overflow-hidden space-y-2"
                      >
                        {allowedModules.map((mod) => {
                          const Icon = mod.icon;
                          const isActive = activeModule === mod.id;
                          const badgeValue = mod.badgeKey ? badges[mod.badgeKey] : 0;

                          return (
                            <button
                              key={mod.id}
                              onClick={() => {
                                setActiveModule(mod.id);
                                if (window.innerWidth < 768) {
                                  setIsMobileMenuOpen?.(false);
                                }
                              }}
                              className={cn(
                                "w-full flex items-center rounded-xl py-3.5 px-4 min-h-[52px] text-[15px] font-medium tracking-wide transition-all duration-300 ease-out group relative cursor-pointer",
                                isActive 
                                  ? "bg-indigo-600 text-white font-extrabold shadow-lg shadow-indigo-600/20" 
                                  : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-100"
                              )}
                            >
                              <Icon size={24} className={cn(
                                "shrink-0 transition-transform duration-300 group-hover:scale-105",
                                isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300",
                                (isCollapsed && !isMobileMenuOpen) ? "mx-auto" : "mr-4"
                              )} />
                              
                              {(!isCollapsed || isMobileMenuOpen) && (
                                <span className="truncate flex-1">{mod.name}</span>
                              )}

                              {/* Badge count */}
                              {badgeValue > 0 && (
                                <span className={cn(
                                  "text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0",
                                  mod.badgeKey === 'inventory' ? "bg-amber-500 text-white" :
                                  mod.badgeKey === 'maintenance' ? "bg-orange-500 text-white" :
                                  "bg-rose-500 text-white",
                                  (isCollapsed && !isMobileMenuOpen) ? "absolute -top-1 -right-1" : "ml-2",
                                  isActive && "bg-white/20 text-white"
                                )}>
                                  {badgeValue}
                                </span>
                              )}

                              {/* Tooltip for Compact mode */}
                              {(isCollapsed && !isMobileMenuOpen) && (
                                <div className="absolute left-16 bg-slate-800 text-white text-xs px-3 py-1.5 rounded-lg shadow-xl border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50 font-medium">
                                  {mod.name} {badgeValue > 0 ? `(${badgeValue})` : ''}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* 5. User Profile Card & Role Switcher */}
          <div ref={roleDropdownRef} className="shrink-0 p-4 border-t border-slate-900 bg-slate-950/50 relative z-20">
            <button 
              onClick={() => (!isCollapsed || isMobileMenuOpen) && setShowRoleDropdown(!showRoleDropdown)}
              className={cn(
                "w-full flex items-center gap-3 p-2 rounded-xl transition-all text-left",
                (isCollapsed && !isMobileMenuOpen) ? "justify-center" : "hover:bg-slate-900 border border-transparent hover:border-slate-800"
              )}
            >
              {/* Avatar Circle with online pulse */}
              <div className="relative shrink-0 select-none">
                <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-full flex items-center justify-center text-sm font-black text-white shadow-md">
                  MC
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-slate-950 rounded-full"></span>
              </div>

              {(!isCollapsed || isMobileMenuOpen) && (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white truncate leading-none">Musole Chitoti</span>
                    <ChevronDown size={14} className="text-slate-500 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-400 mt-1 uppercase font-semibold tracking-wider truncate leading-none">
                    {roleDisplayNames[currentRole]}
                  </p>
                </div>
              )}
            </button>

            {/* Role Switcher Dropdown dialog */}
            <AnimatePresence>
              {showRoleDropdown && !isCollapsed && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute left-3 right-3 bottom-20 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 z-50 overflow-hidden"
                >
                  <div className="px-2 py-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-850">
                    Switch Active Role
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-0.5 mt-1">
                    {(Object.keys(roleDisplayNames) as UserRole[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => handleRoleSwitch(r)}
                        className={cn(
                          "w-full text-left text-xs px-2.5 py-1.5 rounded transition-colors flex items-center justify-between",
                          currentRole === r 
                            ? "bg-indigo-600/20 text-indigo-300 font-bold" 
                            : "text-slate-300 hover:bg-slate-800"
                        )}
                      >
                        <span>{roleDisplayNames[r]}</span>
                        {currentRole === r && <Circle className="fill-indigo-400 text-indigo-400" size={5} />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          </div>

        </aside>

      {/* Detail Interactions Modal Dialog (Universal Search Result Drawer) */}
      <AnimatePresence>
        {selectedDetail && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Database size={16} className="text-indigo-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Asset Discovery Matrix</span>
                </div>
                <button 
                  onClick={() => setSelectedDetail(null)}
                  className="text-slate-400 hover:text-white font-bold text-sm bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded"
                >
                  ✕
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-4">
                {selectedDetail.type === 'guest' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">{selectedDetail.data.guestName}</h3>
                        <p className="text-xs text-slate-500">Loyalty: {selectedDetail.data.loyaltyLevel} • Nationality: {selectedDetail.data.nationality}</p>
                      </div>
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full uppercase">
                        {selectedDetail.data.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600">
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">PMS Reservation Ref</p>
                        <p className="font-mono font-bold text-slate-800">{selectedDetail.data.id}</p>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Assigned Room</p>
                        <p className="font-bold text-slate-800">Room {selectedDetail.data.roomNumber} ({selectedDetail.data.roomType})</p>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Duration Of Stay</p>
                        <p className="font-bold text-slate-800">{selectedDetail.data.checkInDate} to {selectedDetail.data.checkOutDate}</p>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Financial Ledger Balance</p>
                        <p className={cn(
                          "font-extrabold text-xs",
                          selectedDetail.data.balanceOutstanding > 0 ? "text-rose-600" : "text-emerald-600"
                        )}>
                          K{selectedDetail.data.balanceOutstanding.toLocaleString()} Outstanding
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-2">
                      <button 
                        onClick={() => {
                          setActiveModule('reservations');
                          setSelectedDetail(null);
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                      >
                        Navigate to Reservations
                      </button>
                    </div>
                  </div>
                )}

                {selectedDetail.type === 'room' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">Room {selectedDetail.data.number}</h3>
                        <p className="text-xs text-slate-500">Suite Type: {selectedDetail.data.type} • Floor: {selectedDetail.data.floor}</p>
                      </div>
                      <span className={cn(
                        "px-3 py-1 text-xs font-bold rounded-full uppercase",
                        selectedDetail.data.status === 'available' ? "bg-emerald-50 text-emerald-600" :
                        selectedDetail.data.status === 'occupied' ? "bg-indigo-50 text-indigo-600" : "bg-rose-50 text-rose-600"
                      )}>
                        {selectedDetail.data.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600">
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Rack Rate (per night)</p>
                        <p className="font-extrabold text-slate-800">K{selectedDetail.data.price.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Housekeeping Status</p>
                        <p className="font-bold text-slate-800 capitalize">{selectedDetail.data.housekeepingStatus}</p>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Current Assignee</p>
                        <p className="font-bold text-slate-800">{selectedDetail.data.assignedStaff || 'No Staff Assigned'}</p>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Cleanliness Standard</p>
                        <p className="font-bold text-emerald-600">Premium Inspected</p>
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-2">
                      <button 
                        onClick={() => {
                          setActiveModule('housekeeping');
                          setSelectedDetail(null);
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                      >
                        Housekeeping Schedule
                      </button>
                    </div>
                  </div>
                )}

                {selectedDetail.type === 'inventory' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">{selectedDetail.data.name}</h3>
                        <p className="text-xs text-slate-500">Category: {selectedDetail.data.category}</p>
                      </div>
                      <span className={cn(
                        "px-3 py-1 text-xs font-bold rounded-full uppercase",
                        selectedDetail.data.quantity >= selectedDetail.data.minLevel ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                      )}>
                        {selectedDetail.data.quantity >= selectedDetail.data.minLevel ? "In Stock" : "Low stock"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600">
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Current Balance</p>
                        <p className="font-extrabold text-slate-800">{selectedDetail.data.quantity} {selectedDetail.data.unit}</p>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Minimum Stock Reorder Level</p>
                        <p className="font-bold text-slate-800">{selectedDetail.data.minLevel} {selectedDetail.data.unit}</p>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Unit Price</p>
                        <p className="font-bold text-slate-800">K{selectedDetail.data.price}</p>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Valuation</p>
                        <p className="font-bold text-indigo-600">K{(selectedDetail.data.quantity * selectedDetail.data.price).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-2">
                      <button 
                        onClick={() => {
                          setActiveModule('inventory');
                          setSelectedDetail(null);
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                      >
                        Adjust Stock Balance
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
