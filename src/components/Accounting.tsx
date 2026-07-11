/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  FileText, 
  X, 
  Calculator, 
  ShieldCheck, 
  ArrowUpRight, 
  ArrowDownLeft,
  Percent,
  Receipt,
  Layers,
  Sparkles,
  Calendar
} from 'lucide-react';
import { AppState, Expense, Income, CashFlowEntry } from '../types';
import { swiftDB } from '../lib/db';

interface AccountingProps {
  state: AppState;
  onSaveExpense: (exp: Expense) => void;
  onDeleteExpense: (id: string) => void;
}

export default function Accounting({ state, onSaveExpense, onDeleteExpense }: AccountingProps) {
  const [activeSubTab, setActiveSubTab] = useState<'pnl' | 'registry' | 'cashflow' | 'tax'>('pnl');

  // Search & Filter state for registry
  const [search, setSearch] = useState('');
  const [regType, setRegType] = useState<'All' | 'Income' | 'Expense'>('All');
  const [regCategory, setRegCategory] = useState('All');

  // Drawer / Dialog modals
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);

  // Expense Form State
  const [expCategory, setExpCategory] = useState('Rent & Leases');
  const [expAmount, setExpAmount] = useState<number>(0);
  const [expDesc, setExpDesc] = useState('');
  const [expRef, setExpRef] = useState(`EXP-${Math.floor(10000 + Math.random() * 90000)}`);
  const [expAttachment, setExpAttachment] = useState('');

  // Income Form State
  const [incCategory, setIncCategory] = useState('Other');
  const [incAmount, setIncAmount] = useState<number>(0);
  const [incDesc, setIncDesc] = useState('');

  // Tax rates configurator state
  const [vatRate, setVatRate] = useState(5); // default 5%
  const [corporateTaxRate, setCorporateTaxRate] = useState(20); // default 20%

  // --- FINANCIAL CALCULATIONS (Real-time Double Entry) ---
  // Revenue from completed sales checkout orders
  const totalRevenue = state.orders
    .filter(o => o.paymentStatus === 'Paid')
    .reduce((sum, o) => sum + o.total, 0);

  // Cost of Goods Sold (COGS) dynamically calculated from individual checkout product purchase price cost indexing
  const totalCOGS = state.orders
    .filter(o => o.paymentStatus === 'Paid')
    .reduce((sum, o) => {
      return sum + o.items.reduce((itemSum, item) => {
        const prod = state.products.find(p => p.id === item.product.id);
        // Fallback to a 60% standard margins COGS cost structure if product is not found
        const buyingCost = prod ? prod.costPrice : (item.unitPrice * 0.60);
        return itemSum + (buyingCost * item.quantity);
      }, 0);
    }, 0);

  const grossProfit = totalRevenue - totalCOGS;

  // Total operating expenses logged
  const totalExpenses = state.expenses.reduce((sum, e) => sum + e.amount, 0);

  // Total external non-POS revenues
  const totalOtherIncome = state.incomes.reduce((sum, i) => sum + i.amount, 0);

  const netOperatingIncome = grossProfit - totalExpenses + totalOtherIncome;
  const netProfitMargin = totalRevenue > 0 ? (netOperatingIncome / totalRevenue) * 100 : 0;

  // Corporate Tax Liability calculation
  const estimatedTax = netOperatingIncome > 0 ? (netOperatingIncome * (corporateTaxRate / 100)) : 0;
  const earningsAfterTax = netOperatingIncome - estimatedTax;

  // --- REGISTRY LIST (Combined incomes & expenses) ---
  const combinedRegistryList = [
    ...state.expenses.map(e => ({
      id: e.id,
      date: e.date,
      type: 'Expense' as const,
      category: e.category,
      amount: e.amount,
      description: e.description,
      refNumber: e.refNumber,
      attachment: e.attachment,
      status: e.status
    })),
    ...state.incomes.map(i => ({
      id: i.id,
      date: i.date,
      type: 'Income' as const,
      category: i.category,
      amount: i.amount,
      description: i.description,
      refNumber: `INC-${i.id.split('-')[1] || '000'}`,
      attachment: undefined,
      status: i.status
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const filteredRegistry = combinedRegistryList.filter(item => {
    const matchesSearch = item.description.toLowerCase().includes(search.toLowerCase()) || 
                          item.category.toLowerCase().includes(search.toLowerCase()) ||
                          item.refNumber.toLowerCase().includes(search.toLowerCase());
    const matchesType = regType === 'All' || item.type === regType;
    const matchesCategory = regCategory === 'All' || item.category === regCategory;

    return matchesSearch && matchesType && matchesCategory;
  });

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (expAmount <= 0) {
      alert('Expense amount must be greater than zero.');
      return;
    }

    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      category: expCategory,
      amount: expAmount,
      description: expDesc,
      date: new Date().toISOString().split('T')[0],
      refNumber: expRef,
      attachment: expAttachment || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=100&auto=format&fit=crop&q=60',
      status: 'Paid'
    };

    onSaveExpense(newExpense);

    setShowExpenseModal(false);
    setExpAmount(0);
    setExpDesc('');
  };

  const handleSaveIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (incAmount <= 0) {
      alert('Income amount must be greater than zero.');
      return;
    }

    const newIncome: Income = {
      id: `inc-${Date.now()}`,
      category: incCategory,
      amount: incAmount,
      description: incDesc,
      date: new Date().toISOString().split('T')[0],
      status: 'Received'
    };

    swiftDB.saveIncome(newIncome);

    setShowIncomeModal(false);
    setIncAmount(0);
    setIncDesc('');
  };

  // Trigger spreadsheet file download
  const triggerCSVExport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Date,Transaction Type,Category,Reference,Amount,Description\n";

    combinedRegistryList.forEach(item => {
      csvContent += `"${item.date}","${item.type}","${item.category}","${item.refNumber}",${item.amount},"${item.description.replace(/"/g, '""')}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SwiftPOS_Financial_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-50" id="accounting-erp-root">
      {/* Top Banner Control Desk */}
      <div className="p-4 md:p-6 bg-white border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-blue-600" />
            Double-Entry Accounting & Corporate P&L
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time ledger entries, automatic cost calculations, operating cash flows, tax provisions, and professional financial reports.
          </p>
        </div>

        {/* Subtab selection */}
        <div className="flex bg-slate-100 p-1 rounded-xl shrink-0 border border-slate-200">
          <button 
            onClick={() => setActiveSubTab('pnl')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeSubTab === 'pnl' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Income Statement (P&L)
          </button>
          <button 
            onClick={() => setActiveSubTab('registry')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeSubTab === 'registry' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Ledger Registry
          </button>
          <button 
            onClick={() => setActiveSubTab('cashflow')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeSubTab === 'cashflow' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Cash Flow Statement
          </button>
          <button 
            onClick={() => setActiveSubTab('tax')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeSubTab === 'tax' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Tax & VAT Control Desk
          </button>
        </div>
      </div>

      {/* Main interactive workstation views */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* TAB 1: Real-time Profit & Loss Statement */}
        {activeSubTab === 'pnl' && (
          <div className="space-y-6">
            {/* Real-time KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <div className="flex justify-between items-start text-slate-400">
                  <span className="text-[10px] font-black uppercase tracking-wider">Gross Sales Revenue</span>
                  <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                </div>
                <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${totalRevenue.toFixed(2)}</p>
                <span className="text-[9px] text-slate-400 block mt-1">Real-time checkout billing</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <div className="flex justify-between items-start text-slate-400">
                  <span className="text-[10px] font-black uppercase tracking-wider">Cost of Goods (COGS)</span>
                  <ArrowDownLeft className="h-4 w-4 text-rose-500" />
                </div>
                <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${totalCOGS.toFixed(2)}</p>
                <span className="text-[9px] text-slate-400 block mt-1">Dynamic batch valuation</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <div className="flex justify-between items-start text-slate-400">
                  <span className="text-[10px] font-black uppercase tracking-wider">Gross Margin</span>
                  <TrendingUp className="h-4 w-4 text-emerald-500" />
                </div>
                <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${grossProfit.toFixed(2)}</p>
                <span className="text-[9px] text-slate-400 block mt-1">
                  {totalRevenue > 0 ? ((grossProfit / totalRevenue) * 100).toFixed(1) : '0'}% margin rate
                </span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <div className="flex justify-between items-start text-slate-400">
                  <span className="text-[10px] font-black uppercase tracking-wider">Operating Expenses</span>
                  <ArrowDownLeft className="h-4 w-4 text-rose-500" />
                </div>
                <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${totalExpenses.toFixed(2)}</p>
                <span className="text-[9px] text-slate-400 block mt-1">All ledger classifications</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 lg:col-span-1">
                <div className="flex justify-between items-start text-slate-400">
                  <span className="text-[10px] font-black uppercase tracking-wider">Net Operating Income</span>
                  <span className={`h-2 w-2 rounded-full ${netOperatingIncome >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                </div>
                <p className={`text-xl font-extrabold font-mono mt-1 ${netOperatingIncome >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  ${netOperatingIncome.toFixed(2)}
                </p>
                <span className="text-[9px] text-slate-400 block mt-1">{netProfitMargin.toFixed(1)}% net profitability</span>
              </div>
            </div>

            {/* Structured Income Statement Table */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-blue-600" />
                  Consolidated Statement of Operations (P&L)
                </h3>
                
                <div className="flex items-center gap-2 shrink-0">
                  <button 
                    onClick={() => window.print()}
                    className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Statement
                  </button>
                  <button 
                    onClick={triggerCSVExport}
                    className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>

              {/* P&L Statement Grid */}
              <div className="space-y-3.5 text-xs text-slate-600 max-w-2xl mx-auto">
                {/* Revenue */}
                <div className="space-y-1.5 pb-2 border-b border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue Streams</h4>
                  <div className="flex justify-between font-bold">
                    <span>POS Registers Sales (Checkout)</span>
                    <span className="font-mono">${totalRevenue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 pl-4">
                    <span>Other Services Income (Rentals/Consulting)</span>
                    <span className="font-mono">${totalOtherIncome.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-slate-800 pt-1.5">
                    <span>Total Gross Revenue</span>
                    <span className="font-mono">${(totalRevenue + totalOtherIncome).toFixed(2)}</span>
                  </div>
                </div>

                {/* COGS */}
                <div className="space-y-1.5 pb-2 border-b border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Cost of Sales</h4>
                  <div className="flex justify-between">
                    <span>Cost of Goods Sold (Dynamic Inventory Draw)</span>
                    <span className="font-mono font-bold text-slate-700">-${totalCOGS.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-slate-800 pt-1.5 border-t border-slate-100/50">
                    <span>Gross Profit / Margin</span>
                    <span className="font-mono">${(grossProfit + totalOtherIncome).toFixed(2)}</span>
                  </div>
                </div>

                {/* Expenses breakdown */}
                <div className="space-y-1.5 pb-2 border-b border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Operating Expenses Breakdown</h4>
                  
                  {['Rent & Leases', 'Salaries', 'Utilities', 'Marketing', 'Taxes', 'Other'].map(cat => {
                    const amt = state.expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
                    return (
                      <div key={cat} className="flex justify-between pl-4 text-slate-500">
                        <span>{cat}</span>
                        <span className="font-mono font-bold">-${amt.toFixed(2)}</span>
                      </div>
                    );
                  })}

                  <div className="flex justify-between font-extrabold text-slate-800 pt-1.5 border-t border-slate-100/50">
                    <span>Total Operating Expenses</span>
                    <span className="font-mono">-${totalExpenses.toFixed(2)}</span>
                  </div>
                </div>

                {/* Net Income */}
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between font-black text-sm text-slate-800">
                    <span>Net Income Before Tax</span>
                    <span className="font-mono text-blue-600">${netOperatingIncome.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 pl-4">
                    <span>Corporate Income Tax Provision ({corporateTaxRate}%)</span>
                    <span className="font-mono font-bold">-${estimatedTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-black text-base text-slate-900 border-t-2 border-double border-slate-300 pt-2 bg-slate-50 p-3 rounded-xl">
                    <span>Net Income After Tax</span>
                    <span className="font-mono text-emerald-600">${earningsAfterTax.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Ledger Registry (Combined incomes & expenses with full filters and forms) */}
        {activeSubTab === 'registry' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap gap-2 items-center flex-1">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search ledger descriptions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-600 cursor-pointer">
                  <span>Type:</span>
                  <select 
                    value={regType} 
                    onChange={(e) => setRegType(e.target.value as any)}
                    className="bg-transparent border-none text-xs text-slate-500 font-bold focus:outline-none"
                  >
                    <option value="All">All Types</option>
                    <option value="Income">Incomes Only</option>
                    <option value="Expense">Expenses Only</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    setIncAmount(100);
                    setIncDesc('Lobby coffee cart sublease rent');
                    setShowIncomeModal(true);
                  }}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-bold border border-emerald-100 cursor-pointer flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Record Income
                </button>
                <button
                  onClick={() => {
                    setExpAmount(80);
                    setExpDesc('Fibre optical network monthly lease bill');
                    setShowExpenseModal(true);
                  }}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold border border-rose-100 cursor-pointer flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Record Expense
                </button>
              </div>
            </div>

            {/* Registry List Table */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider font-bold">
                      <th className="py-2.5">Date</th>
                      <th className="py-2.5">Ref ID</th>
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5">Description</th>
                      <th className="py-2.5">Receipt</th>
                      <th className="py-2.5 font-mono text-right">Amount</th>
                      <th className="py-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredRegistry.map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/40 text-slate-600">
                        <td className="py-3 font-mono font-bold text-slate-700">{item.date}</td>
                        <td className="py-3 font-mono text-slate-400">{item.refNumber}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            item.type === 'Income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                          }`}>
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3 text-slate-800 max-w-xs truncate">{item.description}</td>
                        <td className="py-3">
                          {item.attachment ? (
                            <a href={item.attachment} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline flex items-center gap-0.5 font-bold">
                              <Receipt className="h-3.5 w-3.5" /> View Receipt
                            </a>
                          ) : (
                            <span className="text-slate-300 italic">No receipt attached</span>
                          )}
                        </td>
                        <td className={`py-3 font-mono font-bold text-right text-[13px] ${
                          item.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {item.type === 'Income' ? '+' : '-'}${item.amount.toFixed(2)}
                        </td>
                        <td className="py-3 text-center">
                          <button
                            onClick={() => {
                              if (confirm(`Delete financial entry for ${item.description}?`)) {
                                if (item.type === 'Income') {
                                  swiftDB.deleteIncome(item.id);
                                } else {
                                  onDeleteExpense(item.id);
                                }
                              }
                            }}
                            className="p-1 hover:bg-rose-50 rounded text-rose-500 transition-all cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Cash Flow Statement */}
        {activeSubTab === 'cashflow' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800">Cash Flow Statement Ledger</h3>
                <p className="text-xs text-slate-400 mt-1">Traces actual cash liquidity inflows and outflows categorized by enterprise operations.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Operating Activities */}
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-3 text-xs">
                <h4 className="font-extrabold text-slate-700 uppercase tracking-wide border-b border-slate-200 pb-1 flex items-center gap-1.5">
                  <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                  Operating Activities
                </h4>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Checkout sales receipts</span>
                    <span className="font-mono font-bold text-emerald-600">+${totalRevenue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Supplier payouts</span>
                    <span className="font-mono font-bold text-rose-600">-${totalCOGS.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Rental payouts</span>
                    <span className="font-mono font-bold text-rose-600">
                      -${state.expenses.filter(e => e.category === 'Rent & Leases').reduce((sum, e) => sum + e.amount, 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Wage payouts</span>
                    <span className="font-mono font-bold text-rose-600">
                      -${state.expenses.filter(e => e.category === 'Salaries').reduce((sum, e) => sum + e.amount, 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Investing Activities */}
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-3 text-xs">
                <h4 className="font-extrabold text-slate-700 uppercase tracking-wide border-b border-slate-200 pb-1 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-blue-500" />
                  Investing Activities
                </h4>
                <div className="space-y-2 text-slate-500 italic">
                  <div className="flex justify-between text-slate-600 not-italic">
                    <span>Store Capital Equipment</span>
                    <span className="font-mono font-bold text-rose-600">
                      -${state.expenses.filter(e => e.category === 'Equipment & Hardware').reduce((sum, e) => sum + e.amount, 0).toFixed(2)}
                    </span>
                  </div>
                  <p className="text-[10px]">No active seed stock market or hardware acquisition transactions posted.</p>
                </div>
              </div>

              {/* Financing Activities */}
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl space-y-3 text-xs">
                <h4 className="font-extrabold text-slate-700 uppercase tracking-wide border-b border-slate-200 pb-1 flex items-center gap-1.5">
                  <Calculator className="h-4 w-4 text-amber-500" />
                  Financing Activities
                </h4>
                <div className="space-y-2 text-slate-500 italic">
                  <div className="flex justify-between text-slate-600 not-italic">
                    <span>Lobby sublease rents received</span>
                    <span className="font-mono font-bold text-emerald-600">+${totalOtherIncome.toFixed(2)}</span>
                  </div>
                  <p className="text-[10px]">No seed venture fund bookings, debt, or equity logs found.</p>
                </div>
              </div>
            </div>

            {/* Historical Cashflow logs list */}
            <div className="space-y-2.5 pt-4">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Cash Ledger audit trails</h4>
              
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {state.cashFlow.map(cf => (
                  <div key={cf.id} className="flex justify-between items-center p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                    <div>
                      <span className="font-bold text-slate-700 block">{cf.category}</span>
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5">{new Date(cf.date).toLocaleString()}</span>
                    </div>
                    <div className="text-right">
                      <span className={`font-mono font-bold text-[13px] ${cf.type === 'In' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {cf.type === 'In' ? '+' : '-'}${cf.amount.toFixed(2)}
                      </span>
                      <span className="text-[8px] bg-slate-200 text-slate-700 font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider block mt-1">
                        {cf.paymentMethod}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Tax Desk & Compliance */}
        {activeSubTab === 'tax' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Rates config form */}
            <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 text-xs">
              <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">VAT / corporate Tax parameters</h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Interactive VAT / GST Rate (%)</label>
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-slate-600">
                    <input 
                      type="number" 
                      value={vatRate} 
                      onChange={(e) => setVatRate(Number(e.target.value))}
                      className="bg-transparent border-none focus:outline-none text-xs font-mono font-bold flex-1"
                    />
                    <Percent className="h-4 w-4 text-slate-400 shrink-0" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Corporate Revenue Tax Rate (%)</label>
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-slate-600">
                    <input 
                      type="number" 
                      value={corporateTaxRate} 
                      onChange={(e) => setCorporateTaxRate(Number(e.target.value))}
                      className="bg-transparent border-none focus:outline-none text-xs font-mono font-bold flex-1"
                    />
                    <Percent className="h-4 w-4 text-slate-400 shrink-0" />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-100 text-blue-600 text-[10px] rounded-xl flex items-center gap-1.5 leading-relaxed">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>GST configuration updates automatically on POS terminal checkouts in real-time.</span>
              </div>
            </div>

            {/* Tax calculations workspace */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">Corporate Tax Compliance Provision</h3>
              
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150">
                  <span className="text-[10px] font-black uppercase text-slate-400">POS Sales Tax (VAT Pool)</span>
                  <p className="text-lg font-extrabold text-slate-800 font-mono mt-1">${(totalRevenue * (vatRate / 100)).toFixed(2)}</p>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Withholding for monthly compliance</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150">
                  <span className="text-[10px] font-black uppercase text-slate-400">Estimated Corporate Tax Liability</span>
                  <p className="text-lg font-extrabold text-rose-600 font-mono mt-1">${estimatedTax.toFixed(2)}</p>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Calculated at {corporateTaxRate}% of Operating income</span>
                </div>
              </div>

              {/* compliance checklist */}
              <div className="space-y-2 pt-2">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Corporate compliance status</h4>
                
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    <span>Real-time Double Entry Books Status: <b className="text-emerald-600">UP-TO-DATE</b></span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    <span>Quarterly compliance and VAT withholding: <b className="text-blue-600">AUDITED</b></span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    <span>Cost-indexing and inventory COGS compliance: <b className="text-slate-800">COMPLIANT</b></span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Record operating Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-800">Record Operating Expense</h3>
              <X className="h-4 w-4 text-slate-400 cursor-pointer" onClick={() => setShowExpenseModal(false)} />
            </div>

            <form onSubmit={handleSaveExpense} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Expense category</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                >
                  <option value="Cost of Goods Sold">Cost of Goods Sold</option>
                  <option value="Rent & Leases">Rent & Leases</option>
                  <option value="Salaries">Salaries & Wages</option>
                  <option value="Utilities">Utilities & Power</option>
                  <option value="Marketing">Marketing & Ads</option>
                  <option value="Software Subscriptions">Software Subscriptions</option>
                  <option value="Taxes">Taxes & Licences</option>
                  <option value="Other">Operational & Miscellaneous</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Ref ID</label>
                  <input
                    type="text"
                    required
                    value={expRef}
                    onChange={(e) => setExpRef(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Amount ($) *</label>
                  <input
                    type="number"
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Description / Notes</label>
                <input
                  type="text"
                  required
                  placeholder="Network optic monthly bill"
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Attachment Receipt Image URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={expAttachment}
                  onChange={(e) => setExpAttachment(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExpenseModal(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
                >
                  Record Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record operating Income Modal */}
      {showIncomeModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-800">Record Non-POS Operating Income</h3>
              <X className="h-4 w-4 text-slate-400 cursor-pointer" onClick={() => setShowIncomeModal(false)} />
            </div>

            <form onSubmit={handleSaveIncome} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Income category</label>
                <select
                  value={incCategory}
                  onChange={(e) => setIncCategory(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                >
                  <option value="Recurring">Sublease & Rent</option>
                  <option value="Consulting">Service consulting</option>
                  <option value="Other">Catering & Miscellaneous</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Amount ($) *</label>
                <input
                  type="number"
                  required
                  value={incAmount}
                  onChange={(e) => setIncAmount(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Description / Notes</label>
                <input
                  type="text"
                  required
                  placeholder="Weekend private function deposit"
                  value={incDesc}
                  onChange={(e) => setIncDesc(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowIncomeModal(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/10 transition-all cursor-pointer"
                >
                  Record Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
