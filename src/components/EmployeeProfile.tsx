import React, { useState } from 'react';
import { ExtendedProfile } from './HR/hrUtils';
import { User, FileText, CreditCard, Clock, Calendar, HardDrive, Activity, Printer, Download, ShieldCheck, AlertCircle, Award } from 'lucide-react';
import { cn } from '../lib/utils';

interface EmployeeProfileProps {
  employee: ExtendedProfile & { name: string; position: string };
  onPayslip: (emp: any) => void;
  onContractAction: (action: string, empName: string) => void;
}

export function EmployeeProfile({ employee, onPayslip, onContractAction }: EmployeeProfileProps) {
  const [profileTab, setProfileTab] = useState<'profile' | 'contract' | 'payroll' | 'attendance' | 'leave' | 'documents' | 'performance' | 'assets' | 'audit'>('profile');

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* Header Card Block */}
      <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg tracking-wider shadow-md">
            {employee.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black text-slate-800 tracking-tight">{employee.name}</h2>
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded text-[9px] font-black uppercase font-mono tracking-wider">
                {employee.employeeNo}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold">{employee.position} • {employee.department}</p>
            <p className="text-[10px] text-slate-400 mt-1 font-medium font-mono">Started: {employee.startDate} • Manager: {employee.manager}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onPayslip(employee)}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold tracking-wide transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Printer size={12} /> Generate Payslip
          </button>
          <span className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider border font-mono flex items-center gap-1.5",
            employee.status === 'Active' 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
              : 'bg-amber-50 text-amber-700 border-amber-200'
          )}>
            ● {employee.status}
          </span>
        </div>
      </div>

      {/* Profile Sub-navigation tabs */}
      <div className="flex border-b border-slate-100 shrink-0 gap-1 overflow-x-auto scrollbar-none whitespace-nowrap bg-white px-4 py-1.5">
        {([
          { key: 'profile', label: 'Overview', icon: User },
          { key: 'contract', label: 'Contract Details', icon: FileText },
          { key: 'payroll', label: 'Zambian Payroll', icon: CreditCard },
          { key: 'attendance', label: 'Punch Card', icon: Clock },
          { key: 'leave', label: 'Leave Center', icon: Calendar },
          { key: 'documents', label: 'Documents', icon: FileText },
          { key: 'performance', label: 'Performance', icon: Award },
          { key: 'assets', label: 'Assets Issued', icon: HardDrive },
          { key: 'audit', label: 'Audit Trail', icon: Activity }
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setProfileTab(tab.key)}
            className={cn(
              "px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer",
              profileTab === tab.key 
                ? 'bg-slate-100 text-slate-800 font-black' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            )}
          >
            <tab.icon size={11} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sub-tab scrollable content panel */}
      <div className="flex-1 p-5 overflow-y-auto min-h-0 bg-white">
        
        {/* TAB: PROFILE OVERVIEW */}
        {profileTab === 'profile' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div className="space-y-4">
                <h3 className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px] flex items-center gap-1.5 border-b pb-1.5 border-slate-100">
                  <User size={13} className="text-indigo-500" /> Administrative Registrars
                </h3>
                <div className="grid grid-cols-3 gap-y-3 font-mono">
                  <span className="text-slate-400 font-semibold font-sans">Employee No:</span>
                  <span className="col-span-2 text-slate-800 font-black">{employee.employeeNo}</span>
                  
                  <span className="text-slate-400 font-semibold font-sans">Status Code:</span>
                  <span className="col-span-2 text-slate-800 font-black uppercase">{employee.status}</span>
                  
                  <span className="text-slate-400 font-semibold font-sans">Department:</span>
                  <span className="col-span-2 text-slate-800 font-black">{employee.department}</span>
                  
                  <span className="text-slate-400 font-semibold font-sans">Hire Registry:</span>
                  <span className="col-span-2 text-slate-800 font-black">{employee.startDate}</span>
                  
                  <span className="text-slate-400 font-semibold font-sans">Line Manager:</span>
                  <span className="col-span-2 text-slate-800 font-black font-sans">{employee.manager}</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px] flex items-center gap-1.5 border-b pb-1.5 border-slate-100">
                  <ShieldCheck size={13} className="text-emerald-500" /> Zambia Statutory Identifiers
                </h3>
                <div className="grid grid-cols-3 gap-y-3 font-mono">
                  <span className="text-slate-400 font-semibold font-sans">National NRC:</span>
                  <span className="col-span-2 text-slate-800 font-black">{employee.nrc}</span>
                  
                  <span className="text-slate-400 font-semibold font-sans">ZRA TPIN:</span>
                  <span className="col-span-2 text-slate-800 font-black">{employee.tpin}</span>
                  
                  <span className="text-slate-400 font-semibold font-sans">NAPSA Pension:</span>
                  <span className="col-span-2 text-slate-800 font-black">{employee.napsa}</span>
                  
                  <span className="text-slate-400 font-semibold font-sans">NHIMA Health:</span>
                  <span className="col-span-2 text-slate-800 font-black">{employee.nhima}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs pt-2">
              <div className="space-y-4">
                <h3 className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px] flex items-center gap-1.5 border-b pb-1.5 border-slate-100">
                  <CreditCard size={13} className="text-blue-500" /> Disbursal Bank Details
                </h3>
                <div className="grid grid-cols-3 gap-y-2 font-mono">
                  <span className="text-slate-400 font-semibold font-sans">Zambian Bank:</span>
                  <span className="col-span-2 text-slate-800 font-black font-sans text-[11px]">{employee.bankName}</span>
                  
                  <span className="text-slate-400 font-semibold font-sans">Account No:</span>
                  <span className="col-span-2 text-slate-800 font-black">{employee.bankAccount}</span>
                  
                  <span className="text-slate-400 font-semibold font-sans">Currency:</span>
                  <span className="col-span-2 text-slate-800 font-black">ZMW (Zambian Kwacha)</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-extrabold text-slate-800 uppercase tracking-wider text-[10px] flex items-center gap-1.5 border-b pb-1.5 border-slate-100">
                  <AlertCircle size={13} className="text-rose-500" /> Emergency Contact
                </h3>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                  <p className="font-black text-slate-800">{employee.emergencyContact.split(' - ')[0]}</p>
                  <p className="text-[11px] font-mono text-indigo-600 mt-1">{employee.emergencyContact.split(' - ')[1]}</p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="space-y-1">
                <span className="font-bold text-slate-400 block uppercase tracking-wider text-[8px]">Authorization Signature</span>
                <div className="font-mono text-indigo-500 italic font-black text-sm border-b border-indigo-200 inline-block py-1 pr-6 tracking-wide">
                  ✍️ {employee.signature}
                </div>
              </div>
              <span className="text-[10px] text-slate-400 italic">Official Digital Record</span>
            </div>
          </div>
        )}
        
        {/* TAB: CONTRACT */}
        {profileTab === 'contract' && (
          <div className="space-y-6">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Classification</span>
                <p className="font-black text-slate-800 text-sm">{employee.employmentType}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Basic Salary</span>
                <p className="font-black text-indigo-600 text-sm font-mono">K{employee.basicSalary.toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Working Hours</span>
                <p className="font-black text-slate-800 text-sm">{employee.workingHours}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Probation Stage</span>
                <span className="inline-block mt-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 font-black text-[9px] rounded uppercase font-mono">
                  {employee.probation}
                </span>
              </div>
            </div>

            {/* Action Controls */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2 justify-end">
              <button
                onClick={() => onContractAction('View Contract', employee.name)}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                View Contract Document
              </button>
            </div>
          </div>
        )}

        {/* TAB: PAYROLL */}
        {profileTab === 'payroll' && (
          <div className="space-y-6">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex justify-between items-center">
              <div>
                <h3 className="font-black text-slate-800 text-lg">Zambian Payroll Engine</h3>
                <p className="text-xs font-semibold text-slate-500">Live NAPSA, NHIMA, and PAYE statutory deduction calculations.</p>
              </div>
              <button 
                onClick={() => onPayslip(employee)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all shadow-sm flex items-center gap-2"
              >
                <CreditCard size={14} /> Run Payroll
              </button>
            </div>
            
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-2 border-b border-slate-200">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Recent Payslips</span>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/50 text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  <tr>
                    <th className="p-3 border-b border-slate-200">Period</th>
                    <th className="p-3 border-b border-slate-200 text-right">Basic (K)</th>
                    <th className="p-3 border-b border-slate-200 text-right">NAPSA (K)</th>
                    <th className="p-3 border-b border-slate-200 text-right">NHIMA (K)</th>
                    <th className="p-3 border-b border-slate-200 text-right">PAYE (K)</th>
                    <th className="p-3 border-b border-slate-200 text-right">Net Pay (K)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-sans font-bold text-slate-700">June 2026</td>
                    <td className="p-3 text-right">{employee.basicSalary.toLocaleString()}</td>
                    <td className="p-3 text-right text-rose-600">{(employee.basicSalary * 0.05).toFixed(2)}</td>
                    <td className="p-3 text-right text-rose-600">{(employee.basicSalary * 0.01).toFixed(2)}</td>
                    <td className="p-3 text-right text-rose-600">{(employee.basicSalary * 0.2).toFixed(2)}</td>
                    <td className="p-3 text-right text-emerald-600 font-bold">{(employee.basicSalary * 0.74).toFixed(2)}</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-sans font-bold text-slate-700">May 2026</td>
                    <td className="p-3 text-right">{employee.basicSalary.toLocaleString()}</td>
                    <td className="p-3 text-right text-rose-600">{(employee.basicSalary * 0.05).toFixed(2)}</td>
                    <td className="p-3 text-right text-rose-600">{(employee.basicSalary * 0.01).toFixed(2)}</td>
                    <td className="p-3 text-right text-rose-600">{(employee.basicSalary * 0.2).toFixed(2)}</td>
                    <td className="p-3 text-right text-emerald-600 font-bold">{(employee.basicSalary * 0.74).toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: ATTENDANCE */}
        {profileTab === 'attendance' && (
          <div className="space-y-4">
             <div className="flex justify-between items-center pb-2 border-b border-slate-100">
               <h3 className="font-black text-slate-800 flex items-center gap-2"><Clock size={16} className="text-indigo-600"/> Punch Card Records</h3>
             </div>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-xl">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">Total Hours (MTD)</span>
                  <span className="text-xl font-black text-indigo-700 font-mono">164.5</span>
                </div>
                <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">On-Time Days</span>
                  <span className="text-xl font-black text-emerald-700 font-mono">18</span>
                </div>
                <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-xl">
                  <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block mb-1">Late Arrivals</span>
                  <span className="text-xl font-black text-rose-700 font-mono">2</span>
                </div>
                <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl">
                  <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider block mb-1">Overtime Hrs</span>
                  <span className="text-xl font-black text-amber-600 font-mono">4.5</span>
                </div>
             </div>
             
             <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Check In</th>
                    <th className="p-3">Check Out</th>
                    <th className="p-3">Total Hrs</th>
                    <th className="p-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-sans font-bold text-slate-700">14 Jul 2026</td>
                    <td className="p-3 text-indigo-600">07:55 AM</td>
                    <td className="p-3 text-slate-600">17:05 PM</td>
                    <td className="p-3">9.1</td>
                    <td className="p-3 text-right"><span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-sans font-bold text-[9px] uppercase tracking-wider">On Time</span></td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-sans font-bold text-slate-700">13 Jul 2026</td>
                    <td className="p-3 text-rose-600">08:15 AM</td>
                    <td className="p-3 text-slate-600">17:00 PM</td>
                    <td className="p-3">8.75</td>
                    <td className="p-3 text-right"><span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-sans font-bold text-[9px] uppercase tracking-wider">Late</span></td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-sans font-bold text-slate-700">12 Jul 2026</td>
                    <td className="p-3 text-indigo-600">07:50 AM</td>
                    <td className="p-3 text-slate-600">17:15 PM</td>
                    <td className="p-3">9.4</td>
                    <td className="p-3 text-right"><span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-sans font-bold text-[9px] uppercase tracking-wider">On Time</span></td>
                  </tr>
                </tbody>
             </table>
          </div>
        )}

        {/* TAB: LEAVE */}
        {profileTab === 'leave' && (
          <div className="space-y-4">
             <div className="flex justify-between items-center pb-2 border-b border-slate-100">
               <h3 className="font-black text-slate-800 flex items-center gap-2"><Calendar size={16} className="text-emerald-600"/> Leave Center</h3>
               <button className="px-3 py-1.5 bg-slate-900 text-white font-bold text-xs rounded-lg shadow-sm">Log Leave</button>
             </div>
             
             <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 border border-slate-200 rounded-xl flex items-center justify-between">
                   <div>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Annual Leave Balance</span>
                     <span className="text-xl font-black text-slate-800">14 <span className="text-sm text-slate-400 font-semibold">Days</span></span>
                   </div>
                   <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 font-black">21</div>
                </div>
                <div className="p-4 border border-slate-200 rounded-xl flex items-center justify-between">
                   <div>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Sick Leave Taken</span>
                     <span className="text-xl font-black text-slate-800">2 <span className="text-sm text-slate-400 font-semibold">Days</span></span>
                   </div>
                   <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 font-black">2</div>
                </div>
                <div className="p-4 border border-slate-200 rounded-xl flex items-center justify-between">
                   <div>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Compassionate Leave</span>
                     <span className="text-xl font-black text-slate-800">0 <span className="text-sm text-slate-400 font-semibold">Days</span></span>
                   </div>
                   <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 font-black">0</div>
                </div>
             </div>
          </div>
        )}

        {/* TAB: DOCUMENTS, PERFORMANCE, ASSETS, AUDIT */}
        {['documents', 'performance', 'assets', 'audit'].includes(profileTab) && (
          <div className="p-8 text-center text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-xl">
             <div className="flex justify-center mb-3 text-slate-300">
               <AlertCircle size={32} />
             </div>
            <p className="font-bold uppercase tracking-wider text-[11px] text-slate-500 mb-1">No Records Found</p>
            <p className="text-[10px]">The {profileTab} module is active, but there are no linked records for {employee.name} yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
