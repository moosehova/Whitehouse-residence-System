import React, { useState } from 'react';
import { useERP, Quotation, EnterpriseDocument, EnterpriseReservation, QuotationLineItem } from '../context/ERPContext';
import { 
  FileText, Plus, FileSignature, Archive, Printer, Download, Mail, 
  CheckCircle, Search, ChevronRight, Trash2, Edit2, Check, X, Eye, RefreshCw, Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { PageHeader } from './PageHeader';
import { QRCodeSVG } from 'qrcode.react';

export function DocumentCentre() {
  const { documents, quotations, currentRole } = useERP();
  const [activeTab, setActiveTab] = useState<'generator' | 'quotations' | 'archive'>('generator');
  const [previewDoc, setPreviewDoc] = useState<EnterpriseDocument | null>(null);
  const [previewQuotation, setPreviewQuotation] = useState<Quotation | null>(null);

  return (
    <div className="h-full flex flex-col bg-slate-50 relative">
      <PageHeader
        title="Document Centre"
        description="Enterprise document generation, quotations, and archives"
        actions={
          <button 
            onClick={() => setActiveTab('generator')}
            className="h-11 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold tracking-widest uppercase transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <Plus size={16} /> New Document
          </button>
        }
      />

      <div className="px-8 pb-4">
        <div className="flex space-x-2 border-b border-slate-200/80 mb-6">
          <button
            onClick={() => setActiveTab('generator')}
            className={cn(
              "px-4 py-3 text-sm font-bold transition-all border-b-2 relative top-[1px]",
              activeTab === 'generator' ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            <div className="flex items-center gap-2">
              <FileText size={16} />
              Generator
            </div>
          </button>
          <button
            onClick={() => setActiveTab('quotations')}
            className={cn(
              "px-4 py-3 text-sm font-bold transition-all border-b-2 relative top-[1px]",
              activeTab === 'quotations' ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            <div className="flex items-center gap-2">
              <FileSignature size={16} />
              Quotations
            </div>
          </button>
          <button
            onClick={() => setActiveTab('archive')}
            className={cn(
              "px-4 py-3 text-sm font-bold transition-all border-b-2 relative top-[1px]",
              activeTab === 'archive' ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            <div className="flex items-center gap-2">
              <Archive size={16} />
              Archive
            </div>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden min-h-0 px-8 pb-8">
        <AnimatePresence mode="wait">
          {activeTab === 'generator' && <GeneratorTab key="generator" />}
          {activeTab === 'quotations' && <QuotationTab key="quotations" onPreviewQuotation={setPreviewQuotation} />}
          {activeTab === 'archive' && <ArchiveTab key="archive" onPreview={setPreviewDoc} />}
        </AnimatePresence>
      </div>

      {previewDoc && (
        <DocumentPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />
      )}

      {previewQuotation && (
        <QuotationPreviewModal quotation={previewQuotation} onClose={() => setPreviewQuotation(null)} />
      )}
    </div>
  );
}

function GeneratorTab() {
  const { saveDocument, currentRole, reservations } = useERP();
  const [docType, setDocType] = useState('Reservation Confirmation');
  const [relatedName, setRelatedName] = useState('');
  const [selectedResId, setSelectedResId] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Automatically sync name from selected reservation
  const handleReservationChange = (resId: string) => {
    setSelectedResId(resId);
    if (resId) {
      const res = reservations.find(r => r.id === resId);
      if (res) {
        setRelatedName(res.guestName);
        if (docType === 'Reservation Confirmation') {
          setCustomMessage(`Dear ${res.guestName},\n\nWe are delighted to confirm your upcoming stay at White House Lodge in Room ${res.roomNumber} (${res.roomType}). Your arrival is scheduled for ${res.checkInDate} at ${res.checkInTime} and departure is on ${res.checkOutDate} at ${res.checkOutTime}.\n\nThank you for choosing White House Lodge. We look forward to welcoming you.`);
        } else if (docType === 'Guest Folio') {
          setCustomMessage(`Guest Folio Account Statement for guest Mwansa Chibesa. Registered Room: ${res.roomNumber}. Charges total K${res.totalAmount.toLocaleString()} with balance outstanding K${res.balanceOutstanding.toLocaleString()}.`);
        } else if (docType === 'Tax Invoice') {
          setCustomMessage(`Tax Invoice generated for accommodation and ancillary services provided to ${res.guestName}. Total charges amount to K${res.totalAmount.toLocaleString()}.`);
        } else if (docType === 'Official Receipt') {
          setCustomMessage(`Official Receipt acknowledging payment of K${res.depositPaid.toLocaleString()} for reservation reference ${res.id}. Balance Outstanding: K${res.balanceOutstanding.toLocaleString()}.`);
        }
      }
    } else {
      setRelatedName('');
      setCustomMessage('');
    }
  };

  const generateDocument = async () => {
    if (!relatedName) return;

    const res = reservations.find(r => r.id === selectedResId);
    const contentData = {
      message: customMessage || 'This official document is generated by Purple Worth Studios White House Lodge ERP.',
      reservation: res ? {
        id: res.id,
        roomNumber: res.roomNumber,
        roomType: res.roomType,
        checkInDate: res.checkInDate,
        checkOutDate: res.checkOutDate,
        totalAmount: res.totalAmount,
        depositPaid: res.depositPaid,
        balanceOutstanding: res.balanceOutstanding,
        nationality: res.nationality,
        loyaltyLevel: res.loyaltyLevel,
        bookingSource: res.bookingSource,
        charges: res.charges || []
      } : null
    };

    try {
      await saveDocument({
        type: docType,
        documentNumber: `DOC-2026-${String(Math.floor(Math.random() * 99999)).padStart(5, '0')}`,
        relatedName,
        dateGenerated: new Date().toISOString(),
        generatedBy: currentRole,
        status: 'Generated' as any,
        contentData
      });
      
      setRelatedName('');
      setSelectedResId('');
      setCustomMessage('');
      setStatusMessage('Document successfully generated and added to archives!');
      setTimeout(() => setStatusMessage(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const categories = [
    { name: 'Front Office', types: ['Reservation Confirmation', 'Guest Registration Card', 'Guest Folio', 'Tax Invoice', 'Official Receipt'] },
    { name: 'Finance', types: ['Statement of Account', 'Daily Cash-up Report', 'Bank Deposit Slip', 'Journal Voucher'] },
    { name: 'HR', types: ['Employment Contract', 'Offer Letter', 'Payslip'] }
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full flex flex-col gap-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm max-w-3xl">
        <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          Generate New Document
        </h3>
        
        {statusMessage && (
          <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl flex items-center gap-2 text-sm font-semibold">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            {statusMessage}
          </div>
        )}

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-xl border-slate-200 bg-slate-50 text-sm font-medium focus:ring-indigo-500 focus:border-indigo-500"
              >
                {categories.map(cat => (
                  <optgroup key={cat.name} label={cat.name}>
                    {cat.types.map(t => <option key={t} value={t}>{t}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Bind to Reservation (Optional)</label>
              <select
                value={selectedResId}
                onChange={(e) => handleReservationChange(e.target.value)}
                className="w-full rounded-xl border-slate-200 bg-slate-50 text-sm font-medium focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">-- Unbound Document --</option>
                {reservations.map(res => (
                  <option key={res.id} value={res.id}>
                    {res.id} - {res.guestName} (Room {res.roomNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Related Entity / Guest Name</label>
            <input
              type="text"
              value={relatedName}
              onChange={(e) => setRelatedName(e.target.value)}
              placeholder="e.g., John Doe"
              className="w-full rounded-xl border-slate-200 text-sm font-medium focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Document Body / Custom Message</label>
            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              rows={5}
              placeholder="Enter custom remarks, billing descriptions, or terms..."
              className="w-full rounded-xl border-slate-200 text-sm font-medium focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={generateDocument}
              disabled={!relatedName}
              className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2 text-sm"
            >
              <Printer className="w-4 h-4" />
              Generate & Save
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface QuotationTabProps {
  onPreviewQuotation: (quo: Quotation) => void;
}

function QuotationTab({ onPreviewQuotation }: QuotationTabProps) {
  const { quotations, addNotification } = useERP();
  const [showBuilder, setShowBuilder] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const simulateMail = (quo: Quotation) => {
    addNotification(`Quotation ${quo.quotationNumber} sent via email to ${quo.customerEmail || quo.customerName}`);
    setStatusMessage(`Quotation emailed successfully to ${quo.customerEmail || 'the client'}!`);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full flex flex-col">
      {showBuilder ? (
        <QuotationBuilder onCancel={() => setShowBuilder(false)} />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex-1 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-200/80 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Recent Quotations</h3>
            <button
              onClick={() => setShowBuilder(true)}
              className="px-4 py-2 bg-slate-900 text-white font-bold rounded-lg shadow-sm hover:bg-slate-800 transition-colors flex items-center gap-2 text-sm"
            >
              <Plus size={16} />
              Build Quotation
            </button>
          </div>
          
          {statusMessage && (
            <div className="m-4 p-3 bg-indigo-50 border border-indigo-200 text-indigo-800 rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle size={16} className="text-indigo-600" />
              {statusMessage}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4">
            {quotations.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <FileSignature className="w-12 h-12 mb-3 text-slate-300" />
                <p className="font-medium">No quotations generated yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {quotations.map(quo => (
                  <div key={quo.id} className="p-4 border border-slate-200 rounded-xl hover:border-indigo-300 transition-all flex items-center justify-between bg-slate-50/30 hover:bg-white">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{quo.quotationNumber}</span>
                        <span className="font-bold text-slate-900">{quo.customerName}</span>
                        {quo.companyName && <span className="text-xs text-slate-400 font-medium">({quo.companyName})</span>}
                      </div>
                      <p className="text-xs text-slate-500 font-medium">
                        Total: <span className="font-bold text-slate-800">K{quo.total.toLocaleString()}</span> • VAT: K{quo.vat.toLocaleString()} • {quo.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider",
                        quo.status === 'Sent' ? "bg-blue-50 text-blue-700" :
                        quo.status === 'Accepted' ? "bg-emerald-50 text-emerald-700" :
                        quo.status === 'Rejected' ? "bg-rose-50 text-rose-700" :
                        "bg-slate-100 text-slate-600"
                      )}>
                        {quo.status}
                      </span>
                      <button 
                        onClick={() => onPreviewQuotation(quo)} 
                        className="p-2 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-slate-600 transition-colors"
                        title="Preview & Print"
                      >
                        <Eye size={16}/>
                      </button>
                      <button 
                        onClick={() => simulateMail(quo)} 
                        className="p-2 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg text-slate-600 transition-colors"
                        title="Email to Client"
                      >
                        <Mail size={16}/>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function QuotationBuilder({ onCancel }: { onCancel: () => void }) {
  const { saveQuotation, currentRole } = useERP();
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [notes, setNotes] = useState('');
  const [discount, setDiscount] = useState(0);

  // Line items state
  const [items, setItems] = useState<QuotationLineItem[]>([
    { id: '1', type: 'Accommodation', description: 'Standard Accommodation Package', quantity: 1, unitPrice: 1200, total: 1200 }
  ]);

  const handleAddItem = () => {
    const newItem: QuotationLineItem = {
      id: Date.now().toString(),
      type: 'Accommodation',
      description: 'Luxury Guest Suite',
      quantity: 1,
      unitPrice: 1500,
      total: 1500
    };
    setItems([...items, newItem]);
  };

  const handleUpdateItem = (itemId: string, field: keyof QuotationLineItem, value: any) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const updated = { ...item, [field]: value } as any;
        if (field === 'quantity' || field === 'unitPrice') {
          updated.total = (Number(updated.quantity) || 0) * (Number(updated.unitPrice) || 0);
        }
        return updated;
      }
      return item;
    }));
  };

  const handleRemoveItem = (itemId: string) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
  };

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const vatRate = 0.16; // 16% standard Zambia VAT
  const vatAmount = subtotal * vatRate;
  const grandTotal = Math.max(0, subtotal + vatAmount - discount);

  const handleSave = () => {
    if (!customerName || items.length === 0) return;

    saveQuotation({
      quotationNumber: `QUO-2026-${String(Math.floor(Math.random()*99999)).padStart(5,'0')}`,
      date: new Date().toISOString().split('T')[0],
      customerName,
      customerEmail,
      customerPhone,
      companyName: companyName || undefined,
      eventDate: eventDate || undefined,
      lineItems: items,
      subtotal,
      vat: vatAmount,
      discount,
      total: grandTotal,
      status: 'Sent',
      generatedBy: currentRole,
      notes: notes || undefined
    });
    onCancel();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex-1 flex flex-col min-h-[500px]">
      <div className="p-4 border-b border-slate-200/80 flex justify-between items-center bg-slate-50/50 shrink-0">
        <h3 className="font-bold text-slate-800">New Interactive Quotation</h3>
        <div className="flex gap-2">
          <button onClick={onCancel} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition-colors text-sm">Cancel</button>
          <button onClick={handleSave} disabled={!customerName || items.length === 0} className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-50 text-sm">Save & Generate</button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Customer Details Form */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Customer Name *</label>
            <input 
              type="text" 
              required
              value={customerName} 
              onChange={(e) => setCustomerName(e.target.value)} 
              className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500" 
              placeholder="e.g. Mwansa Mwale" 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Company Name</label>
            <input 
              type="text" 
              value={companyName} 
              onChange={(e) => setCompanyName(e.target.value)} 
              className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500" 
              placeholder="e.g. Copper Mines Corp" 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Customer Email</label>
            <input 
              type="email" 
              value={customerEmail} 
              onChange={(e) => setCustomerEmail(e.target.value)} 
              className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500" 
              placeholder="e.g. mwansa@corp.zm" 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Customer Phone</label>
            <input 
              type="text" 
              value={customerPhone} 
              onChange={(e) => setCustomerPhone(e.target.value)} 
              className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500" 
              placeholder="e.g. +260 97 7123456" 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Event / Stay Date</label>
            <input 
              type="date" 
              value={eventDate} 
              onChange={(e) => setEventDate(e.target.value)} 
              className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500" 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Discount Amount (Kwacha)</label>
            <input 
              type="number" 
              value={discount} 
              onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))} 
              className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500" 
              placeholder="0" 
            />
          </div>
        </div>

        {/* Dynamic Line Items Section */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="bg-slate-50 p-3 border-b border-slate-200 flex justify-between items-center">
            <span className="font-bold text-slate-700 text-sm">Quotation Line Items</span>
            <button 
              onClick={handleAddItem}
              className="text-xs font-bold bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 flex items-center gap-1 transition-all"
            >
              <Plus size={14} /> Add Item
            </button>
          </div>
          <div className="p-4 space-y-3">
            {items.map((item, idx) => (
              <div key={item.id} className="flex gap-3 items-center border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <select
                  value={item.type}
                  onChange={(e) => handleUpdateItem(item.id, 'type', e.target.value)}
                  className="w-36 rounded-lg border-slate-200 text-xs font-bold focus:border-indigo-500 focus:ring-indigo-500"
                >
                  <option value="Accommodation">Accommodation</option>
                  <option value="Conference">Conference</option>
                  <option value="Catering">Catering</option>
                  <option value="Transfer">Transfer</option>
                  <option value="Other">Other</option>
                </select>
                
                <input 
                  type="text" 
                  value={item.description} 
                  onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                  className="flex-1 rounded-lg border-slate-200 text-xs focus:border-indigo-500 focus:ring-indigo-500" 
                  placeholder="Service Description"
                />

                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Qty</span>
                  <input 
                    type="number" 
                    min={1}
                    value={item.quantity} 
                    onChange={(e) => handleUpdateItem(item.id, 'quantity', Math.max(1, Number(e.target.value) || 1))}
                    className="w-16 rounded-lg border-slate-200 text-xs text-center focus:border-indigo-500 focus:ring-indigo-500 font-semibold" 
                  />
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">K</span>
                  <input 
                    type="number" 
                    min={0}
                    value={item.unitPrice} 
                    onChange={(e) => handleUpdateItem(item.id, 'unitPrice', Math.max(0, Number(e.target.value) || 0))}
                    className="w-24 rounded-lg border-slate-200 text-xs text-right focus:border-indigo-500 focus:ring-indigo-500 font-semibold" 
                  />
                </div>

                <span className="w-24 font-bold text-right text-slate-800 text-sm font-mono shrink-0">K{item.total.toLocaleString()}</span>
                
                <button 
                  onClick={() => handleRemoveItem(item.id)}
                  disabled={items.length <= 1}
                  className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-md text-slate-400 disabled:opacity-30 transition-colors"
                  title="Remove Item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {items.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No items added.</p>}
          </div>
        </div>

        {/* Notes and Total summary */}
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Terms & Special Conditions</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Enter details on payment milestones, cancellation guidelines, etc."
              className="w-full rounded-xl border-slate-200 text-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-mono font-bold">K{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>VAT (16%):</span>
              <span className="font-mono font-bold">K{vatAmount.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>Discount:</span>
                <span className="font-mono font-bold">-K{discount.toLocaleString()}</span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-slate-900 text-base">
              <span>Total:</span>
              <span className="font-mono text-indigo-700">K{grandTotal.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ArchiveTab({ onPreview }: { onPreview: (doc: EnterpriseDocument) => void }) {
  const { documents, addNotification } = useERP();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const filteredDocs = documents.filter(d => 
    d.documentNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.relatedName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const triggerEmail = (doc: EnterpriseDocument) => {
    addNotification(`Document ${doc.documentNumber} emailed to ${doc.relatedName}`);
    setStatusMessage(`Document sent successfully via email!`);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full flex flex-col bg-white rounded-2xl border border-slate-200/80 shadow-sm">
      <div className="p-4 border-b border-slate-200/80 flex gap-4 bg-slate-50/50 justify-between items-center shrink-0">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search documents by ID, name, or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border-slate-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
        
        {statusMessage && (
          <div className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold">
            {statusMessage}
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 sticky top-0 z-10">
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Document ID</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Related To</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocs.map(doc => (
              <tr key={doc.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors group">
                <td className="p-4">
                  <span className="font-mono text-sm font-bold text-indigo-600">{doc.documentNumber}</span>
                </td>
                <td className="p-4 font-semibold text-slate-700">{doc.type}</td>
                <td className="p-4 text-sm text-slate-600">{doc.relatedName}</td>
                <td className="p-4 text-sm text-slate-500">
                  {doc.dateGenerated ? new Date(doc.dateGenerated).toLocaleDateString() : 'N/A'}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => onPreview(doc)} 
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" 
                      title="Preview / Print"
                    >
                      <Eye size={16}/>
                    </button>
                    <button 
                      onClick={() => triggerEmail(doc)} 
                      className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors" 
                      title="Email Document"
                    >
                      <Mail size={16}/>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredDocs.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">
                  <Archive className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p>No documents found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function DocumentPreviewModal({ doc, onClose }: { doc: EnterpriseDocument, onClose: () => void }) {
  const { currentProperty } = useERP();
  const res = doc.contentData?.reservation;

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      {/* Self-contained styling for elegant printed documents */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-document-area, #print-document-area * {
            visibility: visible;
          }
          #print-document-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 2cm;
            margin: 0;
            background: white;
            box-shadow: none;
            color: black;
          }
          .print-hidden {
            display: none !important;
          }
        }
      `}</style>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-200 rounded-2xl shadow-xl w-full max-w-3xl h-[90vh] overflow-hidden flex flex-col print-hidden"
      >
        <div className="p-4 border-b border-slate-300 bg-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors">
              <ChevronRight size={20} className="rotate-180" />
            </button>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Document Preview</h3>
              <p className="text-xs text-slate-500 font-mono">{doc.documentNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={triggerPrint} className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-sm hover:bg-indigo-700 transition-colors text-xs flex items-center gap-2">
              <Printer size={14} /> Print Document
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 flex justify-center bg-slate-200/50">
          {/* Document Paper */}
          <div id="print-document-area" className="bg-white shadow-lg w-full max-w-2xl min-h-[800px] p-12 relative flex flex-col text-slate-800">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-8 mb-8">
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">{currentProperty}</h1>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Enterprise Lodge Management</p>
                <p className="text-sm font-medium text-slate-500 mt-2">123 Corporate District, Great East Road</p>
                <p className="text-sm font-medium text-slate-500">Lusaka, Zambia</p>
                <p className="text-sm font-medium text-slate-500 mt-2">VAT Reg: 100293848</p>
              </div>
              <div className="text-right">
                <h2 className="text-xl font-black text-slate-400 uppercase tracking-widest leading-none">{doc.type}</h2>
                <div className="mt-4 space-y-1">
                  <p className="text-sm font-bold text-indigo-600 font-mono">{doc.documentNumber}</p>
                  <p className="text-xs text-slate-500">{new Date(doc.dateGenerated).toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-8">
              <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-6">
                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Issued To</h3>
                  <p className="text-base font-black text-slate-900">{doc.relatedName}</p>
                </div>
                {res && (
                  <div className="text-right">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reservation Ref</h3>
                    <p className="text-sm font-bold text-indigo-600 font-mono">{res.id}</p>
                    <p className="text-xs text-slate-500">Room {res.roomNumber} ({res.roomType})</p>
                  </div>
                )}
              </div>
              
              <div className="prose prose-sm max-w-none text-slate-700">
                {res && (doc.type === 'Tax Invoice' || doc.type === 'Official Receipt' || doc.type === 'Guest Folio') ? (
                  <div className="space-y-6">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 grid grid-cols-2 gap-y-3 gap-x-6 text-xs">
                      <div>
                        <span className="text-slate-400 font-bold block">Check In Date:</span>
                        <span className="text-slate-800 font-medium">{res.checkInDate}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Check Out Date:</span>
                        <span className="text-slate-800 font-medium">{res.checkOutDate}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Loyalty Tier:</span>
                        <span className="text-emerald-700 font-bold">{res.loyaltyLevel}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block">Payment Status:</span>
                        <span className="text-indigo-600 font-bold uppercase">{res.paymentStatus || 'Outstanding'}</span>
                      </div>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mt-4">Statement of Charges</h4>
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-slate-300 text-xs text-slate-400 uppercase">
                          <th className="pb-2 font-bold">Description</th>
                          <th className="pb-2 text-right font-bold">Amount (Kwacha)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {res.charges && res.charges.length > 0 ? (
                          res.charges.map((c: any) => (
                            <tr key={c.id}>
                              <td className="py-2.5 font-medium text-slate-800">{c.description}</td>
                              <td className="py-2.5 text-right font-mono text-slate-900">K{Number(c.amount || 0).toLocaleString()}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td className="py-2.5 font-medium text-slate-800">Accommodation Service Charge</td>
                            <td className="py-2.5 text-right font-mono text-slate-900">K{Number(res.totalAmount || 0).toLocaleString()}</td>
                          </tr>
                        )}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-slate-300">
                          <td className="py-3 text-right text-slate-500 font-bold">Subtotal</td>
                          <td className="py-3 text-right font-mono text-slate-800">K{Number(res.totalAmount / 1.16).toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="py-1 text-right text-slate-500 font-bold">VAT (16%)</td>
                          <td className="py-1 text-right font-mono text-slate-800">K{Number(res.totalAmount - (res.totalAmount / 1.16)).toFixed(2)}</td>
                        </tr>
                        {doc.type === 'Official Receipt' && (
                          <tr className="border-t border-slate-200">
                            <td className="py-2 text-right text-slate-500 font-bold">Amount Paid</td>
                            <td className="py-2 text-right font-mono text-emerald-700 font-bold">K{Number(res.depositPaid || 0).toLocaleString()}</td>
                          </tr>
                        )}
                        <tr className="border-t-2 border-slate-900 font-bold">
                          <td className="py-3 text-right text-slate-900 uppercase tracking-wider">Total Due</td>
                          <td className="py-3 text-right font-mono text-slate-900 text-lg">K{Number(res.totalAmount || 0).toLocaleString()}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {doc.contentData?.message || 'This is an official document generated by Pebbles White House Lodge ERP. It serves as a verified record.'}
                    </p>
                    
                    {doc.type === 'Employment Contract' && (
                      <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                        <h4 className="font-bold text-slate-900 text-xs mb-1">HR Compliance Statement</h4>
                        <p className="text-[11px] text-slate-500">Subject to the labor laws of the Republic of Zambia and strict corporate guidelines. Authorized signatures validate execution of the agreement.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer / Signatures - dynamically positioned at bottom of page but safely within flow */}
            <div className="mt-16 pt-8 border-t border-slate-200 grid grid-cols-2 gap-8 items-end shrink-0">
              <div>
                <div className="w-48 border-b border-slate-400 mb-2"></div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Authorized Signature</p>
                <p className="text-xs font-semibold text-slate-900 mt-1">{doc.generatedBy}</p>
              </div>
              <div className="flex justify-end">
                <QRCodeSVG value={`https://verify.pebbles.cloud/doc/${doc.documentNumber}`} size={64} level="M" />
              </div>
            </div>
            
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function QuotationPreviewModal({ quotation, onClose }: { quotation: Quotation, onClose: () => void }) {
  const { currentProperty } = useERP();

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      {/* Dynamic override styled printed documents */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-quotation-area, #print-quotation-area * {
            visibility: visible;
          }
          #print-quotation-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 2cm;
            margin: 0;
            background: white;
            box-shadow: none;
            color: black;
          }
          .print-hidden {
            display: none !important;
          }
        }
      `}</style>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-200 rounded-2xl shadow-xl w-full max-w-3xl h-[90vh] overflow-hidden flex flex-col print-hidden"
      >
        <div className="p-4 border-b border-slate-300 bg-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors">
              <ChevronRight size={20} className="rotate-180" />
            </button>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Quotation Preview</h3>
              <p className="text-xs text-slate-500 font-mono">{quotation.quotationNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={triggerPrint} className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-sm hover:bg-indigo-700 transition-colors text-xs flex items-center gap-2">
              <Printer size={14} /> Print Quotation
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 flex justify-center bg-slate-200/50">
          {/* Document Paper */}
          <div id="print-quotation-area" className="bg-white shadow-lg w-full max-w-2xl min-h-[800px] p-12 relative flex flex-col text-slate-800">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-8 mb-8">
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">{currentProperty}</h1>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Official Quotation / Invoice Proposal</p>
                <p className="text-sm font-medium text-slate-500 mt-2">123 Corporate District, Great East Road</p>
                <p className="text-sm font-medium text-slate-500">Lusaka, Zambia</p>
                <p className="text-sm font-medium text-slate-500 mt-2">VAT Reg: 100293848</p>
              </div>
              <div className="text-right">
                <h2 className="text-xl font-black text-slate-400 uppercase tracking-widest leading-none">QUOTATION</h2>
                <div className="mt-4 space-y-1">
                  <p className="text-sm font-bold text-indigo-600 font-mono">{quotation.quotationNumber}</p>
                  <p className="text-xs text-slate-500">Date: {quotation.date}</p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-8">
              <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-6">
                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Issued To</h3>
                  <p className="text-base font-black text-slate-900">{quotation.customerName}</p>
                  {quotation.companyName && <p className="text-xs text-slate-600">{quotation.companyName}</p>}
                  {quotation.customerEmail && <p className="text-xs text-slate-500">{quotation.customerEmail}</p>}
                  {quotation.customerPhone && <p className="text-xs text-slate-500">{quotation.customerPhone}</p>}
                </div>
                <div className="text-right">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</h3>
                  <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md text-[10px] font-black uppercase tracking-wider">
                    {quotation.status}
                  </span>
                  {quotation.eventDate && <p className="text-xs text-slate-500 mt-2">Event Date: {quotation.eventDate}</p>}
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Requested Line Items</h4>
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-300 text-xs text-slate-400 uppercase">
                      <th className="pb-2 font-bold">Category</th>
                      <th className="pb-2 font-bold">Description</th>
                      <th className="pb-2 text-center font-bold">Qty</th>
                      <th className="pb-2 text-right font-bold">Unit (K)</th>
                      <th className="pb-2 text-right font-bold">Total (K)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {quotation.lineItems.map((item: QuotationLineItem) => (
                      <tr key={item.id}>
                        <td className="py-2.5 font-bold text-indigo-700 text-[10px] uppercase tracking-wider">{item.type}</td>
                        <td className="py-2.5 font-medium text-slate-800">{item.description}</td>
                        <td className="py-2.5 text-center font-medium text-slate-600">{item.quantity}</td>
                        <td className="py-2.5 text-right font-mono text-slate-600">K{Number(item.unitPrice).toLocaleString()}</td>
                        <td className="py-2.5 text-right font-mono text-slate-900 font-bold">K{Number(item.total).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-slate-300">
                      <td colSpan={3}></td>
                      <td className="py-2.5 text-right text-slate-500 font-bold">Subtotal</td>
                      <td className="py-2.5 text-right font-mono text-slate-800 font-bold">K{Number(quotation.subtotal).toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td colSpan={3}></td>
                      <td className="py-1 text-right text-slate-500 font-bold">VAT (16%)</td>
                      <td className="py-1 text-right font-mono text-slate-800 font-bold">K{Number(quotation.vat).toLocaleString()}</td>
                    </tr>
                    {quotation.discount > 0 && (
                      <tr>
                        <td colSpan={3}></td>
                        <td className="py-1 text-right text-rose-500 font-bold">Discount Granted</td>
                        <td className="py-1 text-right font-mono text-rose-600 font-bold">-K{Number(quotation.discount).toLocaleString()}</td>
                      </tr>
                    )}
                    <tr className="border-t-2 border-slate-900 font-bold">
                      <td colSpan={3}></td>
                      <td className="py-3 text-right text-slate-900 uppercase tracking-wider">Total Proposed</td>
                      <td className="py-3 text-right font-mono text-indigo-700 text-lg">K{Number(quotation.total).toLocaleString()}</td>
                    </tr>
                  </tfoot>
                </table>

                {quotation.notes && (
                  <div className="mt-8 pt-6 border-t border-slate-100">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Terms & Special Conditions</h5>
                    <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-100">
                      {quotation.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer / Signatures */}
            <div className="mt-16 pt-8 border-t border-slate-200 grid grid-cols-2 gap-8 items-end shrink-0">
              <div>
                <div className="w-48 border-b border-slate-400 mb-2"></div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Prepared By</p>
                <p className="text-xs font-semibold text-slate-900 mt-1">{quotation.generatedBy || 'Lodge Sales Representative'}</p>
              </div>
              <div className="flex justify-end">
                <QRCodeSVG value={`https://verify.pebbles.cloud/quote/${quotation.quotationNumber}`} size={64} level="M" />
              </div>
            </div>
            
          </div>
        </div>
      </motion.div>
    </div>
  );
}
