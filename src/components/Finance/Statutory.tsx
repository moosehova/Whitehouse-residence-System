import React from 'react';
import { Card } from '../Card';
import { ShieldCheck, Building, Scale, CheckSquare } from 'lucide-react';

export function Statutory(props: any) {
  const returns = [
    { name: 'PAYE Return', agency: 'Zambia Revenue Authority', status: 'Pending', dueDate: '14th Aug 2026' },
    { name: 'NAPSA Return', agency: 'NAPSA', status: 'Pending', dueDate: '10th Aug 2026' },
    { name: 'NHIMA Return', agency: 'NHIMA', status: 'Pending', dueDate: '10th Aug 2026' },
    { name: 'VAT Return', agency: 'Zambia Revenue Authority', status: 'Submitted', dueDate: '18th Jul 2026' },
    { name: 'Tourism Levy', agency: 'Ministry of Tourism', status: 'Submitted', dueDate: '15th Jul 2026' }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <div className="border-b border-slate-100 pb-4 mb-4">
          <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
            <Building className="w-5 h-5 text-indigo-600" />
            Statutory Returns
          </h3>
          <p className="text-sm text-slate-500">Manage ZRA, NAPSA, NHIMA, and Tourism Levy filings.</p>
        </div>

        <div className="grid gap-4">
          {returns.map((ret, idx) => (
            <div key={idx} className="p-5 border border-slate-200 rounded-xl flex justify-between items-center bg-slate-50">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl ${ret.status === 'Submitted' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                  {ret.status === 'Submitted' ? <CheckSquare className="w-5 h-5" /> : <Scale className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{ret.name}</h4>
                  <p className="text-sm text-slate-500">{ret.agency}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500 mb-1">Due Date</p>
                <p className="font-semibold text-slate-800">{ret.dueDate}</p>
                <span className={`text-xs px-2 py-1 rounded-full font-semibold mt-2 inline-block ${ret.status === 'Submitted' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {ret.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
