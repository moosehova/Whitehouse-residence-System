import React from 'react';
import { Card } from '../Card';
import { Landmark, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export function Banking({ reconciliationItems }: any) {
  return (
    <div className="space-y-6">
      <Card>
        <div className="border-b border-slate-100 pb-4 mb-4">
          <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
            <Landmark className="w-5 h-5 text-indigo-600" />
            Treasury & Banking Reconciliation
          </h3>
          <p className="text-sm text-slate-500">Track bank deposits, payouts, and cash in transit.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 text-slate-600 font-semibold">Date</th>
                <th className="p-4 text-slate-600 font-semibold">Description</th>
                <th className="p-4 text-slate-600 font-semibold">Type</th>
                <th className="p-4 text-slate-600 font-semibold text-right">Amount (K)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reconciliationItems.map((item: any) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="p-4 text-slate-500">{item.date}</td>
                  <td className="p-4 font-medium text-slate-800">{item.description}</td>
                  <td className="p-4">
                    <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full w-fit ${
                      item.type === 'deposit' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {item.type === 'deposit' ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                      {item.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-right font-mono text-slate-700">{item.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
