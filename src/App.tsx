/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { swiftDB, dbSubscribe } from './lib/db';
import { AppState, Product, Customer, Order, Supplier, SupplierOrder, Employee } from './types';
import { Clock, LayoutDashboard, ShoppingCart, Package, FileText, UserCheck } from 'lucide-react';

// Importing Custom Unified Components
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './components/Dashboard';
import Terminal from './components/Terminal';
import Products from './components/Products';
import Customers from './components/Customers';
import Invoices from './components/Invoices';
import Suppliers from './components/Suppliers';
import Employees from './components/Employees';
import Login from './components/Login';
import Accounting from './components/Accounting';
import Reports from './components/Reports';
import DataDesk from './components/DataDesk';
import AICommandDesk from './components/AICommandDesk';
import SecuritySystem from './components/SecuritySystem';

export default function App() {
  const [state, setState] = useState<AppState>(swiftDB.getState());
  const [showInactivityModal, setShowInactivityModal] = useState(false);
  const [logoutCountdown, setLogoutCountdown] = useState(30);

  // High performance state subscription
  useEffect(() => {
    const unsubscribe = dbSubscribe(() => {
      setState({ ...swiftDB.getState() });
    });
    return () => unsubscribe();
  }, []);

  // --- Session Inactivity Timer ---
  useEffect(() => {
    if (!state.currentEmployee) {
      setShowInactivityModal(false);
      return;
    }

    let inactivityTimer: any;

    const resetInactivityTimer = () => {
      setShowInactivityModal(false);
      setLogoutCountdown(30);
      
      clearTimeout(inactivityTimer);

      // 5 Minutes (300000ms) of absolute screen inactivity
      inactivityTimer = setTimeout(() => {
        setShowInactivityModal(true);
      }, 300000);
    };

    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    activityEvents.forEach(evt => window.addEventListener(evt, resetInactivityTimer));

    resetInactivityTimer();

    return () => {
      clearTimeout(inactivityTimer);
      activityEvents.forEach(evt => window.removeEventListener(evt, resetInactivityTimer));
    };
  }, [state.currentEmployee]);

  // Handle countdown interval when inactivity warning is triggered
  useEffect(() => {
    let interval: any;
    if (showInactivityModal) {
      interval = setInterval(() => {
        setLogoutCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            swiftDB.logout();
            setShowInactivityModal(false);
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showInactivityModal]);

  // --- Handlers linking components directly to SwiftDatabase actions ---
  const handleCheckout = (orderData: Omit<Order, 'id' | 'receiptNumber' | 'createdAt'>): Order => {
    return swiftDB.checkoutOrder(orderData);
  };

  const handleSaveProduct = (product: Product) => {
    swiftDB.saveProduct(product);
  };

  const handleDeleteProduct = (id: string) => {
    swiftDB.deleteProduct(id);
  };

  const handleSaveCustomer = (customer: Customer) => {
    swiftDB.saveCustomer(customer);
  };

  const handleDeleteCustomer = (id: string) => {
    swiftDB.deleteCustomer(id);
  };

  const handleRefundOrder = (orderId: string, reason: string) => {
    swiftDB.refundOrder(orderId, reason);
  };

  const handleSaveSupplier = (supplier: Supplier) => {
    swiftDB.saveSupplier(supplier);
  };

  const handleDeleteSupplier = (id: string) => {
    swiftDB.deleteSupplier(id);
  };

  const handleSaveSupplierOrder = (so: SupplierOrder) => {
    swiftDB.saveSupplierOrder(so);
  };

  const handleSaveEmployee = (emp: Employee) => {
    swiftDB.saveEmployee(emp);
  };

  const handleDeleteEmployee = (id: string) => {
    swiftDB.deleteEmployee(id);
  };

  const handleOpenShift = (clerkId: string, openingFloat: number) => {
    swiftDB.clockIn(clerkId, openingFloat);
  };

  const handleCloseShift = (closingFloat: number) => {
    swiftDB.clockOut(closingFloat, 'Shift closed via Clerk desk');
  };

  // --- Dynamic Tab Routing Engine ---
  const renderActiveScreen = () => {
    switch (state.activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            state={state} 
            setActiveTab={(tab) => swiftDB.setActiveTab(tab)} 
          />
        );
      case 'terminal':
        return (
          <Terminal 
            state={state} 
            onCheckout={handleCheckout} 
            onAddCustomer={(c) => swiftDB.saveCustomer(c)}
            onOpenShift={() => swiftDB.setActiveTab('employees')}
          />
        );
      case 'products':
        return (
          <Products 
            state={state} 
            onSaveProduct={handleSaveProduct} 
            onDeleteProduct={handleDeleteProduct} 
          />
        );
      case 'customers':
        return (
          <Customers 
            state={state} 
            onSaveCustomer={handleSaveCustomer} 
            onDeleteCustomer={handleDeleteCustomer} 
          />
        );
      case 'invoices':
        return <Invoices state={state} onRefundOrder={handleRefundOrder} />;
      case 'suppliers':
        return (
          <Suppliers 
            state={state} 
            onSaveSupplier={handleSaveSupplier} 
            onDeleteSupplier={handleDeleteSupplier} 
            onSaveSupplierOrder={handleSaveSupplierOrder} 
          />
        );
      case 'employees':
        return (
          <Employees 
            state={state} 
            onSaveEmployee={handleSaveEmployee} 
            onDeleteEmployee={handleDeleteEmployee} 
            onOpenShift={handleOpenShift} 
            onCloseShift={handleCloseShift} 
          />
        );
      case 'accounting':
        return (
          <Accounting 
            state={state}
            onSaveExpense={(exp) => swiftDB.saveExpense(exp)}
            onDeleteExpense={(id) => swiftDB.deleteExpense(id)}
          />
        );
      case 'reports':
        return <Reports state={state} />;
      case 'datadesk':
        return (
          <DataDesk 
            state={state}
            onImportProducts={(products) => {
              products.forEach(p => swiftDB.saveProduct(p));
            }}
          />
        );
      case 'ai_intelligence':
        return <AICommandDesk state={state} />;
      case 'audit':
        return <SecuritySystem state={state} />;
      default:
        return (
          <Dashboard 
            state={state} 
            setActiveTab={(tab) => swiftDB.setActiveTab(tab)} 
          />
        );
    }
  };

  // Strict Gatekeeper Check
  if (!state.currentEmployee) {
    return (
      <Login 
        onLoginSuccess={(emp) => {
          swiftDB.commit((s) => {
            s.currentEmployee = emp;
            s.currentShift = s.shifts.find(sh => sh.employeeId === emp.id && sh.status === 'Open') || null;
          });
        }} 
        employees={state.employees} 
      />
    );
  }

  return (
    <div className={`h-screen w-screen flex bg-slate-100 font-sans overflow-hidden select-none ${
      state.theme === 'dark' ? 'dark text-slate-100' : 'text-slate-800'
    }`} id="app-root-container">
      {/* Sidebar - Persistent navigation control for desktops */}
      <Sidebar 
        activeTab={state.activeTab} 
        setActiveTab={(tab) => swiftDB.setActiveTab(tab)} 
        currentEmployee={state.currentEmployee}
        currentShift={state.currentShift}
        products={state.products}
        notifications={state.notifications}
        onLogout={() => swiftDB.logout()}
      />

      {/* Main Container viewport */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 relative pb-16 md:pb-0">
        {/* Global sticky Command Bar & Notification Center */}
        <Topbar 
          state={state} 
          setActiveTab={(tab) => swiftDB.setActiveTab(tab)}
          setTheme={(theme) => swiftDB.setTheme(theme)}
          setLanguage={(lang) => swiftDB.setLanguage(lang)}
          onLogout={() => swiftDB.logout()}
          onQuickAddProduct={() => swiftDB.setActiveTab('products')}
          onQuickAddCustomer={() => swiftDB.setActiveTab('customers')}
          onQuickAddExpense={() => swiftDB.setActiveTab('dashboard')}
          onMarkNotificationRead={(id) => swiftDB.markNotificationRead(id)}
          onMarkAllNotificationsRead={() => swiftDB.markAllNotificationsRead()}
          onClearAllNotifications={() => swiftDB.clearAllNotifications()}
        />

        {/* Dynamic Route Viewport */}
        <div className="flex-1 overflow-hidden relative">
          {renderActiveScreen()}
        </div>
      </div>

      {/* Mobile Bottom Touch Navigation Bar (Hidden on desktops) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 h-16 flex items-center justify-around px-4 z-40 shadow-xl">
        {[
          { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
          { id: 'terminal' as const, label: 'POS', icon: ShoppingCart },
          { id: 'products' as const, label: 'Products', icon: Package },
          { id: 'invoices' as const, label: 'Sales', icon: FileText },
          { id: 'employees' as const, label: 'Shift', icon: UserCheck },
        ].map((item) => {
          const isActive = state.activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => swiftDB.setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-all duration-150 cursor-pointer ${
                isActive ? 'text-blue-600 font-bold scale-105' : 'text-slate-400 font-medium hover:text-slate-600'
              }`}
            >
              <item.icon className={`h-4.5 w-4.5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
              <span className="text-[9px] font-bold tracking-tight leading-none mt-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Interactive 5-Minute Inactivity Lock Countdown warn overlay */}
      {showInactivityModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl text-center space-y-4 animate-scaleUp">
            <div className="h-12 w-12 bg-amber-50 border border-amber-100 text-amber-500 rounded-2xl flex items-center justify-center mx-auto animate-pulse">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Inactivity Timeout Alert</h3>
              <p className="text-xs text-slate-400 mt-1 leading-normal">
                You have been inactive for 5 minutes. To safeguard register cash and logs, this terminal locks in <span className="font-black text-blue-600 font-mono text-sm">{logoutCountdown}s</span>.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  swiftDB.logout();
                  setShowInactivityModal(false);
                }}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Sign Out
              </button>
              <button
                onClick={() => {
                  setShowInactivityModal(false);
                  setLogoutCountdown(30);
                }}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
              >
                Keep Active
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
