/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  Clock, 
  Coins, 
  UserCheck, 
  Plus, 
  Trash2, 
  X, 
  LockKeyhole, 
  UnlockKeyhole,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Calendar,
  DollarSign,
  ShieldAlert,
  User,
  Activity,
  Edit3,
  Search,
  Check,
  Percent,
  TrendingUp,
  MapPin,
  Phone,
  Briefcase
} from 'lucide-react';
import { AppState, Employee, Shift, Attendance, CommissionLog, RolePermissions } from '../types';
import { swiftDB } from '../lib/db';

interface EmployeesProps {
  state: AppState;
  onSaveEmployee: (emp: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  onOpenShift: (clerkId: string, openingFloat: number) => void;
  onCloseShift: (closingFloat: number) => void;
}

export default function Employees({ state, onSaveEmployee, onDeleteEmployee, onOpenShift, onCloseShift }: EmployeesProps) {
  const [subTab, setSubTab] = useState<'roster' | 'shifts' | 'attendance' | 'commissions'>('roster');

  // Drawer & Modals
  const [showEmployeeDrawer, setShowEmployeeDrawer] = useState(false);
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Employee Form
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('Cashier');
  const [formPin, setFormPin] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNrc, setFormNrc] = useState('');
  const [formEmergency, setFormEmergency] = useState('');
  const [formJoiningDate, setFormJoiningDate] = useState('');
  const [formSalary, setFormSalary] = useState(500);
  const [formCommission, setFormCommission] = useState(2); // 2% default
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive' | 'Terminated' | 'Suspended' | 'Deleted'>('Active');
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formBranch, setFormBranch] = useState('Downtown Flagship');
  
  // Permissions State
  const [permissions, setPermissions] = useState<RolePermissions>({
    create: true,
    read: true,
    update: false,
    delete: false,
    approve: false,
    refund: false,
    discount: true,
    priceOverride: false,
    inventoryAdjustment: false,
    expenseApproval: false,
    userManagement: false,
    reports: false,
    settings: false,
  });

  // Shift form
  const [selectedClerkId, setSelectedClerkId] = useState(state.employees[0]?.id || '');
  const [openingFloat, setOpeningFloat] = useState(150);
  const [closingFloat, setClosingFloat] = useState(150);
  const [shiftType, setShiftType] = useState<'Morning Shift' | 'Evening Shift' | 'Night Shift'>('Morning Shift');
  const [shiftNotes, setShiftNotes] = useState('Terminal open standard floater');

  // Attendance Form
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attendanceEmployeeId, setAttendanceEmployeeId] = useState(state.employees[0]?.id || '');
  const [attendanceStatus, setAttendanceStatus] = useState<Attendance['status']>('Present');
  const [attendanceLeaveType, setAttendanceLeaveType] = useState<Attendance['leaveType']>('Sick');
  const [attendanceOvertime, setAttendanceOvertime] = useState(0);
  const [attendanceNotes, setAttendanceNotes] = useState('Shift complete.');

  // Commission Adjustment Form
  const [showCommissionModal, setShowCommissionModal] = useState(false);
  const [commEmployeeId, setCommEmployeeId] = useState(state.employees[0]?.id || '');
  const [commAmount, setCommAmount] = useState(50);
  const [commType, setCommType] = useState<CommissionLog['type']>('Bonus');
  const [commNotes, setCommNotes] = useState('High transaction volume bonus');

  // Employee search
  const [searchQuery, setSearchQuery] = useState('');

  const activeShift = state.shifts.find(s => s.status === 'Open');
  const activeClerk = activeShift ? state.employees.find(e => e.id === activeShift.employeeId) : null;

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormName(emp.name);
    setFormRole(emp.role);
    setFormPin(emp.pin);
    setFormEmail(emp.email);
    setFormPhone(emp.phone || '');
    setFormAddress(emp.address || '');
    setFormNrc(emp.nrcPassport || '');
    setFormEmergency(emp.emergencyContact || '');
    setFormJoiningDate(emp.joiningDate || new Date().toISOString().split('T')[0]);
    setFormSalary(emp.salary || 600);
    setFormCommission(emp.commission || 2);
    setFormStatus(emp.status || 'Active');
    setFormUsername(emp.username || '');
    setFormPassword(emp.password || '');
    setFormBranch(emp.branch || 'Downtown Flagship');
    
    // Default or load existing permissions
    setPermissions(emp.permissions || {
      create: true, read: true, update: false, delete: false, approve: false,
      refund: false, discount: true, priceOverride: false, inventoryAdjustment: false,
      expenseApproval: false, userManagement: false, reports: false, settings: false
    });
    
    setShowEmployeeDrawer(true);
  };

  const handleOpenCreate = () => {
    setEditingEmployee(null);
    setFormName('');
    setFormRole('Cashier');
    setFormPin('');
    setFormEmail('');
    setFormPhone('');
    setFormAddress('');
    setFormNrc('');
    setFormEmergency('');
    setFormJoiningDate(new Date().toISOString().split('T')[0]);
    setFormSalary(600);
    setFormCommission(2);
    setFormStatus('Active');
    setFormUsername('');
    setFormPassword('');
    setFormBranch('Downtown Flagship');
    setPermissions({
      create: true, read: true, update: false, delete: false, approve: false,
      refund: false, discount: true, priceOverride: false, inventoryAdjustment: false,
      expenseApproval: false, userManagement: false, reports: false, settings: false
    });
    setShowEmployeeDrawer(true);
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPin.trim()) {
      alert('Clerk Name and Security PIN are required.');
      return;
    }

    const cleanUsername = formUsername.trim();
    if (!cleanUsername) {
      alert('Username is required for security authentication.');
      return;
    }

    if (cleanUsername.length < 3 || cleanUsername.length > 25) {
      alert('Username must be between 3 and 25 characters in length.');
      return;
    }

    // Check unique username (case-insensitive)
    const usernameExists = state.employees.some(
      e => e.id !== (editingEmployee?.id || '') && e.username?.toLowerCase() === cleanUsername.toLowerCase()
    );
    if (usernameExists) {
      alert(`Username "${cleanUsername}" is already taken. Please enter a unique username.`);
      return;
    }

    const cleanPassword = formPassword.trim();
    if (!cleanPassword) {
      alert('Security password is required.');
      return;
    }

    if (cleanPassword.length < 6) {
      alert('Password must be at least 6 characters in length for enterprise security standards.');
      return;
    }

    const payload: Employee = {
      id: editingEmployee ? editingEmployee.id : `emp-${Date.now()}`,
      name: formName,
      role: formRole,
      pin: formPin,
      email: formEmail || `${formName.toLowerCase().replace(/\s/g, '')}@swiftpos.mm`,
      active: formStatus === 'Active',
      createdAt: editingEmployee ? editingEmployee.createdAt : new Date().toISOString(),
      phone: formPhone || undefined,
      address: formAddress || undefined,
      nrcPassport: formNrc || undefined,
      emergencyContact: formEmergency || undefined,
      joiningDate: formJoiningDate || undefined,
      salary: Number(formSalary),
      commission: Number(formCommission),
      status: formStatus,
      permissions: permissions,
      username: cleanUsername,
      password: cleanPassword,
      branch: formBranch
    };

    onSaveEmployee(payload);
    setShowEmployeeDrawer(false);

    // Audit Log
    swiftDB.logAudit({
      tableName: 'Employees',
      recordId: payload.id,
      fieldName: editingEmployee ? 'Profile & Permissions Modified' : 'Registered',
      oldValue: editingEmployee ? JSON.stringify(editingEmployee) : '',
      newValue: JSON.stringify(payload),
      employeeName: state.currentEmployee?.name || 'Admin'
    });
  };

  const handleOpenShiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClerkId) {
      alert('Please select an active Clerk.');
      return;
    }
    
    // Core terminal clock-in
    onOpenShift(selectedClerkId, parseFloat(openingFloat as any) || 0);

    // Save customized details to active shift structure
    swiftDB.commit((s) => {
      if (s.currentShift) {
        s.currentShift.shiftType = shiftType;
        s.currentShift.notes = shiftNotes;
      }
    });

    setShowShiftModal(false);
  };

  const handleCloseShiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const activeShiftIdx = state.shifts.findIndex(sh => sh.status === 'Open');
    const expected = activeShiftIdx !== -1 ? state.shifts[activeShiftIdx].expectedCash : 150;
    const difference = closingFloat - expected;

    onCloseShift(parseFloat(closingFloat as any) || 0);

    // Update historical shift difference ledger
    swiftDB.commit((s) => {
      const closedShift = s.shifts[s.shifts.length - 1];
      if (closedShift) {
        closedShift.cashDifference = difference;
        closedShift.shiftReport = `Counted: $${closingFloat.toFixed(2)} | Expected: $${expected.toFixed(2)} | Cash Difference: $${difference.toFixed(2)}`;
      }
    });

    setShowShiftModal(false);
  };

  // Helper calculations
  const getEmployeeCommissions = (emp: Employee) => {
    // Dynamic sales-based commissions
    const salesTotal = state.orders
      .filter(o => o.cashierId === emp.id && o.paymentStatus !== 'Refunded')
      .reduce((sum, o) => sum + o.total, 0);
    const salesComm = salesTotal * ((emp.commission || 2) / 100);

    // Plus manual bonuses/product commission logs
    const manualComm = state.commissionLogs
      .filter(l => l.employeeId === emp.id)
      .reduce((sum, l) => sum + l.amount, 0);

    return salesComm + manualComm;
  };

  const getEmployeeShiftsCount = (empId: string) => {
    return state.shifts.filter(s => s.employeeId === empId).length;
  };

  const togglePermission = (key: keyof RolePermissions) => {
    setPermissions(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const filteredEmployees = state.employees.filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    e.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (e.email && e.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-50" id="employees-manager-root">
      {/* Upper Navigation Command Header */}
      <div className="p-4 md:p-6 bg-white border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-blue-600" />
            Human Capital & Shift Desk ERP
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure detailed employee roles, security pin credentials, custom permission overrides, shifts, attendance, and commission structures.
          </p>
        </div>

        {/* Tab buttons switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl shrink-0 border border-slate-200">
          <button 
            onClick={() => setSubTab('roster')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${subTab === 'roster' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Staff Directory
          </button>
          <button 
            onClick={() => setSubTab('shifts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${subTab === 'shifts' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Terminal Shifts
          </button>
          <button 
            onClick={() => setSubTab('attendance')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${subTab === 'attendance' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Attendance Logs
          </button>
          <button 
            onClick={() => setSubTab('commissions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${subTab === 'commissions' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Commissions & Bonuses
          </button>
        </div>
      </div>

      {/* Main Content Area split */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        
        {/* Left hand context quick session widget */}
        <div className="w-full md:w-80 border-r border-slate-200 bg-white p-5 flex flex-col justify-between shrink-0 h-full">
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Terminal Register Status</h3>
            
            {activeShift ? (
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl space-y-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Session Active</span>
                </div>
                
                <div>
                  <span className="text-[9px] text-emerald-600 uppercase font-black block">Active Clerk</span>
                  <span className="text-xs font-bold text-emerald-950 block mt-0.5">{activeClerk?.name}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-emerald-100 pt-2.5">
                  <div>
                    <span className="text-[9px] text-emerald-600 uppercase font-black block">Float</span>
                    <span className="text-xs font-extrabold text-emerald-950 font-mono">${activeShift.initialFloat.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-emerald-600 uppercase font-black block">Expected</span>
                    <span className="text-xs font-extrabold text-emerald-950 font-mono">${activeShift.expectedCash.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setClosingFloat(activeShift.expectedCash);
                    setShowShiftModal(true);
                  }}
                  className="w-full mt-2 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[10px] font-bold shadow-md shadow-rose-600/10 transition-all cursor-pointer"
                >
                  Close Counter & Float Report
                </button>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center space-y-3">
                <LockKeyhole className="h-6 w-6 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-500">Register is currently locked. Shifts must be unlocked to process checkout sales.</p>
                
                <button
                  onClick={() => {
                    if (state.employees.length === 0) {
                      alert('Please create an employee first before opening shift.');
                      return;
                    }
                    setOpeningFloat(150);
                    setShowShiftModal(true);
                  }}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[10px] font-bold shadow-md shadow-blue-600/10 transition-all cursor-pointer"
                >
                  Unlock Register Counter
                </button>
              </div>
            )}
          </div>

          {/* Quick Stats Summary */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-150 space-y-3 text-xs mt-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Staff KPIs</h4>
            
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Roster Strength:</span>
              <span className="font-bold text-slate-700">{state.employees.length} active</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Expected Attendance:</span>
              <span className="font-bold text-slate-700">100% Present</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Unpaid Commissions:</span>
              <span className="font-bold text-emerald-600 font-mono">
                ${state.employees.reduce((sum, e) => sum + getEmployeeCommissions(e), 0).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Right hand dynamic content pane */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          
          {/* TAB 1: Staff Directory & Profiles */}
          {subTab === 'roster' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search staff members..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleOpenCreate}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-1 shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Add Staff Member
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredEmployees.map(emp => {
                  const shiftCount = getEmployeeShiftsCount(emp.id);
                  const commission = getEmployeeCommissions(emp);
                  return (
                    <div key={emp.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600 text-sm">
                              {emp.photo ? (
                                <img src={emp.photo} alt={emp.name} className="h-full w-full object-cover rounded-xl referrerPolicy='no-referrer'" />
                              ) : (
                                emp.name.split(' ').map(n => n[0]).join('')
                              )}
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-800">{emp.name}</h4>
                              <span className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">{emp.role}</span>
                            </div>
                          </div>
                          
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                            emp.active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {emp.active ? 'Active' : 'Inactive'}
                          </span>
                        </div>

                        <div className="border-t border-slate-100 pt-3 space-y-2 text-[11px] text-slate-500">
                          <div className="flex items-center justify-between font-mono">
                            <span>Phone:</span>
                            <span className="font-bold text-slate-700">{emp.phone || 'No phone set'}</span>
                          </div>
                          <div className="flex items-center justify-between font-mono">
                            <span>NRC/Passport:</span>
                            <span className="font-bold text-slate-700">{emp.nrcPassport || 'No NRC set'}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Security PIN:</span>
                            <span className="font-mono bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-bold">••••</span>
                          </div>
                          <div className="flex items-center justify-between font-mono">
                            <span>Salary & Comm:</span>
                            <span className="font-bold text-slate-700">${emp.salary}/mo ({emp.commission}%)</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex gap-2">
                        <button
                          onClick={() => handleOpenEdit(emp)}
                          className="flex-1 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 transition-all cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Edit3 className="h-3 w-3" />
                          Profile & Permissions
                        </button>
                        <button
                          onClick={() => {
                            if(confirm(`Are you absolutely sure you want to delete clerk ${emp.name}?`)) {
                              onDeleteEmployee(emp.id);
                            }
                          }}
                          className="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-xl border border-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: Register Shifts Log */}
          {subTab === 'shifts' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-xs font-black uppercase text-slate-400">Terminal Register Shifts Ledger</h3>
                <span className="text-[10px] text-slate-400 font-bold">Trace and audit cash drawer opening balances</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider font-bold">
                      <th className="py-2.5">Date & Clerk</th>
                      <th className="py-2.5">Shift Type</th>
                      <th className="py-2.5 font-mono text-right">Opening Float</th>
                      <th className="py-2.5 font-mono text-right">Expected Drawer</th>
                      <th className="py-2.5 font-mono text-right">Counted Drawer</th>
                      <th className="py-2.5 font-mono text-right">Difference</th>
                      <th className="py-2.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {state.shifts.map(shift => {
                      const diff = shift.cashDifference || 0;
                      return (
                        <tr key={shift.id} className="hover:bg-slate-50/40">
                          <td className="py-3">
                            <span className="font-bold text-slate-700 block">{shift.employeeName}</span>
                            <span className="text-[9px] text-slate-400 block font-mono mt-0.5">{new Date(shift.startTime).toLocaleString()}</span>
                          </td>
                          <td className="py-3 text-slate-600">{shift.shiftType || 'Morning Shift'}</td>
                          <td className="py-3 font-mono text-right text-slate-600">${shift.initialFloat.toFixed(2)}</td>
                          <td className="py-3 font-mono text-right text-slate-600">${shift.expectedCash.toFixed(2)}</td>
                          <td className="py-3 font-mono text-right text-slate-700">
                            {shift.actualCash !== undefined ? `$${shift.actualCash.toFixed(2)}` : 'Pending Count'}
                          </td>
                          <td className="py-3 font-mono text-right">
                            {shift.actualCash !== undefined ? (
                              <span className={diff === 0 ? 'text-emerald-600 font-bold' : diff > 0 ? 'text-blue-600 font-bold' : 'text-rose-600 font-extrabold'}>
                                {diff >= 0 ? '+' : ''}${diff.toFixed(2)}
                              </span>
                            ) : (
                              <span className="text-slate-400 italic">Open Session</span>
                            )}
                          </td>
                          <td className="py-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                              shift.status === 'Open' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 animate-pulse' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {shift.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Attendance Logs */}
          {subTab === 'attendance' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 animate-scaleUp">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-400">Employee Attendance & Leave Ledger</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Clock in staff members and record casual or medical leaves.</p>
                </div>
                
                <button
                  onClick={() => {
                    setAttendanceEmployeeId(state.employees[0]?.id || '');
                    setAttendanceStatus('Present');
                    setAttendanceOvertime(0);
                    setAttendanceNotes('On time service.');
                    setShowAttendanceModal(true);
                  }}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Post Attendance Log
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider font-bold">
                      <th className="py-2.5">Date</th>
                      <th className="py-2.5">Employee Name</th>
                      <th className="py-2.5">Clock In/Out</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5">Overtime</th>
                      <th className="py-2.5">Annotation Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                    {state.attendance.map(att => (
                      <tr key={att.id} className="hover:bg-slate-50/40">
                        <td className="py-3 font-mono font-bold text-slate-700">{att.date}</td>
                        <td className="py-3 text-slate-800 font-bold">{att.employeeName}</td>
                        <td className="py-3 font-mono">{att.clockIn} - {att.clockOut || 'Active'}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            att.status === 'Present' ? 'bg-emerald-50 text-emerald-600' :
                            att.status === 'Late' ? 'bg-amber-50 text-amber-600' :
                            att.status === 'Leave' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'
                          }`}>
                            {att.status} {att.status === 'Leave' && att.leaveType ? `(${att.leaveType})` : ''}
                          </span>
                        </td>
                        <td className="py-3 font-mono font-bold text-slate-700">
                          {att.overtimeMinutes ? `+${att.overtimeMinutes} mins` : '—'}
                        </td>
                        <td className="py-3 text-slate-400 italic max-w-xs truncate">{att.notes || 'Normal clock-in'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: Commissions & Bonuses */}
          {subTab === 'commissions' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-400">Commission Ledger Desk</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Calculates dynamic sales rates plus manual incentives.</p>
                </div>

                <button
                  onClick={() => {
                    setCommEmployeeId(state.employees[0]?.id || '');
                    setCommAmount(50);
                    setCommNotes('Performance incentive bonus');
                    setShowCommissionModal(true);
                  }}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Grant Incentive/Bonus
                </button>
              </div>

              {/* Printable monthly commission summary card */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Printable Monthly Summary</span>
                  <button 
                    onClick={() => window.print()}
                    className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    Print Report Ledger
                  </button>
                </div>
                
                <div className="space-y-2">
                  {state.employees.map(emp => {
                    const totalComm = getEmployeeCommissions(emp);
                    return (
                      <div key={emp.id} className="flex justify-between items-center text-xs text-slate-600 border-b border-slate-100 pb-2">
                        <div>
                          <span className="font-bold text-slate-700">{emp.name}</span>
                          <span className="text-[10px] text-slate-400 block font-mono mt-0.5">Base Rate: {emp.commission}% | Salary: ${emp.salary}</span>
                        </div>
                        <span className="font-mono font-extrabold text-emerald-600">${totalComm.toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Commission Log Events list */}
              <div className="space-y-2.5 max-h-80 overflow-y-auto">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Commission Modifications Log</h4>
                {state.commissionLogs.map(log => (
                  <div key={log.id} className="flex justify-between items-center p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                    <div>
                      <span className="font-bold text-slate-700">{log.employeeName}</span>
                      <p className="text-[10px] text-slate-400 mt-0.5 italic">"{log.notes || 'Incentive adjustment'}"</p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-emerald-600 block">+${log.amount.toFixed(2)}</span>
                      <span className="text-[9px] text-blue-600 font-bold uppercase tracking-wider block mt-0.5">{log.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Slide out Employee Create/Edit Panel */}
      {showEmployeeDrawer && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex justify-end z-50">
          <div className="bg-white w-full max-w-lg h-full p-6 shadow-2xl flex flex-col overflow-hidden animate-slideLeft">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 shrink-0">
              <div>
                <h3 className="text-base font-extrabold text-slate-800">
                  {editingEmployee ? 'Modify Employee Profile' : 'Add Employee & Role Overrides'}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Specify detailed credentials, salary, and permission checks.</p>
              </div>
              <X className="h-5 w-5 text-slate-400 cursor-pointer" onClick={() => setShowEmployeeDrawer(false)} />
            </div>

            {/* Form body */}
            <form onSubmit={handleSaveEmployee} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Full Employee Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Hsu Myat Nandar"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Username *</label>
                  <input
                    type="text"
                    required
                    placeholder="hsumyat"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    Password * {editingEmployee && state.currentEmployee?.role !== 'Owner' && <span className="text-rose-500 font-normal">(Owner Reset Only)</span>}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="••••••••"
                    value={formPassword}
                    disabled={editingEmployee ? state.currentEmployee?.role !== 'Owner' : false}
                    onChange={(e) => setFormPassword(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Assigned Branch *</label>
                  <select
                    value={formBranch}
                    onChange={(e) => setFormBranch(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    <option value="Downtown Flagship">Downtown Flagship</option>
                    <option value="Mandalay Hub">Mandalay Hub</option>
                    <option value="Yankin Express">Yankin Express</option>
                    <option value="Naypyidaw Central">Naypyidaw Central</option>
                    <option value="Online Warehouse">Online Warehouse</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Company Role *</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Cashier">Cashier</option>
                    <option value="Warehouse Staff">Warehouse Staff</option>
                    <option value="Inventory Staff">Inventory Staff</option>
                    <option value="Accountant">Accountant</option>
                    <option value="Delivery Staff">Delivery Staff</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Clerk Status *</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Terminated">Terminated</option>
                  <option value="Deleted">Deleted</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Terminal PIN Code (4 Digits) *</label>
                  <input
                    type="password"
                    maxLength={4}
                    required
                    placeholder="5678"
                    value={formPin}
                    onChange={(e) => setFormPin(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold tracking-widest text-center focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Staff Email Address</label>
                  <input
                    type="email"
                    placeholder="hsumyat@swiftpos.mm"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">NRC / Passport Number</label>
                  <input
                    type="text"
                    placeholder="12/YAKANA(N)123456"
                    value={formNrc}
                    onChange={(e) => setFormNrc(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Emergency Contact Phone</label>
                  <input
                    type="text"
                    placeholder="+95 9 440..."
                    value={formEmergency}
                    onChange={(e) => setFormEmergency(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+95 9 799..."
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={formJoiningDate}
                    onChange={(e) => setFormJoiningDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Base Monthly Salary ($)</label>
                  <input
                    type="number"
                    value={formSalary}
                    onChange={(e) => setFormSalary(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Sales Commission Rate (%)</label>
                  <input
                    type="number"
                    value={formCommission}
                    onChange={(e) => setFormCommission(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Permissions checkbox grid */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Security Access & Override matrix</h4>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {Object.keys(permissions).map((permKey) => (
                    <label key={permKey} className="flex items-center gap-2 select-none cursor-pointer p-1.5 hover:bg-slate-100 rounded-lg">
                      <input 
                        type="checkbox"
                        checked={(permissions as any)[permKey]}
                        onChange={() => togglePermission(permKey as any)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                      />
                      <span className="capitalize text-slate-600 font-bold">{permKey.replace(/([A-Z])/g, ' $1')}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex gap-3 shrink-0 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEmployeeDrawer(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
                >
                  Save Staff Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Terminal open/close shift modal */}
      {showShiftModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-800">
                {activeShift ? 'Close Active Register Counter' : 'Open Register & Terminal Counter'}
              </h3>
              <X className="h-4 w-4 text-slate-400 cursor-pointer" onClick={() => setShowShiftModal(false)} />
            </div>

            {activeShift ? (
              <form onSubmit={handleCloseShiftSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase">Expected Drawer Cash Balance</label>
                  <span className="text-base font-extrabold text-slate-700 font-mono block mt-0.5">${activeShift.expectedCash.toFixed(2)}</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Actual Counted Float ($) *</label>
                  <input
                    type="number"
                    required
                    value={closingFloat}
                    onChange={(e) => setClosingFloat(parseFloat(e.target.value) || 0)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowShiftModal(false)}
                    className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-600/10 transition-all cursor-pointer"
                  >
                    Commit Shift Close
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleOpenShiftSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Select Shift cashier clerk *</label>
                  <select
                    value={selectedClerkId}
                    onChange={(e) => setSelectedClerkId(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    {state.employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Shift Type</label>
                    <select
                      value={shiftType}
                      onChange={(e) => setShiftType(e.target.value as any)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    >
                      <option value="Morning Shift">Morning Shift</option>
                      <option value="Evening Shift">Evening Shift</option>
                      <option value="Night Shift">Night Shift</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Opening Cash Floater ($)</label>
                    <input
                      type="number"
                      required
                      value={openingFloat}
                      onChange={(e) => setOpeningFloat(parseFloat(e.target.value) || 0)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Opening Shift Notes</label>
                  <input
                    type="text"
                    value={shiftNotes}
                    onChange={(e) => setShiftNotes(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowShiftModal(false)}
                    className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
                  >
                    Clock In Shift
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Manual Attendance logging Modal */}
      {showAttendanceModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-800">Post Staff Attendance Log</h3>
              <X className="h-4 w-4 text-slate-400 cursor-pointer" onClick={() => setShowAttendanceModal(false)} />
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Select Employee</label>
                <select
                  value={attendanceEmployeeId}
                  onChange={(e) => setAttendanceEmployeeId(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                >
                  {state.employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Duty Status</label>
                  <select
                    value={attendanceStatus}
                    onChange={(e) => setAttendanceStatus(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    <option value="Present">Present</option>
                    <option value="Late">Late (Traffic/Other)</option>
                    <option value="Leave">On Leave</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>
                {attendanceStatus === 'Leave' ? (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Leave Type</label>
                    <select
                      value={attendanceLeaveType}
                      onChange={(e) => setAttendanceLeaveType(e.target.value as any)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    >
                      <option value="Sick">Sick Leave</option>
                      <option value="Casual">Casual Leave</option>
                      <option value="Annual">Annual Paid Leave</option>
                      <option value="Unpaid">Unpaid Leave</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Overtime Minutes</label>
                    <input
                      type="number"
                      value={attendanceOvertime}
                      onChange={(e) => setAttendanceOvertime(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Log Annotation / Notes</label>
                <input
                  type="text"
                  value={attendanceNotes}
                  onChange={(e) => setAttendanceNotes(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowAttendanceModal(false)}
                className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  swiftDB.logAttendance(
                    attendanceEmployeeId,
                    attendanceStatus,
                    attendanceStatus === 'Leave' ? attendanceLeaveType : undefined,
                    attendanceStatus !== 'Leave' ? attendanceOvertime : undefined,
                    attendanceNotes
                  );
                  setShowAttendanceModal(false);
                }}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
              >
                Log Entry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Commission logging Modal */}
      {showCommissionModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-800">Grant Commission / Bonus</h3>
              <X className="h-4 w-4 text-slate-400 cursor-pointer" onClick={() => setShowCommissionModal(false)} />
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Select Employee</label>
                <select
                  value={commEmployeeId}
                  onChange={(e) => setCommEmployeeId(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                >
                  {state.employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Incentive Type</label>
                  <select
                    value={commType}
                    onChange={(e) => setCommType(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  >
                    <option value="Bonus">Performance Bonus</option>
                    <option value="Manual">Manual Commission Adj</option>
                    <option value="Product">Special Product Commission</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Amount ($) *</label>
                  <input
                    type="number"
                    value={commAmount}
                    onChange={(e) => setCommAmount(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Reason / Description Notes</label>
                <input
                  type="text"
                  value={commNotes}
                  onChange={(e) => setCommNotes(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowCommissionModal(false)}
                className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const targetEmpName = state.employees.find(e => e.id === commEmployeeId)?.name || 'Employee';
                  swiftDB.saveCommissionLog({
                    id: `cl-${Date.now()}`,
                    employeeId: commEmployeeId,
                    employeeName: targetEmpName,
                    date: new Date().toISOString().split('T')[0],
                    amount: commAmount,
                    type: commType,
                    notes: commNotes
                  });
                  setShowCommissionModal(false);
                }}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/10 transition-all cursor-pointer"
              >
                Issue Grant
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
