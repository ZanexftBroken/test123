/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  FileSpreadsheet, 
  UploadCloud, 
  CheckCircle2, 
  Printer, 
  Download, 
  Settings,
  Grid,
  AlertTriangle,
  Barcode,
  Play,
  Layers,
  Sparkles,
  Database,
  History,
  ShieldAlert,
  Search,
  ArrowRightLeft,
  X,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import { Product, AppState, AuditLog } from '../types';
import { swiftDB } from '../lib/db';

interface DataDeskProps {
  state: AppState;
  onImportProducts: (products: Product[]) => void;
}

export default function DataDesk({
  state,
  onImportProducts
}: DataDeskProps) {
  // Navigation tabs for Utilities Desk
  const [activeSubTab, setActiveSubTab] = useState<'import' | 'barcodes' | 'backups' | 'audits'>('import');

  // --- CSV IMPORT STATE ---
  const [csvInput, setCsvInput] = useState('');
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [mappedColumns, setMappedColumns] = useState<Record<string, string>>({
    name: 'Name',
    sku: 'SKU',
    category: 'Category',
    costPrice: 'Cost',
    sellingPrice: 'Retail',
    stock: 'Stock',
    barcode: 'Barcode'
  });

  // --- BARCODE LABEL PRINT STATE ---
  const [selectedLabelLayout, setSelectedLabelLayout] = useState('Sticker');
  const [labelProductIndex, setLabelProductIndex] = useState(0);
  const [barcodeDensity, setBarcodeDensity] = useState('High');

  // --- AUDITS STATE ---
  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('All');

  // --- BACKUPS STATE ---
  const [restoreMessage, setRestoreMessage] = useState({ text: '', type: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- CSV PARSING & COMMIT HANDLERS ---
  const handleParseCsv = () => {
    if (!csvInput.trim()) {
      alert('Paste your CSV or comma-separated string first.');
      return;
    }

    try {
      const lines = csvInput.trim().split('\n');
      if (lines.length < 2) {
        alert('CSV must contain a header row and at least one data row.');
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim());
      const dataRows = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        const row: Record<string, string> = {};
        headers.forEach((header, idx) => {
          row[header] = values[idx] || '';
        });
        return row;
      });

      setPreviewRows(dataRows);
    } catch (err) {
      alert('Error parsing CSV format. Ensure proper comma separations.');
    }
  };

  const handleCommitImport = () => {
    if (previewRows.length === 0) return;

    try {
      const newProducts: Product[] = previewRows.map((row, index) => {
        const sku = row[mappedColumns.sku] || `SKU-IMP-${1000 + index}`;
        const name = row[mappedColumns.name] || 'Imported Unnamed Item';
        const category = row[mappedColumns.category] || 'Imported Goods';
        const costPrice = parseFloat(row[mappedColumns.costPrice]) || 0;
        const sellingPrice = parseFloat(row[mappedColumns.sellingPrice]) || costPrice * 1.5 || 0;
        const stock = parseInt(row[mappedColumns.stock]) || 0;
        const barcode = row[mappedColumns.barcode] || `880${Math.floor(100000 + Math.random() * 900000)}`;

        return {
          id: `prod-imp-${Date.now()}-${index}`,
          name,
          sku,
          barcode,
          category,
          sellingPrice,
          costPrice,
          stock,
          minStock: 5,
          unit: 'pcs',
          image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=200&auto=format&fit=crop',
          productType: 'Simple',
          createdAt: new Date().toISOString()
        };
      });

      onImportProducts(newProducts);
      setPreviewRows([]);
      setCsvInput('');
      
      // Audit log the bulk import event
      swiftDB.logAudit({
        action: 'Database Operations',
        user: state.currentEmployee?.name || 'Admin',
        role: state.currentEmployee?.role || 'Admin',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().split(' ')[0],
        oldValue: 'Catalog Import',
        newValue: `${newProducts.length} Products added`,
        details: `Imported spreadsheet bulk file containing ${newProducts.length} new store products.`
      });

      alert(`Import completed! ${newProducts.length} new product catalog profiles committed into the registry.`);
    } catch (err) {
      alert('Failed to map and save items. Check column values.');
    }
  };

  const handleExportCsv = () => {
    const headers = 'SKU,Name,Category,Cost,Retail,Stock,Barcode,Unit\n';
    const body = state.products.map(p => 
      `"${p.sku}","${p.name.replace(/"/g, '""')}","${p.category}",${p.costPrice},${p.sellingPrice},${p.stock},"${p.barcode}","${p.unit || 'pcs'}"`
    ).join('\n');

    const fullCsv = headers + body;
    const blob = new Blob([fullCsv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swift_pos_catalog_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const sampleCsvText = 
`SKU,Name,Category,Cost,Retail,Stock,Barcode
COF-ETH-005,Ethiopia Yirgacheffe Single,Specialty Coffee,14.50,28.00,75,880112233
BAK-CRO-010,Artisanal Butter Croissant,Artisanal Bakery,1.20,3.50,120,880445566
ACC-MUG-002,Swift Embossed Ceramic Mug,Luxury Accessories,4.50,15.00,40,880778899`;

  const activeLabelProduct = state.products[labelProductIndex] || state.products[0];

  // --- BACKUP & RESTORE PROCESSORS ---
  const triggerManualBackup = () => {
    const backupData = swiftDB.createBackup('Manual');
    
    // Create downloaded file
    const blob = new Blob([backupData], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SwiftPOS_Full_DB_Backup_${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)}.json`;
    a.click();
    window.URL.revokeObjectURL(url);

    setRestoreMessage({
      text: 'Encrypted system database backup compiled and downloaded successfully.',
      type: 'success'
    });
  };

  const handleBackupUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const result = swiftDB.restoreBackup(text);
        if (result) {
          setRestoreMessage({
            text: 'System state recovered successfully! All registers, ledger books, and shifts reverted to backup timestamp.',
            type: 'success'
          });
        } else {
          setRestoreMessage({
            text: 'Restore aborted: File is not a valid Swift POS Enterprise configuration backup.',
            type: 'error'
          });
        }
      } catch (err) {
        setRestoreMessage({
          text: 'Error processing restore: Invalid JSON structure.',
          type: 'error'
        });
      }
    };
    reader.readAsText(file);
  };

  // --- AUDIT TRAIL FILTERING ---
  const filteredAudits = state.auditLogs.filter(log => {
    const actionMatch = auditActionFilter === 'All' || log.action === auditActionFilter;
    const searchMatch = 
      log.user.toLowerCase().includes(auditSearch.toLowerCase()) || 
      log.details.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.action.toLowerCase().includes(auditSearch.toLowerCase());
    return actionMatch && searchMatch;
  });

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-50" id="utilities-desk-root">
      
      {/* Top tab header switches */}
      <div className="px-6 py-4 bg-white border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <Settings className="h-4.5 w-4.5 text-blue-600 animate-spin" style={{ animationDuration: '6s' }} />
            Enterprise Utilities & DB Administrator
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5">Control corporate backups, import catalogues, configure label sheets, and view database security logs.</p>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold text-slate-500">
          <button
            onClick={() => setActiveSubTab('import')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeSubTab === 'import' ? 'bg-white text-blue-600 shadow-sm' : 'hover:text-slate-800'}`}
          >
            Catalog Import
          </button>
          <button
            onClick={() => setActiveSubTab('barcodes')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeSubTab === 'barcodes' ? 'bg-white text-blue-600 shadow-sm' : 'hover:text-slate-800'}`}
          >
            Barcodes Labeler
          </button>
          <button
            onClick={() => {
              setRestoreMessage({ text: '', type: '' });
              setActiveSubTab('backups');
            }}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeSubTab === 'backups' ? 'bg-white text-blue-600 shadow-sm' : 'hover:text-slate-800'}`}
          >
            DB Backups
          </button>
          <button
            onClick={() => setActiveSubTab('audits')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeSubTab === 'audits' ? 'bg-white text-blue-600 shadow-sm' : 'hover:text-slate-800'}`}
          >
            Audit Trails Log
          </button>
        </div>
      </div>

      {/* Interactive Subview Workspace */}
      <div className="flex-1 overflow-y-auto p-6">
        
        {/* VIEW 1: Catalog Import */}
        {activeSubTab === 'import' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 max-w-6xl mx-auto">
            {/* Import container */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                  <UploadCloud className="h-4 w-4 text-blue-500" />
                  <span>CSV Spreadsheet Catalog Importer</span>
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Bulk register store product inventory sheets securely.</p>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-slate-400 uppercase">Comma-Separated Lines</span>
                  <button
                    onClick={() => setCsvInput(sampleCsvText)}
                    className="text-blue-600 hover:underline flex items-center gap-0.5 cursor-pointer text-[9px]"
                  >
                    <Sparkles className="h-3 w-3" /> Load Sample Sheet
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={csvInput}
                  onChange={(e) => setCsvInput(e.target.value)}
                  placeholder="SKU,Name,Category,Cost,Retail,Stock,Barcode..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-mono text-[10px] text-slate-600 focus:outline-none focus:bg-white focus:border-blue-500"
                ></textarea>
              </div>

              <button
                onClick={handleParseCsv}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" /> Parse and Map Attributes
              </button>
            </div>

            {/* Field mapping visual desk */}
            <div className="space-y-4">
              {previewRows.length > 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm animate-fadeIn">
                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Confirm Field Mappings
                  </h4>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                    {Object.keys(mappedColumns).map(key => (
                      <div key={key} className="bg-slate-50 border border-slate-150 rounded-lg p-2 space-y-1">
                        <span className="text-slate-400 uppercase block">{key}:</span>
                        <select
                          value={mappedColumns[key]}
                          onChange={(e) => setMappedColumns({ ...mappedColumns, [key]: e.target.value })}
                          className="w-full bg-white text-slate-700 font-bold border border-slate-200 rounded focus:outline-none focus:border-blue-500 text-[10px] p-1"
                        >
                          {Object.keys(previewRows[0]).map(col => (
                            <option key={col} value={col}>{col}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleCommitImport}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/10 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Save products ({previewRows.length} lines)
                  </button>
                </div>
              ) : (
                <div className="bg-slate-100/60 border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center text-center text-slate-400">
                  <FileSpreadsheet className="h-10 w-10 text-slate-300 mb-2" />
                  <p className="text-xs font-bold">No CSV sheet loaded</p>
                  <p className="text-[10px] mt-1 max-w-xs leading-normal">Paste your catalogue file in the text workspace, parse headers, and map parameters dynamically.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: Barcodes labeler */}
        {activeSubTab === 'barcodes' && (
          <div className="max-w-xl mx-auto bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-5">
            <div>
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Barcode className="h-4 w-4 text-blue-500" /> Label Customizer workstation
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Adjust dimensions, density levels, and print batch sheets on thermal layout templates.</p>
            </div>

            <div className="bg-slate-50 p-4 border border-slate-150 rounded-2xl grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-wide block">Select product</label>
                  <select
                    value={labelProductIndex}
                    onChange={(e) => setLabelProductIndex(parseInt(e.target.value))}
                    className="w-full bg-white text-xs font-bold text-slate-700 border border-slate-200 p-2 rounded-lg focus:outline-none"
                  >
                    {state.products.map((p, idx) => (
                      <option key={p.id} value={idx}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase block">Print Layout Sheet</label>
                  <select
                    value={selectedLabelLayout}
                    onChange={(e) => setSelectedLabelLayout(e.target.value)}
                    className="w-full bg-white text-xs font-bold text-slate-700 border border-slate-200 p-2 rounded-lg focus:outline-none"
                  >
                    <option value="Sticker Roll">Sticker Roll (Thermal)</option>
                    <option value="Receipt 80mm">Receipt Roll 80mm</option>
                    <option value="A4 Sheet">A4 24-Label Grid</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase block">Vector Barcode Density</label>
                  <div className="flex bg-slate-200/50 p-0.5 rounded-lg text-[9px] font-black">
                    {['Low', 'Medium', 'High'].map(d => (
                      <button
                        key={d}
                        onClick={() => setBarcodeDensity(d)}
                        className={`flex-1 py-1 rounded cursor-pointer ${barcodeDensity === d ? 'bg-white text-slate-700' : 'text-slate-400'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Barcode stick preview rendering */}
              {activeLabelProduct && (
                <div className="bg-white border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-2 animate-scaleUp">
                  <span className="text-[8px] bg-blue-50 text-blue-600 font-extrabold px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">{selectedLabelLayout} Layout</span>
                  <div>
                    <h4 className="font-extrabold text-[10px] text-slate-800 truncate max-w-[140px] leading-none">{activeLabelProduct.name}</h4>
                    <span className="text-[8px] text-slate-400 font-mono">SKU: {activeLabelProduct.sku}</span>
                    <span className="text-[9px] font-bold text-slate-700 block mt-0.5 font-mono">${activeLabelProduct.sellingPrice.toFixed(2)}</span>
                  </div>

                  {/* Simulated barcode vector rendering */}
                  <div className="h-8 w-36 bg-slate-50 border border-slate-100 rounded flex items-center justify-center gap-[1.5px] p-1 shrink-0">
                    {[1, 3, 2, 4, 1, 3, 1, 2, 4, 2, 3, 1, 2, 4, 1, 2].map((w, i) => (
                      <div key={i} className="bg-slate-800 h-full shrink-0" style={{ width: `${w}px` }} />
                    ))}
                  </div>
                  <span className="font-mono text-[8px] text-slate-400 font-bold tracking-widest leading-none">{activeLabelProduct.barcode}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => alert('Sending vector labels to thermal register queue... Done.')}
                className="py-2 bg-slate-900 text-white hover:bg-slate-800 font-extrabold text-xs rounded-xl cursor-pointer"
              >
                Print Label Sheet
              </button>
              <button
                onClick={handleExportCsv}
                className="py-2 bg-blue-600 text-white hover:bg-blue-700 font-extrabold text-xs rounded-xl cursor-pointer shadow-md shadow-blue-600/10"
              >
                Export Database Catalog
              </button>
            </div>
          </div>
        )}

        {/* VIEW 3: DB Backups */}
        {activeSubTab === 'backups' && (
          <div className="max-w-3xl mx-auto space-y-6">
            
            {/* Action panel */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  <Database className="h-4.5 w-4.5 text-blue-500" /> Enterprise Backups & Disaster Recovery
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Download full system state JSON snapshots. Drag and drop snapshots to instantly recover data state.</p>
              </div>

              {restoreMessage.text && (
                <div className={`p-3 border rounded-xl text-xs leading-relaxed ${
                  restoreMessage.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-rose-50 border-rose-200 text-rose-600'
                }`}>
                  {restoreMessage.text}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Save state */}
                <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl text-xs flex flex-col justify-between space-y-3">
                  <div>
                    <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider text-slate-400">Compile Snapshot Backup</span>
                    <p className="text-slate-400 mt-1 text-[10px]">Packs all catalogue products, customers logs, P&L books, shift ledger states, and attendance into a single backup file.</p>
                  </div>
                  <button
                    onClick={triggerManualBackup}
                    className="py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl cursor-pointer text-center"
                  >
                    Generate & Download DB Snapshot
                  </button>
                </div>

                {/* Restore file */}
                <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl text-xs flex flex-col justify-between space-y-3">
                  <div>
                    <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider text-slate-400">Restore System State</span>
                    <p className="text-slate-400 mt-1 text-[10px]">Choose a previously saved `.json` database snapshot file to instantly restore terminal books.</p>
                  </div>
                  
                  <input 
                    type="file" 
                    accept=".json" 
                    ref={fileInputRef} 
                    onChange={handleBackupUpload}
                    className="hidden" 
                  />

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl cursor-pointer text-center shadow-lg shadow-blue-600/10 flex items-center justify-center gap-1"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    Upload and Restore DB (.json)
                  </button>
                </div>
              </div>
            </div>

            {/* Backups Logs Ledger */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">Successful DB Backups Ledger</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] font-bold">
                      <th className="py-2">Backup ID</th>
                      <th className="py-2">File Name</th>
                      <th className="py-2">Trigger</th>
                      <th className="py-2 font-mono text-right">Records Packed</th>
                      <th className="py-2 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                    {state.backups.map(bak => (
                      <tr key={bak.id}>
                        <td className="py-2.5 font-mono text-slate-400">{bak.id}</td>
                        <td className="py-2.5 font-bold text-slate-800">{bak.fileName}</td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                            bak.type === 'Manual' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {bak.type}
                          </span>
                        </td>
                        <td className="py-2.5 font-mono text-right text-slate-700">{bak.recordCount} records</td>
                        <td className="py-2.5 text-right text-slate-400 font-mono">{new Date(bak.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* VIEW 4: Audit Trails Logs */}
        {activeSubTab === 'audits' && (
          <div className="space-y-4 max-w-5xl mx-auto">
            {/* Header controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap gap-2 items-center flex-1">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search details or operators..."
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-600">
                  <span>Action:</span>
                  <select
                    value={auditActionFilter}
                    onChange={(e) => setAuditActionFilter(e.target.value)}
                    className="bg-transparent border-none focus:outline-none text-slate-500 font-bold text-xs"
                  >
                    <option value="All">All Actions</option>
                    <option value="Points Adjustment">Points Adjustment</option>
                    <option value="Credit Adjustment">Credit Adjustment</option>
                    <option value="Attendance Clock">Attendance Clock</option>
                    <option value="Database Operations">Database Operations</option>
                  </select>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 font-bold bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                {filteredAudits.length} system audit logs fetched
              </div>
            </div>

            {/* Logs List Table */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider font-bold">
                      <th className="py-2.5">Timestamp</th>
                      <th className="py-2.5">Action Event</th>
                      <th className="py-2.5">Authorized User</th>
                      <th className="py-2.5">Pre-state Value</th>
                      <th className="py-2.5">Post-state Value</th>
                      <th className="py-2.5">Audit Details Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-slate-600 font-mono text-[11px]">
                    {filteredAudits.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/50">
                        <td className="py-3 text-slate-400 shrink-0 font-bold whitespace-nowrap">{log.date} {log.time}</td>
                        <td className="py-3 font-sans">
                          <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-slate-100 border border-slate-200 text-slate-700">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 font-sans font-bold text-slate-800">{log.user} <span className="text-[9px] bg-blue-50 text-blue-600 px-1 py-0.2 rounded-full font-black uppercase ml-1">{log.role}</span></td>
                        <td className="py-3 text-rose-500 max-w-[120px] truncate">{log.oldValue || 'None'}</td>
                        <td className="py-3 text-emerald-600 max-w-[120px] truncate">{log.newValue || 'None'}</td>
                        <td className="py-3 font-sans text-slate-500 text-xs max-w-md leading-normal">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
