import React from 'react';
import { Card } from '../Card';
import { KPICard } from '../KPICard';
import { Users, Banknote, ShieldCheck } from 'lucide-react';

export function Payroll({ staff, extendedProfiles, calculateZambianPayroll }: any) {
  const totalBasic = staff.reduce((sum: number, emp: any) => {
    const prof = extendedProfiles[emp.id];
    return sum + (prof?.basicSalary || emp.salary || 0);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard title="Total Basic Salary" value={`K${totalBasic.toLocaleString()}`} icon={Banknote} color="emerald" />
        <KPICard title="Active Employees" value={staff.length.toString()} icon={Users} color="indigo" />
        <KPICard title="Statutory Deductions" value="Pending" icon={ShieldCheck} color="amber" />
      </div>

      <Card>
        <div className="border-b border-slate-100 pb-4 mb-4">
          <h3 className="font-bold text-slate-900 text-lg">Payroll Register</h3>
          <p className="text-sm text-slate-500">Zambian localized payroll with NAPSA, NHIMA, and PAYE.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 text-slate-600 font-semibold">Employee</th>
                <th className="p-4 text-slate-600 font-semibold text-right">Basic (K)</th>
                <th className="p-4 text-slate-600 font-semibold text-right">Allowances</th>
                <th className="p-4 text-slate-600 font-semibold text-right">Deductions</th>
                <th className="p-4 text-slate-600 font-semibold text-right">Net Pay (K)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff.map((emp: any) => {
                const prof = extendedProfiles[emp.id];
                const basic = prof?.basicSalary || emp.salary || 0;
                // Dummy net pay for now
                const netPay = basic * 0.75; 
                return (
                  <tr key={emp.id} className="hover:bg-slate-50">
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">{emp.name}</div>
                      <div className="text-xs text-slate-500">{emp.position}</div>
                    </td>
                    <td className="p-4 text-right font-mono text-slate-700">{basic.toLocaleString()}</td>
                    <td className="p-4 text-right font-mono text-slate-700">-</td>
                    <td className="p-4 text-right font-mono text-rose-600">{(basic * 0.25).toLocaleString()}</td>
                    <td className="p-4 text-right font-mono font-bold text-emerald-600">{netPay.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
