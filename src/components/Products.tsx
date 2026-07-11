/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Trash2, 
  Edit3, 
  MoreVertical, 
  ChevronDown, 
  Upload, 
  X, 
  AlertTriangle, 
  Sparkles,
  Barcode,
  Image as ImageIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Package,
  Layers,
  Building2,
  SlidersHorizontal,
  FileText,
  UploadCloud,
  CheckCircle2
} from 'lucide-react';
import { AppState, Product, ProductBatch, Warehouse, StockTransfer, StockAdjustment } from '../types';
import { swiftDB } from '../lib/db';

// Modular child sub-tabs
import ProductCatalog from './ProductCatalog';
import ProductVariantsSerials from './ProductVariantsSerials';
import WarehouseTransfers from './WarehouseTransfers';
import StockLogAdjustments from './StockLogAdjustments';
import PurchasingSupplierDesk from './PurchasingSupplierDesk';
import DataDesk from './DataDesk';

interface ProductsProps {
  state: AppState;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export default function Products({ state, onSaveProduct, onDeleteProduct }: ProductsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'variants' | 'warehouses' | 'adjustments' | 'purchasing' | 'data'>('catalog');

  // Modals & drawers
  const [showDrawer, setShowDrawer] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Image uploader local states
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedImageBase64, setUploadedImageBase64] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<boolean>(false);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formBarcode, setFormBarcode] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formCost, setFormCost] = useState(0);
  const [formSelling, setFormSelling] = useState(0);
  const [formStock, setFormStock] = useState(0);
  const [formMinStock, setFormMinStock] = useState(5);
  const [formUnit, setFormUnit] = useState('Pcs');
  const [formActive, setFormActive] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Form & Drawer Workflows ---
  const openCreateDrawer = () => {
    setEditingProduct(null);
    setFormName('');
    // Auto-generate high-quality SKU and Barcode
    const rndNo = Math.floor(100000 + Math.random() * 900000);
    setFormSku(`STK-ENT-${rndNo}`);
    setFormBarcode(`880${rndNo}001`);
    setFormDesc('');
    setFormCategory('Specialty Coffee');
    setFormCost(0);
    setFormSelling(0);
    setFormStock(50);
    setFormMinStock(10);
    setFormUnit('Pcs');
    setFormActive(true);
    setUploadedImageBase64('');
    setUploadProgress(0);
    setOfflineQueue(false);
    setShowDrawer(true);
  };

  const openEditDrawer = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormSku(product.sku);
    setFormBarcode(product.barcode);
    setFormDesc(product.description || '');
    setFormCategory(product.category);
    setFormCost(product.costPrice);
    setFormSelling(product.sellingPrice);
    setFormStock(product.stock);
    setFormMinStock(product.minStock);
    setFormUnit(product.unit || 'Pcs');
    setFormActive(product.active);
    setUploadedImageBase64(product.image);
    setUploadProgress(100);
    setOfflineQueue(false);
    setShowDrawer(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formSku.trim()) {
      alert('Please fill in Product Name and SKU fields.');
      return;
    }

    const payload: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      name: formName,
      sku: formSku,
      barcode: formBarcode,
      description: formDesc,
      category: formCategory,
      costPrice: parseFloat(formCost as any) || 0,
      sellingPrice: parseFloat(formSelling as any) || 0,
      stock: parseInt(formStock as any) || 0,
      minStock: parseInt(formMinStock as any) || 0,
      image: uploadedImageBase64 || `https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=200&auto=format&fit=crop`,
      unit: formUnit,
      active: formActive,
      createdAt: editingProduct ? editingProduct.createdAt : new Date().toISOString()
    };

    onSaveProduct(payload);
    setShowDrawer(false);
  };

  // --- Image compression & sizing helper ---
  const compressAndProcessFile = (file: File) => {
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(15);

    const isOffline = !navigator.onLine;
    if (isOffline) {
      setOfflineQueue(true);
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 180;
        const MAX_HEIGHT = 180;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setUploadedImageBase64(dataUrl);
          setUploadProgress(100);
          setIsUploading(false);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      compressAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      compressAndProcessFile(e.target.files[0]);
    }
  };

  // --- Bulk helper handlers mapping directly to SwiftDatabase singleton ---
  const handleBulkDelete = (ids: string[]) => {
    ids.forEach(id => onDeleteProduct(id));
  };

  const handleBulkCategoryChange = (ids: string[], category: string) => {
    ids.forEach(id => {
      const prod = state.products.find(p => p.id === id);
      if (prod) {
        onSaveProduct({ ...prod, category });
      }
    });
  };

  const handleBulkPriceUpdate = (ids: string[], offset: number, isPercent: boolean) => {
    ids.forEach(id => {
      const prod = state.products.find(p => p.id === id);
      if (prod) {
        let newPrice = prod.sellingPrice;
        if (isPercent) {
          newPrice = Math.max(0, prod.sellingPrice * (1 + offset / 100));
        } else {
          newPrice = Math.max(0, prod.sellingPrice + offset);
        }
        onSaveProduct({ ...prod, sellingPrice: parseFloat(newPrice.toFixed(2)) });
      }
    });
  };

  const handleBulkStockAdjustment = (ids: string[], adjustment: number) => {
    ids.forEach(id => {
      const prod = state.products.find(p => p.id === id);
      if (prod) {
        swiftDB.saveStockAdjustment({
          id: `adj-bulk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: id,
          productName: prod.name,
          sku: prod.sku,
          warehouseId: 'wh-1',
          warehouseName: 'Distribution Hub',
          qtyChange: adjustment,
          type: 'Correction',
          reason: 'Bulk Correction (Triggered via Catalog Bulk Adjustment Screen)',
          employeeName: state.currentEmployee?.name || 'Administrator',
          createdAt: new Date().toISOString()
        });
      }
    });
  };

  const handleImportProducts = (products: Product[]) => {
    products.forEach(p => onSaveProduct(p));
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-50" id="products-desk-viewport">
      
      {/* Sub-navigation Enterprise Tab Bar */}
      <div className="bg-white border-b border-slate-150 px-6 py-3 shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-2 rounded-xl">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-none">Swift POS Inventory</h2>
            <p className="text-[10px] text-slate-400 font-bold mt-1">Catalog, Warehouses, Logistics, Purchasing & Data Desk</p>
          </div>
        </div>

        {/* Tab Selector Buttons */}
        <div className="flex flex-wrap gap-1 bg-slate-100 p-0.5 rounded-xl text-[11px] font-black w-full md:w-auto">
          {[
            { id: 'catalog' as const, label: 'Catalog', icon: Package },
            { id: 'variants' as const, label: 'Variants & Serials', icon: Layers },
            { id: 'warehouses' as const, label: 'Warehouses', icon: Building2 },
            { id: 'adjustments' as const, label: 'Stock Movements', icon: SlidersHorizontal },
            { id: 'purchasing' as const, label: 'Purchasing Desk', icon: FileText },
            { id: 'data' as const, label: 'Data Desk', icon: UploadCloud }
          ].map(tab => {
            const isActive = activeSubTab === tab.id;
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg cursor-pointer transition-all ${
                  isActive 
                    ? 'bg-white text-slate-800 shadow-sm font-black' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <TabIcon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Floating Add Item Trigger */}
        {activeSubTab === 'catalog' && (
          <button
            onClick={openCreateDrawer}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg shadow-blue-600/10 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create Registry Item</span>
          </button>
        )}
      </div>

      {/* Main Viewport Workspace area */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeSubTab === 'catalog' && (
          <ProductCatalog
            state={state}
            onEditProduct={openEditDrawer}
            onDeleteProduct={onDeleteProduct}
            onBulkDelete={handleBulkDelete}
            onBulkCategoryChange={handleBulkCategoryChange}
            onBulkPriceUpdate={handleBulkPriceUpdate}
            onBulkStockAdjustment={handleBulkStockAdjustment}
            onPrintLabels={(prods, lay) => alert(`Queueing ${prods.length} barcode labels using layout ${lay}.`)}
          />
        )}

        {activeSubTab === 'variants' && (
          <ProductVariantsSerials
            state={state}
            onSaveProduct={onSaveProduct}
            onSaveBatch={(b) => swiftDB.saveProductBatch(b)}
            onDeleteBatch={(id) => swiftDB.deleteProductBatch(id)}
          />
        )}

        {activeSubTab === 'warehouses' && (
          <WarehouseTransfers
            state={state}
            onSaveWarehouse={(wh) => swiftDB.saveWarehouse(wh)}
            onDeleteWarehouse={(id) => swiftDB.deleteWarehouse(id)}
            onSaveStockTransfer={(st) => swiftDB.saveStockTransfer(st)}
          />
        )}

        {activeSubTab === 'adjustments' && (
          <StockLogAdjustments
            state={state}
            onSaveStockAdjustment={(adj) => swiftDB.saveStockAdjustment(adj)}
          />
        )}

        {activeSubTab === 'purchasing' && (
          <PurchasingSupplierDesk
            state={state}
            onSaveSupplierOrder={(so) => swiftDB.saveSupplierOrder(so)}
            onSaveProduct={onSaveProduct}
          />
        )}

        {activeSubTab === 'data' && (
          <DataDesk
            state={state}
            onImportProducts={handleImportProducts}
          />
        )}
      </div>

      {/* Persistence/Offline Sync Indicator footer bar */}
      <div className="bg-white border-t border-slate-150 py-1.5 px-6 shrink-0 flex justify-between items-center text-[9px] font-bold text-slate-400">
        <span>SWIFT POS LOGISTICS CLOUD STACK v4.0 (ACTIVE SHIFT REGISTER CONTEXT)</span>
        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-500 border border-emerald-100 rounded-full px-2 py-0.5 font-mono">
          <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full"></span>
          <span>FULLY OPTIMIZED STORAGE ENGINE ACTIVE</span>
        </div>
      </div>

      {/* PERSISTENT BEAUTIFUL FORM DRAWER FOR CREATING AND EDITING PRODUCTS */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex justify-end" id="create-product-drawer">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between animate-slideLeft border-l border-slate-200">
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  {editingProduct ? 'Edit Registry Item' : 'New Registry Item'}
                </h3>
                <p className="text-[10px] text-slate-400 font-bold">Configure product, metadata and financial values.</p>
              </div>
              <button
                onClick={() => setShowDrawer(false)}
                className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Drawer Body Scroll */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-4">
              
              {/* Product Image Drop uploader area */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Product Photo</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                    isDragging 
                      ? 'border-blue-500 bg-blue-50' 
                      : uploadedImageBase64 
                      ? 'border-slate-200 bg-slate-50/50' 
                      : 'border-slate-250 bg-slate-50 hover:bg-slate-100'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploadedImageBase64 ? (
                    <div className="relative group shrink-0">
                      <img 
                        src={uploadedImageBase64} 
                        alt="Preview" 
                        className="h-20 w-20 rounded-xl object-cover bg-white border border-slate-200" 
                      />
                      <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Upload className="h-4 w-4 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="h-8 w-8 bg-white text-slate-400 border rounded-xl flex items-center justify-center shadow-sm">
                      <ImageIcon className="h-4 w-4" />
                    </div>
                  )}

                  <div className="space-y-0.5 text-slate-500 text-[10px]">
                    <p className="font-extrabold text-slate-700">Drag or Click to upload</p>
                    <p className="font-medium text-slate-400">JPG, PNG (Max 1MB, compressed automatically)</p>
                  </div>

                  {isUploading && (
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                      <div className="bg-blue-600 h-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                  )}

                  {offlineQueue && (
                    <span className="text-[8px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100 uppercase tracking-wider">
                      Offline Mode: Cached Base64
                    </span>
                  )}
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              {/* Product Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Product Description Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Panama Geisha Filter Cup"
                  className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>

              {/* SKU & Barcode */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">SKU Code *</label>
                  <input
                    type="text"
                    required
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Barcode Label</label>
                  <input
                    type="text"
                    value={formBarcode}
                    onChange={(e) => setFormBarcode(e.target.value)}
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Category & Unit */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Specialty Coffee">Specialty Coffee</option>
                    <option value="Artisanal Bakery">Artisanal Bakery</option>
                    <option value="Luxury Accessories">Luxury Accessories</option>
                    <option value="Tech & Lifestyle">Tech & Lifestyle</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Inventory Unit</label>
                  <input
                    type="text"
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder="e.g. Pcs, Cup, Box"
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Financial values */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cost Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formCost || ''}
                    onChange={(e) => setFormCost(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Retail Selling Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formSelling || ''}
                    onChange={(e) => setFormSelling(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Financial Margin Check */}
              {formSelling > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs flex justify-between items-center">
                  <span className="font-semibold text-slate-500">Margin Breakdown:</span>
                  <span className={`font-black ${formSelling > formCost ? 'text-emerald-600' : 'text-red-500'}`}>
                    ${(formSelling - formCost).toFixed(2)} ({Math.round(((formSelling - formCost) / formSelling) * 100)}% Margin)
                  </span>
                </div>
              )}

              {/* Stock quantities */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Current Stock Qty *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formStock || ''}
                    onChange={(e) => setFormStock(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Min Stock Alert Threshold *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formMinStock || ''}
                    onChange={(e) => setFormMinStock(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-slate-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Product Description</label>
                <textarea
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Detail catalog highlights..."
                  rows={3}
                  className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Toggle active */}
              <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={formActive}
                  onChange={(e) => setFormActive(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-0 cursor-pointer h-4 w-4"
                />
                <label htmlFor="activeCheck" className="text-xs font-bold text-slate-700 cursor-pointer select-none">
                  Catalog Active Status (Show in active POS Terminal)
                </label>
              </div>
            </form>

            {/* Drawer Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex gap-3">
              <button
                type="button"
                onClick={() => setShowDrawer(false)}
                className="flex-1 bg-white border border-slate-250 hover:bg-slate-50 text-slate-600 py-2.5 rounded-xl font-bold text-xs text-center cursor-pointer active:translate-y-0.5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-bold text-xs text-center cursor-pointer shadow-lg active:translate-y-0.5"
              >
                Save Registry Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
