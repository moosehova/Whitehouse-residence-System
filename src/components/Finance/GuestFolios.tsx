import React, { useState } from 'react';
import { Card } from '../Card';
import { Search, CreditCard, DollarSign, Plus } from 'lucide-react';

export function GuestFolios({ localReservations, selectedGuestId, setSelectedGuestId, payOutstandingBalance }: any) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredReservations = localReservations.filter((r: any) => 
    r.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.roomNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedFolio = localReservations.find((r: any) => r.id === selectedGuestId);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Search className="w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search guest or room..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
              {filteredReservations.map((r: any) => (
                <div 
                  key={r.id} 
                  onClick={() => setSelectedGuestId(r.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedGuestId === r.id ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-white border-slate-100 hover:border-slate-300'}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-semibold text-slate-800 text-sm">{r.guestName}</h4>
                    <span className="text-xs font-mono text-slate-500">{r.roomNumber}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">{r.id}</span>
                    <span className={`font-semibold ${r.balanceOutstanding > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      K{r.balanceOutstanding.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {selectedFolio ? (
            <Card>
              <div className="border-b border-slate-100 pb-4 mb-4 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{selectedFolio.guestName}</h3>
                  <p className="text-sm text-slate-500">Room {selectedFolio.roomNumber} • Folio {selectedFolio.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-500">Outstanding Balance</p>
                  <p className={`text-2xl font-bold ${selectedFolio.balanceOutstanding > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    K{selectedFolio.balanceOutstanding.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 mb-3">Recent Charges</h4>
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="p-4 text-slate-600 font-semibold">Date</th>
                          <th className="p-4 text-slate-600 font-semibold">Description</th>
                          <th className="p-4 text-slate-600 font-semibold text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedFolio.charges?.map((c: any) => (
                          <tr key={c.id}>
                            <td className="p-4 text-slate-500">{c.date}</td>
                            <td className="p-4 font-medium text-slate-800">{c.description}</td>
                            <td className="p-4 text-right font-mono text-slate-700">K{c.amount.toLocaleString()}</td>
                          </tr>
                        ))}
                        {(!selectedFolio.charges || selectedFolio.charges.length === 0) && (
                          <tr>
                            <td colSpan={3} className="p-4 text-center text-slate-500">No charges found.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button className="flex-1 h-11 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2">
                    <Plus className="w-4 h-4" />
                    Post Charge
                  </button>
                  <button 
                    onClick={() => {
                      if (selectedFolio.balanceOutstanding > 0) {
                        payOutstandingBalance(selectedFolio.id, selectedFolio.balanceOutstanding, 'Cash');
                      }
                    }}
                    disabled={selectedFolio.balanceOutstanding <= 0}
                    className="flex-1 h-11 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    Settle Balance
                  </button>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="h-full flex flex-col items-center justify-center text-slate-400 p-12">
              <DollarSign className="w-12 h-12 mb-4 text-slate-300" />
              <p>Select a guest folio to view details</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
