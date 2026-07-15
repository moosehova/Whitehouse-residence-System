export const erpMenuConfig = [
  {
    id: 'operations',
    name: 'OPERATIONS',
    modules: [
      { id: 'dashboard', name: 'Dashboard', icon: 'LayoutDashboard', color: 'text-slate-400', roles: ['admin', 'manager', 'reception', 'housekeeping', 'chef', 'waiter', 'accountant', 'hr', 'maintenance'] },
      { id: 'front-office', name: 'Front Office', icon: 'ConciergeBell', color: 'text-slate-400', badgeKey: 'reservations', roles: ['admin', 'manager', 'reception'] },
      { id: 'reservations', name: 'Reservations', icon: 'CalendarDays', color: 'text-slate-400', badgeKey: 'reservations', roles: ['admin', 'manager', 'reception'] },
      { id: 'rooms', name: 'Housekeeping', icon: 'ClipboardCheck', color: 'text-slate-400', badgeKey: 'housekeeping', roles: ['admin', 'manager', 'reception', 'housekeeping', 'maintenance'] },
      { id: 'maintenance', name: 'Maintenance', icon: 'Wrench', color: 'text-slate-400', badgeKey: 'maintenance', roles: ['admin', 'manager', 'maintenance'] },
      { id: 'restaurant', name: 'Restaurant POS', icon: 'UtensilsCrossed', color: 'text-slate-400', roles: ['admin', 'manager', 'chef', 'waiter', 'reception'] },
      { id: 'laundry', name: 'Laundry', icon: 'Sparkles', color: 'text-slate-400', roles: ['admin', 'manager', 'housekeeping'] },
      { id: 'spa', name: 'Spa', icon: 'Star', color: 'text-slate-400', roles: ['admin', 'manager', 'reception'] },
      { id: 'conference', name: 'Conference', icon: 'Users', color: 'text-slate-400', roles: ['admin', 'manager', 'reception'] },
    ]
  },
  {
    id: 'finance',
    name: 'FINANCE & ACCOUNTS',
    modules: [
      { id: 'finance', name: 'Finance Dashboard', icon: 'Wallet', color: 'text-slate-400', roles: ['admin', 'manager', 'accountant'] },
      { id: 'guest-folios', name: 'Guest Folios', icon: 'FileText', color: 'text-slate-400', roles: ['admin', 'manager', 'reception', 'accountant'] },
      { id: 'accounts', name: 'Accounts', icon: 'Landmark', color: 'text-slate-400', roles: ['admin', 'manager', 'accountant'] },
      { id: 'banking', name: 'Banking', icon: 'PiggyBank', color: 'text-slate-400', roles: ['admin', 'manager', 'accountant'] },
      { id: 'payroll', name: 'Payroll', icon: 'Briefcase', color: 'text-slate-400', roles: ['admin', 'manager', 'hr', 'accountant'] },
      { id: 'inventory', name: 'Inventory', icon: 'Package', color: 'text-slate-400', badgeKey: 'inventory', roles: ['admin', 'manager', 'housekeeping', 'chef', 'maintenance', 'accountant'] },
      { id: 'purchasing', name: 'Purchasing', icon: 'ShoppingCart', color: 'text-slate-400', roles: ['admin', 'manager', 'accountant', 'chef'] },
    ]
  },
  {
    id: 'reports',
    name: 'REPORTS',
    modules: [
      { id: 'reports', name: 'Daily Reports', icon: 'BarChart3', color: 'text-slate-400', roles: ['admin', 'manager', 'reception', 'accountant', 'hr'] },
      { id: 'night-audit', name: 'Night Audit', icon: 'Clock', color: 'text-slate-400', roles: ['admin', 'manager', 'accountant'] },
      { id: 'occupancy', name: 'Occupancy', icon: 'PieChart', color: 'text-slate-400', roles: ['admin', 'manager', 'reception'] },
      { id: 'revenue', name: 'Revenue', icon: 'TrendingUp', color: 'text-slate-400', roles: ['admin', 'manager', 'accountant'] },
      { id: 'report-housekeeping', name: 'Housekeeping', icon: 'ClipboardCheck', color: 'text-slate-400', roles: ['admin', 'manager', 'housekeeping'] },
      { id: 'report-pos', name: 'POS', icon: 'Receipt', color: 'text-slate-400', roles: ['admin', 'manager', 'chef'] },
      { id: 'report-hr', name: 'HR', icon: 'Users', color: 'text-slate-400', roles: ['admin', 'manager', 'hr'] },
    ]
  },
  {
    id: 'management',
    name: 'MANAGEMENT',
    modules: [
      { id: 'crm', name: 'CRM', icon: 'UserCheck', color: 'text-slate-400', roles: ['admin', 'manager', 'reception'] },
      { id: 'guest-history', name: 'Guest History', icon: 'BookOpen', color: 'text-slate-400', roles: ['admin', 'manager', 'reception'] },
      { id: 'hr', name: 'Employee Management', icon: 'Users', color: 'text-slate-400', roles: ['admin', 'manager', 'hr', 'accountant'] },
      { id: 'document-centre', name: 'Documents', icon: 'FileText', color: 'text-slate-400', roles: ['admin', 'manager', 'reception', 'accountant'] },
      { id: 'settings', name: 'System Settings', icon: 'Settings', color: 'text-slate-400', roles: ['admin', 'manager'] },
      { id: 'operations-monitor', name: 'Operations Monitor', icon: 'Activity', color: 'text-slate-400', roles: ['admin'] },
      { id: 'ai-insights', name: 'AI Assistant', icon: 'Sparkles', color: 'text-slate-400', roles: ['admin', 'manager', 'reception', 'housekeeping', 'chef', 'waiter', 'accountant', 'hr', 'maintenance'] },
    ]
  }
];
