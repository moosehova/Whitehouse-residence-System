import React, { useState, useMemo } from 'react';
import { 
  Users, CalendarDays, CreditCard, Clock, Plus, Search, CheckCircle, 
  User, FileText, Download, Printer, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useERP } from '../context/ERPContext';
import { cn } from '../lib/utils';
import { PageHeader } from './PageHeader';
import { EmployeeProfile } from './EmployeeProfile';
import { calculateZambianPayroll } from './HR/hrUtils';

export function HR() {
  const { staff, addNotification, addStaffMember } = useERP();
  
  // Directory filter states
  const [staffFilter, setStaffFilter] = useState('');
  
  // Selected Employee for Detail view
  const [selectedEmpId, setSelectedEmpId] = useState<string>('S1');
  
  // Tab inside the Selected Employee profile
  const [profileTab, setProfileTab] = useState<'profile' | 'contract' | 'payroll' | 'attendance' | 'leave' | 'documents'>('profile');

  // Add Employee Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newEmp, setNewEmp] = useState({
    name: '',
    email: '',
    department: 'Front Office' as const,
    position: '',
    salary: 3500,
    shift: 'Day' as const,
  });

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name || !newEmp.position || !newEmp.email) {
      addNotification("Please fill in all required fields.");
      return;
    }
    await addStaffMember({
      name: newEmp.name,
      email: newEmp.email,
      department: newEmp.department,
      position: newEmp.position,
      salary: Number(newEmp.salary),
      shift: newEmp.shift,
      joinDate: new Date().toISOString().split('T')[0]
    });
    // Reset state & close modal
    setNewEmp({
      name: '',
      email: '',
      department: 'Front Office',
      position: '',
      salary: 3500,
      shift: 'Day',
    });
    setIsAddModalOpen(false);
  };

  // Attendance Shift logs
  const attendance = [
    { id: 'ATT-9020', date: '2026-07-11', checkIn: '06:45', checkOut: '15:15', status: 'On Time' },
    { id: 'ATT-9021', date: '2026-07-12', checkIn: '07:05', checkOut: '16:00', status: 'Late Check-in' },
  ];

  const fullEmployeeDirectory = useMemo(() => {
    return staff.map(member => ({
      ...member,
      status: 'Active',
      type: 'Full-Time',
      bankName: 'Zambia National Commercial Bank',
      accountNumber: '1293847583',
      nrcNumber: '293847/10/1',
      tpin: '100293848',
      baseSalary: member.department === 'Accounts' ? 12500 : 4500,
      joinDate: '2024-02-15'
    }));
  }, [staff]);

  const selectedEmp = fullEmployeeDirectory.find(e => e.id === selectedEmpId) || fullEmployeeDirectory[0];

  return (
    <div className="flex-1 p-4 lg:p-8 space-y-8 bg-slate-50 overflow-y-auto lg:overflow-hidden flex flex-col h-full min-h-0 select-none font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-6 shrink-0">
        <PageHeader 
          category="Corporate Workspace" 
          title="Human Resources" 
          description="Employee directory, contracts, statutory payroll registers, and attendances."
        />
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[13px] font-bold tracking-widest uppercase transition-colors flex items-center gap-2 shadow-md cursor-pointer"
        >
          <Plus size={14} /> Add Employee
        </button>
      </div>

      <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-0">
        {/* Left Pane - Directory Roster Selection */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 flex flex-col h-full min-h-0 shadow-sm">
          <div className="space-y-3 mb-4 shrink-0">
            <h3 className="font-bold text-slate-900 flex items-center gap-2"><Users size={16} /> Employee Directory</h3>
            <div className="relative w-full">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
              <input 
                type="text" 
                placeholder="Search staff..." 
                value={staffFilter}
                onChange={(e) => setStaffFilter(e.target.value)}
                className="w-full text-sm bg-slate-50 pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-2 pb-2">
            {fullEmployeeDirectory
              .filter(e => e.name.toLowerCase().includes(staffFilter.toLowerCase()) || e.position.toLowerCase().includes(staffFilter.toLowerCase()))
              .map(emp => (
                <button 
                  key={emp.id}
                  onClick={() => setSelectedEmpId(emp.id)}
                  className={cn(
                    "w-full text-left p-3 rounded-lg border transition-all flex items-center gap-3 cursor-pointer",
                    selectedEmpId === emp.id 
                      ? "bg-indigo-50 border-indigo-200 shadow-sm" 
                      : "bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                  )}
                >
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                    <User size={18} className="text-slate-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 text-sm truncate">{emp.name}</p>
                    <p className="text-xs text-slate-500 truncate">{emp.position}</p>
                  </div>
                  <span className={cn(
                    "w-2 h-2 rounded-full shrink-0",
                    emp.status === 'Active' ? "bg-emerald-500" : "bg-rose-500"
                  )} />
                </button>
            ))}
          </div>
        </div>

        
        {/* Right Pane - Extended Employee Profile Canvas */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col h-full min-h-0 shadow-sm">
          <EmployeeProfile 
            employee={{
              ...selectedEmp,
              employeeNo: "WH-" + selectedEmp.id,
              status: selectedEmp.status as any,
              employmentType: 'Permanent',
              startDate: selectedEmp.joinDate,
              manager: 'General Manager',
              phone: '+260 970 000 000',
              email: selectedEmp.email,
              nrc: selectedEmp.nrcNumber,
              tpin: selectedEmp.tpin,
              napsa: 'NP-' + selectedEmp.nrcNumber.split('/')[0],
              nhima: 'NH-' + selectedEmp.tpin,
              bankName: selectedEmp.bankName,
              bankAccount: selectedEmp.accountNumber,
              emergencyContact: 'Next of Kin',
              signature: '',
              basicSalary: selectedEmp.baseSalary,
              housingAllowance: 0,
              transportAllowance: 0,
              foodAllowance: 0,
              medicalAllowance: 0
            }}
            onPayslip={() => addNotification("Generating Payslip...")}
            onContractAction={() => addNotification("Processing Contract Action...")}
          />
        </div>
    </div>

      {/* Add Employee Modal Overlay */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-slate-900 text-white p-6 flex justify-between items-center">
                <div>
                  <h3 className="font-black text-lg tracking-tight">Onboard New Employee</h3>
                  <p className="text-xs text-slate-400 mt-1">Register staff member into local roster and HR database</p>
                </div>
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <Plus className="rotate-45" size={20} />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleAddEmployee} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. John Banda"
                    value={newEmp.name}
                    onChange={e => setNewEmp(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full text-sm bg-slate-50 px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Work Email</label>
                  <input 
                    type="email" 
                    required
                    placeholder="john.b@whitehouse.com"
                    value={newEmp.email}
                    onChange={e => setNewEmp(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full text-sm bg-slate-50 px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Department</label>
                    <select 
                      value={newEmp.department}
                      onChange={e => setNewEmp(prev => ({ ...prev, department: e.target.value as any }))}
                      className="w-full text-sm bg-slate-50 px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                    >
                      <option value="Front Office">Front Office</option>
                      <option value="Housekeeping">Housekeeping</option>
                      <option value="Food & Beverage">Food & Beverage</option>
                      <option value="Accounts">Accounts</option>
                      <option value="HR">HR</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Position</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Receptionist"
                      value={newEmp.position}
                      onChange={e => setNewEmp(prev => ({ ...prev, position: e.target.value }))}
                      className="w-full text-sm bg-slate-50 px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Base Salary (ZMW / Month)</label>
                    <input 
                      type="number" 
                      required
                      min={1000}
                      value={newEmp.salary}
                      onChange={e => setNewEmp(prev => ({ ...prev, salary: Number(e.target.value) }))}
                      className="w-full text-sm bg-slate-50 px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Default Shift</label>
                    <select 
                      value={newEmp.shift}
                      onChange={e => setNewEmp(prev => ({ ...prev, shift: e.target.value as any }))}
                      className="w-full text-sm bg-slate-50 px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                    >
                      <option value="Day">Day Shift</option>
                      <option value="Night">Night Shift</option>
                      <option value="Off">Off Duty</option>
                    </select>
                  </div>
                </div>

                {/* Submit button */}
                <div className="pt-4 flex justify-end gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <Plus size={14} /> Add Staff Member
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
