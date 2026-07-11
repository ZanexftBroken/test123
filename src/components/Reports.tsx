/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Package, 
  Users, 
  Truck, 
  UserCheck, 
  DollarSign, 
  Printer, 
  Download, 
  Calendar, 
  Filter, 
  ChevronRight, 
  Sparkles,
  ShoppingBag,
  Clock,
  ArrowUpRight,
  TrendingDown,
  PieChart,
  Grid,
  Percent,
  Receipt
} from 'lucide-react';
import { AppState, Order, Product, Customer } from '../types';

interface ReportsProps {
  state: AppState;
}

type ReportType = 'sales' | 'products' | 'customers' | 'suppliers' | 'employees' | 'expenses';

export default function Reports({ state }: ReportsProps) {
  const [activeReport, setActiveReport] = useState<ReportType>('sales');
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'year'>('month');

  // Filter orders by date range
  const getFilteredOrders = (): Order[] => {
    const now = new Date();
    let cutoff = new Date();
    
    if (dateRange === 'today') {
      cutoff.setHours(0, 0, 0, 0);
    } else if (dateRange === 'week') {
      cutoff.setDate(now.getDate() - 7);
    } else if (dateRange === 'month') {
      cutoff.setDate(now.getDate() - 30);
    } else if (dateRange === 'year') {
      cutoff.setDate(now.getDate() - 365);
    }

    return state.orders.filter(o => new Date(o.createdAt) >= cutoff);
  };

  const filteredOrders = getFilteredOrders();

  // --- REPORT EXPORTS ---
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (activeReport === 'sales') {
      csvContent += "Receipt,Date,Client,Payment Type,Subtotal,Tax,Total\n";
      filteredOrders.forEach(o => {
        csvContent += `"${o.receiptNumber}","${new Date(o.createdAt).toLocaleDateString()}","${o.customerName || 'Walk-in'}","${o.paymentType}",${o.subtotal},${o.taxAmount},${o.total}\n`;
      });
    } else if (activeReport === 'products') {
      csvContent += "SKU,Product Name,Category,Units Sold,Retail,Revenue\n";
      const salesMap: Record<string, { qty: number; name: string; sku: string; cat: string; price: number }> = {};
      filteredOrders.forEach(o => {
        o.items.forEach(item => {
          if (!salesMap[item.product.id]) {
            salesMap[item.product.id] = { qty: 0, name: item.product.name, sku: '', cat: '', price: item.unitPrice };
          }
          salesMap[item.product.id].qty += item.quantity;
        });
      });
      Object.entries(salesMap).forEach(([id, data]) => {
        const p = state.products.find(prod => prod.id === id);
        csvContent += `"${p?.sku || 'N/A'}","${data.name}","${p?.category || 'General'}",${data.qty},${data.price},${data.qty * data.price}\n`;
      });
    } else if (activeReport === 'customers') {
      csvContent += "Customer Code,Name,Phone,Tier,Spent,Points,Credit Balance\n";
      state.customers.forEach(c => {
        csvContent += `"${c.customerCode || 'N/A'}","${c.name}","${c.phone}","${c.loyaltyTier}",${c.totalSpent},${c.loyaltyPoints},${c.creditBalance}\n`;
      });
    } else if (activeReport === 'suppliers') {
      csvContent += "Supplier,Code,Contact,Purchase Orders Count,Total Value\n";
      state.suppliers.forEach(s => {
        const pos = state.supplierOrders.filter(po => po.supplierId === s.id);
        const totalVal = pos.reduce((sum, po) => sum + po.totalAmount, 0);
        csvContent += `"${s.name}","${s.id.slice(0, 8).toUpperCase()}","${s.phone}",${pos.length},${totalVal}\n`;
      });
    } else if (activeReport === 'employees') {
      csvContent += "Employee,Role,Status,Shifts Logged,Base Salary,Est Commission\n";
      state.employees.forEach(emp => {
        const shifts = state.shifts.filter(sh => sh.employeeId === emp.id).length;
        const comm = filteredOrders.filter(o => o.cashierId === emp.id).reduce((sum, o) => sum + o.total * 0.02, 0);
        csvContent += `"${emp.name}","${emp.role}","${emp.active ? 'Active' : 'Inactive'}",${shifts},${emp.salary || 600},${comm}\n`;
      });
    } else if (activeReport === 'expenses') {
      csvContent += "Ref ID,Date,Category,Amount,Description\n";
      state.expenses.forEach(e => {
        csvContent += `"${e.refNumber || 'N/A'}","${e.date}","${e.category}",${e.amount},"${e.description}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SwiftPOS_${activeReport}_Report_${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- DATA CALCULATIONS ---
  // Sales Metrics
  const grossSales = filteredOrders.reduce((sum, o) => sum + o.total, 0);
  const totalTax = filteredOrders.reduce((sum, o) => sum + o.taxAmount, 0);
  const averageTicket = filteredOrders.length > 0 ? grossSales / filteredOrders.length : 0;
  const discountsGranted = filteredOrders.reduce((sum, o) => sum + (o.discountValue || 0), 0);
  const refundedOrdersCount = state.orders.filter(o => o.paymentStatus === 'Refunded').length;

  // Payment Method Splits
  const paymentSplits = filteredOrders.reduce((acc, o) => {
    acc[o.paymentType] = (acc[o.paymentType] || 0) + o.total;
    return acc;
  }, {} as Record<string, number>);

  // Product sales counts
  const productSalesMap: Record<string, { qty: number; revenue: number; name: string }> = {};
  filteredOrders.forEach(o => {
    o.items.forEach(item => {
      if (!productSalesMap[item.product.id]) {
        productSalesMap[item.product.id] = { qty: 0, revenue: 0, name: item.product.name };
      }
      productSalesMap[item.product.id].qty += item.quantity;
      productSalesMap[item.product.id].revenue += item.unitPrice * item.quantity;
    });
  });

  const productPerformanceRows = Object.entries(productSalesMap)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.qty - a.qty);

  const topSellers = productPerformanceRows.slice(0, 5);
  const slowMovers = productPerformanceRows.slice().reverse().slice(0, 5);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-50" id="reports-dashboard-root">
      {/* Top Banner Desk */}
      <div className="p-4 md:p-6 bg-white border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Executive BI Analytics & Reports Panel
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Analyze key business drivers, customer trends, product turnover, cash registers efficiency, and expense breakdowns.
          </p>
        </div>

        {/* Date Filter and Export controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold text-slate-600">
            {[
              { id: 'today' as const, label: 'Today' },
              { id: 'week' as const, label: '7D' },
              { id: 'month' as const, label: '30D' },
              { id: 'year' as const, label: '1Y' },
            ].map(range => (
              <button
                key={range.id}
                onClick={() => setDateRange(range.id)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${dateRange === range.id ? 'bg-white text-blue-600 shadow-sm' : 'hover:text-slate-900'}`}
              >
                {range.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => window.print()}
            className="p-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl cursor-pointer"
            title="Print Report"
          >
            <Printer className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={handleExportCSV}
            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md shadow-blue-600/10 cursor-pointer"
            title="Export CSV Data"
          >
            <Download className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Main Layout gridsplit */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left hand report categories list */}
        <div className="w-full md:w-64 border-r border-slate-200 bg-white p-4 shrink-0 h-full flex flex-col space-y-2">
          <span className="px-3 text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Category Reports</span>
          
          {[
            { id: 'sales' as const, label: 'Sales & Revenue', icon: TrendingUp },
            { id: 'products' as const, label: 'Product Performance', icon: Package },
            { id: 'customers' as const, label: 'Customer CRM', icon: Users },
            { id: 'suppliers' as const, label: 'Supplier Liabilities', icon: Truck },
            { id: 'employees' as const, label: 'Staff Efficiency', icon: UserCheck },
            { id: 'expenses' as const, label: 'Expense Distribution', icon: DollarSign },
          ].map(item => {
            const isActive = activeReport === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveReport(item.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-blue-50 text-blue-600 font-bold border-l-4 border-blue-600' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <item.icon className="h-4.5 w-4.5 shrink-0" />
                  <span className="text-xs">{item.label}</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 opacity-65 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Right hand interactive reports viewport */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6">

          {/* REPORT VIEW: Sales & Revenue */}
          {activeReport === 'sales' && (
            <div className="space-y-6">
              {/* Sales Summary Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <span className="text-[10px] font-black uppercase text-slate-400">Gross Period Sales</span>
                  <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${grossSales.toFixed(2)}</p>
                  <span className="text-[9px] text-slate-400 mt-0.5 block">{filteredOrders.length} transactions processed</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <span className="text-[10px] font-black uppercase text-slate-400">Tax Collected (VAT)</span>
                  <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${totalTax.toFixed(2)}</p>
                  <span className="text-[9px] text-slate-400 mt-0.5 block">Estimated liabilities pool</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <span className="text-[10px] font-black uppercase text-slate-400">Average Basket Value</span>
                  <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${averageTicket.toFixed(2)}</p>
                  <span className="text-[9px] text-slate-400 mt-0.5 block">Value per checkout ticket</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <span className="text-[10px] font-black uppercase text-slate-400">Discounts Allowed</span>
                  <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${discountsGranted.toFixed(2)}</p>
                  <span className="text-[9px] text-slate-400 mt-0.5 block">Marketing margin impact</span>
                </div>
              </div>

              {/* Payment Methods Splits Chart Card */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">Payment Methods Breakdown</h3>
                  
                  <div className="space-y-3">
                    {['Cash', 'Credit', 'Card', 'Mobile Payment'].map(method => {
                      const totalAmt = paymentSplits[method] || 0;
                      const pct = grossSales > 0 ? (totalAmt / grossSales) * 100 : 0;
                      return (
                        <div key={method} className="space-y-1 text-xs">
                          <div className="flex justify-between font-bold text-slate-600">
                            <span>{method}</span>
                            <span className="font-mono">${totalAmt.toFixed(2)} ({pct.toFixed(1)}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-blue-600 h-full rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Peak Hours visual simulation */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">Peak Registers Checkout Hours</h3>
                  
                  {/* Custom CSS Bar chart bars representation */}
                  <div className="flex h-36 items-end justify-between gap-2 pt-4">
                    {[
                      { h: '08:00 AM', v: 10, fill: 'bg-blue-300' },
                      { h: '10:00 AM', v: 35, fill: 'bg-blue-400' },
                      { h: '12:00 PM', v: 90, fill: 'bg-blue-600' },
                      { h: '02:00 PM', v: 45, fill: 'bg-blue-400' },
                      { h: '04:00 PM', v: 75, fill: 'bg-blue-500' },
                      { h: '06:00 PM', v: 80, fill: 'bg-blue-500 animate-pulse' },
                    ].map((bar, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative">
                        <div className={`w-full ${bar.fill} rounded-t-lg transition-all`} style={{ height: `${bar.v}%` }} />
                        <span className="text-[8px] font-bold text-slate-400 font-mono rotate-12 mt-1 shrink-0">{bar.h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REPORT VIEW: Product Performance */}
          {activeReport === 'products' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Top Seller items */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                  <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1">
                    <TrendingUp className="h-4 w-4 text-emerald-500" />
                    Top Seller Products
                  </h3>
                  
                  <div className="divide-y divide-slate-100">
                    {topSellers.map((item, i) => (
                      <div key={item.id} className="py-2.5 flex justify-between text-xs">
                        <div className="flex gap-2">
                          <span className="font-mono text-slate-400 font-bold">#{i+1}</span>
                          <span className="font-bold text-slate-700">{item.name}</span>
                        </div>
                        <span className="font-mono font-bold text-slate-800">{item.qty} units sold</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Categories distribution representation */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">Category Revenue Splits</h3>
                  
                  <div className="space-y-3.5 text-xs">
                    {['Specialty Coffee', 'Loose Leaf Teas', 'Organic Milk', 'Syrups & Sweets'].map(cat => {
                      // Sum of product sales under this category
                      const catProducts = state.products.filter(p => p.category === cat).map(p => p.id);
                      const qty = productPerformanceRows.filter(p => catProducts.includes(p.id)).reduce((sum, p) => sum + p.qty, 0);
                      const revenue = productPerformanceRows.filter(p => catProducts.includes(p.id)).reduce((sum, p) => sum + p.revenue, 0);
                      return (
                        <div key={cat} className="flex justify-between items-center text-slate-600">
                          <div>
                            <span className="font-bold text-slate-700">{cat}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">{qty} units sold</span>
                          </div>
                          <span className="font-mono font-extrabold text-slate-800">${revenue.toFixed(2)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REPORT VIEW: Customer CRM Standing */}
          {activeReport === 'customers' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">Top Spender Customers Portfolio</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider font-bold">
                      <th className="py-2">Customer Code</th>
                      <th className="py-2">Full Name</th>
                      <th className="py-2">Loyalty Tier</th>
                      <th className="py-2 font-mono text-right">Points Pool</th>
                      <th className="py-2 font-mono text-right">Credit Balance</th>
                      <th className="py-2 font-mono text-right">CLV Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                    {state.customers.sort((a,b) => b.totalSpent - a.totalSpent).map(c => (
                      <tr key={c.id}>
                        <td className="py-2.5 font-mono text-slate-400">{c.customerCode || 'N/A'}</td>
                        <td className="py-2.5 text-slate-800 font-bold">{c.name}</td>
                        <td className="py-2.5">
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 uppercase text-slate-500">
                            {c.loyaltyTier}
                          </span>
                        </td>
                        <td className="py-2.5 font-mono text-right text-slate-700">{c.loyaltyPoints} PTS</td>
                        <td className="py-2.5 font-mono text-right text-rose-500">${c.creditBalance.toFixed(2)}</td>
                        <td className="py-2.5 font-mono text-right font-extrabold text-emerald-600">${c.totalSpent.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORT VIEW: Supplier liabilities & orders */}
          {activeReport === 'suppliers' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">Supplier Liabilities & Purchasing Report</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider font-bold">
                      <th className="py-2">Code</th>
                      <th className="py-2">Supplier</th>
                      <th className="py-2">Purchase Orders</th>
                      <th className="py-2 text-right">Total Purchase Value</th>
                      <th className="py-2 text-right">Liabilities Outstanding</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                    {state.suppliers.map(s => {
                      const pos = state.supplierOrders.filter(po => po.supplierId === s.id);
                      const totalVal = pos.reduce((sum, po) => sum + po.totalAmount, 0);
                      const liabilities = s.outstandingBalance;
                      return (
                        <tr key={s.id}>
                          <td className="py-2.5 font-mono text-slate-400">{s.id.slice(0, 8).toUpperCase()}</td>
                          <td className="py-2.5 text-slate-800 font-bold">{s.name}</td>
                          <td className="py-2.5">{pos.length} bulk POs</td>
                          <td className="py-2.5 font-mono text-right font-bold text-slate-700">${totalVal.toFixed(2)}</td>
                          <td className="py-2.5 font-mono text-right text-rose-500 font-bold">${liabilities.toFixed(2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORT VIEW: Employee Registers & commissions */}
          {activeReport === 'employees' && (
            <div className="space-y-6">
              {/* Cash discrepancies and shifts logs report */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">Clerk Cash Drawer Discrepancy Audits</h3>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider font-bold">
                        <th className="py-2">Clerk</th>
                        <th className="py-2">Shift Date</th>
                        <th className="py-2 font-mono text-right">Expected Float</th>
                        <th className="py-2 font-mono text-right">Actual Counted</th>
                        <th className="py-2 font-mono text-right">Drawer Difference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                      {state.shifts.map(sh => {
                        const diff = sh.cashDifference || 0;
                        return (
                          <tr key={sh.id}>
                            <td className="py-2.5 text-slate-800 font-bold">{sh.employeeName}</td>
                            <td className="py-2.5 font-mono text-slate-400">{new Date(sh.startTime).toLocaleDateString()}</td>
                            <td className="py-2.5 font-mono text-right">${sh.expectedCash.toFixed(2)}</td>
                            <td className="py-2.5 font-mono text-right">
                              {sh.actualCash !== undefined ? `$${sh.actualCash.toFixed(2)}` : 'Active'}
                            </td>
                            <td className="py-2.5 font-mono text-right">
                              {sh.actualCash !== undefined ? (
                                <span className={diff === 0 ? 'text-emerald-500 font-bold' : diff > 0 ? 'text-blue-500 font-bold' : 'text-rose-500 font-extrabold'}>
                                  {diff >= 0 ? '+' : ''}${diff.toFixed(2)}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">Open Session</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* REPORT VIEW: Expenses Distribution */}
          {activeReport === 'expenses' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 pb-2">Expenses Distribution Category breakdown</h3>
              
              <div className="space-y-4 max-w-lg mx-auto">
                {['Rent & Leases', 'Salaries', 'Utilities', 'Marketing', 'Software Subscriptions', 'Taxes', 'Other'].map(cat => {
                  const amt = state.expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
                  const totalExp = state.expenses.reduce((sum, e) => sum + e.amount, 0);
                  const pct = totalExp > 0 ? (amt / totalExp) * 100 : 0;
                  return (
                    <div key={cat} className="space-y-1 text-xs">
                      <div className="flex justify-between font-bold text-slate-600">
                        <span>{cat}</span>
                        <span className="font-mono">${amt.toFixed(2)} ({pct.toFixed(1)}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-rose-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
