import React, { useState } from 'react';
import { 
  Users, 
  Briefcase, 
  Globe, 
  Award, 
  Megaphone, 
  Tag, 
  Plus, 
  Search,
  CheckCircle,
  Mail,
  TrendingUp,
  Percent,
  MapPin,
  History,
  Settings,
  LogOut,
  Phone,
  UserCheck,
  FileText
} from 'lucide-react';
import { useERP } from '../context/ERPContext';
import { motion, AnimatePresence } from 'motion/react';
import { PageHeader } from './PageHeader';
import { cn } from '../lib/utils';
import { KPICard } from './KPICard';
import { StatusBadge } from './StatusBadge';
import { EnterpriseTable } from './EnterpriseTable';
import { Card } from './Card';
import { PageActions } from './PageActions';

export function CRM() {
  const { reservations, addNotification } = useERP();

  const [activeTab, setActiveTab] = useState<'guests' | 'corporate' | 'agents' | 'loyalty' | 'marketing' | 'promotions'>('guests');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedGuestId, setSelectedGuestId] = useState<string | null>(null);

  // 1. Corporate Accounts Board
  const [corporateClients, setCorporateClients] = useState([
    { id: 'CRP-401', company: 'Konkola Copper Mines', contact: 'Chanda Mwila', email: 'c.mwila@kcm.zm', creditLimit: 'K200,000', balance: 'K45,000', status: 'Active Account' },
    { id: 'CRP-402', company: 'Zambia National Commercial Bank', contact: 'Kondwelani Phiri', email: 'k.phiri@zanaco.co.zm', creditLimit: 'K150,000', balance: 'K12,400', status: 'Active Account' },
    { id: 'CRP-403', company: 'Ministry of Tourism (Lusaka)', contact: 'Besa Mwansa', email: 'b.mwansa@tourism.gov.zm', creditLimit: 'K500,000', balance: 'K85,000', status: 'Credit Review' }
  ]);

  // 2. Travel Agency Portals
  const [travelAgents, setTravelAgents] = useState([
    { id: 'TA-801', agency: 'Booking.com plc', commissionRate: '15%', bookingsMTD: 42, revenueZMW: 'K180,000', channel: 'XML API Connection', status: 'Online' },
    { id: 'TA-802', agency: 'Expedia Group LLC', commissionRate: '18%', bookingsMTD: 28, revenueZMW: 'K124,000', channel: 'Direct XML', status: 'Online' },
    { id: 'TA-803', agency: 'Safaritravels Zambia', commissionRate: '10%', bookingsMTD: 15, revenueZMW: 'K58,000', channel: 'Direct Agency Contract', status: 'Online' }
  ]);

  // 3. Loyalty Reward Tiers
  const [loyaltyMembers, setLoyaltyMembers] = useState([
    { id: 'LOY-1002', name: 'Elizabeth Harrington', tier: 'Plunge Pool Diamond', points: '14,200 pts', staysCount: 22, perk: 'Complimentary Room Upgrade & Late Check-out' },
    { id: 'LOY-1003', name: 'John Botha', tier: 'Lodge Gold VIP', points: '8,450 pts', staysCount: 14, perk: 'Free Premium Bottle of Mosi Lager on Arrival' },
    { id: 'LOY-1004', name: 'Dr. John Saunders', tier: 'Plunge Pool Diamond', points: '11,500 pts', staysCount: 19, perk: 'Complimentary Room Upgrade & Late Check-out' }
  ]);

  // 4. Marketing campaigns
  const [campaigns, setCampaigns] = useState([
    { id: 'CMP-901', title: 'Siavonga Weekend Gateway Summer blast', channel: 'Email & SMS Newsletter', audienceCount: 1850, repliesCount: 142, status: 'Active' },
    { id: 'CMP-902', title: 'Corporate Midweek Conference Special', channel: 'Direct Corporate Outreach', audienceCount: 42, repliesCount: 8, status: 'Completed' },
    { id: 'CMP-903', title: 'Traditional Zambian Culinary Experience Promo', channel: 'Instagram Sponsored Post', audienceCount: 12500, repliesCount: 420, status: 'Active' }
  ]);

  // 5. Promotions desk
  const [promotions, setPromotions] = useState([
    { id: 'PRM-001', code: 'ZAMBIA62', discount: '15% Off Accommodation', validity: 'Valid Oct - Dec 2026', type: 'Public Code', status: 'Active' },
    { id: 'PRM-002', code: 'CONF_VIP', discount: 'K500 F&B Dining Credit voucher', validity: 'Valid Corporate bookings Only', type: 'Private Token', status: 'Active' },
    { id: 'PRM-003', code: 'MIDWEEK_COMBO', discount: 'Complimentary Spa session on 2+ Nights', validity: 'Mon-Thu check-ins', type: 'Targeted Roster', status: 'Active' }
  ]);

  const handleAddCorporate = () => {
    const compName = prompt('Enter Company Name:');
    if (compName) {
      const email = prompt('Enter Contact Email:') || 'contact@company.zm';
      const newCorp = { id: `CRP-${Math.floor(400 + Math.random() * 100)}`, company: compName, contact: 'Operations Officer', email, creditLimit: 'K100,000', balance: 'K0', status: 'Active Account' };
      setCorporateClients(prev => [...prev, newCorp]);
      addNotification(`👥 CRM: Onboarded corporate portfolio client "${compName}" with credit facility authorized.`);
    }
  };

  const handleAddPromotion = () => {
    const code = prompt('Enter Promotion Promo Code:');
    if (code) {
      const discount = prompt('Enter Promotion Discount Description (e.g. 10% Off Rooms):') || 'Discount Apply';
      const newP = { id: `PRM-${Math.floor(100 + Math.random() * 900)}`, code: code.toUpperCase(), discount, validity: 'Valid 2026 season', type: 'Public Code', status: 'Active' };
      setPromotions(prev => [...prev, newP]);
      addNotification(`👥 CRM: Registered active promo token "${code.toUpperCase()}" with target channels.`);
    }
  };

  return (
    <div className="flex-1 p-4 lg:p-8 space-y-8 bg-slate-50 overflow-y-auto lg:overflow-hidden flex flex-col h-full min-h-0 select-none font-sans">
      
      
        <PageHeader 
          category="Sales & CRM" 
          title="CRM & Loyalty Hub" 
          description="Central dashboard for guest profile lists, corporate billing facilities, travel agencies integration, and targeted marketing campaigns."
        />

        <PageActions>
          {activeTab === 'corporate' && (
            <button 
              onClick={handleAddCorporate}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[13px] font-bold tracking-widest uppercase transition-colors flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Plus size={14} /> Onboard Company
            </button>
          )}
          {activeTab === 'promotions' && (
            <button 
              onClick={handleAddPromotion}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[13px] font-bold tracking-widest uppercase transition-colors flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Plus size={14} /> Create Promo Code
            </button>
          )}
        </PageActions>
      

      {/* Nav Tabs */}
      <div className="flex border-b border-slate-200 shrink-0 gap-8 mb-4 overflow-x-auto scrollbar-none whitespace-nowrap -mx-4 px-4 sm:mx-0 sm:px-0">
        <button 
          onClick={() => setActiveTab('guests')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'guests' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users size={16} />
          Guest Profiles & Loyalty
        </button>
        <button 
          onClick={() => setActiveTab('corporate')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'corporate' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Briefcase size={16} />
          Corporate Client Ledgers
        </button>
        <button 
          onClick={() => setActiveTab('agents')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'agents' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Globe size={16} />
          Travel Agency Portals
        </button>
        <button 
          onClick={() => setActiveTab('loyalty')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'loyalty' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Award size={16} />
          Loyalty Programs
        </button>
        <button 
          onClick={() => setActiveTab('marketing')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'marketing' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Megaphone size={16} />
          Campaigns Engine
        </button>
        <button 
          onClick={() => setActiveTab('promotions')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'promotions' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Tag size={16} />
          Promotions Desk
        </button>
      </div>

      {/* Unified Key Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
        <KPICard title="Total Guest Profiles Catalogued" value={`${reservations.length * 3} profiles`} icon={Users} color="blue" />
        <KPICard title="Outstanding Corporate Credit" value="K142,400" icon={Briefcase} color="amber" />
        <KPICard title="Travel Agency Bookings MTD" value="85 bookings" icon={Globe} color="emerald" />
      </div>

      <div className="flex-1 overflow-hidden min-h-0">
        <AnimatePresence mode="wait">
          
          {/* TAB: GUEST LOYALTY LEDGER */}
          {activeTab === 'guests' && (
            <motion.div 
              key="guests-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col space-y-4 min-h-0"
            >
              <div className="bg-white rounded-2xl border border-slate-200 p-6 flex justify-between items-center shadow-sm shrink-0">
                <span className="text-[13px] font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest">
                  <Users size={16} className="text-slate-900" />
                  General Guest Registry
                </span>
                
                <div className="relative w-72">
                  <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search guest folio database..." 
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full text-[13px] bg-slate-50 pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-500 transition-colors"
                  />
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto">
                <EnterpriseTable
                  title="Historical Guest Profile Ledger"
                  data={reservations.filter(r => r.guestName.toLowerCase().includes(searchFilter.toLowerCase()))}
                  columns={[
                    { header: 'Guest Profile ID', accessorKey: 'id', cell: (row) => <span className="font-mono text-slate-400">#0{row.id}</span> },
                    { header: 'Profile Guest Name', accessorKey: 'guestName', cell: (row) => <span className="font-bold text-slate-800">{row.guestName}</span> },
                    { header: 'Primary Contact Email', accessorKey: 'email', cell: (row) => <span className="text-slate-500 font-mono text-xs flex items-center gap-1"><Mail size={11} className="text-slate-400" /> {row.email}</span> },
                    { header: 'Country Origin', accessorKey: 'nationality', cell: (row) => <span className="font-medium text-slate-600 flex items-center gap-1"><MapPin size={11} className="text-slate-400" /> {row.nationality || 'ZM'}</span> },
                    { header: 'Reward Rank Class', cell: (row) => <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded text-[9px] font-black uppercase">Gold Tier member</span> },
                    { header: 'Action', cell: (row) => <button onClick={() => setSelectedGuestId(row.id)} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-bold uppercase tracking-wider transition-colors">View Profile</button> }
                  ]}
                />
              </div>
            </motion.div>
          )}

          {/* TAB: CORPORATE LEDGER */}
          {activeTab === 'corporate' && (
            <motion.div 
              key="corporate-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col space-y-4"
            >
              <EnterpriseTable
                title="Active Corporate credit limit allocations"
                data={corporateClients}
                columns={[
                  { header: 'Company Ref', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-slate-500">{row.id}</span> },
                  { header: 'Registered Corporate Name', accessorKey: 'company', cell: (row) => <span className="font-bold text-slate-800">{row.company}</span> },
                  { header: 'Primary HR Representative', accessorKey: 'contact' },
                  { header: 'Billing Email Address', accessorKey: 'email', cell: (row) => <span className="font-mono text-xs text-slate-500">{row.email}</span> },
                  { header: 'Allowed Credit Facility', accessorKey: 'creditLimit', cell: (row) => <span className="font-mono font-bold text-slate-700">{row.creditLimit}</span> },
                  { header: 'Current Unsettled Balance', accessorKey: 'balance', cell: (row) => <span className="font-mono font-black text-rose-600">{row.balance}</span> },
                  { header: 'Credit Account Status', accessorKey: 'status', cell: (row) => <StatusBadge status={row.status} /> },
                ]}
              />
            </motion.div>
          )}

          {/* TAB: TRAVEL AGENT PORTALS */}
          {activeTab === 'agents' && (
            <motion.div 
              key="agents-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col space-y-4"
            >
              <EnterpriseTable
                title="OTAs Channel Manager Connections"
                data={travelAgents}
                columns={[
                  { header: 'Channel Code', accessorKey: 'id', cell: (row) => <span className="font-mono text-slate-400">{row.id}</span> },
                  { header: 'Agency Brand Portal', accessorKey: 'agency', cell: (row) => <span className="font-bold text-slate-800">{row.agency}</span> },
                  { header: 'Contract Commission Rate', accessorKey: 'commissionRate', cell: (row) => <span className="font-bold font-mono text-indigo-600">{row.commissionRate}</span> },
                  { header: 'Stays Booking Count MTD', accessorKey: 'bookingsMTD' },
                  { header: 'Gross Revenue Posted (ZMW)', accessorKey: 'revenueZMW', cell: (row) => <span className="font-mono font-bold">{row.revenueZMW}</span> },
                  { header: 'API Sync Integration', accessorKey: 'channel' },
                  { header: 'Channel State', accessorKey: 'status', cell: (row) => <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1 justify-center w-24">● CONNECTED</span> },
                ]}
              />
            </motion.div>
          )}

          {/* TAB: LOYALTY SYSTEM */}
          {activeTab === 'loyalty' && (
            <motion.div 
              key="loyalty-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col space-y-4"
            >
              <EnterpriseTable
                title="Lodge Loyalty Tiers & Stays Balance"
                data={loyaltyMembers}
                columns={[
                  { header: 'Loyalty Account ID', accessorKey: 'id', cell: (row) => <span className="font-mono text-slate-400">{row.id}</span> },
                  { header: 'Loyal Guest Guest Name', accessorKey: 'name', cell: (row) => <span className="font-bold text-slate-800">{row.name}</span> },
                  { header: 'Reward Tier Class', accessorKey: 'tier', cell: (row) => <span className="px-2.5 py-0.5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded text-[9px] font-bold uppercase tracking-wide">{row.tier}</span> },
                  { header: 'Points Balance', accessorKey: 'points', cell: (row) => <span className="font-mono font-bold text-indigo-600">{row.points}</span> },
                  { header: 'Verified Stays count', accessorKey: 'staysCount' },
                  { header: 'Associated Active Perk', accessorKey: 'perk', cell: (row) => <span className="font-semibold text-slate-600 italic text-xs">{row.perk}</span> },
                ]}
              />
            </motion.div>
          )}

          {/* TAB: CAMPAIGNS */}
          {activeTab === 'marketing' && (
            <motion.div 
              key="marketing-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col space-y-4"
            >
              <EnterpriseTable
                title="Outbound Marketing Campaign pipelines"
                data={campaigns}
                columns={[
                  { header: 'Campaign ID', accessorKey: 'id', cell: (row) => <span className="font-mono text-slate-400">{row.id}</span> },
                  { header: 'Campaign Outreach Title', accessorKey: 'title', cell: (row) => <span className="font-bold text-slate-800">{row.title}</span> },
                  { header: 'Delivery Channel', accessorKey: 'channel' },
                  { header: 'Target Audience Base', accessorKey: 'audienceCount', cell: (row) => <span className="font-semibold">{row.audienceCount} recipients</span> },
                  { header: 'Active Responses Recv', accessorKey: 'repliesCount', cell: (row) => <span className="font-bold text-indigo-600">{row.repliesCount} leads</span> },
                  { header: 'State', accessorKey: 'status', cell: (row) => <StatusBadge status={row.status} /> },
                ]}
              />
            </motion.div>
          )}

          {/* TAB: PROMOTIONS */}
          {activeTab === 'promotions' && (
            <motion.div 
              key="promotions-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col space-y-4"
            >
              <EnterpriseTable
                title="Promotional Rates Desk & Vouchers"
                data={promotions}
                columns={[
                  { header: 'Promo Voucher ID', accessorKey: 'id', cell: (row) => <span className="font-mono text-slate-400">{row.id}</span> },
                  { header: 'Promo Discount Code', accessorKey: 'code', cell: (row) => <span className="font-mono font-black text-xs text-indigo-600 bg-indigo-50/50 border border-indigo-100 px-2 py-0.5 rounded">{row.code}</span> },
                  { header: 'Redemption Benefit', accessorKey: 'discount', cell: (row) => <span className="font-bold text-slate-800">{row.discount}</span> },
                  { header: 'Validity Parameters', accessorKey: 'validity' },
                  { header: 'Promo Type', accessorKey: 'type' },
                  { header: 'Fulfillment State', accessorKey: 'status', cell: (row) => <StatusBadge status={row.status} /> },
                ]}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
}

function GuestProfileModal({ guestId, onClose }: { guestId: string, onClose: () => void }) {
  const { reservations, documents, addNotification } = useERP();
  const guestRes = reservations.find(r => r.id === guestId);
  const guestHistory = reservations.filter(r => r.guestName === guestRes?.guestName);
  
  const [activeProfileTab, setActiveProfileTab] = useState<'overview' | 'history' | 'documents' | 'preferences'>('overview');

  if (!guestRes) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-50 rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-200/50"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 bg-white flex items-start justify-between shrink-0">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-xl font-black shadow-md">
              {guestRes.guestName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h3 className="font-black text-slate-900 text-2xl tracking-tight">{guestRes.guestName}</h3>
                <span className="px-2 py-0.5 bg-amber-100 text-amber-700 border border-amber-200 rounded text-[10px] font-black uppercase tracking-wider">
                  Gold VIP
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm font-medium text-slate-500 font-mono">
                <span className="flex items-center gap-1.5"><Mail size={14} className="text-slate-400" /> {guestRes.email}</span>
                <span className="flex items-center gap-1.5"><Phone size={14} className="text-slate-400" /> {guestRes.phone || 'N/A'}</span>
                <span className="flex items-center gap-1.5"><MapPin size={14} className="text-slate-400" /> {guestRes.nationality || 'ZM'}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <LogOut size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 bg-white border-b border-slate-200 flex gap-6 shrink-0">
          {[
            { id: 'overview', label: 'Overview', icon: UserCheck },
            { id: 'history', label: 'Stay History', icon: History },
            { id: 'documents', label: 'Documents', icon: FileText },
            { id: 'preferences', label: 'Preferences', icon: Settings }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveProfileTab(tab.id as any)}
              className={cn(
                "py-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2",
                activeProfileTab === tab.id 
                  ? "border-indigo-600 text-indigo-700" 
                  : "border-transparent text-slate-500 hover:text-slate-800"
              )}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeProfileTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Lifetime Statistics</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Stays</span>
                      <span className="text-2xl font-black text-slate-900">{guestHistory.length}</span>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Loyalty Points</span>
                      <span className="text-2xl font-black text-indigo-600">12,450</span>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Spend</span>
                      <span className="text-2xl font-black font-mono text-emerald-600">K45,200</span>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Recent Activity</h4>
                  <div className="space-y-4">
                    {guestHistory.slice(0,3).map(res => (
                      <div key={res.id} className="flex justify-between items-center p-4 border border-slate-100 rounded-lg bg-slate-50/50">
                        <div>
                          <p className="font-bold text-slate-800 text-sm">Stay in Room {res.roomNumber}</p>
                          <p className="text-xs font-medium text-slate-500 mt-0.5">{res.checkInDate} to {res.checkOutDate}</p>
                        </div>
                        <StatusBadge status={res.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Quick Notes</h4>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed bg-amber-50 p-4 rounded-lg border border-amber-100">
                    VIP Guest. Prefers room away from elevators. Allergic to peanuts. Always offer complimentary morning newspaper.
                  </p>
                </div>
                <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-colors text-sm">
                  Book New Stay
                </button>
              </div>
            </div>
          )}

          {activeProfileTab === 'history' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Booking ID</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Dates</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Room</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Rate</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {guestHistory.map(res => (
                    <tr key={res.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono text-sm font-bold text-slate-600">#{res.id}</td>
                      <td className="p-4 text-sm font-medium text-slate-800">{res.checkInDate} - {res.checkOutDate}</td>
                      <td className="p-4 text-sm font-bold text-indigo-600">{res.roomNumber}</td>
                      <td className="p-4 font-mono text-sm text-slate-600">K{res.totalAmount.toLocaleString()}</td>
                      <td className="p-4"><StatusBadge status={res.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeProfileTab === 'documents' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No external documents linked to this profile.</p>
            </div>
          )}

          {activeProfileTab === 'preferences' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-6">Guest Preferences & Loyalty</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-slate-100 rounded-lg">
                  <div>
                    <p className="font-bold text-slate-800 text-sm">Marketing Emails</p>
                    <p className="text-xs text-slate-500">Receive newsletter and promotional offers</p>
                  </div>
                  <div className="w-10 h-6 bg-indigo-600 rounded-full relative">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 border border-slate-100 rounded-lg">
                  <div>
                    <p className="font-bold text-slate-800 text-sm">SMS Alerts</p>
                    <p className="text-xs text-slate-500">Receive booking confirmations via SMS</p>
                  </div>
                  <div className="w-10 h-6 bg-indigo-600 rounded-full relative">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
