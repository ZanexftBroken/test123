/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  Edit3, 
  X, 
  Award, 
  ShieldAlert,
  Coins,
  ArrowUpRight,
  TrendingUp,
  UserCheck,
  CreditCard,
  History,
  Calendar,
  DollarSign,
  Tag,
  ChevronRight,
  Sparkles,
  MapPin,
  Clock,
  Briefcase
} from 'lucide-react';
import { AppState, Customer, CustomerPointHistory, CustomerCreditHistory } from '../types';
import { swiftDB } from '../lib/db';

interface CustomersProps {
  state: AppState;
  onSaveCustomer: (customer: Customer) => void;
  onDeleteCustomer: (id: string) => void;
}

export default function Customers({ state, onSaveCustomer, onDeleteCustomer }: CustomersProps) {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<keyof Customer>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Selected customer for the dashboard/details panel
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    state.customers.length > 0 ? state.customers[0].id : null
  );

  // Modals / Drawer
  const [showDrawer, setShowDrawer] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [showCreditModal, setShowCreditModal] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formPhoto, setFormPhoto] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formBirthday, setFormBirthday] = useState('');
  const [formGender, setFormGender] = useState('Male');
  const [formTier, setFormTier] = useState<Customer['loyaltyTier']>('Bronze');
  const [formPoints, setFormPoints] = useState(0);
  const [formCreditLimit, setFormCreditLimit] = useState(500);
  const [formNotes, setFormNotes] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive' | 'Suspended'>('Active');

  // Manual Adjustments Form State
  const [pointsChange, setPointsChange] = useState<number>(100);
  const [pointsType, setPointsType] = useState<CustomerPointHistory['type']>('Manual');
  const [pointsReason, setPointsReason] = useState('Loyalty bonus adjustment');

  const [repaymentAmount, setRepaymentAmount] = useState<number>(50);
  const [repaymentNotes, setRepaymentNotes] = useState('Partial account payment');

  const handleSort = (column: keyof Customer) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const filteredCustomers = state.customers
    .filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
                            c.phone.includes(search) ||
                            c.email.toLowerCase().includes(search.toLowerCase()) ||
                            (c.customerCode && c.customerCode.toLowerCase().includes(search.toLowerCase()));
      const matchesTier = tierFilter === 'All' || c.loyaltyTier === tierFilter;
      const matchesStatus = statusFilter === 'All' || (c.status || 'Active') === statusFilter;
      return matchesSearch && matchesTier && matchesStatus;
    })
    .sort((a, b) => {
      let valA = a[sortBy] as any;
      let valB = b[sortBy] as any;

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  const selectedCustomer = state.customers.find(c => c.id === selectedCustomerId) || state.customers[0];

  const openCreateDrawer = () => {
    setEditingCustomer(null);
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setFormCode(`CUST-${Math.floor(10000 + Math.random() * 90000)}`);
    setFormPhoto('');
    setFormAddress('');
    setFormBirthday('');
    setFormGender('Male');
    setFormTier('Bronze');
    setFormPoints(0);
    setFormCreditLimit(500);
    setFormNotes('');
    setFormTags('Retail');
    setFormStatus('Active');
    setShowDrawer(true);
  };

  const openEditDrawer = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormName(customer.name);
    setFormPhone(customer.phone);
    setFormEmail(customer.email);
    setFormCode(customer.customerCode || `CUST-${Math.floor(10000 + Math.random() * 90000)}`);
    setFormPhoto(customer.photo || '');
    setFormAddress(customer.address || '');
    setFormBirthday(customer.birthday || '');
    setFormGender(customer.gender || 'Male');
    setFormTier(customer.loyaltyTier);
    setFormPoints(customer.loyaltyPoints);
    setFormCreditLimit(customer.creditLimit);
    setFormNotes(customer.notes);
    setFormTags(customer.tags ? customer.tags.join(', ') : 'VIP');
    setFormStatus(customer.status || 'Active');
    setShowDrawer(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArray = formTags.split(',').map(t => t.trim()).filter(Boolean);

    const customerData: Customer = {
      id: editingCustomer ? editingCustomer.id : `cust-${Date.now()}`,
      name: formName,
      phone: formPhone,
      email: formEmail,
      loyaltyTier: formTier,
      loyaltyPoints: Number(formPoints),
      creditLimit: Number(formCreditLimit),
      creditBalance: editingCustomer ? editingCustomer.creditBalance : 0,
      totalSpent: editingCustomer ? editingCustomer.totalSpent : 0,
      visits: editingCustomer ? editingCustomer.visits : 0,
      notes: formNotes,
      createdAt: editingCustomer ? editingCustomer.createdAt : new Date().toISOString(),
      customerCode: formCode,
      photo: formPhoto || undefined,
      address: formAddress || undefined,
      birthday: formBirthday || undefined,
      gender: formGender || undefined,
      tags: tagsArray,
      status: formStatus,
      updatedAt: new Date().toISOString(),
      pointsHistory: editingCustomer?.pointsHistory || [],
      creditHistory: editingCustomer?.creditHistory || []
    };

    onSaveCustomer(customerData);
    setShowDrawer(false);

    // Audit log
    swiftDB.logAudit({
      tableName: 'Customers',
      recordId: customerData.id,
      fieldName: editingCustomer ? 'Profile Updated' : 'Created',
      oldValue: editingCustomer ? JSON.stringify(editingCustomer) : '',
      newValue: JSON.stringify(customerData),
      employeeName: state.currentEmployee?.name || 'Admin'
    });
  };

  // Automated CLV calculations from system orders
  const customerOrders = state.orders.filter(o => o.customerId === selectedCustomer?.id);
  const totalPurchases = customerOrders.reduce((sum, o) => sum + o.total, 0);
  const totalOrdersCount = customerOrders.length;
  const averageOrderValue = totalOrdersCount > 0 ? totalPurchases / totalOrdersCount : 0;
  const lastOrder = customerOrders[0]; // orders are unshifted, so first is newest

  // Determine Reward level styling
  const getTierColor = (tier: Customer['loyaltyTier']) => {
    switch (tier) {
      case 'VIP': return 'bg-purple-600/10 text-purple-600 border border-purple-200';
      case 'Platinum': return 'bg-sky-600/10 text-sky-600 border border-sky-200';
      case 'Gold': return 'bg-amber-500/10 text-amber-600 border border-amber-200';
      case 'Silver': return 'bg-slate-500/10 text-slate-600 border border-slate-200';
      default: return 'bg-emerald-600/10 text-emerald-600 border border-emerald-200';
    }
  };

  // Determine Credit status & Overdue
  const isCreditOverdue = selectedCustomer?.creditBalance > 0 && selectedCustomer?.paymentDueDate && new Date(selectedCustomer.paymentDueDate) < new Date();

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-50" id="crm-system-root">
      {/* Upper Action Command Bar */}
      <div className="p-4 md:p-6 bg-white border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            Enterprise CRM & Customer Registry
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Track customer relationship milestones, loyalty metrics, outstanding credits, and automated tier rankings.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={openCreateDrawer}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Register Customer
          </button>
        </div>
      </div>

      {/* Main CRM Grid Viewport split */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Hand customer directory */}
        <div className="w-full lg:w-[45%] flex flex-col border-r border-slate-200 bg-white h-full">
          {/* Controls Panel */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/40 space-y-3 shrink-0">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, phone, email or code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Tier:</span>
                <select 
                  value={tierFilter} 
                  onChange={(e) => setTierFilter(e.target.value)}
                  className="bg-transparent border-none text-[11px] font-bold text-slate-600 focus:outline-none cursor-pointer flex-1"
                >
                  <option value="All">All Tiers</option>
                  <option value="Bronze">Bronze</option>
                  <option value="Silver">Silver</option>
                  <option value="Gold">Gold</option>
                  <option value="Platinum">Platinum</option>
                  <option value="VIP">VIP</option>
                </select>
              </div>

              <div className="flex-1 flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Status:</span>
                <select 
                  value={statusFilter} 
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent border-none text-[11px] font-bold text-slate-600 focus:outline-none cursor-pointer flex-1"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            </div>
          </div>

          {/* Customer list scroll window */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredCustomers.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-3">
                <Users className="h-10 w-10 text-slate-300 mx-auto" />
                <p className="text-xs">No customer records match your query.</p>
              </div>
            ) : (
              filteredCustomers.map(customer => {
                const isSelected = customer.id === selectedCustomer?.id;
                return (
                  <div
                    key={customer.id}
                    onClick={() => setSelectedCustomerId(customer.id)}
                    className={`p-4 flex items-center gap-3 cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-blue-50/60 border-l-4 border-blue-600' 
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    {/* User profile avatar initials */}
                    <div className="h-10 w-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 shrink-0 relative">
                      {customer.photo ? (
                        <img src={customer.photo} alt={customer.name} className="h-full w-full object-cover rounded-xl referrerPolicy='no-referrer'" />
                      ) : (
                        customer.name.split(' ').slice(0,2).map(n => n[0]).join('').toUpperCase()
                      )}
                      
                      {/* Status indicator dot */}
                      <span className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full ring-2 ring-white flex items-center justify-center text-[7px] font-black text-white ${
                        (customer.status || 'Active') === 'Active' ? 'bg-emerald-500' : (customer.status || 'Active') === 'Suspended' ? 'bg-rose-500' : 'bg-slate-400'
                      }`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-bold text-slate-700 truncate">{customer.name}</h4>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0 ${getTierColor(customer.loyaltyTier)}`}>
                          {customer.loyaltyTier}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                        <span>{customer.phone}</span>
                        <span className="font-mono font-bold text-slate-500 text-[11px]">${customer.totalSpent.toFixed(2)}</span>
                      </div>
                    </div>

                    <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Hand CRM Dashboard details panel */}
        <div className="hidden lg:flex flex-1 flex-col overflow-y-auto bg-slate-50 p-6 space-y-6">
          {selectedCustomer ? (
            <>
              {/* Executive Header Banner Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-lg text-white shadow-md relative">
                    {selectedCustomer.photo ? (
                      <img src={selectedCustomer.photo} alt={selectedCustomer.name} className="h-full w-full object-cover rounded-2xl referrerPolicy='no-referrer'" />
                    ) : (
                      selectedCustomer.name.split(' ').slice(0,2).map(n => n[0]).join('').toUpperCase()
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-extrabold text-slate-800">{selectedCustomer.name}</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${getTierColor(selectedCustomer.loyaltyTier)}`}>
                        {selectedCustomer.loyaltyTier} Tier
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1 font-mono flex items-center gap-3">
                      <span>{selectedCustomer.customerCode || 'CUST-NOCODE'}</span>
                      <span>•</span>
                      <span>{selectedCustomer.phone}</span>
                      <span>•</span>
                      <span>{selectedCustomer.email}</span>
                    </div>

                    {/* Tag chips */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {selectedCustomer.tags && selectedCustomer.tags.map((tag, i) => (
                        <span key={i} className="bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Tag className="h-2.5 w-2.5" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto">
                  <button
                    onClick={() => openEditDrawer(selectedCustomer)}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold border border-slate-200 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Modify Profile
                  </button>
                  <button
                    onClick={() => {
                      if(confirm(`Are you absolutely sure you want to permanently delete the CRM record for ${selectedCustomer.name}?`)) {
                        onDeleteCustomer(selectedCustomer.id);
                        setSelectedCustomerId(state.customers.length > 0 ? state.customers[0].id : null);
                      }
                    }}
                    className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold border border-rose-100 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Archive
                  </button>
                </div>
              </div>

              {/* 4 Dashboard Metric Tiles */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm relative overflow-hidden">
                  <div className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                    <TrendingUp className="h-4.5 w-4.5" />
                  </div>
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Customer Lifetime Value (CLV)</h5>
                  <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${totalPurchases.toFixed(2)}</p>
                  <span className="text-[9px] text-slate-400 mt-1 block">Dynamic ledger calculated</span>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <div className="h-8 w-8 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mb-3">
                    <Award className="h-4.5 w-4.5" />
                  </div>
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Loyalty Points Balance</h5>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-xl font-extrabold text-slate-800 font-mono">{selectedCustomer.loyaltyPoints}</p>
                    <span className="text-[10px] text-slate-400 font-bold">PTS</span>
                  </div>
                  <button 
                    onClick={() => setShowPointsModal(true)}
                    className="text-[10px] font-bold text-blue-600 hover:underline mt-2 flex items-center gap-0.5 cursor-pointer"
                  >
                    Manual Adjustment <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm relative overflow-hidden">
                  <div className="h-8 w-8 rounded-lg bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center mb-3">
                    <CreditCard className="h-4.5 w-4.5" />
                  </div>
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Outstanding Credit</h5>
                  <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${selectedCustomer.creditBalance.toFixed(2)}</p>
                  <button 
                    onClick={() => setShowCreditModal(true)}
                    className="text-[10px] font-bold text-amber-600 hover:underline mt-2 flex items-center gap-0.5 cursor-pointer"
                  >
                    Receive Credit Payment <ArrowUpRight className="h-3 w-3" />
                  </button>
                  {isCreditOverdue && (
                    <span className="absolute top-2 right-2 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                    </span>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <div className="h-8 w-8 rounded-lg bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center mb-3">
                    <Coins className="h-4.5 w-4.5" />
                  </div>
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Average Order Value</h5>
                  <p className="text-xl font-extrabold text-slate-800 font-mono mt-1">${averageOrderValue.toFixed(2)}</p>
                  <span className="text-[9px] text-slate-400 mt-1 block">Total orders: {totalOrdersCount}</span>
                </div>
              </div>

              {/* Extended Demographics & CRM Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Physical Profile Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">Physical Profile</h4>
                  
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Gender:</span>
                      <span className="font-bold text-slate-700">{selectedCustomer.gender || 'Not specified'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Birthday:</span>
                      <span className="font-bold text-slate-700 flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        {selectedCustomer.birthday || 'Not set'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Status:</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                        (selectedCustomer.status || 'Active') === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                      }`}>
                        {selectedCustomer.status || 'Active'}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-400 block">Notes:</span>
                      <p className="p-2 bg-slate-50 rounded-xl text-slate-600 text-[11px] leading-relaxed italic border border-slate-100">
                        "{selectedCustomer.notes || 'No CRM annotations recorded for this account.'}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Credit Ledger Status */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">Credit Policy Status</h4>
                  
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Credit Limit:</span>
                      <span className="font-bold text-slate-700">${selectedCustomer.creditLimit.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Outstanding Balance:</span>
                      <span className={`font-bold ${selectedCustomer.creditBalance > 0 ? 'text-rose-600' : 'text-slate-700'}`}>
                        ${selectedCustomer.creditBalance.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Available Credit:</span>
                      <span className="font-bold text-emerald-600">
                        ${Math.max(0, selectedCustomer.creditLimit - selectedCustomer.creditBalance).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Payment Due Date:</span>
                      <span className={`font-bold ${isCreditOverdue ? 'text-rose-500 font-extrabold animate-pulse' : 'text-slate-700'}`}>
                        {selectedCustomer.paymentDueDate || 'No active term'}
                      </span>
                    </div>

                    {isCreditOverdue && (
                      <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-600 text-[10px] rounded-xl flex items-center gap-1.5">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        <span>OVERDUE: Debt payments must be resolved to unlock further purchase credit.</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Loyalty Tier Status */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">Loyalty Rank Progress</h4>
                  
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Visits Count:</span>
                      <span className="font-mono font-bold text-slate-700">{selectedCustomer.visits} visits</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Total Spent Level:</span>
                      <span className="font-mono font-bold text-slate-700">${selectedCustomer.totalSpent.toFixed(2)}</span>
                    </div>
                    
                    {/* Visual Progress Bar to Next Level */}
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                        <span>Rank Progress</span>
                        <span className="font-bold">
                          {selectedCustomer.loyaltyTier === 'VIP' ? 'Max Tier reached' : 
                           selectedCustomer.loyaltyTier === 'Platinum' ? 'Next: VIP ($10k)' :
                           selectedCustomer.loyaltyTier === 'Gold' ? 'Next: Platinum ($4k)' :
                           selectedCustomer.loyaltyTier === 'Silver' ? 'Next: Gold ($1.5k)' : 'Next: Silver ($500)'}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-blue-600 h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${
                              selectedCustomer.loyaltyTier === 'VIP' ? 100 :
                              selectedCustomer.loyaltyTier === 'Platinum' ? Math.min(100, (selectedCustomer.totalSpent / 10000) * 100) :
                              selectedCustomer.loyaltyTier === 'Gold' ? Math.min(100, (selectedCustomer.totalSpent / 4000) * 100) :
                              selectedCustomer.loyaltyTier === 'Silver' ? Math.min(100, (selectedCustomer.totalSpent / 1500) * 100) :
                              Math.min(100, (selectedCustomer.totalSpent / 500) * 100)
                            }%`
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Transactions, points and credit ledgers tabs */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Purchase History Ledger */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">Recent Transactions Timeline</h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {customerOrders.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        No transactions found for this account.
                      </div>
                    ) : (
                      customerOrders.map(order => (
                        <div key={order.id} className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-100 text-xs">
                          <div>
                            <span className="font-bold text-slate-700">{order.receiptNumber}</span>
                            <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                              {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-slate-800">${order.total.toFixed(2)}</span>
                            <div className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">{order.paymentType}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Combined Points & Credit History Ledger */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">CRM Event Log History</h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {(!selectedCustomer.pointsHistory || selectedCustomer.pointsHistory.length === 0) &&
                     (!selectedCustomer.creditHistory || selectedCustomer.creditHistory.length === 0) ? (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        No custom adjustments or repayments recorded.
                      </div>
                    ) : (
                      <>
                        {/* Points history items */}
                        {selectedCustomer.pointsHistory?.map(pt => (
                          <div key={pt.id} className="flex items-center justify-between p-2.5 bg-blue-50/40 border border-blue-100/50 rounded-xl text-xs">
                            <div>
                              <span className="font-bold text-slate-700 flex items-center gap-1">
                                <Coins className="h-3 w-3 text-blue-500" />
                                {pt.reason}
                              </span>
                              <span className="text-[9px] text-slate-400 block mt-0.5 font-mono">{new Date(pt.date).toLocaleDateString()}</span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className={`font-mono font-bold ${pt.pointsChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {pt.pointsChange >= 0 ? '+' : ''}{pt.pointsChange} Pts
                              </span>
                              <div className="text-[8px] bg-blue-100 text-blue-800 font-extrabold rounded-full px-1.5 py-0.5 mt-0.5 uppercase tracking-widest">
                                {pt.type}
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Credit history items */}
                        {selectedCustomer.creditHistory?.map(cr => (
                          <div key={cr.id} className="flex items-center justify-between p-2.5 bg-amber-50/40 border border-amber-100/50 rounded-xl text-xs">
                            <div>
                              <span className="font-bold text-slate-700 flex items-center gap-1">
                                <CreditCard className="h-3 w-3 text-amber-500" />
                                {cr.notes || (cr.type === 'Borrow' ? 'Credit Purchase' : 'Repayment Received')}
                              </span>
                              <span className="text-[9px] text-slate-400 block mt-0.5 font-mono">{new Date(cr.date).toLocaleDateString()}</span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className={`font-mono font-bold ${cr.amount < 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {cr.amount < 0 ? '-' : '+'}${Math.abs(cr.amount).toFixed(2)}
                              </span>
                              <div className="text-[8px] bg-amber-100 text-amber-800 font-extrabold rounded-full px-1.5 py-0.5 mt-0.5 uppercase tracking-widest">
                                {cr.type}
                              </div>
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
              <Users className="h-12 w-12 text-slate-300 animate-pulse mb-3" />
              <p className="text-xs">Select a customer record to view relationship dashboard</p>
            </div>
          )}
        </div>
      </div>

      {/* Manual Point Adjustment dialog modal */}
      {showPointsModal && selectedCustomer && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-800">Adjust Loyalty Points Balance</h3>
              <X className="h-4 w-4 text-slate-400 cursor-pointer" onClick={() => setShowPointsModal(false)} />
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase">Current Points</label>
                <span className="text-base font-extrabold text-slate-700 font-mono mt-1 block">{selectedCustomer.loyaltyPoints} PTS</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Adjustment (use minus sign for deduction)</label>
                <input 
                  type="number" 
                  value={pointsChange} 
                  onChange={(e) => setPointsChange(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Deduction Type</label>
                <select 
                  value={pointsType} 
                  onChange={(e) => setPointsType(e.target.value as any)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                >
                  <option value="Manual">Manual Modification</option>
                  <option value="Bonus">Reward / Bonus Points</option>
                  <option value="Redeemed">Points Redeemed</option>
                  <option value="Expired">Points Expired</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Reason / Annotation</label>
                <input 
                  type="text" 
                  value={pointsReason} 
                  onChange={(e) => setPointsReason(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowPointsModal(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  swiftDB.adjustCustomerPoints(selectedCustomer.id, pointsChange, pointsType, pointsReason);
                  setShowPointsModal(false);
                }}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
              >
                Apply Adjustment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Credit Repayment dialog modal */}
      {showCreditModal && selectedCustomer && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-800">Post Customer Credit Repayment</h3>
              <X className="h-4 w-4 text-slate-400 cursor-pointer" onClick={() => setShowCreditModal(false)} />
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase">Outstanding Balance</label>
                  <span className="text-base font-extrabold text-rose-600 font-mono mt-1 block">${selectedCustomer.creditBalance.toFixed(2)}</span>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase">Credit Limit</label>
                  <span className="text-base font-extrabold text-slate-500 font-mono mt-1 block">${selectedCustomer.creditLimit.toFixed(2)}</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Repayment Amount ($)</label>
                <input 
                  type="number" 
                  value={repaymentAmount} 
                  onChange={(e) => setRepaymentAmount(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Repayment Notes / Reference</label>
                <input 
                  type="text" 
                  value={repaymentNotes} 
                  onChange={(e) => setRepaymentNotes(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowCreditModal(false)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  swiftDB.repayCustomerCredit(selectedCustomer.id, repaymentAmount, repaymentNotes);
                  setShowCreditModal(false);
                }}
                className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-500/10 transition-all cursor-pointer"
              >
                Post Repayment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-out drawer for customer Creation & Editing */}
      {showDrawer && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex justify-end z-50">
          <div className="bg-white w-full max-w-lg h-full p-6 shadow-2xl flex flex-col overflow-hidden animate-slideLeft">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 shrink-0">
              <div>
                <h3 className="text-base font-extrabold text-slate-800">
                  {editingCustomer ? 'Update Customer Profile' : 'Register New CRM Account'}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Provide unique identifiers and optional limits.</p>
              </div>
              <X className="h-5 w-5 text-slate-400 cursor-pointer" onClick={() => setShowDrawer(false)} />
            </div>

            {/* Scrollable form body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Customer Code *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Account Status *</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Min Ko Naing"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="+95 9 799 ..."
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="name@company.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Birthday</label>
                  <input
                    type="date"
                    value={formBirthday}
                    onChange={(e) => setFormBirthday(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Gender</label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Residential / Billing Address</label>
                <textarea
                  placeholder="Kabar Aye Pagoda Road, Yangon, Myanmar"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Loyalty Tier</label>
                  <select
                    value={formTier}
                    onChange={(e) => setFormTier(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    <option value="Bronze">Bronze</option>
                    <option value="Silver">Silver</option>
                    <option value="Gold">Gold</option>
                    <option value="Platinum">Platinum</option>
                    <option value="VIP">VIP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Opening Points</label>
                  <input
                    type="number"
                    value={formPoints}
                    onChange={(e) => setFormPoints(Number(e.target.value))}
                    disabled={!!editingCustomer}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Credit Limit ($)</label>
                  <input
                    type="number"
                    value={formCreditLimit}
                    onChange={(e) => setFormCreditLimit(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">CRM Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="VIP, Corporate, Regular"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Photo URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={formPhoto}
                  onChange={(e) => setFormPhoto(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Private CRM Annotations / Preferences</label>
                <textarea
                  placeholder="Prefers paper receipts, only eats vegan, active corporate accounts branch..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={3}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="pt-4 flex gap-3 shrink-0 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowDrawer(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
                >
                  {editingCustomer ? 'Update Record' : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
