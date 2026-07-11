/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  History, 
  SlidersHorizontal, 
  TrendingDown, 
  TrendingUp, 
  User, 
  Building, 
  Plus, 
  Search,
  CheckCircle,
  Tag
} from 'lucide-react';
import { StockAdjustment, AppState, Product } from '../types';

interface StockLogAdjustmentsProps {
  state: AppState;
  onSaveStockAdjustment: (adj: StockAdjustment) => void;
}

export default function StockLogAdjustments({
  state,
  onSaveStockAdjustment
}: StockLogAdjustmentsProps) {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [qtyChange, setQtyChange] = useState('');
  const [reason, setReason] = useState('Audit Correction');
  const [notes, setNotes] = useState('');

  // Filtering logs
  const [logSearch, setLogSearch] = useState('');
  const [logTypeFilter, setLogTypeFilter] = useState<string>('All');

  const handlePostAdjustment = () => {
    if (!selectedProductId || !qtyChange) {
      alert('Select product and specify stock offset.');
      return;
    }

    const value = parseInt(qtyChange);
    if (isNaN(value) || value === 0) {
      alert('Qty offset must be a non-zero integer.');
      return;
    }

    const prod = state.products.find(p => p.id === selectedProductId);
    if (!prod) return;

    const wh = state.warehouses.find(w => w.id === warehouseId) || state.warehouses[0];

    // Map reason dropdown options to explicit db schema type: 'Correction' | 'Damage' | 'Lost' | 'Found'
    let adjustmentType: 'Correction' | 'Damage' | 'Lost' | 'Found' = 'Correction';
    if (reason === 'Damaged Merchandise') {
      adjustmentType = 'Damage';
    } else if (reason === 'Lost Item') {
      adjustmentType = 'Lost';
    } else if (reason === 'Found Stock') {
      adjustmentType = 'Found';
    }

    const compositeReason = notes ? `${reason} (${notes})` : reason;

    const newAdj: StockAdjustment = {
      id: `adj-${Date.now()}`,
      productId: selectedProductId,
      productName: prod.name,
      sku: prod.sku,
      warehouseId: wh?.id || 'wh-1',
      warehouseName: wh?.name || 'Distribution Hub',
      qtyChange: value,
      type: adjustmentType,
      reason: compositeReason,
      employeeName: state.currentEmployee?.name || 'Authorized Auditor',
      createdAt: new Date().toISOString()
    };

    // Commit to database
    onSaveStockAdjustment(newAdj);
    
    // Clear form inputs
    setSelectedProductId('');
    setQtyChange('');
    setNotes('');
    alert(`Stock adjustment of ${value > 0 ? '+' : ''}${value} posted successfully.`);
  };

  // Filtered Stock Movements
  const filteredMovements = state.stockMovements.filter(m => {
    const matchesSearch = 
      m.productName.toLowerCase().includes(logSearch.toLowerCase()) ||
      m.sku.toLowerCase().includes(logSearch.toLowerCase()) ||
      m.referenceId.toLowerCase().includes(logSearch.toLowerCase());

    const matchesType = logTypeFilter === 'All' || m.type === logTypeFilter;

    return matchesSearch && matchesType;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="stock-log-adjustments-root">
      
      {/* LEFT COLUMN: Manual Stock Adjustment Drawer/Form */}
      <div className="space-y-6">
        <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-blue-500" />
              <span>Adjustment Entry</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Post real-time corrective stock logs directly to the register ledger.</p>
          </div>

          <div className="space-y-3">
            
            {/* Product selection */}
            <div className="space-y-1">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Product SKU *</span>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-semibold focus:outline-none focus:bg-white focus:border-blue-500 text-slate-700"
              >
                <option value="">-- Choose Product --</option>
                {state.products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (Qty: {p.stock})</option>
                ))}
              </select>
            </div>

            {/* Warehouse selection */}
            <div className="space-y-1">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Logistics Node *</span>
              <select
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-semibold focus:outline-none focus:bg-white focus:border-blue-500 text-slate-700"
              >
                <option value="">-- Choose Warehouse --</option>
                {state.warehouses.map(w => (
                  <option key={w.id} value={w.id}>{w.name} (Capacity: {w.capacity.toLocaleString()})</option>
                ))}
              </select>
            </div>

            {/* Offset quantity input */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Qty Change Offset *</span>
                <input
                  type="number"
                  placeholder="e.g. -5 or +15"
                  value={qtyChange}
                  onChange={(e) => setQtyChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-mono font-bold focus:outline-none focus:bg-white focus:border-blue-500 text-slate-700"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Reason Category *</span>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-semibold focus:outline-none focus:bg-white focus:border-blue-500 text-slate-700"
                >
                  <option value="Audit Correction">Audit Correction</option>
                  <option value="Damaged Merchandise">Damaged Merchandise</option>
                  <option value="Lost Item">Lost Item</option>
                  <option value="Found Stock">Found Stock</option>
                </select>
              </div>
            </div>

            {/* Adjustment notes */}
            <div className="space-y-1">
              <span className="text-[8px] font-bold text-slate-400 uppercase block">Auditing Notes / Context</span>
              <textarea
                rows={3}
                placeholder="Details of discrepancies, e.g. Box found under cashier desk during weekly inventory counts..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-medium focus:outline-none focus:bg-white focus:border-blue-500 text-slate-600"
              />
            </div>

            <button
              onClick={handlePostAdjustment}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs py-2.5 rounded-xl cursor-pointer"
            >
              Post Adjustments Log
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT 2 COLUMNS: Complete filterable Stock Movement Ledger logs */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <History className="h-4 w-4 text-blue-500" />
                <span>Enterprise Stock Movement Ledger</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Filterable history log tracking every stock modification.</p>
            </div>
          </div>

          {/* Search and Filters row */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search ledger by SKU, Name, or Ref ID..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs font-semibold focus:outline-none focus:bg-white text-slate-700"
              />
            </div>

            <select
              value={logTypeFilter}
              onChange={(e) => setLogTypeFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-black text-slate-700 focus:outline-none"
            >
              <option value="All">All Movements</option>
              <option value="Sale">Sales</option>
              <option value="Purchase">Purchasing</option>
              <option value="Return">Returns</option>
              <option value="Transfer">Transfers</option>
              <option value="Damage">Damage logs</option>
              <option value="Adjustment">Adjustments</option>
              <option value="Manual Edit">Manual Edits</option>
            </select>
          </div>

          {/* Movements Grid */}
          <div className="border border-slate-200 rounded-xl overflow-hidden text-[11px]">
            <table className="w-full text-left bg-white">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-mono text-[9px] font-bold uppercase border-b">
                  <th className="py-2.5 px-3">Date / Time</th>
                  <th className="py-2.5 px-3">Product Item</th>
                  <th className="py-2.5 px-3">Logistics Node</th>
                  <th className="py-2.5 px-3 text-right">Offset Shift</th>
                  <th className="py-2.5 px-3 text-center">Event Type</th>
                  <th className="py-2.5 px-3 text-center">Ref Document</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-600">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 font-semibold">
                      No matching stock movement events discovered in ledger archives.
                    </td>
                  </tr>
                ) : (
                  filteredMovements.map(m => {
                    const isPositive = m.qtyChange > 0;
                    return (
                      <tr key={m.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-mono text-[10px] text-slate-400">
                          {m.createdAt.replace('T', ' ').slice(0, 16)}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-extrabold text-slate-800">{m.productName}</p>
                          <p className="text-[9px] text-slate-400 font-mono">SKU: {m.sku}</p>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1">
                            <Building className="h-3 w-3 text-slate-400" />
                            <span>{m.warehouseName || 'Bahan Showroom'}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-sm">
                          <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded ${
                            isPositive 
                              ? 'text-emerald-600 bg-emerald-50' 
                              : 'text-red-600 bg-red-50'
                          }`}>
                            <span className="font-bold">{isPositive ? '+' : ''}{m.qtyChange}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-[5px] text-[8px] font-black uppercase tracking-wider border ${
                            m.type === 'Sale' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                            m.type === 'Return' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                            m.type === 'Transfer' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                            m.type === 'Purchase' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                            'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {m.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="inline-flex flex-col items-center">
                            <span className="font-mono text-[9px] font-bold text-slate-500">{m.referenceId || 'ADJ-LEDG'}</span>
                            <div className="flex items-center gap-0.5 text-[8px] text-slate-400 mt-0.5 font-sans font-bold">
                              <User className="h-2.5 w-2.5" />
                              <span>{m.employeeName}</span>
                            </div>
                          </div>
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
