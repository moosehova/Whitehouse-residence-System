import React from 'react';
import { Card } from '../Card';
import { Receipt, QrCode, RefreshCw } from 'lucide-react';

export function SmartInvoice({ invoices }: any) {
  return (
    <div className="space-y-6">
      <Card>
        <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
              <Receipt className="w-5 h-5 text-indigo-600" />
              ZRA Smart Invoice
            </h3>
            <p className="text-sm text-slate-500">Live fiscalization and electronic invoicing console.</p>
          </div>
          <button className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-800">
            <RefreshCw className="w-4 h-4" />
            Sync Status
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 text-slate-600 font-semibold">Invoice No</th>
                <th className="p-4 text-slate-600 font-semibold">Customer</th>
                <th className="p-4 text-slate-600 font-semibold text-right">Amount (K)</th>
                <th className="p-4 text-slate-600 font-semibold text-center">Status</th>
                <th className="p-4 text-slate-600 font-semibold text-center">QR/Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv: any) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="p-4 font-mono font-medium text-slate-800">{inv.invoiceNo}</td>
                  <td className="p-4">
                    <div className="font-medium text-slate-800">{inv.customerName}</div>
                    <div className="text-xs text-slate-500">TPIN: {inv.tpin}</div>
                  </td>
                  <td className="p-4 text-right font-mono text-slate-700">{inv.totalAmount.toLocaleString()}</td>
                  <td className="p-4 text-center">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                      inv.status === 'Submitted' ? 'bg-emerald-100 text-emerald-700' :
                      inv.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                      'bg-rose-100 text-rose-700'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    {inv.status === 'Submitted' && inv.qrCode ? (
                      <button className="text-indigo-600 hover:text-indigo-800 p-2 bg-indigo-50 rounded-lg">
                        <QrCode className="w-4 h-4" />
                      </button>
                    ) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
