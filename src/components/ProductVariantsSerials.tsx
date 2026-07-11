/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  ShieldAlert, 
  Layers, 
  Cpu, 
  FileText, 
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle,
  Tag,
  Package,
  Barcode,
  Search,
  Check
} from 'lucide-react';
import { Product, ProductBatch, AppState } from '../types';

interface ProductVariantsSerialsProps {
  state: AppState;
  onSaveProduct: (product: Product) => void;
  onSaveBatch: (batch: ProductBatch) => void;
  onDeleteBatch: (id: string) => void;
}

export default function ProductVariantsSerials({
  state,
  onSaveProduct,
  onSaveBatch,
  onDeleteBatch
}: ProductVariantsSerialsProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(state.products[0] || null);
  const [variantName, setVariantName] = useState('');
  const [variantSku, setVariantSku] = useState('');
  const [variantBarcode, setVariantBarcode] = useState('');
  const [variantPrice, setVariantPrice] = useState(0);
  const [variantStock, setVariantStock] = useState(0);

  // Serial/IMEI/Device inputs
  const [newSerial, setNewSerial] = useState('');
  const [warrantyPeriod, setWarrantyPeriod] = useState('12 Months');

  // Batch entry fields
  const [batchNo, setBatchNo] = useState('');
  const [mfgDate, setMfgDate] = useState('');
  const [expDate, setExpDate] = useState('');
  const [batchQty, setBatchQty] = useState(0);
  const [suppBatch, setSuppBatch] = useState('');
  const [poBatch, setPoBatch] = useState('');

  // Expiry notification filters
  const [expiryFilter, setExpiryFilter] = useState<'All' | '30' | '15' | '7' | 'Expired'>('All');

  // Calculations for Expiry alerts
  const now = new Date();
  const getDaysDiff = (dateStr: string) => {
    const diffTime = new Date(dateStr).getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getExpiryStatus = (days: number) => {
    if (days < 0) return { label: 'Expired', color: 'bg-red-50 text-red-600 border-red-100', icon: ShieldAlert };
    if (days <= 7) return { label: '7 Days Left', color: 'bg-orange-50 text-orange-600 border-orange-100', icon: AlertTriangle };
    if (days <= 15) return { label: '15 Days Left', color: 'bg-amber-50 text-amber-600 border-amber-100', icon: AlertTriangle };
    if (days <= 30) return { label: '30 Days Left', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: Clock };
    return { label: 'Safe Stock', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: CheckCircle };
  };

  const filteredBatches = state.productBatches.filter(b => {
    const days = getDaysDiff(b.expiryDate);
    if (expiryFilter === 'Expired') return days < 0;
    if (expiryFilter === '7') return days >= 0 && days <= 7;
    if (expiryFilter === '15') return days > 7 && days <= 15;
    if (expiryFilter === '30') return days > 15 && days <= 30;
    return true;
  });

  const handleAddVariant = () => {
    if (!selectedProduct) return;
    if (!variantName.trim() || !variantSku.trim()) {
      alert('Fill in variant name and SKU.');
      return;
    }

    const newV = {
      id: `var-${Date.now()}`,
      name: variantName,
      sku: variantSku,
      barcode: variantBarcode || `880${Math.floor(100000 + Math.random() * 900000)}`,
      stock: variantStock,
      price: variantPrice || selectedProduct.sellingPrice,
      image: selectedProduct.image
    };

    const updated: Product = {
      ...selectedProduct,
      productType: 'Variable',
      variants: [...(selectedProduct.variants || []), newV]
    };

    onSaveProduct(updated);
    setSelectedProduct(updated);
    setVariantName('');
    setVariantSku('');
    setVariantBarcode('');
    setVariantPrice(0);
    setVariantStock(0);
    alert('Product variant added successfully.');
  };

  const handleDeleteVariant = (id: string) => {
    if (!selectedProduct) return;
    const updated: Product = {
      ...selectedProduct,
      variants: (selectedProduct.variants || []).filter(v => v.id !== id)
    };
    onSaveProduct(updated);
    setSelectedProduct(updated);
  };

  const handleAddSerial = () => {
    if (!selectedProduct) return;
    if (!newSerial.trim()) return;

    const existingSerials = selectedProduct.serialNumbers || [];
    if (existingSerials.includes(newSerial)) {
      alert('Serial number already registered.');
      return;
    }

    const updated: Product = {
      ...selectedProduct,
      serialRequired: true,
      serialNumbers: [...existingSerials, newSerial.trim()],
      warrantyPeriod
    };

    onSaveProduct(updated);
    setSelectedProduct(updated);
    setNewSerial('');
    alert(`IMEI/Serial ${newSerial} recorded.`);
  };

  const handleDeleteSerial = (serial: string) => {
    if (!selectedProduct) return;
    const updated: Product = {
      ...selectedProduct,
      serialNumbers: (selectedProduct.serialNumbers || []).filter(s => s !== serial)
    };
    onSaveProduct(updated);
    setSelectedProduct(updated);
  };

  const handleCreateBatch = () => {
    if (!selectedProduct) return;
    if (!batchNo || !expDate) {
      alert('Batch number and Expiry Date are required.');
      return;
    }

    const newBatch: ProductBatch = {
      id: `pb-${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      sku: selectedProduct.sku,
      batchNumber: batchNo,
      manufacturingDate: mfgDate || new Date().toISOString().split('T')[0],
      expiryDate: expDate,
      qty: batchQty,
      supplierBatch: suppBatch,
      purchaseBatch: poBatch,
      createdAt: new Date().toISOString()
    };

    onSaveBatch(newBatch);
    setBatchNo('');
    setMfgDate('');
    setExpDate('');
    setBatchQty(0);
    setSuppBatch('');
    setPoBatch('');
    alert(`Batch ${batchNo} registered successfully.`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="variants-serials-root">
      
      {/* LEFT COLUMN: Product picker */}
      <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
            <Layers className="h-4 w-4 text-blue-500" />
            <span>Select Product</span>
          </h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Choose catalog item to configure attributes.</p>
        </div>

        <div className="relative">
          <Search className="absolute inset-y-0 left-3 h-4 w-4 text-slate-400 my-auto" />
          <input
            type="text"
            placeholder="Filter select dropdown..."
            onChange={(e) => {
              const query = e.target.value.toLowerCase();
              const found = state.products.find(p => p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query));
              if (found) setSelectedProduct(found);
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs font-semibold focus:outline-none"
          />
        </div>

        <div className="divide-y divide-slate-100 max-h-[350px] overflow-y-auto pr-1">
          {state.products.map(p => {
            const isSel = selectedProduct?.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedProduct(p)}
                className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center gap-2.5 ${
                  isSel ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50'
                }`}
              >
                <img src={p.image} alt="" className="h-8 w-8 rounded-lg object-cover bg-slate-50 border" referrerPolicy="no-referrer" />
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-xs truncate">{p.name}</p>
                  <p className="text-[9px] font-mono font-semibold text-slate-400 mt-0.5">{p.sku} | Qty: {p.stock}</p>
                </div>
                {isSel && <Check className="h-4 w-4 text-blue-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* CENTER COLUMN: Variants, Bundles & Devices */}
      <div className="lg:col-span-2 space-y-6">
        
        {selectedProduct ? (
          <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <img src={selectedProduct.image} alt="" className="h-10 w-10 rounded-xl object-cover border" referrerPolicy="no-referrer" />
              <div>
                <h3 className="font-black text-slate-800 text-sm">{selectedProduct.name}</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Type: {selectedProduct.productType || 'Simple'} Product
                </p>
              </div>
            </div>

            {/* Sub-section: Unlimited Variants */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5 text-blue-500" />
                  <span>Product Variant Grid (Color, Size, Material)</span>
                </h4>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full font-mono text-slate-500">
                  {(selectedProduct.variants || []).length} registered
                </span>
              </div>

              {/* Variant input drawer/form inline */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Variant Name *</span>
                  <input
                    type="text"
                    placeholder="e.g. Red / M"
                    value={variantName}
                    onChange={(e) => setVariantName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-semibold focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Variant SKU *</span>
                  <input
                    type="text"
                    placeholder="SKU-VAR-01"
                    value={variantSku}
                    onChange={(e) => setVariantSku(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-mono font-bold focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Barcode</span>
                  <input
                    type="text"
                    placeholder="Auto-gen if empty"
                    value={variantBarcode}
                    onChange={(e) => setVariantBarcode(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-mono focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Variant Price ($)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={variantPrice || ''}
                    onChange={(e) => setVariantPrice(parseFloat(e.target.value) || 0)}
                    placeholder={String(selectedProduct.sellingPrice)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-mono focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Initial Stock</span>
                  <input
                    type="number"
                    value={variantStock || ''}
                    onChange={(e) => setVariantStock(parseInt(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-mono focus:outline-none"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAddVariant}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 rounded-lg flex items-center justify-center gap-1 shadow cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Variant</span>
                  </button>
                </div>
              </div>

              {/* Variants inventory display */}
              {(selectedProduct.variants || []).length > 0 ? (
                <div className="border border-slate-200 rounded-xl overflow-hidden text-[11px]">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-200 text-[9px] uppercase font-mono">
                        <th className="py-2 px-3">Variant Attributes</th>
                        <th className="py-2 px-3">SKU</th>
                        <th className="py-2 px-3">Barcode</th>
                        <th className="py-2 px-3 text-right">Price</th>
                        <th className="py-2 px-3 text-right">Stock</th>
                        <th className="py-2 px-3 text-center w-12">Delete</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-600">
                      {(selectedProduct.variants || []).map(v => (
                        <tr key={v.id} className="hover:bg-slate-50/50">
                          <td className="py-2 px-3 font-bold text-slate-800">{v.name}</td>
                          <td className="py-2 px-3 font-mono">{v.sku}</td>
                          <td className="py-2 px-3 font-mono text-slate-400">{v.barcode}</td>
                          <td className="py-2 px-3 text-right font-mono">${v.price.toFixed(2)}</td>
                          <td className="py-2 px-3 text-right font-mono text-blue-600">{v.stock}</td>
                          <td className="py-2 px-3 text-center">
                            <button onClick={() => handleDeleteVariant(v.id)} className="text-red-500 hover:text-red-700 p-0.5 cursor-pointer">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 font-semibold text-center py-4 bg-slate-50/50 rounded-xl border border-dashed">
                  No attributes mapped. This is currently tracked as a simple unified product stock.
                </p>
              )}
            </div>

            {/* Sub-section: Serial / IMEI Tracking */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-blue-500" />
                  <span>Serial & IMEI Tracking Roster</span>
                </h4>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter device IMEI / Serial No."
                    value={newSerial}
                    onChange={(e) => setNewSerial(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold focus:outline-none focus:bg-white"
                  />
                  <button 
                    onClick={handleAddSerial}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-3 rounded-lg cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Warranty:</span>
                  <input 
                    type="text" 
                    value={warrantyPeriod} 
                    onChange={(e) => setWarrantyPeriod(e.target.value)}
                    className="bg-transparent border-b text-[10px] font-bold text-slate-600 focus:outline-none w-20"
                  />
                </div>

                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 min-h-[100px] max-h-[150px] overflow-y-auto">
                  {(selectedProduct.serialNumbers || []).length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedProduct.serialNumbers || []).map(sn => (
                        <span 
                          key={sn}
                          className="inline-flex items-center gap-1 text-[9px] font-mono font-extrabold bg-blue-50 border border-blue-100 rounded text-blue-600 px-2 py-0.5"
                        >
                          <span>{sn}</span>
                          <button onClick={() => handleDeleteSerial(sn)} className="text-blue-400 hover:text-red-500 font-sans font-bold">×</button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-400 font-semibold text-center py-6">
                      No device IMEI serials registered yet. Add serials above for hardware tracking.
                    </p>
                  )}
                </div>
              </div>

              {/* Sub-section: Batch Registration */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-blue-500" />
                  <span>Register Expiry Batch</span>
                </h4>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <span className="text-[8px] font-bold text-slate-400 uppercase block">Batch Number *</span>
                    <input
                      type="text"
                      placeholder="e.g. BTC-901"
                      value={batchNo}
                      onChange={(e) => setBatchNo(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1 text-xs font-mono focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] font-bold text-slate-400 uppercase block">Expiry Date *</span>
                    <input
                      type="date"
                      value={expDate}
                      onChange={(e) => setExpDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] font-bold text-slate-400 uppercase block">Batch Qty</span>
                    <input
                      type="number"
                      placeholder="qty"
                      value={batchQty || ''}
                      onChange={(e) => setBatchQty(parseInt(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1 text-xs focus:outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] font-bold text-slate-400 uppercase block">PO Tracking No.</span>
                    <input
                      type="text"
                      placeholder="e.g. PO-99"
                      value={poBatch}
                      onChange={(e) => setPoBatch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1 text-xs font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleCreateBatch}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-1.5 rounded-lg flex items-center justify-center gap-1 shadow cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Register Batch Entry</span>
                </button>
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-slate-50 border border-dashed rounded-2xl p-12 text-center text-slate-400 font-semibold text-xs">
            No active product selected. Make selection from the left side registry.
          </div>
        )}

        {/* Global Expiry Alert Ledger Tracker */}
        <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-red-500" />
                <span>Enterprise Batch Expiry Center</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Automated date tracking of perishable batches in real-time.</p>
            </div>

            {/* Quick alert selector buttons */}
            <div className="flex flex-wrap gap-1.5 bg-slate-100 p-0.5 rounded-xl text-[10px] font-black">
              {[
                { id: 'All', label: 'All' },
                { id: '30', label: '30 Days' },
                { id: '15', label: '15 Days' },
                { id: '7', label: '7 Days' },
                { id: 'Expired', label: 'Expired' }
              ].map(bt => (
                <button
                  key={bt.id}
                  onClick={() => setExpiryFilter(bt.id as any)}
                  className={`px-2 py-1 rounded-lg cursor-pointer ${
                    expiryFilter === bt.id 
                      ? 'bg-white text-slate-800 shadow-sm font-black' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {bt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden text-[11px]">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-mono text-[9px] font-bold uppercase border-b">
                  <th className="py-2 px-3">Product Item</th>
                  <th className="py-2 px-3">Batch Number</th>
                  <th className="py-2 px-3">Expiry Date</th>
                  <th className="py-2 px-3 text-right">Batch Qty</th>
                  <th className="py-2 px-3 text-center">Alert Status</th>
                  <th className="py-2 px-3 text-center w-12">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-600">
                {filteredBatches.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">
                      No tracked batches match the selected expiry threshold filter.
                    </td>
                  </tr>
                ) : (
                  filteredBatches.map(b => {
                    const days = getDaysDiff(b.expiryDate);
                    const status = getExpiryStatus(days);
                    const StatIcon = status.icon;

                    return (
                      <tr key={b.id} className="hover:bg-slate-50/40">
                        <td className="py-2.5 px-3">
                          <p className="font-extrabold text-slate-800">{b.productName}</p>
                          <p className="text-[9px] text-slate-400 font-mono">SKU: {b.sku}</p>
                        </td>
                        <td className="py-2.5 px-3 font-mono">{b.batchNumber}</td>
                        <td className="py-2.5 px-3 font-mono">{b.expiryDate}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-700">{b.qty}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${status.color}`}>
                            <StatIcon className="h-3 w-3" />
                            <span>{status.label}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            onClick={() => {
                              if (confirm('Delete batch registry?')) onDeleteBatch(b.id);
                            }}
                            className="text-red-500 hover:bg-red-50 p-1 rounded cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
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
