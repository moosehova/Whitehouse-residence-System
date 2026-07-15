import React, { useState } from 'react';
import { 
  Package, 
  TrendingUp, 
  AlertTriangle,
  Plus, 
  Minus,
  RefreshCw,
  Activity,
  Archive,
  Truck,
  ShoppingCart,
  ArrowLeftRight,
  User,
  Clock,
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useERP, InventoryItem } from '../context/ERPContext';
import { motion, AnimatePresence } from 'motion/react';
import { PageHeader
} from './PageHeader';
import { useEffect } from "react";
import { KPICard } from './KPICard';
import { StatusBadge } from './StatusBadge';
import { EnterpriseTable } from './EnterpriseTable';
import { Card } from './Card';
import { PageActions } from './PageActions';
import { ScanBarcode, Camera, X } from 'lucide-react';

export function Inventory() {
  const { inventory, adjustStock, addNotification } = useERP();

    const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [activeTab, setActiveTab] = useState<'warehouse' | 'stores' | 'procurement' | 'suppliers' | 'purchase-orders'>('warehouse');
    
  const lowStockItems = inventory.filter(i => i.quantity < i.minLevel);

  // Departmental Stores & Transfers state
  const [stores, setStores] = useState([
    { id: 'STO-001', name: 'Kitchen Pantry Store', lead: 'Brighton Zulu', itemsCount: 45, value: 'K24,500' },
    { id: 'STO-002', name: 'Housekeeping Linen Store', lead: 'Mary Phiri', itemsCount: 22, value: 'K89,200' },
    { id: 'STO-003', name: 'Facilities & Maintenance Toolhouse', lead: 'Michael Tembo', itemsCount: 78, value: 'K41,000' }
  ]);

  // Suppliers Directory state
  const [suppliers, setSuppliers] = useState([
    { id: 'SUP-901', name: 'Zambian Breweries plc', contact: 'Sales Desk (Lusaka)', phone: '+260 211 2284', category: 'Beverages', rating: 'Premium Tier' },
    { id: 'SUP-902', name: 'Siavonga Bream Fisheries', contact: 'Chipo Mubita', phone: '+260 977 4483', category: 'Fresh Seafood', rating: 'Local Partner' },
    { id: 'SUP-903', name: 'Kafue Fresh Agri-Co', contact: 'Grace Mukosha', phone: '+260 966 8821', category: 'Produce & Veg', rating: 'Certified Organic' },
    { id: 'SUP-904', name: 'Ndola Textile Mills', contact: 'Fabric Ingress', phone: '+260 212 9940', category: 'Linens & Cottons', rating: 'Approved Vendor' }
  ]);

  // Procurement Requests state
  const [procurementReqs, setProcurementReqs] = useState([
    { id: 'PRC-401', item: 'White Satin Queen Duvet Covers', qty: 50, estimate: 'K8,500', department: 'Housekeeping', status: 'Pending Review' },
    { id: 'PRC-402', item: 'Commercial Blender (Heavyduty)', qty: 1, estimate: 'K4,200', department: 'Food & Beverage', status: 'Approved' },
    { id: 'PRC-403', item: 'Copper Pipe fittings 1/2 inch', qty: 20, estimate: 'K1,200', department: 'Maintenance', status: 'Delivered' }
  ]);

  // Purchase Orders state
  const [purchaseOrders, setPurchaseOrders] = useState([
    { id: 'PO-2026-101', supplier: 'Zambian Breweries plc', orderDate: '2026-07-08', value: 'K15,400', status: 'In Transit' },
    { id: 'PO-2026-102', supplier: 'Siavonga Bream Fisheries', orderDate: '2026-07-10', value: 'K3,500', status: 'Draft' },
    { id: 'PO-2026-103', supplier: 'Kafue Fresh Agri-Co', orderDate: '2026-07-11', value: 'K1,850', status: 'Completed' }
  ]);

  const handleSupplierAdd = () => {
    const sName = prompt('Enter Supplier Name:');
    if (sName) {
      const category = prompt('Enter Category:') || 'General';
      const newSup = { id: `SUP-${Math.floor(100 + Math.random() * 900)}`, name: sName, contact: 'Main Office', phone: 'N/A', category, rating: 'Verified' };
      setSuppliers(prev => [...prev, newSup]);
      addNotification(`📦 SUPPLIERS: Successfully onboarding "${sName}" as an approved supplier.`);
    }
  };

  const handleProcurementAdd = () => {
    const item = prompt('Enter Requested Item Description:');
    if (item) {
      const qtyStr = prompt('Enter Quantity:') || '1';
      const qty = parseInt(qtyStr) || 1;
      const newP = { id: `PRC-${Math.floor(100 + Math.random() * 900)}`, item, qty, estimate: 'Pending Quote', department: 'Operations', status: 'Pending Review' };
      setProcurementReqs(prev => [newP, ...prev]);
      addNotification(`📦 PROCUREMENT: Logged central requisition request for ${qty}x "${item}".`);
    }
  };

  return (
    <>
    <div className="flex-1 p-4 lg:p-8 space-y-8 bg-slate-50 overflow-y-auto lg:overflow-hidden flex flex-col h-full min-h-0 select-none font-sans">
      
      
        <PageHeader 
          category="Inventory & Logistics" 
          title="Warehouse & Supply Chain" 
          description="Central operations workspace managing core inventory levels, departmental stores, active supply requisitions, PO desk, and approved vendors list."
        />

        <PageActions>
          {activeTab === 'warehouse' && (
            <button 
              onClick={() => setShowBarcodeScanner(true)}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[13px] font-bold tracking-widest uppercase transition-colors flex items-center gap-2 shadow-md cursor-pointer"
            >
              <ScanBarcode size={14} /> Scan Barcode
            </button>
          )}
          {activeTab === 'procurement' && (
            <button 
              onClick={handleProcurementAdd}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[13px] font-bold tracking-widest uppercase transition-colors flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Plus size={14} /> Requisition
            </button>
          )}
          {activeTab === 'suppliers' && (
            <button 
              onClick={handleSupplierAdd}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[13px] font-bold tracking-widest uppercase transition-colors flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Plus size={14} /> Add Supplier
            </button>
          )}
        </PageActions>

      

      {/* Domain Navigation Tabs */}
      <div className="flex border-b border-slate-200 shrink-0 gap-8 overflow-x-auto scrollbar-none whitespace-nowrap -mx-4 px-4 sm:mx-0 sm:px-0">
        <button 
          onClick={() => setActiveTab('warehouse')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'warehouse' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Package size={16} />
          Central Warehouse
        </button>
        <button 
          onClick={() => setActiveTab('stores')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'stores' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Archive size={16} />
          Departmental Stores
        </button>
        <button 
          onClick={() => setActiveTab('procurement')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'procurement' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity size={16} />
          Procurement Pipeline
        </button>
        <button 
          onClick={() => setActiveTab('suppliers')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'suppliers' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Truck size={16} />
          Suppliers Directory
        </button>
        <button 
          onClick={() => setActiveTab('purchase-orders')}
          className={`pb-4 text-[13px] font-bold uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'purchase-orders' ? 'border-slate-900 text-slate-900 font-black' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShoppingCart size={16} />
          Purchase Order Desk
        </button>

      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
        <KPICard title="Total Catalogued SKUs" value={inventory.length} icon={Package} color="blue" />
        <KPICard title="Low Stock Outages" value={lowStockItems.length} icon={AlertTriangle} color="rose" />
        <KPICard title="Transit Purchase Orders" value={purchaseOrders.filter(p => p.status === 'In Transit').length} icon={Clock} color="amber" />

      </div>

      <div className="flex-1 overflow-hidden min-h-0">
        <AnimatePresence mode="wait">
          
          {/* TAB: CENTRAL WAREHOUSE */}
          {activeTab === 'warehouse' && (
            <motion.div 
              key="warehouse-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col min-h-0"
            >
              <EnterpriseTable
                title="Lodge Central Stock Registry"
                data={inventory}
                columns={[
                  { header: 'Stock Code', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-indigo-600">{row.id}</span> },
                  { header: 'Item Specification', accessorKey: 'name', cell: (row) => <span className="font-extrabold text-slate-800">{row.name}</span> },
                  { header: 'Category Class', accessorKey: 'category' },
                  { header: 'Stock Balance', accessorKey: 'quantity', cell: (row) => (
                    <span className={cn("font-bold font-mono", row.quantity < row.minLevel ? "text-rose-600 font-black animate-pulse" : "text-slate-700")}>
                      {row.quantity} {row.unit}
                    </span>
                  ) },
                  { header: 'Unit Cost', accessorKey: 'price', cell: (row) => <span className="font-mono text-slate-500">K{row.price}</span> },
                  { header: 'Min Safe Threshold', accessorKey: 'minLevel', cell: (row) => <span className="text-slate-400 font-bold">Min: {row.minLevel} {row.unit}</span> },
                  { header: 'Manual Reconciliation Adjustment', cell: (row) => (
                    <div className="flex items-center gap-2 justify-end">
                      <button 
                        onClick={() => adjustStock(row.id, -5)}
                        className="p-1.5 border border-slate-200 hover:bg-slate-100 rounded-md text-slate-500 transition-colors"
                        title="Deduct 5"
                      >
                        <Minus size={14} />
                      </button>
                      <button 
                        onClick={() => adjustStock(row.id, 5)}
                        className="p-1.5 border border-slate-200 hover:bg-slate-100 rounded-md text-slate-500 transition-colors"
                        title="Add 5"
                      >
                        <Plus size={14} />
                      </button>

                    </div>
                  ), className: 'text-right' }
                ]}
              />
            </motion.div>
          )}

          {/* TAB: DEPARTMENTAL STORES */}
          {activeTab === 'stores' && (
            <motion.div 
              key="stores-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col min-h-0"
            >
              <EnterpriseTable
                title="Lodge Subsidiary Stores Inventory"
                data={stores}
                columns={[
                  { header: 'Store Ref', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-slate-600">{row.id}</span> },
                  { header: 'Departmental Location', accessorKey: 'name', cell: (row) => <span className="font-bold text-slate-800">{row.name}</span> },
                  { header: 'Assigned Lead Custodian', accessorKey: 'lead', cell: (row) => <span className="font-medium flex items-center gap-1"><User size={11} className="text-slate-400" /> {row.lead}</span> },
                  { header: 'Catalogued SKUs', accessorKey: 'itemsCount' },
                  { header: 'Total Asset valuation', accessorKey: 'value', cell: (row) => <span className="font-mono font-bold text-indigo-600">{row.value}</span> },
                  { header: 'Requisition Transfer', cell: (row) => (
                    <div className="text-right">
                      <button 
                        onClick={() => {
                          const item = prompt('Enter Item Name to transfer from central warehouse:');
                          if (item) {
                            addNotification(`⚡ TRANSFERS: Dispatched 10 units of "${item}" to "${row.name}".`);
                          }
                        }}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-[11px] font-bold uppercase tracking-widest transition-colors"
                      >
                        Initiate Transfer
                      </button>

                    </div>
                  ), className: 'text-right' }
                ]}
              />
            </motion.div>
          )}

          {/* TAB: PROCUREMENT PIPELINE */}
          {activeTab === 'procurement' && (
            <motion.div 
              key="procurement-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col min-h-0"
            >
              <EnterpriseTable
                title="Internal Stock Requisition pipeline"
                data={procurementReqs}
                columns={[
                  { header: 'Requisition ID', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">{row.id}</span> },
                  { header: 'Asset Description', accessorKey: 'item', cell: (row) => <span className="font-bold text-slate-800">{row.item}</span> },
                  { header: 'Requested Qty', accessorKey: 'qty' },
                  { header: 'Cost Estimate', accessorKey: 'estimate' },
                  { header: 'Target Department', accessorKey: 'department' },
                  { header: 'Pipeline Status', accessorKey: 'status', cell: (row) => <StatusBadge status={row.status} /> },
                  { header: 'Requisition Controls', cell: (row) => (
                    <div className="text-right">
                      {row.status === 'Pending Review' && (
                        <div className="flex gap-2 justify-end">
                          <button 
                            onClick={() => {
                              setProcurementReqs(prev => prev.map(p => p.id === row.id ? { ...p, status: 'Approved' } : p));
                              addNotification(`📦 PROCUREMENT: Approved requisition ${row.id} for dispatch.`);
                            }}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-bold uppercase tracking-widest transition-colors"
                          >
                            Approve
                          </button>

                        </div>
                      )}
                      {row.status === 'Approved' && (
                        <button 
                          onClick={() => {
                            setProcurementReqs(prev => prev.map(p => p.id === row.id ? { ...p, status: 'Delivered' } : p));
                            addNotification(`📦 PROCUREMENT: Requisition ${row.id} marked as delivered.`);
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold uppercase tracking-widest transition-colors"
                        >
                          Mark Received
                        </button>
                      )}
                      {row.status === 'Delivered' && (
                        <span className="text-[11px] text-emerald-600 font-bold uppercase tracking-widest flex items-center gap-1.5 justify-end"><CheckCircle size={12} /> Dispatched</span>
                      )}

                    </div>
                  ), className: 'text-right' }
                ]}
              />
            </motion.div>
          )}

          {/* TAB: SUPPLIERS DIRECTORY */}
          {activeTab === 'suppliers' && (
            <motion.div 
              key="suppliers-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col min-h-0"
            >
              <EnterpriseTable
                title="Approved Logistics Vendors"
                data={suppliers}
                columns={[
                  { header: 'Vendor Code', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-slate-500">{row.id}</span> },
                  { header: 'Enterprise Supplier Name', accessorKey: 'name', cell: (row) => <span className="font-bold text-slate-800">{row.name}</span> },
                  { header: 'Active Contact Person', accessorKey: 'contact' },
                  { header: 'Supplier Hotline', accessorKey: 'phone', cell: (row) => <span className="font-mono text-xs">{row.phone}</span> },
                  { header: 'Material Category', accessorKey: 'category' },
                  { header: 'Trust Tier', accessorKey: 'rating', cell: (row) => <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[9px] font-black uppercase tracking-wider">{row.rating}</span> },
                ]}
              />
            </motion.div>
          )}

          {/* TAB: PURCHASE ORDER DESK */}
          {activeTab === 'purchase-orders' && (
            <motion.div 
              key="po-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full flex flex-col min-h-0"
            >
              <EnterpriseTable
                title="Consolidated Purchase Orders Desk"
                data={purchaseOrders}
                columns={[
                  { header: 'Purchase Order No.', accessorKey: 'id', cell: (row) => <span className="font-mono font-bold text-indigo-600">{row.id}</span> },
                  { header: 'Assigned Vendor', accessorKey: 'supplier', cell: (row) => <span className="font-bold">{row.supplier}</span> },
                  { header: 'Posting Date', accessorKey: 'orderDate' },
                  { header: 'Total Value (ZMW)', accessorKey: 'value', cell: (row) => <span className="font-mono font-bold">{row.value}</span> },
                  { header: 'Fulfillment Status', accessorKey: 'status', cell: (row) => <StatusBadge status={row.status} /> },
                  { header: 'Actions', cell: (row) => (
                    <div className="text-right">
                      {row.status === 'Draft' && (
                        <button 
                          onClick={() => {
                            setPurchaseOrders(prev => prev.map(p => p.id === row.id ? { ...p, status: 'In Transit' } : p));
                            addNotification(`📦 PO DESK: Purchase order ${row.id} authorized and dispatched to vendor.`);
                          }}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-bold uppercase tracking-widest transition-colors"
                        >
                          Dispatched PO
                        </button>
                      )}
                      {row.status === 'In Transit' && (
                        <button 
                          onClick={() => {
                            setPurchaseOrders(prev => prev.map(p => p.id === row.id ? { ...p, status: 'Completed' } : p));
                            addNotification(`📦 PO DESK: Received items under purchase order ${row.id}. Stocks updated.`);
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold uppercase tracking-widest transition-colors"
                        >
                          Mark Received
                        </button>
                      )}
                      {row.status === 'Completed' && (
                        <span className="text-[11px] text-emerald-600 font-bold uppercase tracking-widest flex items-center gap-1.5 justify-end"><CheckCircle size={12} /> Fulfilled</span>
                      )}

                    </div>
                  ), className: 'text-right' }
                ]}
              />
            </motion.div>
          )}

        </AnimatePresence>

      </div>


    </div>
      <AnimatePresence>
        {showBarcodeScanner && (
          <BarcodeScannerModal 
            onClose={() => setShowBarcodeScanner(false)} 
            onScan={(code) => { 
              setShowBarcodeScanner(false); 
              addNotification(`Barcode ${code} scanned successfully.`); 
            }} 
          />
        )}
      </AnimatePresence>
    </>
  );
}

function BarcodeScannerModal({ onClose, onScan }: { onClose: () => void, onScan: (code: string) => void }) {
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    // Simulate finding a barcode after 2 seconds
    const timer = setTimeout(() => {
      setScanning(false);
      onScan('8901234567890'); // Mock barcode
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col"
      >
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <ScanBarcode size={18} className="text-indigo-600" />
              Scan Item Barcode
            </h3>
            <p className="text-xs text-slate-500 font-medium">Align barcode within the frame</p>

          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors">
            <X size={18} />
          </button>

        </div>
        
        <div className="p-6 bg-slate-900 relative flex justify-center items-center min-h-[300px]">
          {/* Viewfinder frame */}
          <div className="absolute inset-10 border-2 border-indigo-500/50 rounded-lg">

            <div className="absolute -left-0.5 -top-0.5 w-6 h-6 border-l-4 border-t-4 border-indigo-500 rounded-tl-lg"></div>

            <div className="absolute -right-0.5 -top-0.5 w-6 h-6 border-r-4 border-t-4 border-indigo-500 rounded-tr-lg"></div>

            <div className="absolute -left-0.5 -bottom-0.5 w-6 h-6 border-l-4 border-b-4 border-indigo-500 rounded-bl-lg"></div>

            <div className="absolute -right-0.5 -bottom-0.5 w-6 h-6 border-r-4 border-b-4 border-indigo-500 rounded-br-lg"></div>
            
            {/* Scanning Laser Line */}
            {scanning && (
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }} 
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="absolute left-0 right-0 h-0.5 bg-rose-500 shadow-[0_0_8px_2px_rgba(244,63,94,0.5)] z-10"
              />
            )}

          </div>
          
          <Camera size={48} className="text-slate-700 opacity-50" />

        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            {scanning ? (
              <><RefreshCw size={14} className="animate-spin text-indigo-500" /> Analyzing Video Feed...</>
            ) : (
              <><CheckCircle size={14} className="text-emerald-500" /> Barcode Detected</>
            )}
          </p>

        </div>
      </motion.div>

    </div>
  );

}
