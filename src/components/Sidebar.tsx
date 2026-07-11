/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  FileText, 
  Truck, 
  UserCheck, 
  BarChart3, 
  ChevronLeft, 
  ChevronRight, 
  Pin, 
  Star, 
  Clock,
  Sparkles,
  DollarSign,
  FileSpreadsheet,
  ShieldAlert
} from 'lucide-react';
import { AppState, Employee } from '../types';

interface SidebarProps {
  activeTab: AppState['activeTab'];
  setActiveTab: (tab: AppState['activeTab']) => void;
  currentEmployee: Employee | null;
  currentShift: any | null;
  products: any[];
  notifications: any[];
  onLogout: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  currentEmployee,
  currentShift,
  products,
  notifications,
  onLogout
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [pinnedTabs, setPinnedTabs] = useState<AppState['activeTab'][]>(['terminal', 'dashboard']);
  const [favorites, setFavorites] = useState<AppState['activeTab'][]>(['terminal', 'reports']);

  // Calculate badges
  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;
  const unreadNotifications = notifications.filter(n => !n.read).length;

  const menuItems: Array<{ id: AppState['activeTab']; label: string; icon: any; badge: any; badgeColor?: string }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'terminal', label: 'POS Terminal', icon: ShoppingCart, badge: currentShift ? 'Active' : 'Closed' },
    { id: 'products', label: 'Products', icon: Package, badge: lowStockCount > 0 ? lowStockCount : null, badgeColor: 'bg-amber-500 text-white' },
    { id: 'customers', label: 'Customers', icon: Users, badge: null },
    { id: 'invoices', label: 'Invoices', icon: FileText, badge: null },
    { id: 'suppliers', label: 'Suppliers', icon: Truck, badge: null },
    { id: 'employees', label: 'Employees & Shifts', icon: UserCheck, badge: currentShift ? 'Open' : null },
    { id: 'accounting', label: 'Accounting ERP', icon: DollarSign, badge: null },
    { id: 'reports', label: 'Reports Panel', icon: BarChart3, badge: null },
    { id: 'datadesk', label: 'Import & Barcodes', icon: FileSpreadsheet, badge: null },
    { id: 'ai_intelligence', label: 'AI Business & Sync', icon: Sparkles, badge: 'New', badgeColor: 'bg-indigo-600 text-white font-extrabold animate-pulse' },
    { id: 'audit', label: 'Security & PWA Systems', icon: ShieldAlert, badge: 'Sec' },
  ];

  const handleTogglePin = (tabId: AppState['activeTab'], e: React.MouseEvent) => {
    e.stopPropagation();
    if (pinnedTabs.includes(tabId)) {
      setPinnedTabs(pinnedTabs.filter(t => t !== tabId));
    } else {
      setPinnedTabs([...pinnedTabs, tabId]);
    }
  };

  const handleToggleFav = (tabId: AppState['activeTab'], e: React.MouseEvent) => {
    e.stopPropagation();
    if (favorites.includes(tabId)) {
      setFavorites(favorites.filter(t => t !== tabId));
    } else {
      setFavorites([...favorites, tabId]);
    }
  };

  return (
    <aside 
      className={`hidden md:flex flex-col bg-slate-900 border-r border-slate-800 text-slate-100 transition-all duration-300 relative h-screen ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
      id="sidebar-container"
    >
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-slate-800 h-16">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2 bg-blue-600 rounded-xl shadow-lg flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5 text-white animate-pulse" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-widest text-white leading-none">SWIFT POS</span>
              <span className="text-[10px] text-blue-400 font-semibold tracking-wider uppercase mt-1">ENTERPRISE X</span>
            </div>
          )}
        </div>
        
        {/* Toggle Collapse Button Desktop */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer hidden lg:block"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* User Status Card */}
      {!isCollapsed && currentEmployee && (
        <div className="p-4 mx-4 my-3 bg-slate-800/40 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center font-bold text-blue-400 shrink-0">
            {currentEmployee.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-white truncate">{currentEmployee.name}</h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">{currentEmployee.role}</span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin">
        {/* Pinned Links */}
        {pinnedTabs.length > 0 && !isCollapsed && (
          <div className="space-y-1">
            <span className="px-3 text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-2">PINNED</span>
            {menuItems.filter(item => pinnedTabs.includes(item.id)).map((item) => (
              <button
                key={`pinned-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all duration-150 group cursor-pointer ${
                  activeTab === item.id 
                    ? 'bg-blue-600 text-white font-medium shadow-md shadow-blue-600/10' 
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`h-4.5 w-4.5 ${activeTab === item.id ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                  <span className="text-sm">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {item.badge && (
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${item.badgeColor || 'bg-blue-500/20 text-blue-300 border border-blue-500/20'}`}>
                      {item.badge}
                    </span>
                  )}
                  <Pin className="h-3 w-3 opacity-60 text-blue-400 fill-blue-400 shrink-0" onClick={(e) => handleTogglePin(item.id, e)} />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Core Menu */}
        <div className="space-y-1">
          {!isCollapsed && <span className="px-3 text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-2 font-mono">WORKSPACE</span>}
          {menuItems.map((item) => {
            const isPinned = pinnedTabs.includes(item.id);
            const isFav = favorites.includes(item.id);
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all duration-150 group cursor-pointer ${
                  activeTab === item.id 
                    ? 'bg-blue-600 text-white font-medium shadow-md shadow-blue-600/10' 
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`h-4.5 w-4.5 shrink-0 ${activeTab === item.id ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                  {!isCollapsed && <span className="text-sm truncate">{item.label}</span>}
                </div>
                
                {!isCollapsed && (
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Star 
                      className={`h-3.5 w-3.5 cursor-pointer ${isFav ? 'text-amber-400 fill-amber-400' : 'text-slate-500 hover:text-amber-400'}`} 
                      onClick={(e) => handleToggleFav(item.id, e)} 
                    />
                    <Pin 
                      className={`h-3.5 w-3.5 cursor-pointer ${isPinned ? 'text-blue-400 fill-blue-400' : 'text-slate-500 hover:text-blue-400'}`} 
                      onClick={(e) => handleTogglePin(item.id, e)} 
                    />
                  </div>
                )}

                {item.badge && isCollapsed && (
                  <span className="absolute left-14 bg-red-500 text-white h-2 w-2 rounded-full ring-2 ring-slate-900" />
                )}

                {item.badge && !isCollapsed && (
                  <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full group-hover:hidden ${item.badgeColor || 'bg-blue-500/20 text-blue-300 border border-blue-500/20'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Recently Used */}
        {!isCollapsed && (
          <div className="space-y-1">
            <span className="px-3 text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-2 font-mono">RECENT ACTIVITY</span>
            <div className="px-3 space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span className="truncate">Closed Invoice RCPT-098</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span className="truncate">Added New Customer</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer System State */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-xs text-slate-500">
        {!isCollapsed ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] font-semibold text-slate-400 tracking-wider">OFFLINE RESTORE OK</span>
            </div>
            <span className="text-[10px] font-mono">V1.4.0</span>
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
          </div>
        )}
      </div>
    </aside>
  );
}
