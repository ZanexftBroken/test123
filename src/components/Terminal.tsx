/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  User, 
  Minus, 
  Plus, 
  Trash2, 
  CreditCard, 
  DollarSign, 
  Barcode, 
  Sparkles, 
  Printer, 
  X, 
  UserPlus,
  Tag,
  Percent,
  CheckCircle,
  AlertCircle,
  ShoppingCart,
  Mic,
  MicOff,
  FolderOpen,
  Pause,
  Merge,
  Divide,
  Coins,
  Wifi,
  WifiOff,
  HelpCircle,
  Key
} from 'lucide-react';
import { AppState, Product, Customer, CartItem, Order, Employee, Shift } from '../types';

interface TerminalProps {
  state: AppState;
  onCheckout: (orderData: Omit<Order, 'id' | 'receiptNumber' | 'createdAt'>) => Order;
  onAddCustomer: (customer: Customer) => void;
  onOpenShift: () => void;
}

export default function Terminal({ state, onCheckout, onAddCustomer, onOpenShift }: TerminalProps) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Modifiers
  const [discountType, setDiscountType] = useState<'percent' | 'fixed' | 'none'>('none');
  const [discountValue, setDiscountValue] = useState(0);
  const [taxRate, setTaxRate] = useState(5); // 5% commercial tax by default
  const [paymentType, setPaymentType] = useState<Order['paymentType']>('Cash');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [checkoutNotes, setCheckoutNotes] = useState('');

  // UI Modals / Drawers
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [customerQuery, setCustomerQuery] = useState('');
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [scanAlert, setScanAlert] = useState<string | null>(null);
  
  // Advanced POS States
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<any[]>(() => {
    const cached = localStorage.getItem('SWIFT_POS_OFFLINE_QUEUE');
    return cached ? JSON.parse(cached) : [];
  });

  const [heldOrders, setHeldOrders] = useState<any[]>(() => {
    const cached = localStorage.getItem('SWIFT_POS_HELD_ORDERS');
    return cached ? JSON.parse(cached) : [];
  });
  const [showHoldModal, setShowHoldModal] = useState(false);
  const [holdName, setHoldName] = useState('');
  const [showHoldList, setShowHoldList] = useState(false);

  // Split Bill State
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [splitType, setSplitType] = useState<'equal' | 'item'>('equal');
  const [numSplits, setNumSplits] = useState(2);
  const [paidSplits, setPaidSplits] = useState<number[]>([]);
  const [splitItemQuantities, setSplitItemQuantities] = useState<{[productId: string]: number}>({});

  // Payment Desk Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [cashReceived, setCashReceived] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showShortcutsSheet, setShowShortcutsSheet] = useState(false);

  // Responsive mobile states
  const [showMobileCartDrawer, setShowMobileCartDrawer] = useState(false);

  const barcodeRef = useRef<HTMLInputElement>(null);
  const customerSearchRef = useRef<HTMLDivElement>(null);

  // Save held orders & offline queue to localStorage on changes
  useEffect(() => {
    localStorage.setItem('SWIFT_POS_HELD_ORDERS', JSON.stringify(heldOrders));
  }, [heldOrders]);

  useEffect(() => {
    localStorage.setItem('SWIFT_POS_OFFLINE_QUEUE', JSON.stringify(offlineQueue));
  }, [offlineQueue]);

  // Audio scanning beep synthesizer using Web Audio API
  const playScanBeep = (type: 'success' | 'error' | 'click' | 'double_beep') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      if (type === 'success') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(1200, audioCtx.currentTime); // high pitch
        gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.08);
      } else if (type === 'double_beep') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(1000, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.08);

        setTimeout(() => {
          const osc2 = audioCtx.createOscillator();
          const gain2 = audioCtx.createGain();
          osc2.connect(gain2);
          gain2.connect(audioCtx.destination);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(1400, audioCtx.currentTime);
          gain2.gain.setValueAtTime(0.1, audioCtx.currentTime);
          osc2.start();
          osc2.stop(audioCtx.currentTime + 0.08);
        }, 100);
      } else if (type === 'error') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime); // buzz
        gainNode.gain.setValueAtTime(0.18, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.25);
      } else {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(700, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.04);
      }
    } catch (e) {
      // Fallback if browser blocks audio
    }
  };

  // Keyboard Shortcuts Keydown Listeners (F1 - F8, ESC, Ctrl+S)
  useEffect(() => {
    const handleShortcuts = (e: KeyboardEvent) => {
      // Prevent browser default on POS key captures
      if (['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8'].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === 'F1') {
        // F1 New Sale
        setCart([]);
        setDiscountType('none');
        setDiscountValue(0);
        setSelectedCustomerId('');
        setCheckoutNotes('');
        playScanBeep('click');
        setScanAlert('New active ticket formulated.');
        setTimeout(() => setScanAlert(null), 1500);
      } else if (e.key === 'F2') {
        // F2 Customer
        const custInput = document.querySelector('input[placeholder*="loyalty member"]') as HTMLInputElement;
        custInput?.focus();
        playScanBeep('click');
      } else if (e.key === 'F3') {
        // F3 Search
        const searchInput = document.querySelector('input[placeholder*="Fuzzy search"]') as HTMLInputElement;
        searchInput?.focus();
        playScanBeep('click');
      } else if (e.key === 'F4') {
        // F4 Pay Payment dialog
        if (cart.length > 0 && state.currentShift) {
          triggerPaymentModal();
        } else if (!state.currentShift) {
          playScanBeep('error');
          alert('SHIFT LOCKED: Register shift drawer is closed.');
        } else {
          playScanBeep('error');
        }
      } else if (e.key === 'F5') {
        // F5 Hold Active Ticket
        if (cart.length > 0) {
          setHoldName(`Ticket #${heldOrders.length + 1}`);
          setShowHoldModal(true);
          playScanBeep('click');
        }
      } else if (e.key === 'F6') {
        // F6 Focus Simulated Barcode Laser scan input
        barcodeRef.current?.focus();
        playScanBeep('click');
      } else if (e.key === 'F7') {
        // F7 Focus Discount
        const discInput = document.querySelector('input[placeholder="0"]') as HTMLInputElement;
        discInput?.focus();
        playScanBeep('click');
      } else if (e.key === 'F8') {
        // F8 Print Reprinter
        if (completedOrder) {
          handlePrintReceipt();
        } else {
          playScanBeep('error');
        }
      } else if (e.key === 'Escape') {
        // ESC Cancel / Close Modal
        setShowHoldModal(false);
        setShowSplitModal(false);
        setShowPaymentModal(false);
        setShowShortcutsSheet(false);
        setShowMobileCartDrawer(false);
        playScanBeep('click');
      } else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        // Ctrl+S Fast checkout with Cash
        e.preventDefault();
        if (cart.length > 0 && state.currentShift) {
          setPaymentType('Cash');
          handleCheckoutSubmitDirect();
        }
      }
    };
    window.addEventListener('keydown', handleShortcuts);
    return () => window.removeEventListener('keydown', handleShortcuts);
  }, [cart, state.currentShift, completedOrder, heldOrders]);

  // Outside click listener for customer search
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (customerSearchRef.current && !customerSearchRef.current.contains(event.target as Node)) {
        setShowCustomerSearch(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter Categories
  const categories = ['All', ...Array.from(new Set(state.products.map(p => p.category)))];

  const filteredProducts = state.products.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.barcode.includes(searchTerm);
    return matchesCategory && matchesSearch && p.active;
  });

  const selectedCustomer = state.customers.find(c => c.id === selectedCustomerId);

  // Voice Search / Speech Recognition handler
  const triggerVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("SPEECH RECOGNITION INTERFACE BLOCKED: Your browser does not support the speech API.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = state.language === 'EN' ? 'en-US' : 'my-MM';
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        playScanBeep('click');
      };

      recognition.onresult = (e: any) => {
        const text = e.results[0][0].transcript;
        setSearchTerm(text);
        setIsListening(false);
        playScanBeep('success');
      };

      recognition.onerror = () => {
        setIsListening(false);
        playScanBeep('error');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  // --- Cart Operations ---
  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      playScanBeep('error');
      alert(`OUT OF STOCK: "${product.name}" is currently depleted in store nodes.`);
      return;
    }

    playScanBeep('success');
    const existingIndex = cart.findIndex(item => item.product.id === product.id);
    if (existingIndex !== -1) {
      const updatedCart = [...cart];
      if (updatedCart[existingIndex].quantity >= product.stock) {
        playScanBeep('error');
        alert(`STOCK ROSTER OVERRUN: Maximum available quantity in store nodes is ${product.stock}.`);
        return;
      }
      updatedCart[existingIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart([...cart, { product, quantity: 1, unitPrice: product.sellingPrice }]);
    }
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    const item = cart.find(i => i.product.id === productId);
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      setCart(cart.filter(i => i.product.id !== productId));
      playScanBeep('click');
    } else {
      if (newQty > item.product.stock) {
        playScanBeep('error');
        alert(`STOCK LIMIT DENIED: Cannot exceed physical stock of ${item.product.stock} units.`);
        return;
      }
      playScanBeep('click');
      setCart(cart.map(i => i.product.id === productId ? { ...i, quantity: newQty } : i));
    }
  };

  // --- Barcode Scanner Simulation ---
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    const product = state.products.find(p => p.barcode === barcodeInput || p.sku.toLowerCase() === barcodeInput.toLowerCase());
    
    if (product) {
      handleAddToCart(product);
      setBarcodeInput('');
      setScanAlert(`Scanned successfully: ${product.name}`);
      setTimeout(() => setScanAlert(null), 2500);
    } else {
      playScanBeep('error');
      setScanAlert(`Laser Scan Failure: Barcode "${barcodeInput}" not cataloged`);
      setTimeout(() => setScanAlert(null), 3000);
    }
  };

  // --- Calculations ---
  const subtotal = cart.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);
  
  let discountAmount = 0;
  if (discountType === 'percent') {
    discountAmount = Math.round((subtotal * (discountValue / 100)) * 100) / 100;
  } else if (discountType === 'fixed') {
    discountAmount = Math.min(subtotal, discountValue);
  }

  const taxAmount = Math.round(((subtotal - discountAmount) * (taxRate / 100)) * 100) / 100;
  const grandTotal = Math.max(0, subtotal - discountAmount + taxAmount);

  // Loyalty Points calculations
  const calculatePointsEarned = () => {
    if (!selectedCustomer) return 0;
    const multiplier = selectedCustomer.loyaltyTier === 'Platinum' ? 1.5 : selectedCustomer.loyaltyTier === 'Gold' ? 1.25 : selectedCustomer.loyaltyTier === 'Silver' ? 1.1 : 1.0;
    return Math.floor(grandTotal * multiplier);
  };

  // --- Trigger Payment Desk Modal ---
  const triggerPaymentModal = () => {
    if (cart.length === 0) {
      playScanBeep('error');
      return;
    }
    setCashReceived(grandTotal.toFixed(2)); // pre-fill exact cash
    setShowPaymentModal(true);
    playScanBeep('click');
  };

  // Mixed Payment Calculator helper
  const changeDue = Math.max(0, (parseFloat(cashReceived) || 0) - grandTotal);

  // Keypad Click for payment received calculator
  const handlePaymentKeypadPress = (val: string) => {
    playScanBeep('click');
    if (val === 'clear') {
      setCashReceived('');
    } else if (val === 'backspace') {
      setCashReceived(prev => prev.slice(0, -1));
    } else {
      // prevent multiple decimal points
      if (val === '.' && cashReceived.includes('.')) return;
      setCashReceived(prev => prev + val);
    }
  };

  // Quick cash buttons
  const handleQuickCashDenomination = (amount: number) => {
    playScanBeep('success');
    if (amount === 0) {
      setCashReceived(grandTotal.toFixed(2));
    } else {
      setCashReceived(amount.toFixed(2));
    }
  };

  // --- Offline Mode Toggler & Synchronization Engine ---
  const handleOfflineModeToggle = () => {
    const nextMode = !isOfflineMode;
    setIsOfflineMode(nextMode);
    playScanBeep('click');

    if (!nextMode && offlineQueue.length > 0) {
      // Synchronize offline transaction queue back online automatically
      playScanBeep('double_beep');
      const syncedOrders: Order[] = [];
      
      offlineQueue.forEach((offlineItem) => {
        try {
          const finalOrder = onCheckout(offlineItem);
          syncedOrders.push(finalOrder);
        } catch (e) {
          console.error("Offline sync item failed:", e);
        }
      });

      // Clear sync queue
      setOfflineQueue([]);
      setScanAlert(`AUTOMATIC SYNC SECURED: ${syncedOrders.length} offline invoices synced to master ledger.`);
      setTimeout(() => setScanAlert(null), 5000);
    }
  };

  // --- Process Checkout submission (Finalizes after payment) ---
  const handleCheckoutSubmit = () => {
    if (cart.length === 0) return;

    if (!state.currentShift) {
      playScanBeep('error');
      alert('REQUISITE DENIED: Register shift drawer is closed. Please clock in under employees roster.');
      return;
    }

    // Validate customer credit limit
    if (paymentType === 'Credit') {
      if (!selectedCustomer) {
        playScanBeep('error');
        alert('CREDIT RETRIEVAL REJECTED: Link loyalty customer profile to complete on-credit sale.');
        return;
      }
      const remainingLimit = selectedCustomer.creditLimit - selectedCustomer.creditBalance;
      if (grandTotal > remainingLimit) {
        playScanBeep('error');
        alert(`CREDIT CEILING LIMIT EXCEEDED: Remaining balance is $${remainingLimit.toFixed(2)}.`);
        return;
      }
    }

    const orderPayload = {
      items: cart,
      subtotal,
      discountType,
      discountValue: discountAmount,
      taxRate,
      taxAmount,
      total: grandTotal,
      paymentType,
      paymentStatus: paymentType === 'Credit' ? ('On Account' as const) : ('Paid' as const),
      customerId: selectedCustomer?.id,
      customerName: selectedCustomer?.name,
      cashierId: state.currentEmployee?.id || 'emp-01',
      cashierName: state.currentEmployee?.name || 'Zane Thompson',
      notes: checkoutNotes,
      shiftId: state.currentShift.id
    };

    if (isOfflineMode) {
      // Offline mode caching queue
      playScanBeep('success');
      const offlineReceiptNumber = `OFFLINE-RCPT-${Date.now().toString().slice(-6)}`;
      const offlineOrderMock: Order = {
        id: `offline-${Date.now()}`,
        receiptNumber: offlineReceiptNumber,
        createdAt: new Date().toISOString(),
        ...orderPayload
      };

      setOfflineQueue(prev => [...prev, orderPayload]);
      setCompletedOrder(offlineOrderMock);
      setShowCheckoutSuccess(true);
      setShowPaymentModal(false);
      setShowMobileCartDrawer(false);

      // Clear Active state
      setCart([]);
      setDiscountType('none');
      setDiscountValue(0);
      setSelectedCustomerId('');
      setCheckoutNotes('');
      return;
    }

    try {
      const finalOrder = onCheckout(orderPayload);
      setCompletedOrder(finalOrder);
      setShowCheckoutSuccess(true);
      setShowPaymentModal(false);
      setShowMobileCartDrawer(false);
      playScanBeep('double_beep');
      
      // Reset Ticket inputs
      setCart([]);
      setDiscountType('none');
      setDiscountValue(0);
      setSelectedCustomerId('');
      setCheckoutNotes('');
    } catch (err) {
      playScanBeep('error');
      console.error('Checkout error:', err);
    }
  };

  // Fast Cash Checkout handler (CTRL+S)
  const handleCheckoutSubmitDirect = () => {
    setPaymentType('Cash');
    handleCheckoutSubmit();
  };

  // --- Held Ticket Operations (Park Orders) ---
  const handleHoldActiveTicket = () => {
    if (cart.length === 0) return;
    if (!holdName.trim()) {
      playScanBeep('error');
      alert('IDENTIFIER REQUIRED: Input unique name to park ticket.');
      return;
    }

    const newHeld = {
      id: `held-${Date.now()}`,
      name: holdName,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      items: cart,
      selectedCustomerId,
      discountType,
      discountValue,
      taxRate,
      checkoutNotes
    };

    setHeldOrders(prev => [...prev, newHeld]);
    setCart([]);
    setDiscountType('none');
    setDiscountValue(0);
    setSelectedCustomerId('');
    setCheckoutNotes('');
    setHoldName('');
    setShowHoldModal(false);
    playScanBeep('success');
  };

  const handleRestoreHeldTicket = (held: any) => {
    playScanBeep('success');
    if (cart.length > 0) {
      const mergeConfirm = window.confirm(`ACTIVE TICKET ALERT: Choose transaction pathway.\n\nClick OK to MERGE items with current active cart.\nClick Cancel to OVERWRITE active cart with this held ticket.`);
      if (mergeConfirm) {
        // Merge items
        const mergedCart = [...cart];
        held.items.forEach((hItem: CartItem) => {
          const existIdx = mergedCart.findIndex(i => i.product.id === hItem.product.id);
          if (existIdx !== -1) {
            mergedCart[existIdx].quantity += hItem.quantity;
          } else {
            mergedCart.push(hItem);
          }
        });
        setCart(mergedCart);
      } else {
        // Overwrite
        setCart(held.items);
      }
    } else {
      // Just load
      setCart(held.items);
    }

    // Restore attributes
    setSelectedCustomerId(held.selectedCustomerId || '');
    setDiscountType(held.discountType || 'none');
    setDiscountValue(held.discountValue || 0);
    setTaxRate(held.taxRate || 5);
    setCheckoutNotes(held.checkoutNotes || '');

    // Remove from held roster
    setHeldOrders(prev => prev.filter(h => h.id !== held.id));
    setShowHoldList(false);
  };

  // --- Bill Splitting Operations ---
  const openSplitEngine = () => {
    if (cart.length === 0) return;
    // Set up default item splits
    const initialSplitItemQtys: {[productId: string]: number} = {};
    cart.forEach(item => {
      initialSplitItemQtys[item.product.id] = 0; // default zero split out
    });
    setSplitItemQuantities(initialSplitItemQtys);
    setPaidSplits([]);
    setShowSplitModal(true);
    playScanBeep('click');
  };

  const handleProcessEqualSplitPayment = (splitIndex: number) => {
    playScanBeep('success');
    setPaidSplits(prev => [...prev, splitIndex]);
    alert(`EQUAL SPLIT TRANSACTION CLEARED: Paid Split ${splitIndex + 1} of ${numSplits} ($${(grandTotal / numSplits).toFixed(2)}) via ${paymentType}.`);
    
    // If all splits paid, check out the ticket
    if (paidSplits.length + 1 >= numSplits) {
      handleCheckoutSubmit();
      setShowSplitModal(false);
    }
  };

  const handleProcessItemSplitPayment = () => {
    // Collect split items
    const splitItems: CartItem[] = [];
    const remainingItems: CartItem[] = [];

    cart.forEach(item => {
      const splitQty = splitItemQuantities[item.product.id] || 0;
      if (splitQty > 0) {
        splitItems.push({
          ...item,
          quantity: splitQty
        });
      }

      const remQty = item.quantity - splitQty;
      if (remQty > 0) {
        remainingItems.push({
          ...item,
          quantity: remQty
        });
      }
    });

    if (splitItems.length === 0) {
      playScanBeep('error');
      alert('SELECTION CONTEXT MISSING: Pick at least one cart item quantity to split.');
      return;
    }

    playScanBeep('double_beep');
    // Calculate total for split items
    const splitSubtotal = splitItems.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0);
    const splitTax = Math.round((splitSubtotal * (taxRate / 100)) * 100) / 100;
    const splitGrandTotal = splitSubtotal + splitTax;

    alert(`SURGICAL ITEM SPLIT TRANSFERRED: Checkout Split-Cart ($${splitGrandTotal.toFixed(2)}) successfully processed via ${paymentType}. Original ticket adjusted.`);

    // Set remaining items in cart and close modal
    setCart(remainingItems);
    setShowSplitModal(false);
  };

  const handlePrintReceipt = () => {
    const printContent = document.getElementById('thermal-receipt-view');
    if (!printContent) return;

    const win = window.open('', '', 'width=400,height=600');
    if (!win) return;
    
    win.document.write(`
      <html>
        <head>
          <title>Thermal Print Receipt</title>
          <style>
            body { font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.4; color: #000; padding: 20px; max-width: 300px; margin: 0 auto; }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .bold { font-weight: bold; }
            .border-top { border-top: 1px dashed #000; margin-top: 8px; padding-top: 8px; }
            .border-bottom { border-bottom: 1px dashed #000; margin-bottom: 8px; padding-bottom: 8px; }
            .flex { display: flex; justify-content: space-between; }
            .qr-code { margin: 15px auto; width: 100px; height: 100px; background: #eee; display: flex; align-items: center; justify-content: center; font-size: 8px; }
            .logo { font-size: 16px; font-weight: 900; margin-bottom: 4px; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    win.document.close();
  };

  // Calculate items sum helper
  const cartItemCount = cart.reduce((acc, it) => acc + it.quantity, 0);

  return (
    <div className="flex-1 flex flex-col lg:flex-row bg-slate-50/40 h-[calc(100vh-64px)] overflow-hidden" id="pos-terminal-tab">
      
      {/* LEFT AREA: Catalog Workspace */}
      <div className="flex-1 flex flex-col p-4 overflow-y-auto space-y-4 pb-20 lg:pb-4 h-full">
        
        {/* Search & Action Panel (Laser scan bar, voice search, held roster trigger) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 shrink-0">
          
          {/* Main search bar */}
          <div className="relative md:col-span-5">
            <Search className="absolute inset-y-0 left-3.5 h-4.5 w-4.5 text-slate-400 my-auto" />
            <input
              type="text"
              placeholder="Fuzzy search products (Name, SKU, Category)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-10 pr-10 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all shadow-sm"
            />
            {/* Real speech activation microphone icon button */}
            <button
              onClick={triggerVoiceSearch}
              className={`absolute right-2.5 top-0 bottom-0 my-auto p-1.5 rounded-lg transition-all ${
                isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
              title="Speak to Search (Real Speech Recognition)"
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          </div>

          {/* Simulated laser scan trigger bar */}
          <form onSubmit={handleBarcodeSubmit} className="relative flex gap-2 md:col-span-4">
            <div className="relative flex-1">
              <Barcode className="absolute inset-y-0 left-3.5 h-4.5 w-4.5 text-slate-400 my-auto" />
              <input
                ref={barcodeRef}
                type="text"
                placeholder="Simulate laser scan (SKU or Barcode)..."
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all shadow-sm"
              />
            </div>
            <button 
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold px-3.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              Scan
            </button>
          </form>

          {/* Quick advanced controls: Held orders, shortcuts */}
          <div className="flex gap-1.5 md:col-span-3">
            {/* Held orders checklist trigger button */}
            <button
              onClick={() => { playScanBeep('click'); setShowHoldList(!showHoldList); }}
              className={`flex-1 flex items-center justify-center gap-1.5 border py-2 px-2.5 rounded-xl text-xs font-extrabold relative transition-all cursor-pointer ${
                heldOrders.length > 0 
                  ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <FolderOpen className="h-4 w-4" />
              <span>Held</span>
              {heldOrders.length > 0 && (
                <span className="h-4.5 min-w-4.5 px-1 bg-amber-600 text-white font-mono text-[9px] font-black rounded-full flex items-center justify-center animate-bounce">
                  {heldOrders.length}
                </span>
              )}
            </button>

            {/* Offline toggle switch representing self-authoritative sync */}
            <button
              onClick={handleOfflineModeToggle}
              className={`flex-1 flex items-center justify-center gap-1 border py-2 px-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                isOfflineMode
                  ? 'bg-red-50 text-red-600 border-red-200 shadow animate-pulse'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              title={isOfflineMode ? "You are working OFFLINE. Invoices will queue locally." : "You are working ONLINE. Sales post to master cloud ledger instantly."}
            >
              {isOfflineMode ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4 text-emerald-500" />}
              <span>{isOfflineMode ? 'Offline' : 'Online'}</span>
            </button>

            {/* Shortcuts Cheat Sheet trigger */}
            <button
              onClick={() => { playScanBeep('click'); setShowShortcutsSheet(true); }}
              className="border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-600 p-2 rounded-xl transition-all cursor-pointer"
              title="Shortcut Cheat Sheet (F1 - F8)"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>

        </div>

        {/* Scan/System Toast Alert */}
        {scanAlert && (
          <div className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-xs font-semibold shadow-sm animate-bounce ${
            scanAlert.includes('Failure') || scanAlert.includes('Error') || scanAlert.includes('REJECTED')
              ? 'bg-red-50 border-red-200 text-red-600' 
              : 'bg-blue-50 border-blue-200 text-blue-600'
          }`}>
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>{scanAlert}</span>
          </div>
        )}

        {/* Category Horizontal scroll chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin shrink-0 select-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => { playScanBeep('click'); setActiveCategory(cat); }}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                activeCategory === cat
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10 scale-105'
                  : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Dynamic held orders checklist panel */}
        {showHoldList && (
          <div className="bg-amber-50/75 border border-amber-200 rounded-2xl p-4 space-y-2 shrink-0 animate-scaleUp">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-800 font-extrabold uppercase tracking-widest font-mono">PARKED / HELD TICKETS LEDGER</span>
              <button onClick={() => setShowHoldList(false)} className="p-0.5 hover:bg-amber-200 rounded text-amber-700 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            {heldOrders.length === 0 ? (
              <p className="text-[11px] text-amber-600/80 font-semibold py-1">No currently held tickets recorded.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {heldOrders.map(held => (
                  <div key={held.id} className="bg-white border border-amber-100 p-2.5 rounded-xl flex items-center justify-between shadow-xs">
                    <div>
                      <p className="text-xs font-bold text-slate-700 leading-none">{held.name}</p>
                      <span className="text-[9px] text-slate-400 font-medium inline-block mt-1 font-mono">Items: {held.items.reduce((acc: any, i: any) => acc + i.quantity, 0)} | Time: {held.time}</span>
                    </div>
                    <button
                      onClick={() => handleRestoreHeldTicket(held)}
                      className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-black px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Catalog Grid Viewport */}
        <div className="flex-1 overflow-y-auto pr-1">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-150 rounded-2xl p-12 text-center shadow-sm">
              <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-600">No active products match parameters</p>
              <p className="text-xs text-slate-400 mt-1">Try clearing filters or checking active inventory status.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((p) => {
                const isInCart = cart.some(item => item.product.id === p.id);
                const isLowStock = p.stock <= p.minStock;
                
                return (
                  <div
                    key={p.id}
                    onClick={() => handleAddToCart(p)}
                    className={`bg-white border rounded-2xl p-3 flex flex-col justify-between transition-all cursor-pointer group relative overflow-hidden select-none h-44 hover:-translate-y-1 hover:shadow-lg ${
                      isInCart 
                        ? 'border-blue-500 ring-2 ring-blue-100' 
                        : 'border-slate-150 hover:border-slate-300'
                    }`}
                  >
                    {/* Low Stock Badge */}
                    {isLowStock && (
                      <span className="absolute top-2 right-2 bg-amber-500 text-white font-black text-[7px] px-1.5 py-0.5 rounded uppercase tracking-wider z-10">
                        Low ({p.stock})
                      </span>
                    )}

                    {/* Image Box */}
                    <div className="h-18 w-full rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center mb-2.5">
                      <img 
                        src={p.image} 
                        alt={p.name} 
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform" 
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Meta information */}
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-extrabold text-slate-700 truncate line-clamp-1">{p.name}</h4>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-slate-400 font-mono">{p.sku}</span>
                        <span className="text-xs font-black text-slate-800">${p.sellingPrice.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* RIGHT AREA: Ticket Sidebar (Only visible on lg Screens) */}
      <div className="hidden lg:flex w-96 bg-white border-l border-slate-200 flex-col h-full shrink-0 shadow-xl">
        {/* Render Self-Contained Cart Sidebar */}
        {renderCartCoreStructure()}
      </div>

      {/* Floating View Ticket bar for mobile touch screens */}
      <div className="lg:hidden fixed bottom-16 inset-x-0 p-3 bg-slate-50/80 backdrop-blur-md border-t border-slate-200 z-30 flex gap-3">
        <button
          onClick={() => { playScanBeep('click'); setShowMobileCartDrawer(true); }}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-xs flex items-center justify-between px-5 shadow-lg shadow-blue-500/20 active:translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Active Ticket ({cartItemCount})</span>
          </div>
          <span className="font-mono font-black">${grandTotal.toFixed(2)}</span>
        </button>
      </div>

      {/* Slide-Up Mobile Ticket Swipe Drawer */}
      {showMobileCartDrawer && (
        <div className="lg:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex flex-col justify-end animate-fadeIn">
          <div className="bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border-t border-slate-200">
            {/* Drawer Drag bar handle */}
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto my-3 shrink-0"></div>
            
            <div className="flex-1 overflow-y-auto pb-6">
              {renderCartCoreStructure(true)}
            </div>
          </div>
        </div>
      )}

      {/* Bill Splitting Dialog Modal */}
      {showSplitModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto flex flex-col">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Divide className="h-5 w-5 text-blue-600" />
                <h3 className="text-base font-black text-slate-800 uppercase tracking-wider">Enterprise Bill Splitting Desk</h3>
              </div>
              <button onClick={() => setShowSplitModal(false)} className="p-1 hover:bg-slate-100 rounded text-slate-400 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Split selectors */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setSplitType('equal')}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  splitType === 'equal' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Split Equally
              </button>
              <button
                onClick={() => setSplitType('item')}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  splitType === 'item' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Split by Item
              </button>
            </div>

            {splitType === 'equal' ? (
              /* EQUAL SPLIT MODULE */
              <div className="space-y-4 flex-1">
                <div className="text-center bg-slate-50 border border-slate-100 p-5 rounded-2xl">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">EQUAL SHARE BALANCE</span>
                  <p className="text-3xl font-black text-blue-600 font-mono mt-1">${(grandTotal / numSplits).toFixed(2)}</p>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1">Split Grand Total of ${grandTotal.toFixed(2)} into {numSplits} shares.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">NUMBER OF PARTY SHARES ({numSplits})</label>
                  <div className="flex gap-2">
                    {[2, 3, 4, 5, 6, 8].map(s => (
                      <button
                        key={s}
                        onClick={() => { playScanBeep('click'); setNumSplits(s); setPaidSplits([]); }}
                        className={`flex-1 py-2 border rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          numSplits === s 
                            ? 'bg-blue-600 text-white border-blue-600 shadow' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {s} Ways
                      </button>
                    ))}
                  </div>
                </div>

                {/* Split checkout queue checklist */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider font-mono">SETTLEMENT QUEUE</span>
                  <div className="grid grid-cols-2 gap-2">
                    {[...Array(numSplits)].map((_, idx) => {
                      const isPaid = paidSplits.includes(idx);
                      return (
                        <div 
                          key={idx} 
                          className={`p-3 rounded-xl border flex items-center justify-between ${
                            isPaid ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-100 text-slate-600'
                          }`}
                        >
                          <div>
                            <span className="text-[10px] font-bold block">Share {idx + 1}</span>
                            <span className="text-xs font-black font-mono">${(grandTotal / numSplits).toFixed(2)}</span>
                          </div>
                          {isPaid ? (
                            <span className="text-[9px] bg-emerald-500 text-white font-extrabold px-2 py-0.5 rounded uppercase">PAID</span>
                          ) : (
                            <button
                              onClick={() => handleProcessEqualSplitPayment(idx)}
                              className="bg-blue-600 hover:bg-blue-700 text-white text-[9px] font-black px-2.5 py-1 rounded-lg cursor-pointer"
                            >
                              Collect
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            ) : (
              /* SURGICAL ITEM SPLIT MODULE */
              <div className="space-y-4 flex-1 overflow-y-auto">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest font-mono">CHOOSE QUANTITIES TO EXTRACT</span>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {cart.map(item => {
                    const selectedQty = splitItemQuantities[item.product.id] || 0;
                    return (
                      <div key={item.product.id} className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <div>
                          <p className="text-xs font-bold text-slate-700">{item.product.name}</p>
                          <span className="text-[10px] text-slate-400 font-mono">${item.unitPrice.toFixed(2)} x {item.quantity} in cart</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              playScanBeep('click');
                              setSplitItemQuantities(prev => ({
                                ...prev,
                                [item.product.id]: Math.max(0, (prev[item.product.id] || 0) - 1)
                              }));
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-500 cursor-pointer border border-slate-200"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-black font-mono">{selectedQty}</span>
                          <button
                            onClick={() => {
                              playScanBeep('click');
                              setSplitItemQuantities(prev => ({
                                ...prev,
                                [item.product.id]: Math.min(item.quantity, (prev[item.product.id] || 0) + 1)
                              }));
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-500 cursor-pointer border border-slate-200"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={handleProcessItemSplitPayment}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest cursor-pointer mt-4"
                >
                  Checkout Selected Split Items
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* COMPREHENSIVE PAYMENT DESK MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-2xl w-full shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto flex flex-col md:flex-row gap-6">
            
            {/* Left Column: Summary and methods */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Coins className="h-5 w-5 text-blue-600" />
                  <h3 className="text-base font-black text-slate-800 uppercase tracking-wider">Swift Payment Desk</h3>
                </div>
              </div>

              {/* Summary ledger */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-500">
                  <span>Cart Subtotal:</span>
                  <span className="font-mono">${subtotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-xs font-bold text-red-500">
                    <span>Discount:</span>
                    <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs font-bold text-slate-500">
                  <span>Commercial Tax ({taxRate}%):</span>
                  <span className="font-mono">${taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-dashed border-slate-200 pt-2 font-black text-slate-800 text-lg">
                  <span>GRAND TOTAL:</span>
                  <span className="font-mono text-blue-600">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Complete Payment Methods Checklist */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">SELECT SETTLEMENT GATEWAY</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'Cash' as const, label: 'Physical Cash' },
                    { id: 'Card' as const, label: 'Card Swipe' },
                    { id: 'Transfer' as const, label: 'KBZ / WavePay' },
                    { id: 'COD' as const, label: 'Cash On Delivery' },
                    { id: 'Credit' as const, label: 'Loyalty Credit' }
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => { playScanBeep('click'); setPaymentType(m.id); }}
                      className={`py-2 px-3 border rounded-xl text-xs font-bold transition-all text-left flex items-center justify-between cursor-pointer ${
                        paymentType === m.id
                          ? 'bg-blue-600 text-white border-blue-600 shadow'
                          : 'bg-white border-slate-250 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{m.label}</span>
                      {paymentType === m.id && <CheckCircle className="h-4 w-4" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mixed Payment Details */}
              {paymentType === 'Cash' && (
                <div className="bg-blue-50/50 border border-blue-100 p-3 rounded-xl space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-blue-700">
                    <span>Cash Amount Received:</span>
                    <span className="font-mono font-black">${(parseFloat(cashReceived) || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-emerald-700 border-t border-blue-100/50 pt-1">
                    <span>Exchange Change Due:</span>
                    <span className="font-mono font-black">${changeDue.toFixed(2)}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Edit Ticket
                </button>
                <button
                  onClick={handleCheckoutSubmit}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all cursor-pointer active:translate-y-0.5"
                >
                  Confirm Settlement
                </button>
              </div>

            </div>

            {/* Right Column: Cash calculator (Only visible when Cash payment selected) */}
            {paymentType === 'Cash' && (
              <div className="w-full md:w-64 space-y-4 shrink-0 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block font-mono">CASH COUNTER KEYPAD</span>
                
                {/* Visual input readout */}
                <div className="bg-slate-950 text-emerald-400 font-mono font-black text-right px-4 py-2.5 rounded-xl text-lg select-all outline-none border border-slate-800">
                  {cashReceived || '0.00'}
                </div>

                {/* Quick denomination buttons */}
                <div className="grid grid-cols-3 gap-1.5">
                  {[0, 5, 10, 20, 50, 100].map(amount => (
                    <button
                      key={amount}
                      onClick={() => handleQuickCashDenomination(amount)}
                      className="py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-extrabold rounded-lg border border-slate-200 cursor-pointer"
                    >
                      {amount === 0 ? 'Exact' : `$${amount}`}
                    </button>
                  ))}
                </div>

                {/* 10-key Layout keypad */}
                <div className="grid grid-cols-3 gap-1.5">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
                    <button
                      key={d}
                      onClick={() => handlePaymentKeypadPress(d)}
                      className="h-10 bg-slate-50 hover:bg-slate-100 active:scale-95 text-slate-700 font-black text-sm rounded-lg border border-slate-200 cursor-pointer"
                    >
                      {d}
                    </button>
                  ))}
                  <button onClick={() => handlePaymentKeypadPress('clear')} className="h-10 bg-slate-50 hover:bg-slate-100 text-red-500 text-xs font-bold rounded-lg border border-slate-200 cursor-pointer">C</button>
                  <button onClick={() => handlePaymentKeypadPress('0')} className="h-10 bg-slate-50 hover:bg-slate-100 text-slate-700 font-black text-sm rounded-lg border border-slate-200 cursor-pointer">0</button>
                  <button onClick={() => handlePaymentKeypadPress('.')} className="h-10 bg-slate-50 hover:bg-slate-100 text-slate-700 font-black text-sm rounded-lg border border-slate-200 cursor-pointer">.</button>
                </div>

              </div>
            )}

          </div>
        </div>
      )}

      {/* KEYBOARD SHORTCUTS CHEAT SHEET DRAWER */}
      {showShortcutsSheet && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-black text-slate-800 uppercase tracking-widest font-mono">KEYBOARD SHORTCUTS</span>
              <button onClick={() => setShowShortcutsSheet(false)} className="p-1 hover:bg-slate-100 rounded text-slate-400 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs font-semibold text-slate-600">
              {[
                { key: 'F1', action: 'New Ticket (Flush active cart)' },
                { key: 'F2', action: 'Focus loyalty Customer account link' },
                { key: 'F3', action: 'Focus catalog search bar' },
                { key: 'F4', action: 'Process checkout (Open payment desk)' },
                { key: 'F5', action: 'Park order (Hold ticket)' },
                { key: 'F6', action: 'Simulate barcode scan (Focus scan bar)' },
                { key: 'F7', action: 'Focus discount input box' },
                { key: 'F8', action: 'Thermal print receipt (Reprint completed)' },
                { key: 'ESC', action: 'Close / Cancel active modal dialog' },
                { key: 'Ctrl + S', action: 'Direct cash checkout' }
              ].map(sh => (
                <div key={sh.key} className="flex justify-between items-center border-b border-slate-50 pb-1.5 last:border-0">
                  <span className="px-2 py-0.5 bg-slate-100 border border-slate-250 rounded font-mono text-[10px] font-black text-slate-700 shadow-sm shrink-0">{sh.key}</span>
                  <span className="text-right text-slate-400 truncate pl-3">{sh.action}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* HOLD NAME MODAL */}
      {showHoldModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl p-5 max-w-xs w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider">Park Ticket Identifier</span>
              <button onClick={() => setShowHoldModal(false)} className="p-0.5 hover:bg-slate-100 rounded text-slate-400 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              type="text"
              placeholder="e.g. Table 4, Daw Myat..."
              value={holdName}
              onChange={(e) => setHoldName(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3.5 text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all shadow-sm"
              autoFocus
            />

            <button
              onClick={handleHoldActiveTicket}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold py-2.5 rounded-xl text-xs shadow-md shadow-amber-600/10 transition-colors cursor-pointer"
            >
              Park Active Ticket
            </button>
          </div>
        </div>
      )}

      {/* Checkout Success Screen & Thermal Receipt Thermal simulator */}
      {showCheckoutSuccess && completedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-150 max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto flex flex-col justify-between">
            {/* Success Header Banner */}
            <div className="text-center space-y-2 shrink-0">
              <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto animate-bounce" />
              <h3 className="text-lg font-black text-slate-800">Checkout Success!</h3>
              <p className="text-xs text-slate-400 font-medium">Invoice has been cataloged and stocks decremented.</p>
              
              {selectedCustomer && (
                <div className="inline-block bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold px-3 py-1 rounded-full">
                  Earned {calculatePointsEarned()} Reward Points!
                </div>
              )}
            </div>

            {/* Thermal Receipt Visual Container */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 overflow-y-auto font-mono text-[10px] text-slate-800 leading-normal max-h-96" id="thermal-receipt-view">
              <div className="text-center space-y-1 mb-3">
                <h4 className="text-sm font-black tracking-wider text-black">SWIFT ENTERPRISE</h4>
                <p className="text-[9px] text-slate-500">Flagship Boutique Cafe & Store</p>
                <p className="text-[9px] text-slate-500">Suite 12A, Marina Boulevard, Downtown</p>
                <p className="text-[9px] text-slate-500">Ph: +95 9 799 123456</p>
              </div>

              <div className="border-t border-b border-dashed border-slate-300 py-2 my-2 space-y-1">
                <div className="flex justify-between">
                  <span>RECEIPT NO:</span>
                  <span className="font-bold text-black">{completedOrder.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>DATE:</span>
                  <span>{new Date(completedOrder.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>CASHIER:</span>
                  <span>{completedOrder.cashierName}</span>
                </div>
                <div className="flex justify-between">
                  <span>CUSTOMER:</span>
                  <span>{completedOrder.customerName || 'Walk-In Guest'}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-1 mb-3">
                {completedOrder.items.map((item) => (
                  <div key={item.product.id} className="flex justify-between">
                    <span>{item.quantity}x {item.product.name.slice(0, 20)}...</span>
                    <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-dashed border-slate-300 pt-2 space-y-1">
                <div className="flex justify-between">
                  <span>SUBTOTAL:</span>
                  <span>${completedOrder.subtotal.toFixed(2)}</span>
                </div>
                {completedOrder.discountValue > 0 && (
                  <div className="flex justify-between text-red-600 font-bold">
                    <span>DISCOUNT:</span>
                    <span>-${completedOrder.discountValue.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>COMM TAX ({completedOrder.taxRate}%):</span>
                  <span>${completedOrder.taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-black border-t border-dashed border-slate-300 pt-1.5 text-xs">
                  <span>GRAND TOTAL:</span>
                  <span>${completedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-slate-300 pt-2 my-2 space-y-1">
                <div className="flex justify-between">
                  <span>PAYMENT TYPE:</span>
                  <span className="font-bold text-black uppercase">{completedOrder.paymentType}</span>
                </div>
                <div className="flex justify-between">
                  <span>PAYMENT STATUS:</span>
                  <span className="font-bold text-black uppercase">{completedOrder.paymentStatus}</span>
                </div>
              </div>

              {/* QR and Barcode Mock representation */}
              <div className="text-center pt-3 space-y-2">
                <div className="bg-slate-200/50 px-2.5 py-1.5 inline-block text-[8px] tracking-[6px] font-bold text-black border border-slate-300 select-none">
                  **{completedOrder.id.slice(-6).toUpperCase()}**
                </div>
                <p className="text-[8px] text-slate-400">Scan QR Code below on delivery dispatch.</p>
                <div className="mx-auto h-20 w-20 bg-slate-200/40 border border-slate-300 flex items-center justify-center p-2">
                  {/* Mock QR layout */}
                  <div className="grid grid-cols-4 gap-1 h-full w-full opacity-60">
                    {[...Array(16)].map((_, i) => (
                      <div key={i} className={`h-full w-full rounded-xs ${Math.random() > 0.4 ? 'bg-slate-900' : 'bg-transparent'}`}></div>
                    ))}
                  </div>
                </div>
                <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest pt-1">THANK YOU FOR YOUR PATRONAGE</p>
              </div>
            </div>

            {/* Receipt Modal actions */}
            <div className="flex gap-3 mt-4 shrink-0">
              <button
                onClick={handlePrintReceipt}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg active:translate-y-0.5"
              >
                <Printer className="h-4 w-4" />
                <span>Thermal Print</span>
              </button>
              <button
                onClick={() => setShowCheckoutSuccess(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl font-bold text-xs text-center cursor-pointer active:translate-y-0.5"
              >
                Close Ticket
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );

  // Modular helper to render the Ticket Sidebar Core Roster
  function renderCartCoreStructure(isMobileDrawer = false) {
    return (
      <div className="flex flex-col h-full bg-white text-slate-800 font-sans">
        
        {/* Header shift status and indicators */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-100 text-blue-600 rounded-lg">
              <ShoppingCart className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest leading-none">ACTIVE TICKET</h3>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5 inline-block">Items: {cartItemCount}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <span className={`px-2 py-0.5 text-[9px] font-black rounded-full uppercase tracking-wider ${
              state.currentShift 
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                : 'bg-red-50 text-red-600 border border-red-100'
            }`}>
              {state.currentShift ? 'REGISTER OPEN' : 'REGISTER CLOSED'}
            </span>
            {isMobileDrawer && (
              <button 
                onClick={() => { playScanBeep('click'); setShowMobileCartDrawer(false); }}
                className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Customer Profile Selection Drawer link */}
        <div className="p-3 border-b border-slate-150 bg-slate-50/40 relative shrink-0" ref={customerSearchRef}>
          {selectedCustomer ? (
            <div className="flex items-center justify-between bg-blue-50/50 border border-blue-100 rounded-xl p-2.5">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-blue-500 text-white rounded-lg flex items-center justify-center font-bold text-xs shrink-0">
                  {selectedCustomer.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-extrabold text-slate-700 leading-none truncate">{selectedCustomer.name}</p>
                    <span className="px-1.5 py-0.5 text-[8px] font-black uppercase rounded bg-blue-100 text-blue-700 font-mono shrink-0">
                      {selectedCustomer.loyaltyTier}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 truncate">Points: {selectedCustomer.loyaltyPoints} | Available Credit: ${(selectedCustomer.creditLimit - selectedCustomer.creditBalance).toFixed(2)}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedCustomerId('')}
                className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <User className="absolute inset-y-0 left-3 h-4 w-4 text-slate-400 my-auto" />
              <input
                type="text"
                placeholder="Link loyalty member account..."
                value={customerQuery}
                onChange={(e) => {
                  setCustomerQuery(e.target.value);
                  setShowCustomerSearch(true);
                }}
                onFocus={() => setShowCustomerSearch(true)}
                className="w-full bg-white border border-slate-250 rounded-xl py-1.5 pl-9 pr-4 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
              
              {showCustomerSearch && (
                <div className="absolute top-10 left-0 w-full bg-white rounded-xl shadow-2xl border border-slate-200 p-2 z-50 max-h-48 overflow-y-auto">
                  {state.customers.filter(c => c.name.toLowerCase().includes(customerQuery.toLowerCase()) || c.phone.includes(customerQuery)).map(c => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setSelectedCustomerId(c.id);
                        setCustomerQuery('');
                        setShowCustomerSearch(false);
                      }}
                      className="w-full text-left p-2 hover:bg-slate-50 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer"
                    >
                      <div>
                        <p className="text-slate-700">{c.name}</p>
                        <p className="text-[9px] text-slate-400 font-normal">{c.phone}</p>
                      </div>
                      <span className="text-[9px] bg-slate-100 px-1 py-0.5 rounded font-bold">{c.loyaltyTier}</span>
                    </button>
                  ))}
                  {state.customers.length === 0 && (
                    <p className="text-center py-4 text-[10px] text-slate-400">No loyalty customers found</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scrollable active Cart listing */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[120px]">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-300 py-8">
              <ShoppingCart className="h-12 w-12 mb-3 text-slate-200 animate-pulse" />
              <p className="text-xs font-bold text-slate-400">Ticket is empty</p>
              <p className="text-[10px] text-slate-300 mt-0.5 max-w-[180px]">Scan or tap inventory catalog items to add them</p>
            </div>
          ) : (
            cart.map((item) => (
              <div 
                key={item.product.id} 
                className="flex items-start justify-between border-b border-slate-100 pb-3 last:border-0 hover:bg-slate-50/50 p-1.5 rounded-xl transition-colors"
              >
                <div className="flex gap-2.5 min-w-0">
                  <img src={item.product.image} alt="" className="h-8 w-8 rounded-lg object-cover border border-slate-100 shrink-0 bg-slate-50" referrerPolicy="no-referrer" />
                  <div className="min-w-0">
                    <h5 className="text-xs font-bold text-slate-700 truncate">{item.product.name}</h5>
                    <p className="text-[10px] text-slate-400 font-medium font-mono">${item.unitPrice.toFixed(2)} / {item.product.unit}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="flex items-center border border-slate-250 bg-white rounded-lg h-6 p-0.5">
                    <button 
                      onClick={() => handleUpdateQty(item.product.id, -1)}
                      className="p-1 hover:bg-slate-100 text-slate-500 rounded cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-2 text-xs font-extrabold text-slate-700 min-w-4 text-center font-mono">
                      {item.quantity}
                    </span>
                    <button 
                      onClick={() => handleUpdateQty(item.product.id, 1)}
                      className="p-1 hover:bg-slate-100 text-slate-500 rounded cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="text-xs font-bold text-slate-800 font-mono">
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Ledger Settings & Checkout Action area */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3 shrink-0">
          
          {/* Discount & Tax input controls */}
          <div className="grid grid-cols-2 gap-3">
            {/* Discount Adjustment */}
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1 font-mono">DISCOUNT VALUE</span>
              <div className="flex border border-slate-200 bg-white rounded-xl overflow-hidden h-9">
                <button 
                  onClick={() => {
                    setDiscountType(discountType === 'percent' ? 'none' : 'percent');
                    setDiscountValue(0);
                  }}
                  className={`px-2.5 flex items-center justify-center transition-colors border-r border-slate-150 cursor-pointer ${
                    discountType === 'percent' ? 'bg-blue-600 text-white font-bold' : 'bg-slate-50 text-slate-400'
                  }`}
                  title="Toggle % Percent"
                >
                  <Percent className="h-3.5 w-3.5" />
                </button>
                <input
                  type="number"
                  min="0"
                  max={discountType === 'percent' ? '100' : '100000'}
                  value={discountValue || ''}
                  placeholder="0"
                  onChange={(e) => {
                    setDiscountType(discountType === 'none' ? 'fixed' : discountType);
                    setDiscountValue(Math.max(0, parseFloat(e.target.value) || 0));
                  }}
                  className="w-full text-center text-xs font-bold focus:outline-none text-slate-700 bg-white"
                />
              </div>
            </div>

            {/* Commercial Tax rate Adjustment */}
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1 font-mono">TAX RATE (%)</span>
              <div className="flex border border-slate-200 bg-white rounded-xl overflow-hidden h-9">
                <span className="px-2.5 flex items-center justify-center bg-slate-50 text-slate-400 border-r border-slate-150 text-[10px] font-extrabold font-mono">%</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={taxRate || ''}
                  onChange={(e) => setTaxRate(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full text-center text-xs font-bold focus:outline-none text-slate-700 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Quick extra modifiers: Split, Park, Notes */}
          <div className="flex gap-2">
            <button
              onClick={openSplitEngine}
              disabled={cart.length === 0}
              className={`flex-1 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-all ${
                cart.length === 0 
                  ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Divide className="h-3 w-3" />
              <span>Split Bill</span>
            </button>
            <button
              onClick={() => {
                if (cart.length > 0) {
                  setHoldName(`Ticket #${heldOrders.length + 1}`);
                  setShowHoldModal(true);
                  playScanBeep('click');
                }
              }}
              disabled={cart.length === 0}
              className={`flex-1 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-all ${
                cart.length === 0 
                  ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Pause className="h-3 w-3" />
              <span>Park Ticket</span>
            </button>
          </div>

          <input
            type="text"
            placeholder="Add internal transaction memo..."
            value={checkoutNotes}
            onChange={(e) => setCheckoutNotes(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-3 text-xs font-medium text-slate-600 focus:outline-none focus:border-blue-500"
          />

          {/* Totals computation */}
          <div className="space-y-1 text-xs border-t border-slate-200/60 pt-2 font-semibold">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal:</span>
              <span className="font-mono">${subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-red-500">
                <span>Discount ({discountType === 'percent' ? `${discountValue}%` : 'Fixed'}):</span>
                <span className="font-mono">-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500">
              <span>Commercial Tax ({taxRate}%):</span>
              <span className="font-mono">${taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-black text-slate-850 border-t border-slate-200 pt-1 text-base">
              <span>GRAND TOTAL:</span>
              <span className="font-mono text-blue-600">${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Check out button or shift locked alert */}
          {state.currentShift ? (
            <button
              onClick={triggerPaymentModal}
              disabled={cart.length === 0}
              className={`w-full text-center py-3 rounded-xl font-black text-xs shadow-lg transition-all cursor-pointer ${
                cart.length === 0
                  ? 'bg-slate-100 text-slate-300 shadow-none cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20 active:translate-y-0.5'
              }`}
            >
              Process Payment [${grandTotal.toFixed(2)}]
            </button>
          ) : (
            <div className="bg-red-50 border border-red-200 p-2 rounded-xl flex flex-col gap-1.5">
              <p className="text-[9px] font-bold text-red-600 leading-normal flex items-start gap-1">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>Shift closed. Open a cash shift to trigger transactions.</span>
              </p>
              <button
                onClick={onOpenShift}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-1.5 rounded-lg text-[9px] font-black cursor-pointer transition-colors uppercase tracking-wider"
              >
                Launch Register Drawer
              </button>
            </div>
          )}

        </div>

      </div>
    );
  }
}
