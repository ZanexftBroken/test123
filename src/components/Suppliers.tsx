/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Truck, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  X, 
  FilePlus2, 
  CheckSquare, 
  PackageCheck,
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { AppState, Supplier, SupplierOrder, Product } from '../types';

interface SuppliersProps {
  state: AppState;
  onSaveSupplier: (supplier: Supplier) => void;
  onDeleteSupplier: (id: string) => void;
  onSaveSupplierOrder: (so: SupplierOrder) => void;
}

export default function Suppliers({ state, onSaveSupplier, onDeleteSupplier, onSaveSupplierOrder }: SuppliersProps) {
  const [search, setSearch] = useState('');
  
  // Modals & drawers
  const [showSupplierDrawer, setShowSupplierDrawer] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  const [showPoDrawer, setShowPoDrawer] = useState(false);
  
  // Supplier Form
  const [formName, setFormName] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formAddress, setFormAddress] = useState('');

  // PO Form
  const [poSupplierId, setPoSupplierId] = useState('');
  const [poItems, setPoItems] = useState<{ productId: string, productName: string, costPrice: number, qty: number }[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedProductQty, setSelectedProductQty] = useState(50);

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCompany.trim()) {
      alert('Supplier Name and Company Name are required.');
      return;
    }

    const payload: Supplier = {
      id: editingSupplier ? editingSupplier.id : `supp-${Date.now()}`,
      name: formName,
      contactPerson: formContact,
      phone: formPhone,
      email: formEmail,
      companyName: formCompany,
      address: formAddress,
      outstandingBalance: editingSupplier ? editingSupplier.outstandingBalance : 0,
      createdAt: editingSupplier ? editingSupplier.createdAt : new Date().toISOString()
    };

    onSaveSupplier(payload);
    setShowSupplierDrawer(false);
  };

  const handleAddPoItem = () => {
    if (!selectedProductId) return;
    const prod = state.products.find(p => p.id === selectedProductId);
    if (!prod) return;

    const existingIdx = poItems.findIndex(i => i.productId === prod.id);
    if (existingIdx !== -1) {
      const updated = [...poItems];
      updated[existingIdx].qty += selectedProductQty;
      setPoItems(updated);
    } else {
      setPoItems([...poItems, {
        productId: prod.id,
        productName: prod.name,
        costPrice: prod.costPrice,
        qty: selectedProductQty
      }]);
    }
    
    setSelectedProductId('');
    setSelectedProductQty(50);
  };

  const handleSavePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!poSupplierId) {
      alert('Please select a Supplier for this Procurement Order.');
      return;
    }
    if (poItems.length === 0) {
      alert('Please add at least one line item to procurement order.');
      return;
    }

    const supplier = state.suppliers.find(s => s.id === poSupplierId);
    if (!supplier) return;

    const totalAmount = poItems.reduce((acc, i) => acc + (i.costPrice * i.qty), 0);

    const newPO: SupplierOrder = {
      id: `so-${Date.now()}`,
      supplierId: supplier.id,
      supplierName: supplier.name,
      items: poItems,
      status: 'Pending', // Initial state
      totalAmount,
      date: new Date().toISOString().split('T')[0]
    };

    onSaveSupplierOrder(newPO);
    setPoItems([]);
    setPoSupplierId('');
    setShowPoDrawer(false);
  };

  const handleReceivePO = (po: SupplierOrder) => {
    if (confirm(`Confirm receipt of Purchase Order ${po.id}? This will immediately replenish product inventory levels and update outstanding trade balances.`)) {
      const updatedPO: SupplierOrder = {
        ...po,
        status: 'Received'
      };
      onSaveSupplierOrder(updatedPO);
    }
  };

  const filteredSuppliers = state.suppliers.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.companyName.toLowerCase().includes(search.toLowerCase()) ||
    s.contactPerson.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 animate-fadeIn" id="suppliers-tab">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            Procurement & Supply Chains <span className="text-xs bg-slate-100 text-slate-500 font-mono font-bold px-2.5 py-0.5 rounded-full">{state.suppliers.length} Partners</span>
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Manage vendor databases, track procurement liabilities, and issue stock replenish Purchase Orders.</p>
        </div>

        <div className="flex gap-2.5">
          <button 
            onClick={() => {
              setPoItems([]);
              setPoSupplierId('');
              setShowPoDrawer(true);
            }}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl transition-all cursor-pointer shadow shadow-slate-900/10 active:translate-y-0.5"
          >
            <FilePlus2 className="h-4.5 w-4.5 text-blue-400" />
            <span>Generate Purchase Order</span>
          </button>
          <button 
            onClick={() => {
              setEditingSupplier(null);
              setFormName('');
              setFormContact('');
              setFormPhone('');
              setFormEmail('');
              setFormCompany('');
              setFormAddress('');
              setShowSupplierDrawer(true);
            }}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/10 transition-all cursor-pointer active:translate-y-0.5"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Add Supplier Partner</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Suppliers List (Left) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-sm flex items-center justify-between">
            <div className="relative w-full">
              <Search className="absolute inset-y-0 left-3.5 h-4.5 w-4.5 text-slate-400 my-auto" />
              <input
                type="text"
                placeholder="Search raw material vendors, freight lines..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs font-semibold text-slate-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-150 uppercase tracking-wider text-[9px]">
                  <th className="py-3 px-4">Supplier / Firm</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4 text-right">Outstanding Balance</th>
                  <th className="py-3 px-4 text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSuppliers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 font-medium">
                      No matching vendors logged in database.
                    </td>
                  </tr>
                ) : (
                  filteredSuppliers.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-extrabold text-slate-700">{s.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">{s.companyName}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-600">{s.contactPerson || 'N/A'}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{s.phone} | {s.email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-medium truncate max-w-[150px]">
                        {s.address || 'Local Pick-up'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-black text-slate-700">
                        ${s.outstandingBalance.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setEditingSupplier(s);
                              setFormName(s.name);
                              setFormContact(s.contactPerson);
                              setFormPhone(s.phone);
                              setFormEmail(s.email);
                              setFormCompany(s.companyName);
                              setFormAddress(s.address);
                              setShowSupplierDrawer(true);
                            }}
                            className="p-1 text-slate-500 hover:bg-slate-100 hover:text-blue-600 rounded cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete supplier ${s.name}?`)) {
                                onDeleteSupplier(s.id);
                              }
                            }}
                            className="p-1 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* PO Ledger (Right) */}
        <div className="space-y-4">
          <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-xl border border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Procurement Ledger Streams</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Active Purchase Order tracking logs</p>
          </div>

          <div className="space-y-3">
            {state.supplierOrders.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400 bg-white border border-slate-150 rounded-2xl p-4">No replenishment records registered.</p>
            ) : (
              state.supplierOrders.map((po) => (
                <div key={po.id} className="bg-white border border-slate-150 rounded-2xl p-4 shadow-sm space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">{po.id}</span>
                      <h4 className="text-xs font-extrabold text-slate-700 mt-0.5">{po.supplierName}</h4>
                    </div>
                    <span className={`px-2 py-0.5 text-[8px] font-extrabold rounded-md uppercase tracking-wider ${
                      po.status === 'Received'
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        : 'bg-amber-50 text-amber-600 border border-amber-100 animate-pulse'
                    }`}>
                      {po.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px] font-medium text-slate-500">
                    {po.items.map((it, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{it.qty}x {it.productName}</span>
                        <span className="font-mono text-slate-700">${(it.costPrice * it.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-100 pt-2 text-xs">
                    <span className="font-bold text-slate-400 font-mono">Date: {po.date}</span>
                    <span className="font-extrabold text-slate-800 font-mono">Total PO: ${po.totalAmount.toFixed(2)}</span>
                  </div>

                  {po.status === 'Pending' && (
                    <button
                      onClick={() => handleReceivePO(po)}
                      className="w-full bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-600 py-1.5 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <PackageCheck className="h-4 w-4" />
                      <span>Confirm Stock Receipt</span>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Supplier Register Drawer */}
      {showSupplierDrawer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-end z-50 animate-fadeIn">
          <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col justify-between border-l border-slate-200">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-none">
                  {editingSupplier ? 'EDIT SUPPLIER REGISTRY' : 'CREATE SUPPLIER REGISTRY'}
                </h3>
                <span className="text-[10px] text-slate-400 font-mono mt-1 inline-block">Supply Chain Partners</span>
              </div>
              <button 
                onClick={() => setShowSupplierDrawer(false)}
                className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSupplier} className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Vendor Firm Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Vendor Firm Name *</label>
                <input
                  type="text"
                  required
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  placeholder="e.g. Pyin Oo Lwin Highland Farms"
                  className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Point of Contact */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Personal contact representative *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. U Kyaw Myint"
                  className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Phone & email */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Contact Phone *</label>
                  <input
                    type="text"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+95 9..."
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Contact Email</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="rep@vendor.com"
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none"
                  />
                </div>
              </div>

              {/* Physical Address */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Warehouse / Billing Address</label>
                <textarea
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Enter physical warehouse delivery details..."
                  rows={3}
                  className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500"
                />
              </div>
            </form>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex gap-3">
              <button
                type="button"
                onClick={() => setShowSupplierDrawer(false)}
                className="flex-1 bg-white border border-slate-250 hover:bg-slate-50 text-slate-600 py-2.5 rounded-xl font-bold text-xs text-center cursor-pointer active:translate-y-0.5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSupplier}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-bold text-xs text-center cursor-pointer shadow-lg active:translate-y-0.5"
              >
                Save Supplier Partner
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Order Generator Drawer */}
      {showPoDrawer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-end z-50 animate-fadeIn">
          <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col justify-between border-l border-slate-200">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-none">
                  Procurement Purchase Order
                </h3>
                <span className="text-[10px] text-slate-400 font-mono mt-1 inline-block font-mono">STOCK REPLENISHMENT</span>
              </div>
              <button 
                onClick={() => setShowPoDrawer(false)}
                className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSavePO} className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Select Supplier */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Target Supplier Partner *</label>
                <select
                  required
                  value={poSupplierId}
                  onChange={(e) => setPoSupplierId(e.target.value)}
                  className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select Supplier...</option>
                  {state.suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.companyName})</option>
                  ))}
                </select>
              </div>

              {/* Add replenishment line items */}
              <div className="border border-slate-200 p-4 rounded-2xl bg-slate-50/35 space-y-3">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">ADD PROCUREMENT LINE</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 text-xs font-semibold text-slate-700 focus:outline-none"
                  >
                    <option value="">Select Catalog Product...</option>
                    {state.products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (Cost: ${p.costPrice.toFixed(2)})</option>
                    ))}
                  </select>

                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="1"
                      value={selectedProductQty || ''}
                      placeholder="Qty"
                      onChange={(e) => setSelectedProductQty(Math.max(1, parseInt(e.target.value) || 0))}
                      className="w-24 bg-white border border-slate-200 rounded-xl text-center text-xs font-bold text-slate-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddPoItem}
                      className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-1.5 rounded-xl cursor-pointer"
                    >
                      Add Line
                    </button>
                  </div>
                </div>
              </div>

              {/* Added items review */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">PROCUREMENT LINE ITEMS REVIEW</span>
                {poItems.length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-400 bg-slate-50 border border-slate-200 border-dashed rounded-xl">No procurement lines added yet.</p>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-white">
                    {poItems.map((item, index) => (
                      <div key={index} className="flex justify-between items-center text-xs text-slate-700 font-semibold border-b border-slate-100 last:border-0 pb-2 last:pb-0">
                        <div>
                          <p>{item.productName}</p>
                          <p className="text-[10px] text-slate-400 font-normal">Qty: {item.qty} | Cost: ${item.costPrice.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-800">${(item.costPrice * item.qty).toFixed(2)}</span>
                          <button
                            type="button"
                            onClick={() => setPoItems(poItems.filter((_, idx) => idx !== index))}
                            className="p-1 text-slate-400 hover:text-red-600 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </form>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center gap-4">
              <span className="text-xs font-black text-slate-600">
                PO Total: <span className="font-mono text-blue-600 text-base">${poItems.reduce((acc, i) => acc + (i.costPrice * i.qty), 0).toFixed(2)}</span>
              </span>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPoDrawer(false)}
                  className="bg-white border border-slate-250 hover:bg-slate-50 text-slate-600 px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePO}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl font-bold text-xs cursor-pointer shadow-lg shadow-blue-600/10"
                >
                  Dispatch PO
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
