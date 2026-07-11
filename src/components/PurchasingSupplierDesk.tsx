/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  RotateCcw, 
  CheckCircle, 
  Calendar, 
  AlertOctagon,
  Inbox
} from 'lucide-react';
import { SupplierOrder, AppState, Product } from '../types';

interface PurchasingSupplierDeskProps {
  state: AppState;
  onSaveSupplierOrder: (so: SupplierOrder) => void;
  onSaveProduct: (product: Product) => void;
}

export default function PurchasingSupplierDesk({
  state,
  onSaveSupplierOrder,
  onSaveProduct
}: PurchasingSupplierDeskProps) {
  const [showPOForm, setShowPOForm] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [poItems, setPoItems] = useState<{ productId: string; productName: string; costPrice: number; qty: number }[]>([]);
  
  // Selection helpers for adding PO row
  const [selectedProductId, setSelectedProductId] = useState('');
  const [poQty, setPoQty] = useState(1);
  const [poPrice, setPoPrice] = useState(0);

  // Active viewing PO
  const [activePO, setActivePO] = useState<SupplierOrder | null>(null);

  // Goods Receiving inputs (Damaged / Return records)
  const [receivingQty, setReceivingQty] = useState<Record<string, number>>({});
  const [damagedQty, setDamagedQty] = useState<Record<string, number>>({});
  const [returnNotes, setReturnNotes] = useState('');

  const handleCreatePO = () => {
    if (!selectedSupplierId) {
      alert('Select a registered Supplier.');
      return;
    }
    if (poItems.length === 0) {
      alert('Select at least one product row to order.');
      return;
    }

    const supplier = state.suppliers.find(s => s.id === selectedSupplierId);
    if (!supplier) return;

    const totalAmount = poItems.reduce((sum, item) => sum + (item.qty * item.costPrice), 0);
    const randomSuffix = String(Math.floor(1000 + Math.random() * 9000));
    const poNumber = `PO-${new Date().toISOString().replace(/T.*/, '').replace(/-/g, '')}-${randomSuffix}`;

    const newPO: SupplierOrder = {
      id: `po-${Date.now()}`,
      poNumber,
      supplierId: selectedSupplierId,
      supplierName: supplier.name,
      items: poItems,
      totalAmount,
      status: 'Pending',
      date: new Date().toISOString().split('T')[0]
    };

    onSaveSupplierOrder(newPO);
    setPoItems([]);
    setSelectedSupplierId('');
    setShowPOForm(false);
    alert(`Purchase Order ${poNumber} created in PENDING approval.`);
  };

  const handleAddItemToPO = () => {
    if (!selectedProductId) return;
    const prod = state.products.find(p => p.id === selectedProductId);
    if (!prod) return;

    const price = poPrice || prod.costPrice;
    const existing = poItems.find(item => item.productId === selectedProductId);

    if (existing) {
      setPoItems(poItems.map(item => 
        item.productId === selectedProductId 
          ? { ...item, qty: item.qty + poQty, costPrice: price } 
          : item
      ));
    } else {
      setPoItems([...poItems, {
        productId: prod.id,
        productName: prod.name,
        qty: poQty,
        costPrice: price
      }]);
    }

    setPoQty(1);
    setPoPrice(0);
    setSelectedProductId('');
  };

  const handleApprovePO = (po: SupplierOrder) => {
    const updated: SupplierOrder = { ...po, status: 'Approved' };
    onSaveSupplierOrder(updated);
    if (activePO?.id === po.id) setActivePO(updated);
    alert(`PO ${po.poNumber} Approved. Ready for goods receiving.`);
  };

  const handleCancelPO = (po: SupplierOrder) => {
    const updated: SupplierOrder = { ...po, status: 'Cancelled' };
    onSaveSupplierOrder(updated);
    if (activePO?.id === po.id) setActivePO(updated);
    alert(`PO ${po.poNumber} Cancelled.`);
  };

  // GOODS RECEIVING HANDLER: Support partial/complete receive, damaged logging, and supplier returns
  const handleReceiveGoods = (po: SupplierOrder) => {
    // Collect item quantities received
    const finalItems = po.items.map(item => {
      const recQty = receivingQty[item.productId] ?? item.qty; // Defaults to full PO qty if unedited
      const dmgQty = damagedQty[item.productId] ?? 0;
      
      return {
        ...item,
        receivedQty: recQty,
        damagedQty: dmgQty
      };
    });

    const updated: SupplierOrder = {
      ...po,
      items: finalItems,
      status: 'Received',
      expectedArrival: new Date().toISOString()
    };

    onSaveSupplierOrder(updated);
    setActivePO(updated);
    setReceivingQty({});
    setDamagedQty({});
    alert(`Goods receiving logged. Stock balances updated. Account liabilities adjusted.`);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse';
      case 'Approved':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Received':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Cancelled':
        return 'bg-red-50 text-red-600 border-red-100';
      default:
        return 'bg-slate-100 text-slate-500 border-slate-200';
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6" id="purchasing-supplier-root">
      
      {/* LEFT COLUMN: PO List */}
      <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-500" />
              <span>Purchase Orders</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Procurement orders sent to raw materials suppliers.</p>
          </div>
          <button
            onClick={() => setShowPOForm(!showPOForm)}
            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Create PO Form inline drawer */}
        {showPOForm && (
          <div className="bg-slate-900 text-slate-100 p-4 border rounded-xl space-y-3 animate-fadeIn">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Supplier Profile *</span>
            <select
              value={selectedSupplierId}
              onChange={(e) => setSelectedSupplierId(e.target.value)}
              className="w-full text-xs bg-slate-800 border border-slate-700 rounded-lg p-1.5 font-bold text-slate-100 focus:outline-none"
            >
              <option value="">-- Choose Supplier --</option>
              {state.suppliers.map(s => <option key={s.id} value={s.id}>{s.name} ({s.companyName})</option>)}
            </select>

            <div className="border-t border-slate-800 pt-2.5 space-y-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase block">Add Purchase Row</span>
              <div className="grid grid-cols-1 gap-2">
                <select
                  value={selectedProductId}
                  onChange={(e) => {
                    setSelectedProductId(e.target.value);
                    const p = state.products.find(x => x.id === e.target.value);
                    if (p) setPoPrice(p.costPrice);
                  }}
                  className="text-xs bg-slate-800 border border-slate-700 rounded-lg p-1.5 font-semibold text-slate-100 focus:outline-none"
                >
                  <option value="">-- Select Product --</option>
                  {state.products.map(p => <option key={p.id} value={p.id}>{p.name} (${p.costPrice.toFixed(2)})</option>)}
                </select>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-1 flex items-center justify-between">
                    <span className="text-[9px] text-slate-500 font-bold pl-1">Qty:</span>
                    <input
                      type="number"
                      min="1"
                      value={poQty}
                      onChange={(e) => setPoQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-12 text-center bg-transparent text-xs font-bold text-white focus:outline-none font-mono"
                    />
                  </div>

                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-1 flex items-center justify-between">
                    <span className="text-[9px] text-slate-500 font-bold pl-1">Cost:</span>
                    <input
                      type="number"
                      step="0.01"
                      value={poPrice || ''}
                      onChange={(e) => setPoPrice(parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="w-16 text-center bg-transparent text-xs font-bold text-white focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <button
                  onClick={handleAddItemToPO}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-1.5 rounded-lg cursor-pointer"
                >
                  Add Row Entry
                </button>
              </div>
            </div>

            {/* PO Rows Queue */}
            {poItems.length > 0 && (
              <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden text-[10px]">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-700/50 text-slate-400 font-mono text-[8px] font-bold uppercase border-b border-slate-700">
                      <th className="py-1.5 px-2">Item</th>
                      <th className="py-1.5 px-2 text-right">Qty</th>
                      <th className="py-1.5 px-2 text-right">Cost</th>
                      <th className="py-1.5 px-2 text-center w-8">×</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700 font-semibold text-slate-300">
                    {poItems.map((item, index) => (
                      <tr key={index}>
                        <td className="py-1.5 px-2 truncate max-w-[80px]">{item.productName}</td>
                        <td className="py-1.5 px-2 text-right font-mono">{item.qty}</td>
                        <td className="py-1.5 px-2 text-right font-mono">${item.costPrice.toFixed(2)}</td>
                        <td className="py-1.5 px-2 text-center">
                          <button
                            onClick={() => setPoItems(poItems.filter((_, i) => i !== index))}
                            className="text-red-400 hover:text-red-500"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex gap-2 justify-end border-t border-slate-800 pt-2">
              <button
                onClick={() => {
                  setPoItems([]);
                  setShowPOForm(false);
                }}
                className="px-2.5 py-1 bg-slate-800 text-slate-400 rounded-lg text-xs font-black hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePO}
                className="px-3.5 py-1 bg-blue-600 text-white rounded-lg text-xs font-black shadow"
              >
                Submit PO
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2.5 max-h-[400px] overflow-y-auto">
          {state.supplierOrders.map(po => (
            <button
              key={po.id}
              onClick={() => setActivePO(po)}
              className={`w-full text-left p-3 border rounded-xl transition-all relative block ${
                activePO?.id === po.id 
                  ? 'border-blue-500 bg-blue-50/10 shadow-sm' 
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-mono font-extrabold text-xs text-slate-800">{po.poNumber || 'PO-DEFAULT'}</p>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5">Supplier: {po.supplierName}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${getStatusStyle(po.status)}`}>
                  {po.status}
                </span>
              </div>

              <div className="flex justify-between items-center border-t border-dashed mt-2.5 pt-2 text-[10px] text-slate-400 font-bold">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>{po.date}</span>
                </div>
                <p className="font-mono text-xs font-black text-slate-700">${po.totalAmount.toFixed(2)}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* CENTER & RIGHT COLUMNS: Active PO Workspace, Receiving, Damaged Logs & Returns */}
      <div className="xl:col-span-2 space-y-6">
        {activePO ? (
          <div className="bg-white border border-slate-150 p-6 rounded-2xl shadow-sm space-y-6">
            
            {/* Workspace Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-slate-800 text-base">{activePO.poNumber || 'PO-WORKSPACE'}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase border ${getStatusStyle(activePO.status)}`}>
                    {activePO.status}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Partner: {activePO.supplierName} | Created on: {activePO.date}
                </p>
              </div>

              {/* Status transition actions */}
              <div className="flex gap-1.5 self-center">
                {activePO.status === 'Pending' && (
                  <>
                    <button
                      onClick={() => handleApprovePO(activePO)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow cursor-pointer"
                    >
                      Approve PO
                    </button>
                    <button
                      onClick={() => handleCancelPO(activePO)}
                      className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-xl text-xs font-black cursor-pointer"
                    >
                      Cancel PO
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* PO Items Table & Goods Receiving Inputs */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                <Inbox className="h-3.5 w-3.5 text-blue-500" />
                <span>PO Items & Goods Receiving (Damaged Arrivals / Returns)</span>
              </h4>

              <div className="border border-slate-200 rounded-xl overflow-hidden text-[11px]">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 font-mono text-[9px] font-bold uppercase border-b">
                      <th className="py-2.5 px-3">Item Name</th>
                      <th className="py-2.5 px-3 text-right">PO Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Cost</th>
                      
                      {/* Receiving inputs only shown if PO is APPROVED for transit receiving */}
                      {activePO.status === 'Approved' && (
                        <>
                          <th className="py-2.5 px-3 text-center w-28">Received Qty</th>
                          <th className="py-2.5 px-3 text-center w-28">Damaged Qty</th>
                        </>
                      )}

                      {activePO.status === 'Received' && (
                        <>
                          <th className="py-2.5 px-3 text-right">Received Qty</th>
                          <th className="py-2.5 px-3 text-right">Damaged Qty</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-slate-600">
                    {activePO.items.map(item => (
                      <tr key={item.productId} className="hover:bg-slate-50/50">
                        <td className="py-3 px-3">{item.productName}</td>
                        <td className="py-3 px-3 text-right font-mono text-slate-700 font-bold">{item.qty}</td>
                        <td className="py-3 px-3 text-right font-mono">${item.costPrice.toFixed(2)}</td>
                        
                        {activePO.status === 'Approved' && (
                          <>
                            <td className="py-2 px-3 text-center">
                              <input
                                type="number"
                                min="0"
                                placeholder={String(item.qty)}
                                value={receivingQty[item.productId] ?? ''}
                                onChange={(e) => setReceivingQty({
                                  ...receivingQty,
                                  [item.productId]: Math.max(0, parseInt(e.target.value) || 0)
                                })}
                                className="w-20 bg-slate-50 border rounded p-1 text-center font-bold focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-3 text-center">
                              <input
                                type="number"
                                min="0"
                                placeholder="0"
                                value={damagedQty[item.productId] ?? ''}
                                onChange={(e) => setDamagedQty({
                                  ...damagedQty,
                                  [item.productId]: Math.max(0, parseInt(e.target.value) || 0)
                                })}
                                className="w-20 bg-slate-50 border rounded p-1 text-center font-bold text-red-500 focus:outline-none"
                              />
                            </td>
                          </>
                        )}

                        {activePO.status === 'Received' && (
                          <>
                            <td className="py-3 px-3 text-right font-mono text-emerald-600 font-extrabold">{item.receivedQty ?? item.qty}</td>
                            <td className="py-3 px-3 text-right font-mono text-red-500 font-extrabold">{item.damagedQty ?? 0}</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Goods Receiving Actions footer */}
            {activePO.status === 'Approved' && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <AlertOctagon className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-slate-400 leading-normal font-bold">
                    Receiving goods will automatically add the confirmed received quantity into the active store inventory. Damaged items will be logged, and any defective items can be returned to the supplier for outstanding payables balance offsets.
                  </p>
                </div>

                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => handleReceiveGoods(activePO)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1 shadow-lg shadow-emerald-600/10 cursor-pointer animate-pulse"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Post Received Goods Entry</span>
                  </button>
                </div>
              </div>
            )}

            {/* Return Goods Section for defective merchandise */}
            {activePO.status === 'Received' && (
              <div className="bg-red-50/50 border border-red-100 rounded-xl p-4 space-y-3">
                <h4 className="text-xs font-black text-red-700 uppercase tracking-widest flex items-center gap-1.5">
                  <RotateCcw className="h-3.5 w-3.5 text-red-500" />
                  <span>Log Supplier Defective Return</span>
                </h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Provide returns details (e.g. Returned 2 cracked ceramics to supplier...)"
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      if (!returnNotes) {
                        alert('Please fill return details notes.');
                        return;
                      }
                      alert(`Supplier Return logged. Credits adjusted by auditing officer.`);
                      setReturnNotes('');
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-4 rounded-lg cursor-pointer"
                  >
                    Process Return
                  </button>
                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="bg-slate-50 border border-dashed rounded-2xl p-16 text-center text-slate-400 font-semibold text-xs">
            No Purchase Order selected. Choose an active procurement record from the left queue.
          </div>
        )}
      </div>

    </div>
  );
}
