/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Bell, 
  Plus, 
  Sun, 
  Moon, 
  Globe, 
  Building2, 
  ChevronDown, 
  Check, 
  User, 
  LogOut,
  Package, 
  Users, 
  FileText, 
  Truck,
  Sparkles,
  Command,
  X
} from 'lucide-react';
import { AppState, Employee, Product, Customer, Order, Supplier, SystemNotification } from '../types';

interface TopbarProps {
  state: AppState;
  setActiveTab: (tab: AppState['activeTab']) => void;
  setTheme: (theme: AppState['theme']) => void;
  setLanguage: (lang: AppState['language']) => void;
  onLogout: () => void;
  onQuickAddProduct: () => void;
  onQuickAddCustomer: () => void;
  onQuickAddExpense: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onClearAllNotifications: () => void;
  onAddToCart?: (product: Product) => void;
  onSelectCustomer?: (customer: Customer) => void;
  onViewOrder?: (order: Order) => void;
}

export default function Topbar({
  state,
  setActiveTab,
  setTheme,
  setLanguage,
  onLogout,
  onQuickAddProduct,
  onQuickAddCustomer,
  onQuickAddExpense,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onClearAllNotifications,
  onAddToCart,
  onSelectCustomer,
  onViewOrder
}: TopbarProps) {
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showQuickAddDropdown, setShowQuickAddDropdown] = useState(false);
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [activeCompany, setActiveCompany] = useState('Flagship Boutique Cafe & Store');

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const quickAddRef = useRef<HTMLDivElement>(null);
  const companyRef = useRef<HTMLDivElement>(null);

  const companies = [
    'Flagship Boutique Cafe & Store',
    'Downtown Outlet & Warehouse',
    'Mandalay Hill Resort Branch',
    'Ygn Junction City Terminal'
  ];

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotificationDropdown(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
      if (quickAddRef.current && !quickAddRef.current.contains(event.target as Node)) {
        setShowQuickAddDropdown(false);
      }
      if (companyRef.current && !companyRef.current.contains(event.target as Node)) {
        setShowCompanyDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hotkey listener: Cmd+K or '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchRef.current?.querySelector('input')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter search results
  const getSearchResults = () => {
    if (!searchQuery.trim()) return null;
    const query = searchQuery.toLowerCase();

    const matchedProducts = state.products.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.sku.toLowerCase().includes(query) || 
      p.barcode.includes(query) ||
      p.category.toLowerCase().includes(query)
    ).slice(0, 4);

    const matchedCustomers = state.customers.filter(c => 
      c.name.toLowerCase().includes(query) || 
      c.phone.includes(query) || 
      c.email.toLowerCase().includes(query)
    ).slice(0, 4);

    const matchedOrders = state.orders.filter(o => 
      o.receiptNumber.toLowerCase().includes(query) || 
      (o.customerName && o.customerName.toLowerCase().includes(query))
    ).slice(0, 4);

    const matchedSuppliers = state.suppliers.filter(s => 
      s.name.toLowerCase().includes(query) || 
      s.companyName.toLowerCase().includes(query)
    ).slice(0, 4);

    return {
      products: matchedProducts,
      customers: matchedCustomers,
      orders: matchedOrders,
      suppliers: matchedSuppliers,
      total: matchedProducts.length + matchedCustomers.length + matchedOrders.length + matchedSuppliers.length
    };
  };

  const results = getSearchResults();
  const unreadNotifs = state.notifications.filter(n => !n.read);

  const handleProductResultClick = (product: Product) => {
    if (onAddToCart) {
      onAddToCart(product);
      setSearchQuery('');
      setShowSearchDropdown(false);
      setActiveTab('terminal');
    }
  };

  const handleCustomerResultClick = (customer: Customer) => {
    if (onSelectCustomer) {
      onSelectCustomer(customer);
      setSearchQuery('');
      setShowSearchDropdown(false);
      setActiveTab('terminal');
    } else {
      setActiveTab('customers');
    }
  };

  const handleOrderResultClick = (order: Order) => {
    if (onViewOrder) {
      onViewOrder(order);
    }
    setSearchQuery('');
    setShowSearchDropdown(false);
    setActiveTab('invoices');
  };

  return (
    <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 z-20 shrink-0 sticky top-0" id="topbar-container">
      {/* Location / Company Selector */}
      <div className="flex items-center gap-4">
        <div ref={companyRef} className="relative">
          <button 
            onClick={() => setShowCompanyDropdown(!showCompanyDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50 border border-slate-200 rounded-xl transition-all cursor-pointer"
          >
            <Building2 className="h-4.5 w-4.5 text-slate-500" />
            <span className="text-sm font-semibold text-slate-700 max-w-[200px] truncate">{activeCompany}</span>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>

          {showCompanyDropdown && (
            <div className="absolute left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-150 p-2 z-50">
              <span className="px-3 py-1.5 text-[10px] text-slate-400 font-bold tracking-widest block font-mono">SELECT BUSINESS NODE</span>
              {companies.map((comp) => (
                <button
                  key={comp}
                  onClick={() => {
                    setActiveCompany(comp);
                    setShowCompanyDropdown(false);
                  }}
                  className="w-full flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-lg text-left text-sm font-medium transition-colors cursor-pointer"
                >
                  <span className={comp === activeCompany ? 'text-blue-600 font-bold' : 'text-slate-700'}>{comp}</span>
                  {comp === activeCompany && <Check className="h-4 w-4 text-blue-600" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Global Interactive Search Center */}
      <div ref={searchRef} className="hidden lg:block w-full max-w-xl relative">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search products, invoices, loyalty accounts, suppliers... (Press ⌘K)"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchDropdown(true);
            }}
            onFocus={() => setShowSearchDropdown(true)}
            className="w-full bg-slate-50/80 border border-slate-200 rounded-2xl py-2 pl-10 pr-12 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-sans"
          />
          {searchQuery ? (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-3 flex items-center p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <div className="absolute inset-y-0 right-3.5 flex items-center text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded-md text-slate-400 font-mono select-none h-5 my-auto">
              ⌘K
            </div>
          )}
        </div>

        {/* Global Instant Results Panel */}
        {showSearchDropdown && results && (
          <div className="absolute top-12 left-0 w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[500px] overflow-y-auto p-4 z-50">
            {results.total === 0 ? (
              <div className="text-center py-8">
                <Search className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-600">No matching enterprise entities found</p>
                <p className="text-xs text-slate-400 mt-0.5">Try searching barcode, SKU, contact name, or receipts.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Product Section */}
                {results.products.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold tracking-widest uppercase mb-1 font-mono border-b border-slate-100 pb-1">
                      <Package className="h-3 w-3" /> PRODUCTS
                    </div>
                    <div className="space-y-1">
                      {results.products.map(p => (
                        <div 
                          key={p.id}
                          onClick={() => handleProductResultClick(p)}
                          className="flex items-center justify-between p-2 hover:bg-blue-50/55 rounded-xl cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <img src={p.image} alt="" className="h-7 w-7 rounded-lg object-cover" referrerPolicy="no-referrer" />
                            <div>
                              <p className="text-xs font-semibold text-slate-700">{p.name}</p>
                              <p className="text-[10px] text-slate-400 font-mono">SKU: {p.sku} | Stock: {p.stock} {p.unit}</p>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-slate-800">${p.sellingPrice.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Customers Section */}
                {results.customers.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold tracking-widest uppercase mb-1 font-mono border-b border-slate-100 pb-1">
                      <Users className="h-3 w-3" /> LOYALTY CUSTOMERS
                    </div>
                    <div className="space-y-1">
                      {results.customers.map(c => (
                        <div 
                          key={c.id}
                          onClick={() => handleCustomerResultClick(c)}
                          className="flex items-center justify-between p-2 hover:bg-emerald-50/50 rounded-xl cursor-pointer transition-colors"
                        >
                          <div>
                            <p className="text-xs font-semibold text-slate-700">{c.name}</p>
                            <p className="text-[10px] text-slate-400">{c.phone} | {c.email}</p>
                          </div>
                          <span className="px-2 py-0.5 text-[9px] font-extrabold rounded bg-emerald-50 text-emerald-600 border border-emerald-100">
                            {c.loyaltyTier}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Orders / Invoices Section */}
                {results.orders.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold tracking-widest uppercase mb-1 font-mono border-b border-slate-100 pb-1">
                      <FileText className="h-3 w-3" /> INVOICES & ORDERS
                    </div>
                    <div className="space-y-1">
                      {results.orders.map(o => (
                        <div 
                          key={o.id}
                          onClick={() => handleOrderResultClick(o)}
                          className="flex items-center justify-between p-2 hover:bg-violet-50/50 rounded-xl cursor-pointer transition-colors"
                        >
                          <div>
                            <p className="text-xs font-semibold text-slate-700">{o.receiptNumber}</p>
                            <p className="text-[10px] text-slate-400">{o.customerName || 'Walk-In Guest'} | {o.paymentType}</p>
                          </div>
                          <span className="text-xs font-bold text-slate-800">${o.total.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suppliers Section */}
                {results.suppliers.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold tracking-widest uppercase mb-1 font-mono border-b border-slate-100 pb-1">
                      <Truck className="h-3 w-3" /> SUPPLIERS
                    </div>
                    <div className="space-y-1">
                      {results.suppliers.map(s => (
                        <div 
                          key={s.id}
                          onClick={() => {
                            setActiveTab('suppliers');
                            setShowSearchDropdown(false);
                            setSearchQuery('');
                          }}
                          className="flex items-center justify-between p-2 hover:bg-amber-50/50 rounded-xl cursor-pointer transition-colors"
                        >
                          <div>
                            <p className="text-xs font-semibold text-slate-700">{s.name}</p>
                            <p className="text-[10px] text-slate-400">{s.companyName} | {s.contactPerson}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls Area */}
      <div className="flex items-center gap-4">
        {/* Language Switcher */}
        <button 
          onClick={() => setLanguage(state.language === 'EN' ? 'MM' : 'EN')}
          className="p-2 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all text-slate-600 font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:border-slate-300"
          title="Toggle Language"
        >
          <Globe className="h-3.5 w-3.5" />
          <span>{state.language === 'EN' ? 'MM (မြန်မာ)' : 'EN (English)'}</span>
        </button>

        {/* Quick Add Dropdown */}
        <div ref={quickAddRef} className="relative">
          <button 
            onClick={() => setShowQuickAddDropdown(!showQuickAddDropdown)}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-md shadow-blue-600/10 transition-all cursor-pointer hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" />
            <span>Quick Create</span>
            <ChevronDown className="h-3 w-3" />
          </button>

          {showQuickAddDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-150 p-2 z-50">
              <span className="px-3 py-1.5 text-[9px] text-slate-400 font-bold tracking-widest block font-mono">ENTERPRISE CREATE</span>
              <button 
                onClick={() => { onQuickAddProduct(); setShowQuickAddDropdown(false); }}
                className="w-full flex items-center gap-2.5 p-2 hover:bg-slate-50 text-slate-700 rounded-lg text-left text-xs font-medium cursor-pointer"
              >
                <Package className="h-4 w-4 text-slate-500" />
                <span>New Product Inventory</span>
              </button>
              <button 
                onClick={() => { onQuickAddCustomer(); setShowQuickAddDropdown(false); }}
                className="w-full flex items-center gap-2.5 p-2 hover:bg-slate-50 text-slate-700 rounded-lg text-left text-xs font-medium cursor-pointer"
              >
                <Users className="h-4 w-4 text-slate-500" />
                <span>New Loyalty Member</span>
              </button>
              <button 
                onClick={() => { onQuickAddExpense(); setShowQuickAddDropdown(false); }}
                className="w-full flex items-center gap-2.5 p-2 hover:bg-slate-50 text-slate-700 rounded-lg text-left text-xs font-medium cursor-pointer"
              >
                <FileText className="h-4 w-4 text-slate-500" />
                <span>New Expense Ledger</span>
              </button>
            </div>
          )}
        </div>

        {/* System Notifications Bell */}
        <div ref={notifRef} className="relative">
          <button 
            onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
            className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800 rounded-xl transition-all cursor-pointer relative"
          >
            <Bell className="h-4.5 w-4.5" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-0 right-0 h-4 w-4 bg-red-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                {unreadNotifs.length}
              </span>
            )}
          </button>

          {showNotificationDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                <span className="text-xs font-bold text-slate-800">Notifications ({state.notifications.length})</span>
                <div className="flex gap-2">
                  <button 
                    onClick={onMarkAllNotificationsRead}
                    className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Read All
                  </button>
                  <button 
                    onClick={onClearAllNotifications}
                    className="text-[10px] text-red-500 font-bold hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {state.notifications.length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-400">All quiet. No alerts.</p>
                ) : (
                  state.notifications.map((n) => (
                    <div 
                      key={n.id}
                      onClick={() => onMarkNotificationRead(n.id)}
                      className={`p-2.5 rounded-xl text-left border cursor-pointer transition-colors ${
                        n.read 
                          ? 'bg-slate-50 border-slate-100' 
                          : 'bg-blue-50/30 border-blue-100/50 hover:bg-blue-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className={`text-[9px] font-extrabold uppercase tracking-wider ${
                          n.type === 'error' ? 'text-red-600' : 
                          n.type === 'warning' ? 'text-amber-600' : 
                          n.type === 'success' ? 'text-emerald-600' : 'text-blue-600'
                        }`}>
                          {n.title}
                        </span>
                        <span className="text-[8px] text-slate-400 font-mono">
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600 font-medium">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Card / Signout Dropdown */}
        {state.currentEmployee && (
          <div ref={profileRef} className="relative">
            <button 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <div className="h-9 w-9 bg-slate-900 border border-slate-800 text-white font-bold rounded-xl flex items-center justify-center text-xs group-hover:bg-blue-600 group-hover:border-blue-500 transition-all shadow-md">
                {state.currentEmployee.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-700 leading-tight group-hover:text-blue-600 transition-colors">
                  {state.currentEmployee.name}
                </span>
                <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">
                  {state.currentEmployee.role}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-400 hidden sm:block group-hover:text-slate-600" />
            </button>

            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-150 p-2 z-50">
                <div className="p-2 border-b border-slate-100 mb-1.5 text-left">
                  <p className="text-xs font-bold text-slate-800">{state.currentEmployee.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{state.currentEmployee.email}</p>
                </div>
                <button 
                  onClick={() => {
                    setActiveTab('employees');
                    setShowProfileDropdown(false);
                  }}
                  className="w-full flex items-center gap-2 p-2 hover:bg-slate-50 text-slate-700 rounded-lg text-left text-xs font-semibold cursor-pointer"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span>Configure Shift</span>
                </button>
                <button 
                  onClick={() => {
                    onLogout();
                    setShowProfileDropdown(false);
                  }}
                  className="w-full flex items-center gap-2 p-2 hover:bg-red-50 text-red-600 rounded-lg text-left text-xs font-bold cursor-pointer border-t border-slate-100 mt-1.5"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
