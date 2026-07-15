import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { cn } from '../lib/utils';

export interface Column<T> {
  header: string;
  accessorKey?: keyof T | string;
  cell?: (row: T) => React.ReactNode;
  className?: string;
}

interface EnterpriseTableProps<T> {
  title?: string;
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchKey?: keyof T;
  rowKey?: (row: T) => string | number;
}

export function EnterpriseTable<T>({
  title,
  data,
  columns,
  searchPlaceholder = 'Search records...',
  searchKey,
  rowKey
}: EnterpriseTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = React.useMemo(() => {
    if (!searchQuery.trim() || !searchKey) return data;
    const query = searchQuery.toLowerCase();
    return data.filter(item => {
      const val = item[searchKey];
      if (val === undefined || val === null) return false;
      return String(val).toLowerCase().includes(query);
    });
  }, [data, searchQuery, searchKey]);

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
      {(title || searchKey) && (
        <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          {title && (
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              {title}
            </h3>
          )}
          {searchKey && (
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 text-slate-400" size={13} />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-white pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          )}
        </div>
      )}
      {/* Mobile Stacked Card View */}
      <div className="block sm:hidden divide-y divide-slate-100">
        {filteredData.length === 0 ? (
          <div className="p-8 text-center text-slate-400 font-medium text-xs bg-white">
            No records found
          </div>
        ) : (
          filteredData.map((row, idx) => {
            const key = rowKey ? rowKey(row) : idx;
            return (
              <div key={key} className="p-4 bg-white space-y-2.5 hover:bg-slate-50/20 transition-colors">
                {columns.map((col, cIdx) => {
                  const cellContent = col.cell 
                    ? col.cell(row) 
                    : col.accessorKey 
                      ? String((row as any)[col.accessorKey]) 
                      : null;
                  
                  const isActionCol = col.header.toLowerCase().includes('control') || col.header.toLowerCase().includes('action') || col.header.toLowerCase().includes('attendant');

                  if (isActionCol) {
                    return (
                      <div key={cIdx} className="pt-2.5 border-t border-slate-100 flex justify-end items-center gap-2">
                        {cellContent}
                      </div>
                    );
                  }

                  return (
                    <div key={cIdx} className="flex justify-between items-start text-xs gap-4">
                      <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px] mt-0.5 shrink-0">{col.header}</span>
                      <div className={cn("text-slate-800 font-semibold text-right min-w-0 break-words", col.className)}>
                        {cellContent}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Enterprise Table View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              {columns.map((col, idx) => (
                <th key={idx} className={cn("p-4", col.className)}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-8 text-center text-slate-400 font-medium">
                  No records found
                </td>
              </tr>
            ) : (
              filteredData.map((row, idx) => {
                const key = rowKey ? rowKey(row) : idx;
                return (
                  <tr key={key} className="hover:bg-slate-50/50 transition-colors">
                    {columns.map((col, cIdx) => {
                      const cellContent = col.cell 
                        ? col.cell(row) 
                        : col.accessorKey 
                          ? String((row as any)[col.accessorKey]) 
                          : null;
                      return (
                        <td key={cIdx} className={cn("p-4 align-middle", col.className)}>
                          {cellContent}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
