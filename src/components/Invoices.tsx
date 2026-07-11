/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  RefreshCcw, 
  Eye, 
  X,
  Calendar,
  AlertCircle,
  HelpCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { AppState, Order } from '../types';

interface InvoicesProps {
  state: AppState;
  onRefundOrder: (orderId: string, reason: string) => void;
}

export default function Invoices({ state, onRefundOrder }: InvoicesProps) {
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Selected Order for detail overlay
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [showRefundDialog, setShowRefundDialog] = useState(false);

  const filteredOrders = state.orders
    .filter(o => {
      const matchesSearch = o.receiptNumber.toLowerCase().includes(search.toLowerCase()) ||
                            (o.customerName && o.customerName.toLowerCase().includes(search.toLowerCase())) ||
                            o.cashierName.toLowerCase().includes(search.toLowerCase());
      
      const matchesPayment = paymentFilter === 'All' || o.paymentType === paymentFilter;
      const matchesStatus = statusFilter === 'All' || o.paymentStatus === statusFilter;

      return matchesSearch && matchesPayment && matchesStatus;
    });

  // Pagination bounds
  const totalPages = Math.ceil(filteredOrders.length / rowsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleProcessRefund = () => {
    if (!selectedOrder) return;
    if (!refundReason.trim()) {
      alert('Please state a reason for this refund.');
      return;
    }

    onRefundOrder(selectedOrder.id, refundReason);
    
    // Update local state to show refunded
    const updated = {
      ...selectedOrder,
      paymentStatus: 'Refunded' as const,
      notes: `REFUNDED: ${refundReason} | ${selectedOrder.notes || ''}`
    };
    setSelectedOrder(updated);

    setRefundReason('');
    setShowRefundDialog(false);
  };

  const handleReprint = (order: Order) => {
    const win = window.open('', '', 'width=400,height=600');
    if (!win) return;
    
    win.document.write(`
      <html>
        <head>
          <title> थर्मल Print Receipt </title>
          <style>
            body { font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.4; color: #000; padding: 20px; max-width: 300px; margin: 0 auto; }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .bold { font-weight: bold; }
            .border-top { border-top: 1px dashed #000; margin-top: 8px; padding-top: 8px; }
            .border-bottom { border-bottom: 1px dashed #000; margin-bottom: 8px; padding-bottom: 8px; }
            .flex { display: flex; justify-content: space-between; }
            .logo { font-size: 16px; font-weight: 900; margin-bottom: 4px; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="text-center">
            <div class="logo">SWIFT ENTERPRISE</div>
            <div>Flagship Boutique Cafe & Store</div>
            <div>Suite 12A, Marina Boulevard</div>
            <div>Ph: +95 9 799 123456</div>
          </div>

          <div class="border-top border-bottom" style="margin-top: 12px; padding: 6px 0;">
            <div class="flex"><span>RECEIPT NO:</span><span class="bold">${order.receiptNumber}</span></div>
            <div class="flex"><span>DATE:</span><span>${new Date(order.createdAt).toLocaleString()}</span></div>
            <div class="flex"><span>CASHIER:</span><span>${order.cashierName}</span></div>
            <div class="flex"><span>CUSTOMER:</span><span>${order.customerName || 'Walk-In Guest'}</span></div>
          </div>

          <div style="margin-bottom: 8px;">
            ${order.items.map(it => `
              <div class="flex">
                <span>${it.quantity}x ${it.product.name.slice(0, 20)}...</span>
                <span>$${(it.unitPrice * it.quantity).toFixed(2)}</span>
              </div>
            `).join('')}
          </div>

          <div class="border-top" style="padding-top: 6px;">
            <div class="flex"><span>SUBTOTAL:</span><span>$${order.subtotal.toFixed(2)}</span></div>
            ${order.discountValue > 0 ? `<div class="flex" style="color:red;"><span>DISCOUNT:</span><span>-$${order.discountValue.toFixed(2)}</span></div>` : ''}
            <div class="flex"><span>COMM TAX (${order.taxRate}%):</span><span>$${order.taxAmount.toFixed(2)}</span></div>
            <div class="flex bold" style="font-size: 12px; margin-top: 4px;"><span>GRAND TOTAL:</span><span>$${order.total.toFixed(2)}</span></div>
          </div>

          <div class="border-top" style="margin-top: 8px; padding-top: 6px; text-align: center; font-size: 8px;">
            <div>PAYMENT TYPE: ${order.paymentType.toUpperCase()}</div>
            <div>PAYMENT STATUS: ${order.paymentStatus.toUpperCase()}</div>
            <div style="margin-top: 8px; font-weight: bold; letter-spacing: 2px;">**DUPLICATE COPY**</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 animate-fadeIn" id="invoices-tab">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            Invoices & Transaction Ledger <span className="text-xs bg-slate-100 text-slate-500 font-mono font-bold px-2.5 py-0.5 rounded-full">{state.orders.length} Logged</span>
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Audit historic retail orders, manage returns, and print thermal duplicate receipts.</p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="bg-white border border-slate-150 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute inset-y-0 left-3.5 h-4.5 w-4.5 text-slate-400 my-auto" />
          <input
            type="text"
            placeholder="Search by invoice receipt number, cashier, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50/75 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3.5 w-full md:w-auto">
          {/* Method Filter */}
          <div className="flex items-center gap-2 border border-slate-200 bg-slate-50/50 px-3 py-1.5 rounded-xl">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="text-xs font-bold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="All">All Payments</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Transfer">Bank Transfer</option>
              <option value="COD">COD</option>
              <option value="Credit">Credit On-Account</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 border border-slate-200 bg-slate-50/50 px-3 py-1.5 rounded-xl">
            <CheckCircle className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-bold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Refunded">Refunded</option>
              <option value="On Account">On Account</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main invoices table */}
      <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-150 sticky top-0 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Receipt Number</th>
                <th className="py-3 px-4">Creation Date</th>
                <th className="py-3 px-4">Loyalty Customer</th>
                <th className="py-3 px-4">Cashier / Staff</th>
                <th className="py-3 px-4 text-right">Payment Type</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Invoice Total</th>
                <th className="py-3 px-4 text-center w-28">Auditing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-medium">
                    No financial ledger invoices match parameters.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Receipt No */}
                    <td className="py-3.5 px-4 font-bold text-blue-600 font-mono text-xs">{o.receiptNumber}</td>
                    
                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-500 font-semibold font-sans">
                      {new Date(o.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4 text-slate-700 font-extrabold">{o.customerName || 'Walk-In Guest'}</td>

                    {/* Staff */}
                    <td className="py-3.5 px-4 text-slate-500 font-semibold">{o.cashierName}</td>

                    {/* Payment Mode */}
                    <td className="py-3.5 px-4 text-right text-slate-600 font-bold">{o.paymentType}</td>

                    {/* Status badge */}
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 text-[9px] font-extrabold rounded-full ${
                        o.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                        o.paymentStatus === 'Refunded' ? 'bg-red-50 text-red-600 border border-red-100' :
                        'bg-amber-50 text-amber-600 border border-amber-100'
                      }`}>
                        {o.paymentStatus}
                      </span>
                    </td>

                    {/* Total */}
                    <td className="py-3.5 px-4 text-right font-mono font-black text-slate-800 text-xs">
                      ${o.total.toFixed(2)}
                    </td>

                    {/* Action auditing */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedOrder(o)}
                          className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600 rounded transition-colors cursor-pointer"
                          title="Audit Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleReprint(o)}
                          className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded transition-colors cursor-pointer"
                          title="Reprint Duplicate"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer paging controls */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400 font-medium">
            Showing <span className="font-bold text-slate-600">{paginatedOrders.length}</span> of <span className="font-bold text-slate-600">{filteredOrders.length}</span> matching entries
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value));
                  setCurrentPage(1);
                }}
                className="font-bold text-slate-600 border border-slate-200 bg-white rounded-lg px-2 py-1 focus:outline-none"
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="20">20</option>
              </select>
            </div>

            <div className="flex gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className={`p-1.5 rounded-lg border transition-all ${
                  currentPage === 1
                    ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-bold text-slate-700 self-center px-1">
                {currentPage} / {Math.max(1, totalPages)}
              </span>
              <button
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage(currentPage + 1)}
                className={`p-1.5 rounded-lg border transition-all ${
                  currentPage === totalPages || totalPages === 0
                    ? 'border-slate-100 text-slate-300 cursor-not-allowed'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Detail Overlay Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-150 max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-start pb-2.5 border-b border-slate-150">
              <div>
                <h4 className="text-sm font-black text-slate-800">INVOICE DETAIL AUDITING</h4>
                <p className="text-[10px] text-blue-600 font-mono font-bold mt-1 uppercase tracking-widest">{selectedOrder.receiptNumber}</p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Audit metrics */}
            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase">Cashier Staff</p>
                <p className="font-semibold text-slate-700 mt-0.5">{selectedOrder.cashierName}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase">Customer Loyalty Account</p>
                <p className="font-semibold text-slate-700 mt-0.5">{selectedOrder.customerName || 'Walk-In Guest'}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase">Payment channel</p>
                <p className="font-bold text-slate-700 mt-0.5">{selectedOrder.paymentType} ({selectedOrder.paymentStatus})</p>
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase">Purchase Timestamp</p>
                <p className="font-semibold text-slate-700 mt-0.5">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>
            </div>

            {/* Purchased items catalog list */}
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">TICKET LINE ITEMS</p>
              <div className="space-y-2.5 border border-slate-150 p-3 rounded-xl max-h-36 overflow-y-auto">
                {selectedOrder.items.map((it, i) => (
                  <div key={i} className="flex justify-between items-center text-xs text-slate-600 font-medium">
                    <div className="flex items-center gap-2">
                      <img src={it.product.image} alt="" className="h-6 w-6 rounded-md object-cover bg-slate-50" referrerPolicy="no-referrer" />
                      <span>{it.quantity}x {it.product.name}</span>
                    </div>
                    <span className="font-mono text-slate-800 font-bold">${(it.unitPrice * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial summaries */}
            <div className="text-xs space-y-1 bg-slate-50/50 border border-slate-150 p-3.5 rounded-xl font-medium">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal:</span>
                <span className="font-mono">${selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              {selectedOrder.discountValue > 0 && (
                <div className="flex justify-between text-red-500">
                  <span>Discount Applied:</span>
                  <span className="font-mono">-${selectedOrder.discountValue.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Commercial Tax ({selectedOrder.taxRate}%):</span>
                <span className="font-mono">${selectedOrder.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-black text-slate-800 border-t border-slate-200 pt-2 text-sm">
                <span>TOTAL RECONCILED:</span>
                <span className="font-mono text-blue-600">${selectedOrder.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Clerk internal comments */}
            {selectedOrder.notes && (
              <div className="p-3 bg-blue-50/30 border border-blue-100 rounded-xl">
                <p className="text-[9px] font-bold text-blue-600 uppercase">Internal Clerk Comments / Return Logs</p>
                <p className="text-[11px] font-medium text-slate-600 leading-normal mt-1">{selectedOrder.notes}</p>
              </div>
            )}

            {/* Reversal / Refund Actions */}
            <div className="pt-2 flex gap-3">
              {selectedOrder.paymentStatus !== 'Refunded' ? (
                <button
                  onClick={() => setShowRefundDialog(true)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/10 cursor-pointer active:translate-y-0.5"
                >
                  <RefreshCcw className="h-4 w-4" />
                  <span>Issue Return / Refund</span>
                </button>
              ) : (
                <div className="flex-1 bg-red-50 border border-red-150 text-red-600 rounded-xl p-2 text-center text-xs font-bold flex items-center justify-center gap-1.5">
                  <CheckCircle className="h-4.5 w-4.5" />
                  <span>Invoice Reversed & Refunded</span>
                </div>
              )}
              <button
                onClick={() => handleReprint(selectedOrder)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md active:translate-y-0.5"
              >
                <Printer className="h-4 w-4" />
                <span>Reprint Ticket</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nested Refund Dialog */}
      {showRefundDialog && selectedOrder && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 z-55 animate-fadeIn">
          <div className="bg-white rounded-3xl border border-slate-150 p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="text-center space-y-2">
              <AlertCircle className="h-10 w-10 text-red-500 mx-auto animate-pulse" />
              <h4 className="text-base font-black text-slate-800">CONFIRM REFUND REVERSAL</h4>
              <p className="text-xs text-slate-400 font-medium">This will reverse financial logs, restock items into active inventory, and restore customer credit lines immediately.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Refund Reason *</label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="e.g. Defective return, customer changed mind..."
                rows={3}
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRefundDialog(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 py-2.5 rounded-xl font-bold text-xs text-center cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleProcessRefund}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-bold text-xs text-center cursor-pointer shadow-lg active:translate-y-0.5"
              >
                Execute Refund Reversal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
