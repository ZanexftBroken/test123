/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  Printer, 
  Grid, 
  List, 
  Layers, 
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Plus,
  ArrowUpDown,
  Tag,
  DollarSign,
  Package,
  Barcode,
  QrCode,
  Sliders,
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';
import { Product, AppState } from '../types';

interface ProductCatalogProps {
  state: AppState;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onBulkDelete: (ids: string[]) => void;
  onBulkCategoryChange: (ids: string[], category: string) => void;
  onBulkPriceUpdate: (ids: string[], priceOffset: number, isPercent: boolean) => void;
  onBulkStockAdjustment: (ids: string[], adjustment: number) => void;
  onPrintLabels: (products: Product[], layout: string) => void;
}

export default function ProductCatalog({
  state,
  onEditProduct,
  onDeleteProduct,
  onBulkDelete,
  onBulkCategoryChange,
  onBulkPriceUpdate,
  onBulkStockAdjustment,
  onPrintLabels
}: ProductCatalogProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState<'All' | 'Low' | 'Out'>('All');
  const [brandFilter, setBrandFilter] = useState('All');
  
  // Layout views
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'compact' | 'image'>('list');
  
  // Sorting
  const [sortBy, setSortBy] = useState<keyof Product>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Bulk selection states
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBulkPanel, setShowBulkPanel] = useState(false);
  const [bulkCategory, setBulkCategory] = useState('Specialty Coffee');
  const [bulkPriceChange, setBulkPriceChange] = useState('');
  const [bulkPriceType, setBulkPriceType] = useState<'fixed' | 'percent'>('fixed');
  const [bulkStockChange, setBulkStockChange] = useState('');
  const [bulkPrintLayout, setBulkPrintLayout] = useState('Sticker');

  // --- Sorting helper ---
  const handleSort = (column: keyof Product) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const categories = ['All', ...Array.from(new Set(state.products.map(p => p.category)))];
  const brands = ['All', ...Array.from(new Set(state.products.map(p => p.brand || 'No Brand')))];

  // Process filters & search
  const processedProducts = state.products
    .filter(p => {
      const matchesSearch = 
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        p.barcode.includes(search) ||
        (p.brand && p.brand.toLowerCase().includes(search.toLowerCase())) ||
        (p.location && p.location.toLowerCase().includes(search.toLowerCase()));
        
      const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
      const matchesBrand = brandFilter === 'All' || (p.brand || 'No Brand') === brandFilter;
      
      let matchesStock = true;
      if (stockFilter === 'Low') {
        matchesStock = p.stock <= p.minStock && p.stock > 0;
      } else if (stockFilter === 'Out') {
        matchesStock = p.stock <= 0;
      }

      return matchesSearch && matchesCategory && matchesBrand && matchesStock;
    })
    .sort((a, b) => {
      let valA = a[sortBy] ?? '';
      let valB = b[sortBy] ?? '';

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = (valB as string).toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination calculations
  const totalPages = Math.ceil(processedProducts.length / rowsPerPage);
  const paginatedProducts = processedProducts.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(paginatedProducts.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(x => x !== id));
    }
  };

  const executeBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedIds.length} selected products?`)) {
      onBulkDelete(selectedIds);
      setSelectedIds([]);
    }
  };

  const executeBulkCategory = () => {
    onBulkCategoryChange(selectedIds, bulkCategory);
    setSelectedIds([]);
    alert(`Changed category for selected products to ${bulkCategory}.`);
  };

  const executeBulkPrice = () => {
    const amount = parseFloat(bulkPriceChange);
    if (isNaN(amount)) {
      alert('Enter a valid amount.');
      return;
    }
    onBulkPriceUpdate(selectedIds, amount, bulkPriceType === 'percent');
    setSelectedIds([]);
    setBulkPriceChange('');
    alert('Prices updated successfully.');
  };

  const executeBulkStock = () => {
    const qty = parseInt(bulkStockChange);
    if (isNaN(qty)) {
      alert('Enter a valid stock number.');
      return;
    }
    onBulkStockAdjustment(selectedIds, qty);
    setSelectedIds([]);
    setBulkStockChange('');
    alert('Stock adjusted successfully.');
  };

  const executeBulkPrint = () => {
    const targetProducts = state.products.filter(p => selectedIds.includes(p.id));
    onPrintLabels(targetProducts, bulkPrintLayout);
    alert(`Triggered print queue of ${selectedIds.length} barcode sticker templates (${bulkPrintLayout}).`);
  };

  return (
    <div className="space-y-4" id="product-catalog-root">
      {/* Search, filters & Layout selectors */}
      <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 justify-between items-center">
          
          {/* Fuzzy Search Bar */}
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute inset-y-0 left-3.5 h-4 w-4 text-slate-400 my-auto" />
            <input
              type="text"
              placeholder="Search by SKU, barcode, name, brand, location..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          {/* Quick Layout Mode Buttons */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-full lg:w-auto justify-center">
            {[
              { id: 'list', label: 'List', icon: List },
              { id: 'grid', label: 'Grid', icon: Grid },
              { id: 'compact', label: 'Compact', icon: Layers },
              { id: 'image', label: 'Images', icon: ImageIcon }
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setViewMode(m.id as any)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  viewMode === m.id 
                    ? 'bg-white text-slate-800 shadow-sm' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
                title={`${m.label} layout`}
              >
                <m.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dropdown filters row */}
        <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100">
          <div className="flex items-center gap-1.5 border border-slate-200 bg-slate-50/50 px-2.5 py-1 rounded-xl">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cat:</span>
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
              className="text-xs font-extrabold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
            >
              {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-1.5 border border-slate-200 bg-slate-50/50 px-2.5 py-1 rounded-xl">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Brand:</span>
            <select
              value={brandFilter}
              onChange={(e) => { setBrandFilter(e.target.value); setCurrentPage(1); }}
              className="text-xs font-extrabold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
            >
              {brands.map(b => <option key={b} value={b}>{b === 'All' ? 'All Brands' : b}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-1.5 border border-slate-200 bg-slate-50/50 px-2.5 py-1 rounded-xl">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Stocks:</span>
            <select
              value={stockFilter}
              onChange={(e) => { setStockFilter(e.target.value as any); setCurrentPage(1); }}
              className="text-xs font-extrabold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="All">All Levels</option>
              <option value="Low">Low Stock Warning</option>
              <option value="Out">Out of Stock</option>
            </select>
          </div>

          {selectedIds.length > 0 && (
            <button
              onClick={() => setShowBulkPanel(!showBulkPanel)}
              className="flex items-center gap-1 ml-auto text-xs bg-blue-50 text-blue-600 font-extrabold px-3 py-1 rounded-xl border border-blue-100 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Bulk Actions ({selectedIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Advanced Bulk Operations Controller Panel */}
      {showBulkPanel && selectedIds.length > 0 && (
        <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl shadow-xl animate-fadeIn border border-slate-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 space-y-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Bulk Category</span>
            <select
              value={bulkCategory}
              onChange={(e) => setBulkCategory(e.target.value)}
              className="w-full text-xs bg-slate-700 border border-slate-600 rounded-lg p-1.5 font-bold text-slate-100 focus:outline-none"
            >
              <option value="Specialty Coffee">Specialty Coffee</option>
              <option value="Artisanal Bakery">Artisanal Bakery</option>
              <option value="Luxury Accessories">Luxury Accessories</option>
              <option value="Tech & Lifestyle">Tech & Lifestyle</option>
            </select>
            <button 
              onClick={executeBulkCategory}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-extrabold py-1 rounded-lg"
            >
              Apply Category
            </button>
          </div>

          <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 space-y-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Bulk Pricing Adj</span>
            <div className="flex gap-1">
              <input
                type="number"
                placeholder="offset"
                value={bulkPriceChange}
                onChange={(e) => setBulkPriceChange(e.target.value)}
                className="w-2/3 text-xs bg-slate-700 border border-slate-600 rounded-lg p-1 font-bold text-slate-100 text-center"
              />
              <select
                value={bulkPriceType}
                onChange={(e) => setBulkPriceType(e.target.value as any)}
                className="w-1/3 text-xs bg-slate-700 border border-slate-600 rounded-lg p-1 font-bold text-slate-100"
              >
                <option value="fixed">$</option>
                <option value="percent">%</option>
              </select>
            </div>
            <button 
              onClick={executeBulkPrice}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-extrabold py-1 rounded-lg"
            >
              Apply Price Offset
            </button>
          </div>

          <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 space-y-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Bulk Stock Adjustment</span>
            <input
              type="number"
              placeholder="e.g. +50 or -10"
              value={bulkStockChange}
              onChange={(e) => setBulkStockChange(e.target.value)}
              className="w-full text-xs bg-slate-700 border border-slate-600 rounded-lg p-1 font-bold text-slate-100 text-center"
            />
            <button 
              onClick={executeBulkStock}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-extrabold py-1 rounded-lg"
            >
              Apply Stock Shift
            </button>
          </div>

          <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 space-y-1.5">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Bulk Print Barcodes</span>
            <select
              value={bulkPrintLayout}
              onChange={(e) => setBulkPrintLayout(e.target.value)}
              className="w-full text-xs bg-slate-700 border border-slate-600 rounded-lg p-1.5 font-bold text-slate-100 focus:outline-none"
            >
              <option value="58mm">58mm Receipt Label</option>
              <option value="80mm">80mm Receipt Label</option>
              <option value="Sticker">Sticker (Sticker Roll)</option>
              <option value="A4Sheet">A4 24-Label Sheet</option>
            </select>
            <button 
              onClick={executeBulkPrint}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-extrabold py-1 rounded-lg flex items-center justify-center gap-1"
            >
              <Printer className="h-3 w-3" />
              <span>Print Labels</span>
            </button>
          </div>

          <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 flex flex-col justify-center space-y-2">
            <button
              onClick={executeBulkDelete}
              className="w-full bg-red-600 hover:bg-red-700 text-white text-[10px] font-extrabold py-2 rounded-lg flex items-center justify-center gap-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Bulk Delete Items</span>
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 text-[10px] font-bold py-1.5 rounded-lg"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Main Display Grid / List / Compact / Image renderer */}
      <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
        
        {/* VIEW 1: Standard List View */}
        {viewMode === 'list' && (
          <div className="overflow-x-auto min-h-[400px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-150 sticky top-0 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 w-12 text-center">
                    <input 
                      type="checkbox" 
                      onChange={(e) => handleSelectAll(e.target.checked)} 
                      checked={paginatedProducts.length > 0 && selectedIds.length === paginatedProducts.length}
                      className="rounded text-blue-600 focus:ring-0 cursor-pointer h-4 w-4"
                    />
                  </th>
                  <th className="py-3 px-4 cursor-pointer" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-1">
                      <span>Product Description</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4 cursor-pointer" onClick={() => handleSort('sku')}>
                    <div className="flex items-center gap-1">
                      <span>SKU / Barcodes</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </th>
                  <th className="py-3 px-4 cursor-pointer" onClick={() => handleSort('category')}>
                    Category
                  </th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => handleSort('costPrice')}>
                    Cost COGS
                  </th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => handleSort('sellingPrice')}>
                    Retail Price
                  </th>
                  <th className="py-3 px-4 text-right cursor-pointer" onClick={() => handleSort('stock')}>
                    Qty Available
                  </th>
                  <th className="py-3 px-4 text-center">Type</th>
                  <th className="py-3 px-4 text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 font-semibold">
                      No matching products discovered in catalog.
                    </td>
                  </tr>
                ) : (
                  paginatedProducts.map(p => {
                    const isChecked = selectedIds.includes(p.id);
                    const isLowStock = p.stock <= p.minStock && p.stock > 0;
                    const isOutOfStock = p.stock <= 0;

                    return (
                      <tr 
                        key={p.id}
                        className={`hover:bg-slate-50 transition-colors ${isChecked ? 'bg-blue-50/15' : ''}`}
                      >
                        <td className="py-3 px-4 text-center">
                          <input 
                            type="checkbox" 
                            checked={isChecked}
                            onChange={(e) => handleSelectRow(p.id, e.target.checked)}
                            className="rounded text-blue-600 focus:ring-0 cursor-pointer h-4 w-4"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img src={p.image} alt="" className="h-9 w-9 rounded-xl object-cover bg-slate-50 border border-slate-100 shrink-0" referrerPolicy="no-referrer" />
                            <div>
                              <p className="font-extrabold text-slate-700 max-w-[220px] truncate">{p.name}</p>
                              {p.brand && <p className="text-[10px] text-slate-400 font-bold">Brand: {p.brand}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px]">
                          <p className="font-bold text-slate-600">{p.sku}</p>
                          <div className="flex items-center gap-1.5 text-slate-400 mt-0.5">
                            <Barcode className="h-3 w-3" />
                            <span>{p.barcode}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-0.5 text-[9px] font-extrabold bg-slate-100 rounded text-slate-500 uppercase font-mono">
                            {p.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-500">
                          ${p.costPrice.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-extrabold text-slate-700">
                          ${p.sellingPrice.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex flex-col items-end">
                            <span className={`font-black font-mono ${
                              isOutOfStock ? 'text-red-500 bg-red-50 px-1.5 py-0.5 rounded border border-red-100' :
                              isLowStock ? 'text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100 animate-pulse' :
                              'text-slate-700 font-bold'
                            }`}>
                              {p.stock} <span className="text-[9px] font-normal text-slate-400">{p.unit}</span>
                            </span>
                            {isLowStock && <span className="text-[8px] font-bold text-amber-500 mt-0.5">Reorder Alert</span>}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-blue-50 text-blue-600 uppercase">
                            {p.productType || 'Simple'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button 
                              onClick={() => onEditProduct(p)}
                              className="p-1 text-slate-500 hover:bg-slate-100 hover:text-blue-600 rounded transition-colors cursor-pointer"
                              title="Edit product"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => {
                                if (confirm(`Delete ${p.name}?`)) onDeleteProduct(p.id);
                              }}
                              className="p-1 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded transition-colors cursor-pointer"
                              title="Delete product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW 2: Rich Grid Layout */}
        {viewMode === 'grid' && (
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 min-h-[400px]">
            {paginatedProducts.length === 0 ? (
              <div className="col-span-full flex items-center justify-center text-slate-400 py-12">
                No matching product registries.
              </div>
            ) : (
              paginatedProducts.map(p => {
                const isChecked = selectedIds.includes(p.id);
                const isLowStock = p.stock <= p.minStock && p.stock > 0;
                const isOutOfStock = p.stock <= 0;

                return (
                  <div
                    key={p.id}
                    className={`border rounded-2xl overflow-hidden p-3.5 space-y-3.5 transition-all relative ${
                      isChecked 
                        ? 'border-blue-500 bg-blue-50/10 shadow-md' 
                        : 'border-slate-200 bg-white hover:shadow-md'
                    }`}
                  >
                    {/* Checkbox badge overlay */}
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => handleSelectRow(p.id, e.target.checked)}
                      className="absolute top-3 left-3 rounded text-blue-600 focus:ring-0 cursor-pointer h-4 w-4 z-10"
                    />

                    {/* Stock Alert Warning indicator */}
                    {(isLowStock || isOutOfStock) && (
                      <span className={`absolute top-3 right-3 px-2 py-0.5 text-[8px] font-black rounded-full uppercase tracking-wider flex items-center gap-1 border ${
                        isOutOfStock 
                          ? 'bg-red-100 text-red-600 border-red-200' 
                          : 'bg-amber-100 text-amber-600 border-amber-200'
                      }`}>
                        <AlertTriangle className="h-2.5 w-2.5" />
                        <span>{isOutOfStock ? 'OUT' : 'LOW'}</span>
                      </span>
                    )}

                    {/* Product Image and Barcode auto-render */}
                    <div className="flex gap-3">
                      <img src={p.image} alt="" className="h-16 w-16 rounded-xl object-cover bg-slate-50 border border-slate-100 shrink-0" referrerPolicy="no-referrer" />
                      <div className="space-y-1">
                        <span className="text-[8px] font-black bg-slate-100 rounded text-slate-400 font-mono px-1.5 py-0.5 uppercase">
                          {p.category}
                        </span>
                        <h4 className="font-extrabold text-slate-800 text-xs line-clamp-2 leading-tight">{p.name}</h4>
                        <p className="text-[10px] text-slate-400 font-mono">{p.sku}</p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-2.5 flex justify-between items-center text-xs">
                      <div>
                        <p className="text-[9px] text-slate-400 font-semibold">Retail Price</p>
                        <p className="font-black text-slate-800 font-mono">${p.sellingPrice.toFixed(2)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-slate-400 font-semibold">Stock Qty</p>
                        <p className={`font-bold font-mono ${isOutOfStock ? 'text-red-500' : isLowStock ? 'text-amber-500' : 'text-slate-600'}`}>
                          {p.stock} <span className="text-[9px] font-normal text-slate-400">{p.unit}</span>
                        </p>
                      </div>
                    </div>

                    {/* Mock automatically generated barcode scan graphic representation */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block">Bar Label</span>
                        <p className="text-[9px] font-mono font-extrabold text-slate-500">{p.barcode}</p>
                      </div>
                      <div className="h-6 flex items-center gap-[1px] bg-white border border-slate-200 px-1.5 py-1 rounded">
                        {[1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3].map((w, idx) => (
                          <div key={idx} className="bg-slate-800 h-full" style={{ width: `${w}px` }}></div>
                        ))}
                      </div>
                    </div>

                    {/* Footer operations */}
                    <div className="flex gap-2 border-t border-slate-100 pt-2 justify-end">
                      <button
                        onClick={() => onEditProduct(p)}
                        className="flex-1 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete ${p.name}?`)) onDeleteProduct(p.id);
                        }}
                        className="py-1.5 px-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg border border-red-100 cursor-pointer"
                        title="Delete product"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* VIEW 3: Compact Scanning layout */}
        {viewMode === 'compact' && (
          <div className="overflow-x-auto min-h-[400px]">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-150 uppercase tracking-wider text-[9px]">
                  <th className="py-1.5 px-3 w-10 text-center">
                    <input 
                      type="checkbox" 
                      onChange={(e) => handleSelectAll(e.target.checked)} 
                      checked={paginatedProducts.length > 0 && selectedIds.length === paginatedProducts.length}
                      className="rounded text-blue-600 focus:ring-0 cursor-pointer h-3.5 w-3.5"
                    />
                  </th>
                  <th className="py-1.5 px-3">Item Name</th>
                  <th className="py-1.5 px-3">SKU</th>
                  <th className="py-1.5 px-3">Barcode</th>
                  <th className="py-1.5 px-3">Category</th>
                  <th className="py-1.5 px-3 text-right">Cost</th>
                  <th className="py-1.5 px-3 text-right">Retail</th>
                  <th className="py-1.5 px-3 text-right">Stock</th>
                  <th className="py-1.5 px-3 text-center">Location</th>
                  <th className="py-1.5 px-3 text-center w-16">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {paginatedProducts.map(p => {
                  const isChecked = selectedIds.includes(p.id);
                  const isLow = p.stock <= p.minStock && p.stock > 0;
                  const isOut = p.stock <= 0;

                  return (
                    <tr key={p.id} className={`hover:bg-slate-50 ${isChecked ? 'bg-blue-50/10' : ''}`}>
                      <td className="py-1.5 px-3 text-center">
                        <input 
                          type="checkbox" 
                          checked={isChecked}
                          onChange={(e) => handleSelectRow(p.id, e.target.checked)}
                          className="rounded text-blue-600 focus:ring-0 cursor-pointer h-3.5 w-3.5"
                        />
                      </td>
                      <td className="py-1.5 px-3 font-sans font-bold text-slate-700 truncate max-w-[180px]">{p.name}</td>
                      <td className="py-1.5 px-3 text-slate-600 font-bold">{p.sku}</td>
                      <td className="py-1.5 px-3 text-slate-400">{p.barcode}</td>
                      <td className="py-1.5 px-3 font-sans">{p.category}</td>
                      <td className="py-1.5 px-3 text-right text-slate-500">${p.costPrice.toFixed(2)}</td>
                      <td className="py-1.5 px-3 text-right text-slate-800 font-bold">${p.sellingPrice.toFixed(2)}</td>
                      <td className="py-1.5 px-3 text-right">
                        <span className={`font-bold px-1.5 py-0.5 rounded ${
                          isOut ? 'text-red-600 bg-red-50' : isLow ? 'text-amber-600 bg-amber-50' : 'text-slate-700'
                        }`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="py-1.5 px-3 text-center font-sans font-semibold text-slate-500">{p.location || '-'}</td>
                      <td className="py-1.5 px-3 text-center">
                        <button onClick={() => onEditProduct(p)} className="p-0.5 hover:bg-slate-100 rounded text-blue-600 cursor-pointer">
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW 4: Thumbnail Image heavy display */}
        {viewMode === 'image' && (
          <div className="p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 min-h-[400px]">
            {paginatedProducts.map(p => {
              const isChecked = selectedIds.includes(p.id);
              const isLow = p.stock <= p.minStock && p.stock > 0;
              const isOut = p.stock <= 0;

              return (
                <div
                  key={p.id}
                  onClick={() => handleSelectRow(p.id, !isChecked)}
                  className={`group relative aspect-square rounded-xl overflow-hidden border cursor-pointer select-none transition-all shadow-sm ${
                    isChecked 
                      ? 'border-blue-600 ring-2 ring-blue-500/20' 
                      : 'border-slate-200 hover:scale-[1.02]'
                  }`}
                >
                  <img src={p.image} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-all" referrerPolicy="no-referrer" />
                  
                  {/* Floating labels overlay */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent p-2 space-y-0.5 text-white">
                    <p className="font-extrabold text-[10px] truncate leading-tight">{p.name}</p>
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span>${p.sellingPrice.toFixed(2)}</span>
                      <span className={`font-black ${isOut ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-emerald-400'}`}>
                        Qty {p.stock}
                      </span>
                    </div>
                  </div>

                  {/* Top-left selector bubble */}
                  <div className="absolute top-2 left-2 z-10 flex gap-1">
                    <input 
                      type="checkbox" 
                      checked={isChecked}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleSelectRow(p.id, e.target.checked);
                      }}
                      className="rounded text-blue-600 focus:ring-0 cursor-pointer h-4 w-4"
                    />
                    <span className="bg-slate-900/60 backdrop-blur-md text-white font-mono font-bold text-[8px] px-1.5 py-0.5 rounded">
                      {p.sku.split('-').pop()}
                    </span>
                  </div>

                  {/* Edit button hover trigger */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditProduct(p);
                    }}
                    className="absolute top-2 right-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow"
                  >
                    <Edit3 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination desk controls */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400 font-medium">
            Showing <span className="font-bold text-slate-600">{paginatedProducts.length}</span> of <span className="font-bold text-slate-600">{processedProducts.length}</span> matching entries
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-medium">Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value));
                  setCurrentPage(1);
                }}
                className="font-bold text-slate-600 border border-slate-200 bg-white rounded-lg px-2 py-1 focus:outline-none"
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
            </div>

            <div className="flex gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className={`p-1.5 rounded-lg border transition-all ${
                  currentPage === 1
                    ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-bold text-slate-700 self-center px-1 font-mono">
                {currentPage} / {Math.max(1, totalPages)}
              </span>
              <button
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage(currentPage + 1)}
                className={`p-1.5 rounded-lg border transition-all ${
                  currentPage === totalPages || totalPages === 0
                    ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
