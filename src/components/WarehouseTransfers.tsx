/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  User, 
  Truck, 
  Plus, 
  ArrowRight, 
  CheckCircle, 
  Trash2,
  Calendar,
  Layers,
  ArrowRightLeft
} from 'lucide-react';
import { Warehouse, StockTransfer, AppState, Product } from '../types';

interface WarehouseTransfersProps {
  state: AppState;
  onSaveWarehouse: (wh: Warehouse) => void;
  onDeleteWarehouse: (id: string) => void;
  onSaveStockTransfer: (transfer: StockTransfer) => void;
}

export default function WarehouseTransfers({
  state,
  onSaveWarehouse,
  onDeleteWarehouse,
  onSaveStockTransfer
}: WarehouseTransfersProps) {
  const [showAddWh, setShowAddWh] = useState(false);
  const [whName, setWhName] = useState('');
  const [whCapacity, setWhCapacity] = useState('50000');
  const [whManager, setWhManager] = useState('');
  const [whAddress, setWhAddress] = useState('');

  const [showTransferForm, setShowTransferForm] = useState(false);
  const [fromWhId, setFromWhId] = useState('');
  const [toWhId, setToWhId] = useState('');
  const [transferItems, setTransferItems] = useState<{ productId: string; productName: string; sku: string; qty: number }[]>([]);
  const [notes, setNotes] = useState('');
  
  // Selection helpers for new transfer item
  const [selectedProductId, setSelectedProductId] = useState('');
  const [transferQty, setTransferQty] = useState(1);

  const handleAddWarehouse = () => {
    if (!whName.trim() || !whManager.trim()) {
      alert('Fill in Warehouse Name and Manager.');
      return;
    }

    const newWh: Warehouse = {
      id: `wh-${Date.now()}`,
      name: whName,
      image: '',
      manager: whManager,
      address: whAddress,
      capacity: parseInt(whCapacity) || 50000,
      status: 'Active'
    };

    onSaveWarehouse(newWh);
    setWhName('');
    setWhCapacity('50000');
    setWhManager('');
    setWhAddress('');
    setShowAddWh(false);
    alert('New Enterprise Warehouse registered successfully.');
  };

  const handleCreateTransfer = () => {
    if (!fromWhId || !toWhId) {
      alert('Select source and destination locations.');
      return;
    }
    if (fromWhId === toWhId) {
      alert('Source and destination cannot be identical.');
      return;
    }
    if (transferItems.length === 0) {
      alert('Select at least one product to transfer.');
      return;
    }

    const fromWh = state.warehouses.find(w => w.id === fromWhId);
    const toWh = state.warehouses.find(w => w.id === toWhId);

    const randomSuffix = String(Math.floor(1000 + Math.random() * 9000));
    const transferNumber = `ST-${new Date().toISOString().replace(/T.*/, '').replace(/-/g, '')}-${randomSuffix}`;

    const newTransfer: StockTransfer = {
      id: `tr-${Date.now()}`,
      transferNumber,
      fromWarehouseId: fromWhId,
      fromWarehouseName: fromWh?.name || 'Warehouse A',
      toWarehouseId: toWhId,
      toWarehouseName: toWh?.name || 'Warehouse B',
      items: transferItems,
      status: 'Pending Approval',
      notes: notes ? `${notes} (Requested by: ${state.currentEmployee?.name || 'Manager'})` : `Transfer of items by ${state.currentEmployee?.name || 'Manager'}`,
      createdAt: new Date().toISOString()
    };

    onSaveStockTransfer(newTransfer);
    setTransferItems([]);
    setNotes('');
    setShowTransferForm(false);
    alert(`Transfer requisition ${transferNumber} submitted for approval.`);
  };

  const handleAddItemToTransfer = () => {
    if (!selectedProductId) return;
    const prod = state.products.find(p => p.id === selectedProductId);
    if (!prod) return;

    const existing = transferItems.find(item => item.productId === selectedProductId);
    if (existing) {
      setTransferItems(transferItems.map(item => 
        item.productId === selectedProductId ? { ...item, qty: item.qty + transferQty } : item
      ));
    } else {
      setTransferItems([...transferItems, {
        productId: prod.id,
        productName: prod.name,
        sku: prod.sku,
        qty: transferQty
      }]);
    }
    setTransferQty(1);
    setSelectedProductId('');
  };

  const handleUpdateTransferStatus = (transfer: StockTransfer, nextStatus: 'Approved' | 'Completed' | 'Rejected') => {
    const updated: StockTransfer = {
      ...transfer,
      status: nextStatus,
      approvedBy: nextStatus === 'Approved' ? (state.currentEmployee?.name || 'System Auditor') : transfer.approvedBy,
      notes: nextStatus === 'Completed' ? `${transfer.notes || ''} (Completed at: ${new Date().toISOString()})` : transfer.notes
    };
    onSaveStockTransfer(updated);
    alert(`Requisition status progressed to ${nextStatus}.`);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Draft':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'Pending Approval':
        return 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse';
      case 'Approved':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Completed':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Rejected':
        return 'bg-red-50 text-red-600 border-red-100';
      default:
        return 'bg-slate-100 text-slate-500 border-slate-200';
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6" id="warehouse-transfers-root">
      
      {/* LEFT COLUMN: Warehouse register & Details */}
      <div className="space-y-6">
        <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Building2 className="h-4 w-4 text-blue-500" />
                <span>Warehouses ({state.warehouses.length})</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Physical and virtual warehouse registries.</p>
            </div>
            <button
              onClick={() => setShowAddWh(!showAddWh)}
              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {showAddWh && (
            <div className="bg-slate-50 p-4 border rounded-xl space-y-3 animate-fadeIn">
              <div className="grid grid-cols-1 gap-2">
                <div className="space-y-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">WH Name *</span>
                  <input 
                    type="text" 
                    placeholder="Downtown hub" 
                    value={whName} 
                    onChange={(e) => setWhName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-semibold focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Capacity (Units) *</span>
                  <input 
                    type="number" 
                    placeholder="50000" 
                    value={whCapacity} 
                    onChange={(e) => setWhCapacity(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-semibold focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Manager Name *</span>
                  <input 
                    type="text" 
                    placeholder="U Tin Hlaing" 
                    value={whManager} 
                    onChange={(e) => setWhManager(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-semibold focus:outline-none"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-[8px] font-bold text-slate-400 uppercase block">Address location</span>
                <input 
                  type="text" 
                  placeholder="Street 19, Bahan Township, Yangon" 
                  value={whAddress} 
                  onChange={(e) => setWhAddress(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs focus:outline-none"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button 
                  onClick={() => setShowAddWh(false)}
                  className="px-3 py-1 bg-white text-slate-500 rounded-lg text-xs font-bold border hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddWarehouse}
                  className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 cursor-pointer"
                >
                  Save WH
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {state.warehouses.map(w => (
              <div key={w.id} className="border border-slate-200 rounded-xl p-3.5 space-y-3 hover:border-blue-400 transition-all relative bg-white">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-xs text-slate-800">{w.name}</h4>
                  <span className="px-2 py-0.5 text-[8px] font-black font-mono rounded bg-slate-100 text-slate-500 border">
                    Capacity: {w.capacity.toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-y-2 text-[10px] text-slate-400 font-bold border-t border-dashed pt-2.5">
                  <div className="flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span>Manager: {w.manager}</span>
                  </div>
                  <div className="flex items-start gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{w.address || 'Corporate Facility'}</span>
                  </div>
                </div>

                {/* Status dot */}
                <div className="absolute top-3.5 right-3 flex items-center gap-1">
                  <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></span>
                  <span className="text-[8px] font-black text-emerald-500 uppercase">ONLINE</span>
                </div>

                <button
                  onClick={() => {
                    if (confirm(`Unregister ${w.name}?`)) onDeleteWarehouse(w.id);
                  }}
                  className="absolute bottom-3 right-3 text-red-500 hover:text-red-700 p-1 cursor-pointer hover:bg-red-50 rounded"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT 2 COLUMNS: Approvals Transfer Ledger */}
      <div className="xl:col-span-2 space-y-6">
        
        <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Truck className="h-4 w-4 text-blue-500" />
                <span>Approvals-based Stock Transfers</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Dual-approval logistics flow to relocate stock between warehouses.</p>
            </div>
            <button
              onClick={() => setShowTransferForm(!showTransferForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow-lg shadow-blue-600/15 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Transfer Requisition</span>
            </button>
          </div>

          {/* New Transfer Form Drawer */}
          {showTransferForm && (
            <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">From Warehouse *</span>
                  <select
                    value={fromWhId}
                    onChange={(e) => setFromWhId(e.target.value)}
                    className="w-full text-xs bg-slate-800 border border-slate-700 rounded-lg p-1.5 font-bold text-slate-100 focus:outline-none"
                  >
                    <option value="">-- Choose Origin WH --</option>
                    {state.warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">To Warehouse *</span>
                  <select
                    value={toWhId}
                    onChange={(e) => setToWhId(e.target.value)}
                    className="w-full text-xs bg-slate-800 border border-slate-700 rounded-lg p-1.5 font-bold text-slate-100 focus:outline-none"
                  >
                    <option value="">-- Choose Destination WH --</option>
                    {state.warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              </div>

              {/* Transfer Item Picker */}
              <div className="border-t border-slate-800 pt-3 space-y-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase block">Add Catalog Items to Requisition</span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="flex-1 text-xs bg-slate-800 border border-slate-700 rounded-lg p-1.5 font-semibold text-slate-100 focus:outline-none"
                  >
                    <option value="">-- Select Product --</option>
                    {state.products.map(p => <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku})</option>)}
                  </select>
                  <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-2 shrink-0">
                    <span className="text-[10px] text-slate-500 font-bold">Qty:</span>
                    <input
                      type="number"
                      min="1"
                      value={transferQty}
                      onChange={(e) => setTransferQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-12 text-center bg-transparent text-xs font-bold text-white focus:outline-none font-mono"
                    />
                  </div>
                  <button
                    onClick={handleAddItemToTransfer}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-1.5 rounded-lg shrink-0 cursor-pointer"
                  >
                    Add Row
                  </button>
                </div>
              </div>

              {/* Items Table Queue */}
              {transferItems.length > 0 && (
                <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden text-[11px]">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-700/60 text-slate-400 font-mono text-[9px] font-bold uppercase border-b border-slate-700">
                        <th className="py-2 px-3">Item Details</th>
                        <th className="py-2 px-3">SKU</th>
                        <th className="py-2 px-3 text-right">Transfer Qty</th>
                        <th className="py-2 px-3 text-center w-12">×</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700 font-semibold text-slate-300">
                      {transferItems.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-2 px-3">{item.productName}</td>
                          <td className="py-2 px-3 font-mono text-[10px] text-slate-400">{item.sku}</td>
                          <td className="py-2 px-3 text-right font-mono text-blue-400 font-bold">{item.qty}</td>
                          <td className="py-2 px-3 text-center">
                            <button
                              onClick={() => setTransferItems(transferItems.filter((_, i) => i !== idx))}
                              className="text-red-400 hover:text-red-500 font-sans"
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

              <div className="space-y-1 border-t border-slate-800 pt-3">
                <span className="text-[9px] font-bold text-slate-400 uppercase block">Logistics Note / Purpose</span>
                <input
                  type="text"
                  placeholder="e.g. Replenishing Bahan showroom for season launch..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs font-semibold focus:outline-none text-slate-100"
                />
              </div>

              <div className="flex gap-2 justify-end border-t border-slate-800 pt-3">
                <button
                  onClick={() => {
                    setTransferItems([]);
                    setShowTransferForm(false);
                  }}
                  className="px-3 py-1.5 bg-slate-800 text-slate-400 rounded-lg text-xs font-black hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateTransfer}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-black shadow cursor-pointer"
                >
                  Submit Requisition
                </button>
              </div>
            </div>
          )}

          {/* Transfers History Roster Ledger */}
          <div className="border border-slate-200 rounded-xl overflow-hidden text-[11px]">
            <table className="w-full text-left bg-white">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-mono text-[9px] font-bold uppercase border-b">
                  <th className="py-2.5 px-3">Req ID / Created</th>
                  <th className="py-2.5 px-3">Route Track</th>
                  <th className="py-2.5 px-3 text-right">Items / Qty</th>
                  <th className="py-2.5 px-3 text-center">Transfer Status</th>
                  <th className="py-2.5 px-3 text-center w-36">Auditor Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-600">
                {state.stockTransfers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 font-semibold">
                      No stock relocation requisitions found in ERP archives.
                    </td>
                  </tr>
                ) : (
                  state.stockTransfers.map(t => {
                    const totalQty = t.items.reduce((sum, item) => sum + item.qty, 0);
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/50">
                        <td className="py-3 px-3">
                          <p className="font-mono font-extrabold text-slate-800">{t.transferNumber}</p>
                          <p className="text-[8px] text-slate-400 font-mono mt-0.5">{t.createdAt.replace('T', ' ').slice(0, 16)}</p>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5 text-slate-700">
                            <span className="font-extrabold">{t.fromWarehouseName}</span>
                            <ArrowRight className="h-3 w-3 text-slate-400" />
                            <span className="font-extrabold text-blue-600">{t.toWarehouseName}</span>
                          </div>
                          {t.notes && <p className="text-[9px] text-slate-400 mt-0.5 italic max-w-[180px] truncate">"{t.notes}"</p>}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <p className="text-slate-800 font-black">{t.items.length} SKUs</p>
                          <p className="text-[10px] text-slate-400 font-mono font-bold">Qty: {totalQty}</p>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border ${getStatusBadge(t.status)}`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          {t.status === 'Pending Approval' ? (
                            <div className="flex gap-1 justify-center">
                              <button
                                onClick={() => handleUpdateTransferStatus(t, 'Approved')}
                                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[9px] font-bold cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleUpdateTransferStatus(t, 'Rejected')}
                                className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded border border-red-200 text-[9px] font-bold cursor-pointer"
                              >
                                Decline
                              </button>
                            </div>
                          ) : t.status === 'Approved' ? (
                            <button
                              onClick={() => handleUpdateTransferStatus(t, 'Completed')}
                              className="w-full py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[9px] font-extrabold flex items-center justify-center gap-0.5 shadow cursor-pointer"
                            >
                              <CheckCircle className="h-2.5 w-2.5" />
                              <span>Confirm Shipping</span>
                            </button>
                          ) : (
                            <div className="text-[9px] text-slate-400 font-semibold space-y-0.5 text-center">
                              <p>Archived</p>
                              {t.approvedBy && <p className="text-[8px] font-bold text-slate-500 font-sans">By: {t.approvedBy}</p>}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
