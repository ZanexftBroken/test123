/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Users, 
  Layers, 
  Calendar,
  Sparkles,
  Zap,
  Activity,
  FileText,
  UserCheck,
  ChevronRight
} from 'lucide-react';
import { AppState, Order, Product } from '../types';

interface DashboardProps {
  state: AppState;
  setActiveTab: (tab: AppState['activeTab']) => void;
  onViewOrder?: (order: Order) => void;
}

export default function Dashboard({ state, setActiveTab, onViewOrder }: DashboardProps) {
  const [chartMode, setChartMode] = useState<'sales' | 'profit' | 'expenses'>('sales');

  const todayStr = new Date().toISOString().split('T')[0];

  // Helper to check if ISO string is today
  const isToday = (isoString: string) => {
    return isoString.startsWith(todayStr);
  };

  // Stats calculations
  const todayOrders = state.orders.filter(o => isToday(o.createdAt));
  const todayRevenue = todayOrders.filter(o => o.paymentStatus !== 'Refunded').reduce((acc, o) => acc + o.total, 0);
  
  // Calculate cost prices for today's orders
  const todayCost = todayOrders.filter(o => o.paymentStatus !== 'Refunded').reduce((acc, o) => {
    const orderCost = o.items.reduce((sum, item) => sum + ((item.product.costPrice || 0) * item.quantity), 0);
    return acc + orderCost;
  }, 0);
  
  const todayProfit = Math.max(0, todayRevenue - todayCost);

  // Today's expenses
  const todayExpenses = state.expenses
    .filter(e => e.date === todayStr)
    .reduce((acc, e) => acc + e.amount, 0);

  // Pending COD / Credit
  const pendingCOD = state.orders
    .filter(o => o.paymentType === 'COD' && o.paymentStatus === 'On Account')
    .reduce((acc, o) => acc + o.total, 0);

  const pendingCredit = state.orders
    .filter(o => o.paymentType === 'Credit' && o.paymentStatus === 'On Account')
    .reduce((acc, o) => acc + o.total, 0);

  // Inventory Metrics
  const inventoryValue = state.products.reduce((acc, p) => acc + (p.stock * p.costPrice), 0);
  const retailValue = state.products.reduce((acc, p) => acc + (p.stock * p.sellingPrice), 0);
  const lowStockCount = state.products.filter(p => p.stock <= p.minStock).length;

  // Monthly Growth (vs yesterday or average)
  const previousOrders = state.orders.filter(o => !isToday(o.createdAt));
  const previousAverageDailyRev = previousOrders.length > 0 
    ? previousOrders.reduce((acc, o) => acc + o.total, 0) / 7 // crude 7-day average
    : 100;
  const revenueGrowthPercent = Math.min(150, Math.max(-90, Math.round(((todayRevenue - previousAverageDailyRev) / previousAverageDailyRev) * 100)));

  // Top Selling Products (by quantity)
  const productSalesMap: { [id: string]: { name: string, qty: number, rev: number, category: string, image: string } } = {};
  state.orders.filter(o => o.paymentStatus !== 'Refunded').forEach(order => {
    order.items.forEach(item => {
      if (!productSalesMap[item.product.id]) {
        productSalesMap[item.product.id] = {
          name: item.product.name,
          qty: 0,
          rev: 0,
          category: item.product.category,
          image: item.product.image
        };
      }
      productSalesMap[item.product.id].qty += item.quantity;
      productSalesMap[item.product.id].rev += item.unitPrice * item.quantity;
    });
  });

  const sortedSales = Object.entries(productSalesMap)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.qty - a.qty);

  const topSelling = sortedSales.slice(0, 4);
  
  // Worst Selling Products (lowest sales but has stock)
  const worstSelling = state.products
    .map(p => {
      const sold = productSalesMap[p.id]?.qty || 0;
      return {
        id: p.id,
        name: p.name,
        qty: sold,
        stock: p.stock,
        category: p.category,
        image: p.image
      };
    })
    .sort((a, b) => a.qty - b.qty)
    .slice(0, 4);

  // --- Gorgeous Custom SVG Chart Processing ---
  // Aggregate past 7 days of metrics (Sales, Profit, Expenses)
  const getPast7DaysData = () => {
    const dataList = [];
    const base = Date.now();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString([], { weekday: 'short' });

      // Calculate orders on this day
      const dayOrders = state.orders.filter(o => o.createdAt.startsWith(dateStr) && o.paymentStatus !== 'Refunded');
      const sales = dayOrders.reduce((sum, o) => sum + o.total, 0);
      
      const cost = dayOrders.reduce((sum, o) => {
        const orderCost = o.items.reduce((s, it) => s + (it.product.costPrice * it.quantity), 0);
        return sum + orderCost;
      }, 0);
      const profit = Math.max(0, sales - cost);

      const expenses = state.expenses
        .filter(e => e.date === dateStr)
        .reduce((sum, e) => sum + e.amount, 0);

      dataList.push({ label, sales, profit, expenses });
    }
    return dataList;
  };

  const chartData = getPast7DaysData();
  const maxChartVal = Math.max(...chartData.map(d => Math.max(d.sales, d.profit, d.expenses, 100))) * 1.15;

  // Map value to SVG Y coordinate (height is 200px, padding top 20px, bottom 20px)
  const getY = (val: number) => {
    return 180 - (val / maxChartVal) * 140;
  };

  // Generate SVG paths for Sales spline/line
  const generateSalesPath = () => {
    let path = `M 30 ${getY(chartData[0].sales)}`;
    for (let i = 1; i < chartData.length; i++) {
      const x = 30 + i * 85;
      const y = getY(chartData[i].sales);
      path += ` L ${x} ${y}`;
    }
    return path;
  };

  const generateSalesAreaPath = () => {
    let path = `M 30 180 L 30 ${getY(chartData[0].sales)}`;
    for (let i = 1; i < chartData.length; i++) {
      const x = 30 + i * 85;
      const y = getY(chartData[i].sales);
      path += ` L ${x} ${y}`;
    }
    path += ` L ${(30 + 6 * 85)} 180 Z`;
    return path;
  };

  const generateProfitPath = () => {
    let path = `M 30 ${getY(chartData[0].profit)}`;
    for (let i = 1; i < chartData.length; i++) {
      const x = 30 + i * 85;
      const y = getY(chartData[i].profit);
      path += ` L ${x} ${y}`;
    }
    return path;
  };

  const generateProfitAreaPath = () => {
    let path = `M 30 180 L 30 ${getY(chartData[0].profit)}`;
    for (let i = 1; i < chartData.length; i++) {
      const x = 30 + i * 85;
      const y = getY(chartData[i].profit);
      path += ` L ${x} ${y}`;
    }
    path += ` L ${(30 + 6 * 85)} 180 Z`;
    return path;
  };

  const generateExpensesPath = () => {
    let path = `M 30 ${getY(chartData[0].expenses)}`;
    for (let i = 1; i < chartData.length; i++) {
      const x = 30 + i * 85;
      const y = getY(chartData[i].expenses);
      path += ` L ${x} ${y}`;
    }
    return path;
  };

  const generateExpensesAreaPath = () => {
    let path = `M 30 180 L 30 ${getY(chartData[0].expenses)}`;
    for (let i = 1; i < chartData.length; i++) {
      const x = 30 + i * 85;
      const y = getY(chartData[i].expenses);
      path += ` L ${x} ${y}`;
    }
    path += ` L ${(30 + 6 * 85)} 180 Z`;
    return path;
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50" id="dashboard-tab">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-2xl border border-slate-800 text-white shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.15),transparent_40%)]"></div>
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3.5 bg-blue-600/20 border border-blue-500/30 rounded-xl">
            <Zap className="h-6 w-6 text-blue-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
              Swift Diagnostics Center <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full font-mono">LIVE SYNC</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-300 font-medium mt-0.5">
              Welcome back, <span className="text-white font-bold">{state.currentEmployee?.name || 'Administrator'}</span>. Here is your enterprise performance breakdown.
            </p>
          </div>
        </div>

        <div className="flex gap-2.5 relative z-10 shrink-0">
          <button 
            onClick={() => setActiveTab('terminal')}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all cursor-pointer hover:-translate-y-0.5"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Launch POS Terminal</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Today's Revenue */}
        <div className="bg-white border border-slate-150 p-5 rounded-2xl hover:shadow-xl hover:border-slate-300 transition-all group relative overflow-hidden">
          <div className="absolute top-0 left-0 h-1 w-full bg-blue-600"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Revenue</span>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600 group-hover:scale-110 transition-transform">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-800">${todayRevenue.toFixed(2)}</span>
            <span className={`text-[10px] font-bold flex items-center ${revenueGrowthPercent >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              {revenueGrowthPercent >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {Math.abs(revenueGrowthPercent)}%
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium mt-1">Average vs past daily sales</p>
        </div>

        {/* Today's Net Profit */}
        <div className="bg-white border border-slate-150 p-5 rounded-2xl hover:shadow-xl hover:border-slate-300 transition-all group relative overflow-hidden">
          <div className="absolute top-0 left-0 h-1 w-full bg-emerald-500"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Profit</span>
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600 group-hover:scale-110 transition-transform">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-800">${todayProfit.toFixed(2)}</span>
            <span className="text-[10px] text-emerald-500 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
              {todayRevenue > 0 ? Math.round((todayProfit / todayRevenue) * 100) : 0}% Margin
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium mt-1">Net profit after inventory COGS</p>
        </div>

        {/* Today's Expenses */}
        <div className="bg-white border border-slate-150 p-5 rounded-2xl hover:shadow-xl hover:border-slate-300 transition-all group relative overflow-hidden">
          <div className="absolute top-0 left-0 h-1 w-full bg-red-500"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Expenses</span>
            <div className="p-2 bg-red-50 rounded-lg text-red-500 group-hover:scale-110 transition-transform">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-800">${todayExpenses.toFixed(2)}</span>
            <span className="text-[10px] text-slate-400 font-medium">Log Entries today</span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium mt-1">Operating expense and purchases</p>
        </div>

        {/* Today's Orders / Invoices */}
        <div className="bg-white border border-slate-150 p-5 rounded-2xl hover:shadow-xl hover:border-slate-300 transition-all group relative overflow-hidden">
          <div className="absolute top-0 left-0 h-1 w-full bg-violet-600"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Invoices</span>
            <div className="p-2 bg-violet-50 rounded-lg text-violet-600 group-hover:scale-110 transition-transform">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-800">{todayOrders.length}</span>
            <span className="text-[10px] text-violet-500 font-bold bg-violet-50 px-1.5 py-0.5 rounded border border-violet-100">
              Avg ${(todayRevenue / Math.max(1, todayOrders.length)).toFixed(2)} / tkt
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium mt-1">Completed checkout sessions</p>
        </div>
      </div>

      {/* Advanced Diagnostics Section (Graph and Secondary Metrics) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core Sales Graph (Glow Spline) */}
        <div className="lg:col-span-2 bg-white border border-slate-150 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-150">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Operational Trends (7-Day Overview)</h3>
                <p className="text-xs text-slate-400 mt-0.5">Advanced live-compiled charting metrics</p>
              </div>

              {/* Chart Mode Toggles */}
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                  onClick={() => setChartMode('sales')}
                  className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    chartMode === 'sales' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sales
                </button>
                <button 
                  onClick={() => setChartMode('profit')}
                  className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    chartMode === 'profit' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Profit
                </button>
                <button 
                  onClick={() => setChartMode('expenses')}
                  className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    chartMode === 'expenses' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Expenses
                </button>
              </div>
            </div>

            {/* Glowing Custom SVG Line/Area Graph */}
            <div className="mt-6 relative">
              <svg viewBox="0 0 580 200" className="w-full h-48 overflow-visible">
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0"/>
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22C55E" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#22C55E" stopOpacity="0.0"/>
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#EF4444" stopOpacity="0.0"/>
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                <line x1="30" y1="40" x2="540" y2="40" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="30" y1="110" x2="540" y2="110" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="30" y1="180" x2="540" y2="180" stroke="#CBD5E1" strokeWidth="1.5" />

                {/* Y-axis labels */}
                <text x="22" y="44" textAnchor="end" className="text-[9px] fill-slate-400 font-mono font-bold">${Math.round(maxChartVal * 0.75)}</text>
                <text x="22" y="114" textAnchor="end" className="text-[9px] fill-slate-400 font-mono font-bold">${Math.round(maxChartVal * 0.35)}</text>
                <text x="22" y="184" textAnchor="end" className="text-[9px] fill-slate-400 font-mono font-bold">$0</text>

                {/* Dynamic Rendering of Area + Spline Lines based on selected Mode */}
                {chartMode === 'sales' && (
                  <>
                    <path d={generateSalesAreaPath()} fill="url(#salesGrad)" />
                    <path d={generateSalesPath()} fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    {chartData.map((d, i) => (
                      <circle key={i} cx={30 + i * 85} cy={getY(d.sales)} r="4" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
                    ))}
                  </>
                )}

                {chartMode === 'profit' && (
                  <>
                    <path d={generateProfitAreaPath()} fill="url(#profitGrad)" />
                    <path d={generateProfitPath()} fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    {chartData.map((d, i) => (
                      <circle key={i} cx={30 + i * 85} cy={getY(d.profit)} r="4" fill="#FFFFFF" stroke="#22C55E" strokeWidth="2.5" />
                    ))}
                  </>
                )}

                {chartMode === 'expenses' && (
                  <>
                    <path d={generateExpensesAreaPath()} fill="url(#expenseGrad)" />
                    <path d={generateExpensesPath()} fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    {chartData.map((d, i) => (
                      <circle key={i} cx={30 + i * 85} cy={getY(d.expenses)} r="4" fill="#FFFFFF" stroke="#EF4444" strokeWidth="2.5" />
                    ))}
                  </>
                )}

                {/* X-axis labels */}
                {chartData.map((d, i) => (
                  <text key={i} x={30 + i * 85} y="196" textAnchor="middle" className="text-[10px] fill-slate-400 font-semibold">{d.label}</text>
                ))}
              </svg>
            </div>
          </div>

          <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs mt-4">
            <span className="font-semibold text-slate-500">Selected Metric Avg Daily:</span>
            <span className="font-black text-slate-800">
              ${(chartData.reduce((acc, d) => acc + (chartMode === 'sales' ? d.sales : chartMode === 'profit' ? d.profit : d.expenses), 0) / 7).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Secondary Auxiliary Status Metrics (COD, outstanding credit, assets, low stock) */}
        <div className="space-y-4">
          {/* Inventory Asset Value */}
          <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Inventory Asset Value</span>
              <h4 className="text-xl font-extrabold text-slate-800 mt-1">${inventoryValue.toFixed(2)}</h4>
              <p className="text-[10px] text-slate-400 font-medium mt-1">Retail Valuation: ${retailValue.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Layers className="h-5 w-5" />
            </div>
          </div>

          {/* Pending COD On Account */}
          <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending Cash On Delivery (COD)</span>
              <h4 className="text-xl font-extrabold text-slate-800 mt-1">${pendingCOD.toFixed(2)}</h4>
              <p className="text-[10px] text-slate-400 font-medium mt-1">Cash to be collected on dispatch</p>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>

          {/* Outstanding Customer Store Credit */}
          <div className="bg-white border border-slate-150 p-5 rounded-2xl shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Outstanding Store Credit</span>
              <h4 className="text-xl font-extrabold text-slate-800 mt-1">${pendingCredit.toFixed(2)}</h4>
              <p className="text-[10px] text-slate-400 font-medium mt-1">On-Account invoices outstanding</p>
            </div>
            <div className="p-3 bg-red-50 text-red-600 rounded-xl">
              <Users className="h-5 w-5" />
            </div>
          </div>

          {/* Low Stock Items Alert Button */}
          <div 
            onClick={() => setActiveTab('products')}
            className={`p-5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
              lowStockCount > 0 
                ? 'bg-amber-50 border-amber-200 hover:border-amber-300' 
                : 'bg-white border-slate-150 hover:border-slate-300'
            }`}
          >
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Low Stock Alert</span>
              <h4 className={`text-xl font-extrabold mt-1 ${lowStockCount > 0 ? 'text-amber-600' : 'text-slate-800'}`}>
                {lowStockCount} Products
              </h4>
              <p className="text-[10px] text-slate-400 font-medium mt-1">Below minimum threshold</p>
            </div>
            <div className={`p-3 rounded-xl ${lowStockCount > 0 ? 'bg-amber-100 text-amber-600 animate-pulse' : 'bg-slate-50 text-slate-400'}`}>
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Diagnostics: Top Selling and Worst Selling Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <div className="bg-white border border-slate-150 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-150 mb-4">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Top Selling Products</h3>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Highest volume sales performance</p>
            </div>
            <span className="text-[9px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-widest font-mono">MARGIN KING</span>
          </div>

          <div className="space-y-2.5">
            {topSelling.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No sales transactions logged yet.</p>
            ) : (
              topSelling.map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl border border-transparent hover:border-slate-100 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-slate-300 w-5 text-center font-mono">#{idx + 1}</span>
                    <img src={p.image} alt="" className="h-8 w-8 rounded-lg object-cover bg-slate-50" referrerPolicy="no-referrer" />
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{p.name}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{p.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-slate-800">{p.qty} sold</p>
                    <p className="text-[10px] text-slate-400 font-mono font-bold">${p.rev.toFixed(2)} rev</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Worst Selling Products */}
        <div className="bg-white border border-slate-150 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-150 mb-4">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Worst Selling Products / Dead Stock</h3>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Low velocity inventory log</p>
            </div>
            <span className="text-[9px] bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded border border-red-100 uppercase tracking-widest font-mono">STAGNANT CAPITAL</span>
          </div>

          <div className="space-y-2.5">
            {worstSelling.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No catalog items identified.</p>
            ) : (
              worstSelling.map((p, idx) => (
                <div key={p.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl border border-transparent hover:border-slate-100 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-slate-300 w-5 text-center font-mono">#{idx + 1}</span>
                    <img src={p.image} alt="" className="h-8 w-8 rounded-lg object-cover bg-slate-50" referrerPolicy="no-referrer" />
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{p.name}</p>
                      <p className="text-[10px] text-slate-400 font-medium">Stock: {p.stock} units</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-slate-800">{p.qty} sold</p>
                    <p className="text-[10px] text-slate-400 font-mono font-bold">Dead asset</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders Stream & Activity Logs */}
      <div className="bg-white border border-slate-150 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-150 mb-4">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Real-time Transaction Ledger</h3>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">Latest sales and invoicing events</p>
          </div>
          <button 
            onClick={() => setActiveTab('invoices')}
            className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 cursor-pointer"
          >
            <span>View All Ledger</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 font-bold border-b border-slate-100">
                <th className="py-2 pb-3">Receipt Number</th>
                <th className="py-2 pb-3">Timestamp</th>
                <th className="py-2 pb-3">Customer</th>
                <th className="py-2 pb-3">Cashier</th>
                <th className="py-2 pb-3 text-right">Payment Type</th>
                <th className="py-2 pb-3 text-right">Status</th>
                <th className="py-2 pb-3 text-right">Total Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.orders.slice(0, 5).map((order) => (
                <tr 
                  key={order.id} 
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => {
                    if (onViewOrder) {
                      onViewOrder(order);
                      setActiveTab('invoices');
                    }
                  }}
                >
                  <td className="py-3 font-bold text-blue-600 font-mono">{order.receiptNumber}</td>
                  <td className="py-3 text-slate-500 font-medium">
                    {new Date(order.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td className="py-3 text-slate-700 font-semibold">{order.customerName || 'Walk-In Guest'}</td>
                  <td className="py-3 text-slate-500 font-medium">{order.cashierName}</td>
                  <td className="py-3 text-right text-slate-600 font-semibold">{order.paymentType}</td>
                  <td className="py-3 text-right">
                    <span className={`px-2 py-0.5 text-[9px] font-extrabold rounded-full ${
                      order.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                      order.paymentStatus === 'Refunded' ? 'bg-red-50 text-red-600 border border-red-100' :
                      'bg-amber-50 text-amber-600 border border-amber-100'
                    }`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right font-extrabold text-slate-800">${order.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
