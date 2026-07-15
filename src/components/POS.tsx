import React, { useState } from 'react';
import { 
  Utensils, 
  Search, 
  Plus, 
  Minus, 
  ShoppingCart,
  CreditCard,
  User,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Beer,
  Monitor,
  ConciergeBell,
  CalendarDays,
  FileText,
  Clock,
  CheckCircle,
  TrendingUp,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useERP } from '../context/ERPContext';
import { PageHeader } from './PageHeader';
import { KPICard } from './KPICard';
import { StatusBadge } from './StatusBadge';
import { EnterpriseTable } from './EnterpriseTable';
import { Card } from './Card';
import { PageActions } from './PageActions';

// Static menu items list with reactive additions
interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
}

export function POS() {
  const { reservations, postRoomCharge, addNotification } = useERP();
  
  const [activeTab, setActiveTab] = useState<'pos' | 'bar-pos' | 'kitchen-display' | 'table-reservations' | 'room-service' | 'menu'>('pos');
  
  // Menu Item Manager state
  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    { id: '1', name: 'Nshima with Tilapia', category: 'Main', price: 120 },
    { id: '2', name: 'Zambian Beef Stew', category: 'Main', price: 140 },
    { id: '3', name: 'Village Chicken', category: 'Main', price: 160 },
    { id: '4', name: 'Chikanda (African Polony)', category: 'Appetizer', price: 45 },
    { id: '5', name: 'Mosi Lager (Zambian Beer)', category: 'Drink', price: 35 },
    { id: '6', name: 'Fresh Tropical Juice', category: 'Drink', price: 25 },
  ]);

  // Form state for Menu tab
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuPrice, setNewMenuPrice] = useState('');
  const [newMenuCat, setNewMenuCat] = useState('Main');

  // POS State
  const [cart, setCart] = useState<any[]>([]);
  const [posCategory, setPosCategory] = useState('All');
  
  // Posting modal states
  const [showPostingModal, setShowPostingModal] = useState(false);
  const [selectedRoomNumber, setSelectedRoomNumber] = useState('');
  const [postSuccess, setPostSuccess] = useState(false);
  const [postError, setPostError] = useState('');

  // Tables reservation list
  const [tableReservations, setTableReservations] = useState([
    { id: 'TBL-101', table: 'Table 4 (Patio)', guest: 'Kelvin Banda', time: '19:00', covers: 2, status: 'Confirmed' },
    { id: 'TBL-102', table: 'Table 8 (Lawn)', guest: 'Precious Phiri', time: '20:30', covers: 4, status: 'Confirmed' },
    { id: 'TBL-103', table: 'VIP Table 1', guest: 'Dr. John Saunders', time: '19:30', covers: 6, status: 'VIP' },
  ]);

  // Kitchen Order Tickets list
  const [kitchenTickets, setKitchenTickets] = useState([
    { id: 'KIT-902', table: 'Lawn Table 4', detail: '1x Grilled Zambian Bream (Lemon Butter), 1x Nshima', time: '18:02', priority: 'High', status: 'Searing' },
    { id: 'KIT-903', table: 'Room 201 Service', detail: '1x T-Bone Steak Medium Well, 1x Chips, 1x Salad', time: '18:08', priority: 'High', status: 'Plating' },
    { id: 'KIT-904', table: 'Main Dining T2', detail: '2x Executive Beef Burger (No Onions), 1x Fries', time: '18:11', priority: 'Medium', status: 'Grilling' },
    { id: 'KIT-905', table: 'Lawn Table 8', detail: '1x Buffalo Hot Wings Platter (Full)', time: '18:12', priority: 'Low', status: 'Queued' }
  ]);

  // Room Service Queue
  const [roomServiceOrders, setRoomServiceOrders] = useState([
    { id: 'RMS-121', suite: 'Room 102', items: '1x Village Chicken, 1x Fresh Tropical Juice', time: '18:15', status: 'Pending' },
    { id: 'RMS-122', suite: 'Room 201 (VIP)', items: '1x T-Bone Steak, 1x Mosi Lager', time: '18:08', status: 'Out for Delivery' }
  ]);

  // Bar POS Orders list
  const [barOrders, setBarOrders] = useState([
    { id: 'BAR-3029', stool: 'Bar Counter stool 3', details: '2x Mosi Lager, 1x Jameson double', total: 320, waiter: 'Bwalya S.', status: 'Paid' },
    { id: 'BAR-3030', stool: 'Room 201 (VIP tab)', details: '1x Sauvignon Blanc (Bottle)', total: 650, waiter: 'Mary M.', status: 'Charged to Room' },
    { id: 'BAR-3031', stool: 'Table 8 (Lawn)', details: '4x Mosi Lager, 1x Buffalo Wings', total: 480, waiter: 'Bwalya S.', status: 'Open Tab' }
  ]);

  // POS CART ACTIONS
  const addToCart = (item: MenuItem) => {
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      setCart(cart.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const updateCartQty = (id: string, delta: number) => {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    const nextQty = item.qty + delta;
    if (nextQty <= 0) {
      setCart(cart.filter(i => i.id !== id));
    } else {
      setCart(cart.map(i => i.id === id ? { ...i, qty: nextQty } : i));
    }
  };

  const total = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
  const grandTotal = total * 1.16; // VAT (16%) included

  const checkedInGuests = reservations.filter(r => r.status === 'checked-in' || r.status === 'vip');

  const handlePostToRoom = async () => {
    if (cart.length === 0) return;
    setPostError('');
    setPostSuccess(false);
    if (checkedInGuests.length > 0 && !selectedRoomNumber) {
      setSelectedRoomNumber(checkedInGuests[0].roomNumber);
    }
    setShowPostingModal(true);
  };

  const executePosting = async () => {
    if (!selectedRoomNumber) {
      setPostError('Please select a room to post.');
      return;
    }
    const matchedGuest = checkedInGuests.find(g => g.roomNumber === selectedRoomNumber);
    if (!matchedGuest) {
      setPostError('Room is not currently occupied.');
      return;
    }
    const itemsDesc = cart.map(i => `${i.name} x${i.qty}`).join(', ');
    const desc = `F&B Charge: ${itemsDesc}`;
    const ok = await postRoomCharge(selectedRoomNumber, grandTotal, desc);
    if (ok) {
      setPostSuccess(true);
      // Auto queue to kitchen as well!
      const ticketRef = `KIT-${Math.floor(100 + Math.random() * 900)}`;
      const newKitchenTicket = {
        id: ticketRef,
        table: `Room Service: Suite ${selectedRoomNumber}`,
        detail: cart.map(i => `${i.qty}x ${i.name}`).join(', '),
        time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        priority: matchedGuest.status === 'vip' ? 'High' : 'Medium',
        status: 'Queued'
      };
      setKitchenTickets(prev => [...prev, newKitchenTicket]);
      setTimeout(() => {
        setCart([]);
        setShowPostingModal(false);
        setPostSuccess(false);
        addNotification(`🍽️ POS: Posted K${grandTotal.toLocaleString()} F&B charge to Room ${selectedRoomNumber} and queued order in kitchen.`);
      }, 1200);
    } else {
      setPostError('Posting failed. Verify guest reservation status.');
    }
  };

  const handleCashCheckout = () => {
    if (cart.length === 0) return;
    addNotification(`🍽️ POS Cash Sale settled: K${grandTotal.toLocaleString()} received via terminal.`);
    setCart([]);
  };

  // Add Menu item action
  const handleAddMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMenuName || !newMenuPrice) return;
    const priceNum = parseFloat(newMenuPrice);
    if (isNaN(priceNum)) return;
    const newItem: MenuItem = {
      id: String(menuItems.length + 1),
      name: newMenuName,
      category: newMenuCat,
      price: priceNum
    };
    setMenuItems(prev => [...prev, newItem]);
    setNewMenuName('');
    setNewMenuPrice('');
    addNotification(`🍽️ MENU: Added "${newMenuName}" (K${priceNum}) to active restaurant menu catalog.`);
  };

  return (
    <div className="flex-1 p-4 lg:p-8 bg-slate-50 overflow-y-auto lg:overflow-hidden flex flex-col h-full min-h-0 select-none space-y-8">
      
      <div className="flex flex-col sm:flex-row justify-between items-start gap-6 shrink-0">
        <PageHeader 
          category="Food & Beverage" 
          title="F&B & Lounge Desk" 
          description="Consolidated restaurant management workspace covering live POS ordering, bar registers, live kitchen display, table reservations, and digital menu catalogs."
        />
        
        <PageActions>
          {activeTab === 'table-reservations' && (
            <button 
              onClick={() => {
                const guestName = prompt('Enter Guest Name:');
                if (guestName) {
                  const newT = { id: `TBL-${Math.floor(100 + Math.random() * 900)}`, table: 'Table 5 (Lawn)', guest: guestName, time: '19:30', covers: 2, status: 'Confirmed' };
                  setTableReservations(prev => [...prev, newT]);
                  addNotification(`🍽️ TABLES: Booked Table 5 for ${guestName} at 19:30.`);
                }
              }}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[13px] font-bold uppercase tracking-widest transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Plus size={14} /> New Reservation
            </button>
          )}
        </PageActions>
      </div>

      {/* Nav Tabs */}
      <div className="flex border-b border-slate-200 shrink-0 gap-8 overflow-x-auto scrollbar-none whitespace-nowrap -mx-4 px-4 sm:mx-0 sm:px-0">
        <button 
          onClick={() => setActiveTab('pos')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'pos' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Utensils size={16} />
          Restaurant POS
        </button>
        <button 
          onClick={() => setActiveTab('bar-pos')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'bar-pos' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Beer size={16} />
          Lounge & Bar POS
        </button>
        <button 
          onClick={() => setActiveTab('kitchen-display')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'kitchen-display' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Monitor size={16} />
          Kitchen Display (KDS)
          {kitchenTickets.filter(t => t.status !== 'Served').length > 0 && (
            <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded-md font-black">
              {kitchenTickets.filter(t => t.status !== 'Served').length}
            </span>
          )}
        </button>
        <button 
          onClick={() => setActiveTab('room-service')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'room-service' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ConciergeBell size={16} />
          Room Service Hub
        </button>
        <button 
          onClick={() => setActiveTab('table-reservations')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'table-reservations' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarDays size={16} />
          Table Booking
        </button>
        <button 
          onClick={() => setActiveTab('menu')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'menu' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText size={16} />
          Menu Config
        </button>
      </div>

      <div className="flex-1 overflow-hidden min-h-0">
        <AnimatePresence mode="wait">
          
          {/* TAB: POS */}
          {activeTab === 'pos' && (
            <motion.div 
              key="pos-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col lg:flex-row gap-8 h-full min-h-0"
            >
              {/* Menu grid */}
              <div className="flex-1 flex flex-col h-full min-h-0">
                <div className="flex gap-3 mb-6 shrink-0 overflow-x-auto scrollbar-none whitespace-nowrap">
                  {['All', 'Main', 'Appetizer', 'Drink'].map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setPosCategory(cat)}
                      className={cn(
                        "px-4 py-2 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-colors border cursor-pointer",
                        posCategory === cat ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 pb-8">
                  {menuItems
                    .filter(i => posCategory === 'All' || i.category === posCategory)
                    .map(item => (
                      <div 
                        key={item.id}
                        onClick={() => addToCart(item)}
                        className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-500 shadow-sm transition-all hover:shadow-md cursor-pointer flex flex-col justify-between group"
                      >
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
                            {item.category}
                          </span>
                          <h4 className="font-bold text-slate-800 mt-4 text-[15px] leading-snug">{item.name}</h4>
                        </div>
                        <div className="mt-6 flex justify-between items-center border-t border-slate-100 pt-4">
                          <span className="font-mono font-black text-blue-600 text-[15px]">K{item.price}</span>
                          <span className="text-[11px] text-slate-400 font-bold group-hover:text-blue-600 transition-colors uppercase tracking-widest">+ Add</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Shopping Cart Drawer Side */}
              <div className="w-full lg:w-96 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden shrink-0 h-[500px] lg:h-full">
                <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                  <h3 className="text-[13px] font-black uppercase tracking-widest text-slate-700 flex items-center gap-2">
                    <ShoppingCart size={16} className="text-blue-600" /> Active Order Cart
                  </h3>
                  {cart.length > 0 && (
                    <button onClick={() => setCart([])} className="text-[11px] text-rose-500 font-bold uppercase tracking-widest hover:underline">
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 text-[13px] font-medium">
                      Cart is empty. Tap items to add.
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item.id} className="p-4 flex justify-between items-center">
                        <div className="min-w-0 flex-1 pr-4">
                          <p className="font-bold text-[13px] text-slate-800 truncate">{item.name}</p>
                          <span className="text-[11px] font-mono font-medium text-slate-500">K{item.price} each</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <button onClick={() => updateCartQty(item.id, -1)} className="p-1.5 border border-slate-200 hover:bg-slate-50 rounded-md transition-colors text-slate-600">
                            <Minus size={12} />
                          </button>
                          <span className="font-mono font-black text-[13px] w-6 text-center text-slate-800">{item.qty}</span>
                          <button onClick={() => updateCartQty(item.id, 1)} className="p-1.5 border border-slate-200 hover:bg-slate-50 rounded-md transition-colors text-slate-600">
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
                    <div className="space-y-2 text-[13px]">
                      <div className="flex justify-between text-slate-600 font-medium">
                        <span>Subtotal</span>
                        <span className="font-mono">K{total.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600 font-medium">
                        <span>VAT (16%)</span>
                        <span className="font-mono">K{(total * 0.16).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-[16px] font-black text-slate-900 pt-3 border-t border-slate-200 mt-1">
                        <span>Grand Total</span>
                        <span className="font-mono text-blue-600">K{grandTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-4">
                      <button 
                        onClick={handleCashCheckout}
                        className="py-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-[11px] font-bold uppercase tracking-widest rounded-lg transition-colors cursor-pointer shadow-sm"
                      >
                        Cash Checkout
                      </button>
                      <button 
                        onClick={handlePostToRoom}
                        className="py-3 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold uppercase tracking-widest rounded-lg shadow-sm transition-colors cursor-pointer"
                      >
                        Charge Room
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB: BAR POS */}
          {activeTab === 'bar-pos' && (
            <motion.div 
              key="bar-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col space-y-8 h-full"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
                <KPICard title="Bar Turnover Today" value="K8,450.00" icon={TrendingUp} color="emerald" />
                <KPICard title="Open Stool Tabs" value="6 Active Tabs" icon={Clock} color="amber" />
                <KPICard title="Top Beverage Product" value="Mosi Premium" icon={Beer} color="blue" />
              </div>

              <EnterpriseTable
                title="Lounge & Bar Active POS Registers"
                data={barOrders}
                columns={[
                  { header: 'Ticket No.', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-blue-600">{row.id}</span> },
                  { header: 'Bar Table / Stool Location', accessorKey: 'stool' },
                  { header: 'Items Purchased', accessorKey: 'details' },
                  { header: 'Service Waiter', accessorKey: 'waiter' },
                  { header: 'Ticket Net', accessorKey: 'total', cell: (row) => <span className="font-mono font-bold">K{row.total}</span> },
                  { header: 'Register Status', accessorKey: 'status', cell: (row) => <StatusBadge status={row.status} /> },
                ]}
              />
            </motion.div>
          )}

          {/* TAB: KITCHEN DISPLAY */}
          {activeTab === 'kitchen-display' && (
            <motion.div 
              key="kds-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col space-y-4"
            >
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl border border-indigo-950 shrink-0 mb-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/20 text-indigo-300 rounded-xl">
                    <Monitor size={24} />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold">Executive Kitchen Order Display (KDS)</h4>
                    <p className="text-[13px] text-indigo-200 mt-1">
                      Real-time prep times sync dynamically across server tickets.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs bg-indigo-500/20 px-4 py-2 rounded-xl border border-indigo-500/30">
                  <span className="text-[12px] font-black tracking-widest uppercase">AVG PREP TIME: 18 mins</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 flex-1 overflow-y-auto">
                {kitchenTickets.map((ticket) => (
                  <div key={ticket.id} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-slate-300 shadow-sm transition-all hover:shadow-md">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                        <span className="font-mono font-black text-[15px] text-blue-600">{ticket.id}</span>
                        <span className="text-[11px] text-slate-500 font-bold flex items-center gap-1.5"><Clock size={12} /> {ticket.time}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">{ticket.table}</span>
                        <p className="text-[14px] font-bold text-slate-800 leading-snug">{ticket.detail}</p>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
                      <span className={`px-3 py-1 rounded-md font-black text-[10px] uppercase tracking-widest ${
                        ticket.status === 'Served' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800 animate-pulse'
                      }`}>
                        {ticket.status}
                      </span>
                      
                      {ticket.status !== 'Served' && (
                        <button 
                          onClick={() => {
                            const nextMap: Record<string, string> = {
                              'Queued': 'Grilling',
                              'Grilling': 'Searing',
                              'Searing': 'Plating',
                              'Plating': 'Served'
                            };
                            const next = nextMap[ticket.status] || 'Served';
                            setKitchenTickets(prev => prev.map(t => t.id === ticket.id ? { ...t, status: next } : t));
                            if (next === 'Served') {
                              addNotification(`🍳 KITCHEN: Order ${ticket.id} has been served!`);
                            }
                          }}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold uppercase tracking-widest rounded-md shadow-sm"
                        >
                          Next Step
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB: ROOM SERVICE */}
          {activeTab === 'room-service' && (
            <motion.div 
              key="room-service-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col space-y-4"
            >
              <EnterpriseTable
                title="Active Room Service Deliveries"
                data={roomServiceOrders}
                columns={[
                  { header: 'Order ID', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-blue-600">{row.id}</span> },
                  { header: 'Target Suite No.', accessorKey: 'suite', cell: (row) => <span className="font-bold">{row.suite}</span> },
                  { header: 'Order Items', accessorKey: 'items' },
                  { header: 'Order Time', accessorKey: 'time' },
                  { header: 'Delivery Status', accessorKey: 'status', cell: (row) => <StatusBadge status={row.status} /> },
                  { header: 'Dispatch Control', cell: (row) => (
                    <div className="text-right">
                      {row.status === 'Pending' && (
                        <button 
                          onClick={() => {
                            setRoomServiceOrders(prev => prev.map(o => o.id === row.id ? { ...o, status: 'Out for Delivery' } : o));
                            addNotification(`⚡ ROOM SERVICE: Order ${row.id} is out for delivery.`);
                          }}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-md text-[11px] font-bold uppercase tracking-widest"
                        >
                          Dispatch
                        </button>
                      )}
                      {row.status === 'Out for Delivery' && (
                        <button 
                          onClick={() => {
                            setRoomServiceOrders(prev => prev.map(o => o.id === row.id ? { ...o, status: 'Delivered' } : o));
                            addNotification(`⚡ ROOM SERVICE: Order ${row.id} delivered to suite.`);
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold uppercase tracking-widest"
                        >
                          Mark Delivered
                        </button>
                      )}
                      {row.status === 'Delivered' && (
                        <span className="text-emerald-600 text-[11px] font-bold uppercase tracking-widest">Dispatched ✔</span>
                      )}
                    </div>
                  ), className: 'text-right' }
                ]}
              />
            </motion.div>
          )}

          {/* TAB: TABLE RESERVATIONS */}
          {activeTab === 'table-reservations' && (
            <motion.div 
              key="tables-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col space-y-4"
            >
              <EnterpriseTable
                title="Lodge Restaurant Table Reservations Book"
                data={tableReservations}
                columns={[
                  { header: 'Reserve Ref', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded-md">#{row.id}</span> },
                  { header: 'Table Placement', accessorKey: 'table' },
                  { header: 'Guest Name', accessorKey: 'guest', cell: (row) => <span className="font-bold">{row.guest}</span> },
                  { header: 'Time Slot', accessorKey: 'time', cell: (row) => <span className="font-bold flex items-center gap-1.5"><Clock size={12} className="text-slate-400" /> {row.time}</span> },
                  { header: 'Total Covers', accessorKey: 'covers' },
                  { header: 'Booking Tier', accessorKey: 'status', cell: (row) => <StatusBadge status={row.status} /> },
                ]}
              />
            </motion.div>
          )}

          {/* TAB: MENU CONFIG */}
          {activeTab === 'menu' && (
            <motion.div 
              key="menu-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full overflow-hidden min-h-0"
            >
              <div className="lg:col-span-2 flex flex-col min-h-0">
                <EnterpriseTable
                  title="Active Digital Menu Catalog"
                  data={menuItems}
                  columns={[
                    { header: 'Menu Ref', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-slate-400">#0{row.id}</span> },
                    { header: 'Dish/Product Name', accessorKey: 'name', cell: (row) => <span className="font-bold text-slate-800">{row.name}</span> },
                    { header: 'Department Category', accessorKey: 'category', cell: (row) => <span className="px-2 py-1 bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold uppercase tracking-widest rounded-md">{row.category}</span> },
                    { header: 'Base Selling Price', accessorKey: 'price', cell: (row) => <span className="font-mono font-black text-blue-600">K{row.price}</span> },
                  ]}
                />
              </div>

              {/* Add menu item form */}
              <div className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col overflow-y-auto space-y-6 shadow-sm h-full">
                <div>
                  <h3 className="text-[13px] font-black uppercase tracking-widest text-slate-800 flex items-center gap-2">
                    <FileText size={16} className="text-blue-600" /> Add Restaurant Product
                  </h3>
                  <p className="text-[13px] text-slate-500 mt-2">Populate the digital menu system in real-time.</p>
                </div>

                <form onSubmit={handleAddMenuItem} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-widest text-slate-500 block">Product Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Traditional Goat Stew"
                      value={newMenuName}
                      onChange={(e) => setNewMenuName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[13px] focus:outline-none focus:border-blue-500 transition-colors font-bold text-slate-800"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-widest text-slate-500 block">Selling Price (ZMW)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 150"
                      value={newMenuPrice}
                      onChange={(e) => setNewMenuPrice(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[13px] focus:outline-none focus:border-blue-500 transition-colors font-mono font-bold text-slate-800"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-widest text-slate-500 block">Category Tag</label>
                    <select 
                      value={newMenuCat}
                      onChange={(e) => setNewMenuCat(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[13px] focus:outline-none focus:border-blue-500 transition-colors font-bold text-slate-800"
                    >
                      <option value="Main">Main Course</option>
                      <option value="Appetizer">Appetizer</option>
                      <option value="Drink">Drinks / Lounge</option>
                    </select>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[13px] font-bold uppercase tracking-widest transition-all shadow-md cursor-pointer mt-2"
                  >
                    Publish to Menu
                  </button>
                </form>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Guest Posting Modal Backdrop */}
      <AnimatePresence>
        {showPostingModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-2xl border border-slate-200 p-8 max-w-sm w-full space-y-6 shadow-2xl relative"
            >
              <button 
                onClick={() => setShowPostingModal(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="text-center space-y-2 pb-4 border-b border-slate-100">
                <CreditCard className="text-blue-600 mx-auto" size={32} />
                <h3 className="font-black text-slate-800 text-[15px] uppercase tracking-widest mt-2">Post Charge to Suite</h3>
                <p className="text-[13px] text-slate-500">Add bills directly to client guest folio ledger.</p>
              </div>

              {postError && (
                <div className="bg-rose-50 border border-rose-100 p-3 rounded-lg text-[13px] font-medium text-rose-700 flex items-center gap-2">
                  <AlertTriangle size={16} className="shrink-0" />
                  <span>{postError}</span>
                </div>
              )}

              {postSuccess && (
                <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg text-[13px] font-medium text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>Charge posted successfully! folios updated.</span>
                </div>
              )}

              {!postSuccess && (
                <div className="space-y-5 text-[13px]">
                  <div className="space-y-2">
                    <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 block">Select Occupied Room</span>
                    <select 
                      value={selectedRoomNumber}
                      onChange={(e) => setSelectedRoomNumber(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[13px] focus:outline-none text-slate-800 font-bold"
                    >
                      <option value="">-- Choose Guest folio --</option>
                      {checkedInGuests.map(g => (
                        <option key={g.roomNumber} value={g.roomNumber}>
                          Room {g.roomNumber} - {g.guestName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                    <span className="font-bold text-slate-600">Total Bill (ZMW)</span>
                    <span className="font-mono font-black text-blue-600 text-[16px]">K{grandTotal.toFixed(2)}</span>
                  </div>

                  <button 
                    onClick={executePosting}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold uppercase tracking-widest rounded-xl shadow-md transition-colors cursor-pointer text-[13px]"
                  >
                    Confirm & Post Charge
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
