/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  AppState, 
  Product, 
  Customer, 
  Supplier, 
  Employee, 
  Shift, 
  Order, 
  Expense, 
  SupplierOrder, 
  SystemNotification,
  Warehouse,
  StockTransfer,
  StockAdjustment,
  StockMovement,
  AuditLog,
  ProductBatch,
  Attendance,
  CommissionLog,
  Income,
  CashFlowEntry,
  BackupEntry
} from '../types';

// Premium high-fidelity SVG images for our seed products
const SVG_COFFEE = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="20" fill="%23EEF2F6"/><path d="M35 30V35C35 48.2548 45.7452 59 59 59H61C68.1797 59 74 53.1797 74 46V43C74 35.8203 68.1797 30 61 30H35ZM74 43V46C74 49.3137 71.3137 52 68 52H61C59.3431 52 58 50.6569 58 49V33C58 31.3431 59.3431 30 61 30H68C71.3137 30 74 32.6863 74 36V43ZM40 68H58C60.2091 68 62 69.7909 62 72C62 74.2091 60.2091 76 58 76H40C37.7909 76 36 74.2091 36 72C36 69.7909 37.7909 68 40 68Z" fill="%232563EB" stroke="%232563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const SVG_MATCHA = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="20" fill="%23EEF2F6"/><path d="M38 25H62L68 75H32L38 25Z" fill="%23E2F0D9" stroke="%2322C55E" stroke-width="4"/><path d="M48 15V25" stroke="%2322C55E" stroke-width="3" stroke-linecap="round"/><path d="M35 45C42 43 48 48 55 45C62 42 65 46 65 46" stroke="%2316A34A" stroke-width="2" stroke-linecap="round"/></svg>`;

const SVG_CROISSANT = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="20" fill="%23EEF2F6"/><path d="M25 60C25 60 28 42 38 36C48 30 54 36 58 40C62 44 68 45 74 41C80 37 81 48 76 56C71 64 62 64 54 61C46 58 39 63 32 65C25 67 25 60 25 60Z" fill="%23F59E0B" stroke="%23D97706" stroke-width="3" stroke-linejoin="round"/></svg>`;

const SVG_WATCH = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="20" fill="%23EEF2F6"/><path d="M38 15H62V30H38V15ZM38 70H62V85H38V70Z" fill="%23475569"/><circle cx="50" cy="50" r="22" fill="%23FFFFFF" stroke="%230F172A" stroke-width="4"/><path d="M50 34V50H62" stroke="%234F46E5" stroke-width="3" stroke-linecap="round"/></svg>`;

const SVG_SHIRT = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="20" fill="%23EEF2F6"/><path d="M25 35L35 25L50 35L65 25L75 35L70 75H30L25 35Z" fill="%23DBEAFE" stroke="%232563EB" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="48" r="2" fill="%232563EB"/><circle cx="50" cy="58" r="2" fill="%232563EB"/><circle cx="50" cy="68" r="2" fill="%232563EB"/></svg>`;

const SVG_KEYBOARD = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="20" fill="%23EEF2F6"/><rect x="20" y="35" width="60" height="30" rx="4" fill="%23FFFFFF" stroke="%230F172A" stroke-width="3"/><path d="M28 42H34M38 42H44M48 42H54M58 42H64M68 42H72M28 50H44M48 50H72M28 58H32M36 58H64M68 58H72" stroke="%23475569" stroke-width="2" stroke-linecap="round"/></svg>`;

const SVG_TRAY = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="20" fill="%23EEF2F6"/><path d="M22 35L78 35L74 65L26 65L22 35Z" fill="%23FEF3C7" stroke="%23D97706" stroke-width="4" stroke-linejoin="round"/><path d="M16 35H84" stroke="%23D97706" stroke-width="4" stroke-linecap="round"/></svg>`;

const SVG_BAG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" fill="none"><rect width="100" height="100" rx="20" fill="%23EEF2F6"/><rect x="28" y="38" width="44" height="42" rx="4" fill="%23F3E8FF" stroke="%23A855F7" stroke-width="3"/><path d="M40 38V30C40 24.4772 44.4772 20 50 20C55.5228 20 60 24.4772 60 30V38" stroke="%23A855F7" stroke-width="3" stroke-linecap="round"/></svg>`;

// Default Initial Seed Data
const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-01',
    name: 'Single-Origin Ethiopian Espresso',
    sku: 'SOE-ETH-001',
    barcode: '880123450011',
    description: 'Floral, sweet jasmine notes with a bright bergamot acidity, roasted medium-light.',
    category: 'Specialty Coffee',
    costPrice: 1.80,
    sellingPrice: 4.50,
    stock: 142,
    minStock: 20,
    image: SVG_COFFEE,
    unit: 'Cup',
    active: true,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'prod-02',
    name: 'Organic Ceremonal Matcha Latte',
    sku: 'OML-MAT-002',
    barcode: '880123450022',
    description: 'High-grade stoneground Uji matcha whisked fresh with velvety oat milk.',
    category: 'Specialty Coffee',
    costPrice: 2.10,
    sellingPrice: 5.75,
    stock: 95,
    minStock: 15,
    image: SVG_MATCHA,
    unit: 'Cup',
    active: true,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'prod-03',
    name: 'Sourdough Butter Croissant',
    sku: 'SBC-BAK-003',
    barcode: '880123450033',
    description: 'Aged wild yeast sourdough laminated with 84% French butter for ultimate crispness.',
    category: 'Artisanal Bakery',
    costPrice: 1.20,
    sellingPrice: 3.80,
    stock: 8, // Trigger low stock!
    minStock: 12,
    image: SVG_CROISSANT,
    unit: 'Pcs',
    active: true,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'prod-04',
    name: 'Classic Pecan & Chocolate Cookie',
    sku: 'CPC-BAK-004',
    barcode: '880123450044',
    description: 'Soft-baked, loaded with toasted pecans and premium 70% dark Belgian chocolate disks.',
    category: 'Artisanal Bakery',
    costPrice: 1.00,
    sellingPrice: 3.50,
    stock: 24,
    minStock: 10,
    image: SVG_CROISSANT,
    unit: 'Pcs',
    active: true,
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'prod-05',
    name: 'Swift Titan Chronograph Watch',
    sku: 'STC-WAT-005',
    barcode: '880123450055',
    description: 'Titanium matte black-finished casing, automatic mechanical movement, Sapphire crystal dial.',
    category: 'Luxury Accessories',
    costPrice: 110.00,
    sellingPrice: 299.00,
    stock: 12,
    minStock: 3,
    image: SVG_WATCH,
    unit: 'Pcs',
    active: true,
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'prod-06',
    name: 'Luxury French Linen Shirt',
    sku: 'LFL-SHI-006',
    barcode: '880123450066',
    description: 'Pre-washed, relaxed fit shirt crafted with eco-certified Normandy flax fibers.',
    category: 'Luxury Accessories',
    costPrice: 22.00,
    sellingPrice: 85.00,
    stock: 45,
    minStock: 8,
    image: SVG_SHIRT,
    unit: 'Pcs',
    active: true,
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'prod-07',
    name: 'Apex Mechanical Keyboard',
    sku: 'AMK-TEC-007',
    barcode: '880123450077',
    description: '75% Layout aluminum frame with hot-swappable linear quiet switches, PBT keycaps.',
    category: 'Tech & Lifestyle',
    costPrice: 65.00,
    sellingPrice: 149.00,
    stock: 18,
    minStock: 5,
    image: SVG_KEYBOARD,
    unit: 'Pcs',
    active: true,
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'prod-08',
    name: 'Walnut Wood Catchall Tray',
    sku: 'WWC-LIF-008',
    barcode: '880123450088',
    description: 'Precision milled solid Walnut desktop organizer with micro-suction phone holder pad.',
    category: 'Tech & Lifestyle',
    costPrice: 15.00,
    sellingPrice: 48.00,
    stock: 2, // Trigger low stock!
    minStock: 5,
    image: SVG_TRAY,
    unit: 'Pcs',
    active: true,
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'prod-09',
    name: 'Italian Calfskin Leather Tote',
    sku: 'ICL-BAG-009',
    barcode: '880123450099',
    description: 'Hand-stitched Tuscan full-grain leather tote with brass hardware accent and laptop pocket.',
    category: 'Luxury Accessories',
    costPrice: 140.00,
    sellingPrice: 420.00,
    stock: 7,
    minStock: 2,
    image: SVG_BAG,
    unit: 'Pcs',
    active: true,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: 'cust-01',
    name: 'Min Ko Naing',
    phone: '+95 9 799 123456',
    email: 'minkonaing@enterprise.mm',
    loyaltyTier: 'Platinum',
    loyaltyPoints: 1250,
    creditLimit: 1500.00,
    creditBalance: 320.00, // Outstanding Credit
    totalSpent: 4250.00,
    visits: 38,
    notes: 'VVIP Premium Account. Prefers Single-Origin Ethiopian as cold drip.',
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'cust-02',
    name: 'Zane Thompson',
    phone: '+1 (415) 555-0199',
    email: 'officialzane2007@gmail.com',
    loyaltyTier: 'Gold',
    loyaltyPoints: 720,
    creditLimit: 1000.00,
    creditBalance: 0.00,
    totalSpent: 1850.00,
    visits: 22,
    notes: 'Lead Enterprise Auditor. System Architect developer account.',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'cust-03',
    name: 'Thuzar Maung',
    phone: '+95 9 511 889922',
    email: 'thuzar.m@capitalcorp.com',
    loyaltyTier: 'Silver',
    loyaltyPoints: 340,
    creditLimit: 500.00,
    creditBalance: 120.00,
    totalSpent: 890.00,
    visits: 14,
    notes: 'Invoices should always cc: corporate accounts branch.',
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'cust-04',
    name: 'Phyo Wai Aung',
    phone: '+95 9 443 221100',
    email: 'phyowai@innovate.co',
    loyaltyTier: 'Bronze',
    loyaltyPoints: 150,
    creditLimit: 200.00,
    creditBalance: 0.00,
    totalSpent: 350.00,
    visits: 6,
    notes: 'Prefers digital receipts via SMS link.',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'cust-05',
    name: 'Aung Kyaw Moe',
    phone: '+95 9 960 554433',
    email: 'aungkyaw.moe@gmail.com',
    loyaltyTier: 'Platinum',
    loyaltyPoints: 2400,
    creditLimit: 2000.00,
    creditBalance: 0.00,
    totalSpent: 6200.00,
    visits: 54,
    notes: 'Regular visitor. Often treats business associates.',
    createdAt: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_SUPPLIERS: Supplier[] = [
  {
    id: 'supp-01',
    name: 'Mandalay Golden Coffee Estates',
    contactPerson: 'U Kyaw Myint',
    phone: '+95 9 201 9876',
    email: 'orders@mandalaygold.com',
    companyName: 'Mandalay Coffee Corp Ltd.',
    address: 'Pyin Oo Lwin Highlands, Myanmar',
    outstandingBalance: 1250.00,
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'supp-02',
    name: 'Yadanar Fine Silks & Textiles',
    contactPerson: 'Daw Khin Hnin',
    phone: '+95 9 400 4567',
    email: 'khinhnin@yadanarsilk.com',
    companyName: 'Yadanar Weaving & Apparel Co.',
    address: 'Amarapura Craft Village, Mandalay, Myanmar',
    outstandingBalance: 0.00,
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'supp-03',
    name: 'Universal Wood & Millwork Co.',
    contactPerson: 'Alexander Vance',
    phone: '+1 (800) 555-8833',
    email: 'supply@universalmill.com',
    companyName: 'Universal Craftworks USA',
    address: 'Industrial Road Suite C, Seattle WA, USA',
    outstandingBalance: 450.00,
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: 'emp-01',
    name: 'Zane Thompson',
    role: 'Owner',
    pin: '1234',
    email: 'officialzane2007@gmail.com',
    active: true,
    username: 'admin',
    password: 'admin123',
    branch: 'Downtown Flagship',
    status: 'Active',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'emp-02',
    name: 'Hsu Myat Nandar',
    role: 'Manager',
    pin: '5678',
    email: 'hsumyat@swiftpos.mm',
    active: true,
    username: 'manager',
    password: 'manager123',
    branch: 'Downtown Flagship',
    status: 'Active',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'emp-03',
    name: 'Aung Pyae Sone',
    role: 'Cashier',
    pin: '4321',
    email: 'aungpyae@swiftpos.mm',
    active: true,
    username: 'cashier',
    password: 'cashier123',
    branch: 'Northside Sub-Branch',
    status: 'Active',
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_EXPENSES: Expense[] = [
  {
    id: 'exp-01',
    category: 'Rent & Leases',
    amount: 1500.00,
    description: 'Downtown Premium Flagship Space monthly rental lease.',
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Paid'
  },
  {
    id: 'exp-02',
    category: 'Electricity & Utilities',
    amount: 280.00,
    description: 'High-power cooling & commercial espresso boiler electricity utility.',
    date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Paid'
  },
  {
    id: 'exp-03',
    category: 'Inventory Freight',
    amount: 120.00,
    description: 'Mandalay beans Pyin Oo Lwin freight carrier fees.',
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Paid'
  },
  {
    id: 'exp-04',
    category: 'Marketing Promo',
    amount: 450.00,
    description: 'Premium social media promotional campaign ads.',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Pending'
  }
];

// Seed some historic Orders for our advanced charts!
const createSeedOrders = (): Order[] => {
  const list: Order[] = [];
  const baseTime = Date.now();

  // Helper to generate a sequential receipt number
  const getRcpt = (idx: number) => `RCPT-20260711-${String(idx).padStart(5, '0')}`;

  // Let's seed 15 historical orders spaced out over the last 7 days to give beautiful graphs
  const orderData = [
    { daysAgo: 6, items: [{ prod: DEFAULT_PRODUCTS[0], qty: 2 }, { prod: DEFAULT_PRODUCTS[2], qty: 1 }], disc: 0, ptype: 'Cash' as const, cust: DEFAULT_CUSTOMERS[0] },
    { daysAgo: 5, items: [{ prod: DEFAULT_PRODUCTS[4], qty: 1 }], disc: 15, ptype: 'Card' as const, cust: DEFAULT_CUSTOMERS[1] },
    { daysAgo: 4, items: [{ prod: DEFAULT_PRODUCTS[1], qty: 3 }, { prod: DEFAULT_PRODUCTS[3], qty: 2 }], disc: 5, ptype: 'Transfer' as const, cust: DEFAULT_CUSTOMERS[2] },
    { daysAgo: 4, items: [{ prod: DEFAULT_PRODUCTS[5], qty: 1 }], disc: 0, ptype: 'Credit' as const, cust: DEFAULT_CUSTOMERS[0] },
    { daysAgo: 3, items: [{ prod: DEFAULT_PRODUCTS[0], qty: 1 }, { prod: DEFAULT_PRODUCTS[1], qty: 1 }, { prod: DEFAULT_PRODUCTS[2], qty: 2 }], disc: 0, ptype: 'Cash' as const, cust: undefined },
    { daysAgo: 3, items: [{ prod: DEFAULT_PRODUCTS[6], qty: 1 }], disc: 10, ptype: 'Card' as const, cust: DEFAULT_CUSTOMERS[3] },
    { daysAgo: 2, items: [{ prod: DEFAULT_PRODUCTS[8], qty: 1 }, { prod: DEFAULT_PRODUCTS[5], qty: 1 }], disc: 0, ptype: 'Transfer' as const, cust: DEFAULT_CUSTOMERS[4] },
    { daysAgo: 2, items: [{ prod: DEFAULT_PRODUCTS[0], qty: 4 }, { prod: DEFAULT_PRODUCTS[3], qty: 4 }], disc: 10, ptype: 'Cash' as const, cust: undefined },
    { daysAgo: 1, items: [{ prod: DEFAULT_PRODUCTS[1], qty: 2 }, { prod: DEFAULT_PRODUCTS[2], qty: 1 }], disc: 0, ptype: 'Cash' as const, cust: DEFAULT_CUSTOMERS[2] },
    { daysAgo: 1, items: [{ prod: DEFAULT_PRODUCTS[4], qty: 2 }], disc: 50, ptype: 'Card' as const, cust: DEFAULT_CUSTOMERS[4] },
    { daysAgo: 0, items: [{ prod: DEFAULT_PRODUCTS[0], qty: 1 }, { prod: DEFAULT_PRODUCTS[2], qty: 1 }], disc: 0, ptype: 'Cash' as const, cust: undefined },
    { daysAgo: 0, items: [{ prod: DEFAULT_PRODUCTS[6], qty: 1 }, { prod: DEFAULT_PRODUCTS[7], qty: 1 }], disc: 5, ptype: 'Transfer' as const, cust: DEFAULT_CUSTOMERS[1] },
    { daysAgo: 0, items: [{ prod: DEFAULT_PRODUCTS[1], qty: 2 }], disc: 0, ptype: 'COD' as const, cust: undefined }
  ];

  orderData.forEach((od, idx) => {
    const timestamp = new Date(baseTime - od.daysAgo * 24 * 60 * 60 * 1000 - idx * 30 * 60 * 1000).toISOString();
    
    const items = od.items.map(item => ({
      product: item.prod,
      quantity: item.qty,
      unitPrice: item.prod.sellingPrice
    }));

    const subtotal = items.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0);
    const discountType = od.disc > 0 ? ('fixed' as const) : ('none' as const);
    const discountValue = od.disc;
    const taxRate = 5; // 5% commercial tax
    const taxAmount = Math.round(((subtotal - discountValue) * (taxRate / 100)) * 100) / 100;
    const total = Math.max(0, subtotal - discountValue + taxAmount);

    list.push({
      id: `ord-${idx + 100}`,
      receiptNumber: getRcpt(idx + 100),
      items,
      subtotal,
      discountType,
      discountValue,
      taxRate,
      taxAmount,
      total,
      paymentType: od.ptype,
      paymentStatus: od.ptype === 'Credit' ? 'On Account' : 'Paid',
      customerId: od.cust?.id,
      customerName: od.cust?.name,
      cashierId: 'emp-01',
      cashierName: 'Zane Thompson',
      createdAt: timestamp,
      shiftId: 'shift-seed-1'
    });
  });

  return list;
};

const DEFAULT_SUPPLIER_ORDERS: SupplierOrder[] = [
  {
    id: 'so-01',
    supplierId: 'supp-01',
    supplierName: 'Mandalay Golden Coffee Estates',
    items: [
      { productId: 'prod-01', productName: 'Single-Origin Ethiopian Espresso', costPrice: 1.80, qty: 100 }
    ],
    status: 'Received',
    totalAmount: 180.00,
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  },
  {
    id: 'so-02',
    supplierId: 'supp-03',
    supplierName: 'Universal Wood & Millwork Co.',
    items: [
      { productId: 'prod-08', productName: 'Walnut Wood Catchall Tray', costPrice: 15.00, qty: 30 }
    ],
    status: 'Pending',
    totalAmount: 450.00,
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  }
];

const DEFAULT_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'notif-01',
    title: 'Low Stock Alert',
    message: 'Walnut Wood Catchall Tray is running low (2 units remaining). Recommended order qty: 15.',
    type: 'warning',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: false
  },
  {
    id: 'notif-02',
    title: 'Low Stock Alert',
    message: 'Sourdough Butter Croissant is critically low (8 units remaining). Fresh daily bake replenishment needed.',
    type: 'error',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    read: false
  },
  {
    id: 'notif-03',
    title: 'Security Sync Successful',
    message: 'Cloud database security synchronization completed successfully with 256-bit AES protection.',
    type: 'success',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    read: true
  }
];

// Seed active shift
const DEFAULT_SHIFT: Shift = {
  id: 'shift-seed-1',
  employeeId: 'emp-01',
  employeeName: 'Zane Thompson',
  startTime: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  initialFloat: 150.00,
  expectedCash: 350.00,
  status: 'Open'
};

const DEFAULT_WAREHOUSES: Warehouse[] = [
  {
    id: 'wh-1',
    name: 'Main Yangon Distribution Hub',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400',
    manager: 'U Tin Maung',
    address: 'No. 45, Kabar Aye Pagoda Road, Yangon, Myanmar',
    capacity: 10000,
    status: 'Active'
  },
  {
    id: 'wh-2',
    name: 'Mandalay Fulfillment Center',
    image: 'https://images.unsplash.com/photo-1553413530-fa7924190f84?auto=format&fit=crop&q=80&w=400',
    manager: 'Daw Hla Hla',
    address: '62nd Street, Industrial Zone, Mandalay, Myanmar',
    capacity: 5000,
    status: 'Active'
  },
  {
    id: 'wh-3',
    name: 'Pyin Oo Lwin Cold Storage',
    image: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&q=80&w=400',
    manager: 'U Kyaw Myint',
    address: 'Coffee Estate Road, Pyin Oo Lwin, Myanmar',
    capacity: 2500,
    status: 'Active'
  }
];

const DEFAULT_STOCK_TRANSFERS: StockTransfer[] = [
  {
    id: 'tf-1',
    transferNumber: 'ST-2026-001',
    fromWarehouseId: 'wh-3',
    fromWarehouseName: 'Pyin Oo Lwin Cold Storage',
    toWarehouseId: 'wh-1',
    toWarehouseName: 'Main Yangon Distribution Hub',
    items: [
      { productId: 'prod-01', productName: 'Single-Origin Ethiopian Espresso', sku: 'SOE-ETH-001', qty: 50 }
    ],
    status: 'Completed',
    notes: 'High priority specialty bean transfer for weekend rush.',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: 'Daw Hla Hla',
    approvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'tf-2',
    transferNumber: 'ST-2026-002',
    fromWarehouseId: 'wh-1',
    fromWarehouseName: 'Main Yangon Distribution Hub',
    toWarehouseId: 'wh-2',
    toWarehouseName: 'Mandalay Fulfillment Center',
    items: [
      { productId: 'prod-05', productName: 'Swift Titan Chronograph Watch', sku: 'STC-WAT-005', qty: 5 }
    ],
    status: 'Pending Approval',
    notes: 'Replenish high margin luxury accessories in Mandalay showcase.',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_STOCK_ADJUSTMENTS: StockAdjustment[] = [
  {
    id: 'sa-1',
    productId: 'prod-03',
    productName: 'Sourdough Butter Croissant',
    sku: 'SBC-BAK-003',
    warehouseId: 'wh-1',
    warehouseName: 'Main Yangon Distribution Hub',
    qtyChange: -2,
    type: 'Damage',
    reason: 'Dropped on kitchen counter during morning preparation.',
    employeeName: 'Hsu Myat Nandar',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'sa-2',
    productId: 'prod-08',
    productName: 'Walnut Wood Catchall Tray',
    sku: 'WWC-LIF-008',
    warehouseId: 'wh-1',
    warehouseName: 'Main Yangon Distribution Hub',
    qtyChange: 1,
    type: 'Found',
    reason: 'Discovered misplaced unit behind storage shelf during annual count.',
    employeeName: 'Zane Thompson',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: 'sm-1',
    productId: 'prod-01',
    productName: 'Single-Origin Ethiopian Espresso',
    sku: 'SOE-ETH-001',
    warehouseName: 'Main Yangon Distribution Hub',
    qtyChange: 100,
    type: 'Purchase',
    referenceId: 'so-01',
    employeeName: 'Zane Thompson',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'sm-2',
    productId: 'prod-03',
    productName: 'Sourdough Butter Croissant',
    sku: 'SBC-BAK-003',
    warehouseName: 'Main Yangon Distribution Hub',
    qtyChange: -2,
    type: 'Damage',
    referenceId: 'sa-1',
    employeeName: 'Hsu Myat Nandar',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'sm-3',
    productId: 'prod-08',
    productName: 'Walnut Wood Catchall Tray',
    sku: 'WWC-LIF-008',
    warehouseName: 'Main Yangon Distribution Hub',
    qtyChange: 1,
    type: 'Adjustment',
    referenceId: 'sa-2',
    employeeName: 'Zane Thompson',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'sm-4',
    productId: 'prod-01',
    productName: 'Single-Origin Ethiopian Espresso',
    sku: 'SOE-ETH-001',
    warehouseName: 'Pyin Oo Lwin Cold Storage',
    qtyChange: -50,
    type: 'Transfer',
    referenceId: 'tf-1',
    employeeName: 'Zane Thompson',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'sm-5',
    productId: 'prod-01',
    productName: 'Single-Origin Ethiopian Espresso',
    sku: 'SOE-ETH-001',
    warehouseName: 'Main Yangon Distribution Hub',
    qtyChange: 50,
    type: 'Transfer',
    referenceId: 'tf-1',
    employeeName: 'Zane Thompson',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'al-1',
    tableName: 'Products',
    recordId: 'prod-01',
    fieldName: 'sellingPrice',
    oldValue: '4.25',
    newValue: '4.50',
    employeeName: 'Zane Thompson',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'al-2',
    tableName: 'Products',
    recordId: 'prod-05',
    fieldName: 'minStock',
    oldValue: '5',
    newValue: '3',
    employeeName: 'Zane Thompson',
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_PRODUCT_BATCHES: ProductBatch[] = [
  {
    id: 'pb-1',
    productId: 'prod-01',
    productName: 'Single-Origin Ethiopian Espresso',
    sku: 'SOE-ETH-001',
    batchNumber: 'ETH-ESP-2026-B12',
    manufacturingDate: '2026-05-10',
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    qty: 80,
    supplierBatch: 'MGE-ETH-99',
    purchaseBatch: 'PO-109',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'pb-2',
    productId: 'prod-03',
    productName: 'Sourdough Butter Croissant',
    sku: 'SBC-BAK-003',
    batchNumber: 'BAK-CRO-260710',
    manufacturingDate: '2026-07-10',
    expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    qty: 8,
    supplierBatch: 'SELF-BAKE',
    purchaseBatch: 'BAK-01',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'pb-3',
    productId: 'prod-02',
    productName: 'Organic Ceremonial Matcha Latte',
    sku: 'OML-MAT-002',
    batchNumber: 'MAT-UJI-2026-B03',
    manufacturingDate: '2026-04-15',
    expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    qty: 45,
    supplierBatch: 'UJI-88',
    purchaseBatch: 'PO-112',
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_ATTENDANCE: Attendance[] = [
  {
    id: 'att-1',
    employeeId: 'emp-03',
    employeeName: 'Aung Pyae Sone',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    clockIn: '08:00 AM',
    clockOut: '05:30 PM',
    status: 'Present',
    overtimeMinutes: 30,
    notes: 'Clocked out slightly late due to busy rush.'
  },
  {
    id: 'att-2',
    employeeId: 'emp-02',
    employeeName: 'Hsu Myat Nandar',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    clockIn: '08:15 AM',
    clockOut: '05:00 PM',
    status: 'Late',
    notes: 'Traffic delay on Kabar Aye Pagoda Road.'
  },
  {
    id: 'att-3',
    employeeId: 'emp-03',
    employeeName: 'Aung Pyae Sone',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    clockIn: '07:55 AM',
    clockOut: '05:00 PM',
    status: 'Present'
  }
];

const DEFAULT_COMMISSION_LOGS: CommissionLog[] = [
  {
    id: 'cl-1',
    employeeId: 'emp-03',
    employeeName: 'Aung Pyae Sone',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    amount: 15.40,
    type: 'Sales',
    referenceId: 'ord-108',
    notes: '5% flat rate commission on order'
  },
  {
    id: 'cl-2',
    employeeId: 'emp-02',
    employeeName: 'Hsu Myat Nandar',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    amount: 25.00,
    type: 'Bonus',
    notes: 'Weekly high performer store-wide manager bonus.'
  }
];

const DEFAULT_INCOMES: Income[] = [
  {
    id: 'inc-1',
    category: 'Other',
    amount: 850.00,
    description: 'Special weekend private catering service booking deposit.',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Received'
  },
  {
    id: 'inc-2',
    category: 'Recurring',
    amount: 300.00,
    description: 'Sub-lease rent from coffee cart lobby vendor space.',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Received'
  }
];

const DEFAULT_CASHFLOW: CashFlowEntry[] = [
  {
    id: 'cf-1',
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'Out',
    amount: 1500.00,
    category: 'Rent & Leases',
    paymentMethod: 'Bank',
    referenceId: 'exp-01',
    notes: 'Monthly rental paid out'
  },
  {
    id: 'cf-2',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    type: 'In',
    amount: 850.00,
    category: 'Other',
    paymentMethod: 'Mobile Payment',
    referenceId: 'inc-1',
    notes: 'Private catering event deposit received'
  }
];

const DEFAULT_BACKUPS: BackupEntry[] = [
  {
    id: 'bak-1',
    fileName: 'swift_pos_backup_auto_20260710.json',
    type: 'Automatic',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    recordCount: 152,
    status: 'Success'
  }
];

// Event emitter system
type DatabaseListener = () => void;
const listeners = new Set<DatabaseListener>();

export const dbSubscribe = (listener: DatabaseListener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notifyListeners = () => {
  listeners.forEach(l => {
    try {
      l();
    } catch (err) {
      console.error('Error triggering DB listener:', err);
    }
  });
};

// Local storage namespacing
const STORAGE_KEY = 'SWIFT_POS_ENTERPRISE_X_STORAGE_V1';

export class SwiftDatabase {
  private state: AppState;

  constructor() {
    this.state = this.loadInitialState();
  }

  private loadInitialState(): AppState {
    const isAutoLogin = localStorage.getItem('SWIFT_POS_AUTO_LOGIN') === 'true';
    
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        // Ensure some properties are valid
        if (parsed.products && parsed.products.length > 0) {
          // Re-validate and assign current active session state
          const initialEmp = isAutoLogin ? parsed.currentEmployee : null;
          const initialShift = isAutoLogin ? parsed.currentShift : null;
          
          return {
            ...parsed,
            currentEmployee: initialEmp,
            currentShift: initialShift,
            activeTab: parsed.activeTab || 'dashboard',
            theme: parsed.theme || 'light',
            language: parsed.language || 'EN',
            searchQuery: '',
            warehouses: parsed.warehouses || DEFAULT_WAREHOUSES,
            stockTransfers: parsed.stockTransfers || DEFAULT_STOCK_TRANSFERS,
            stockAdjustments: parsed.stockAdjustments || DEFAULT_STOCK_ADJUSTMENTS,
            stockMovements: parsed.stockMovements || DEFAULT_STOCK_MOVEMENTS,
            auditLogs: parsed.auditLogs || DEFAULT_AUDIT_LOGS,
            productBatches: parsed.productBatches || DEFAULT_PRODUCT_BATCHES,
            attendance: parsed.attendance || DEFAULT_ATTENDANCE,
            commissionLogs: parsed.commissionLogs || DEFAULT_COMMISSION_LOGS,
            incomes: parsed.incomes || DEFAULT_INCOMES,
            cashFlow: parsed.cashFlow || DEFAULT_CASHFLOW,
            backups: parsed.backups || DEFAULT_BACKUPS
          };
        }
      }
    } catch (err) {
      console.error('Failed to parse local storage POS state:', err);
    }

    // Default Seed State
    // If autoLogin is disabled, we default to lockscreen on first boot
    const seedState: AppState = {
      products: DEFAULT_PRODUCTS,
      customers: DEFAULT_CUSTOMERS,
      suppliers: DEFAULT_SUPPLIERS,
      employees: DEFAULT_EMPLOYEES,
      shifts: [DEFAULT_SHIFT],
      orders: createSeedOrders(),
      expenses: DEFAULT_EXPENSES,
      supplierOrders: DEFAULT_SUPPLIER_ORDERS,
      notifications: DEFAULT_NOTIFICATIONS,
      currentEmployee: null, // Cold boot defaults to lockscreen for security
      currentShift: null,    // Shift must be explicitly unlocked
      activeTab: 'dashboard',
      theme: 'light',
      language: 'EN',
      searchQuery: '',
      warehouses: DEFAULT_WAREHOUSES,
      stockTransfers: DEFAULT_STOCK_TRANSFERS,
      stockAdjustments: DEFAULT_STOCK_ADJUSTMENTS,
      stockMovements: DEFAULT_STOCK_MOVEMENTS,
      auditLogs: DEFAULT_AUDIT_LOGS,
      productBatches: DEFAULT_PRODUCT_BATCHES,
      attendance: DEFAULT_ATTENDANCE,
      commissionLogs: DEFAULT_COMMISSION_LOGS,
      incomes: DEFAULT_INCOMES,
      cashFlow: DEFAULT_CASHFLOW,
      backups: DEFAULT_BACKUPS
    };

    this.saveToStorage(seedState);
    return seedState;
  }

  private saveToStorage(state: AppState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to save state to localStorage:', err);
    }
  }

  public commit(updater: (state: AppState) => void) {
    updater(this.state);
    this.saveToStorage(this.state);
    notifyListeners();
  }

  public getState(): AppState {
    return this.state;
  }

  // --- Theme & Language ---
  public setTheme(theme: 'light' | 'dark' | 'auto') {
    this.commit((s) => {
      s.theme = theme;
    });
  }

  public setLanguage(lang: 'EN' | 'MM') {
    this.commit((s) => {
      s.language = lang;
    });
  }

  public setActiveTab(tab: AppState['activeTab']) {
    this.commit((s) => {
      s.activeTab = tab;
    });
  }

  // --- Shift Management ---
  public clockIn(employeeId: string, initialFloat: number) {
    const employee = this.state.employees.find(e => e.id === employeeId);
    if (!employee) return;

    const newShift: Shift = {
      id: `shift-${Date.now()}`,
      employeeId: employee.id,
      employeeName: employee.name,
      startTime: new Date().toISOString(),
      initialFloat,
      expectedCash: initialFloat,
      status: 'Open'
    };

    this.commit((s) => {
      s.currentShift = newShift;
      s.shifts.push(newShift);
      s.currentEmployee = employee;
      s.notifications.unshift({
        id: `notif-${Date.now()}`,
        title: 'Register Shift Started',
        message: `${employee.name} clocked in with an opening float of $${initialFloat.toFixed(2)}.`,
        type: 'success',
        timestamp: new Date().toISOString(),
        read: false
      });
    });
  }

  public clockOut(actualCash: number, notes: string) {
    if (!this.state.currentShift) return;

    this.commit((s) => {
      const shiftIndex = s.shifts.findIndex(sh => sh.id === s.currentShift?.id);
      if (shiftIndex !== -1) {
        const updatedShift: Shift = {
          ...s.shifts[shiftIndex],
          endTime: new Date().toISOString(),
          actualCash,
          notes,
          status: 'Closed'
        };
        s.shifts[shiftIndex] = updatedShift;
      }
      
      const cashierName = s.currentEmployee?.name || 'Cashier';
      s.notifications.unshift({
        id: `notif-${Date.now()}`,
        title: 'Register Shift Closed',
        message: `${cashierName} closed the shift. Expected: $${(s.currentShift?.expectedCash || 0).toFixed(2)}. Actual Counted: $${actualCash.toFixed(2)}.`,
        type: 'info',
        timestamp: new Date().toISOString(),
        read: false
      });

      s.currentShift = null;
    });
  }

  public loginWithPin(pin: string): Employee | null {
    const emp = this.state.employees.find(e => e.pin === pin && e.active && e.status === 'Active');
    if (emp) {
      this.commit((s) => {
        s.currentEmployee = emp;
        // See if there is an active shift for this employee
        const activeShift = s.shifts.find(sh => sh.employeeId === emp.id && sh.status === 'Open');
        s.currentShift = activeShift || null;
      });
      return emp;
    }
    return null;
  }

  public loginWithUsernamePassword(username: string, password: string): Employee | null {
    const emp = this.state.employees.find(e => 
      e.username?.toLowerCase() === username.toLowerCase().trim() && 
      e.password === password && 
      e.active && 
      e.status === 'Active'
    );
    if (emp) {
      this.commit((s) => {
        s.currentEmployee = emp;
        // See if there is an active shift for this employee
        const activeShift = s.shifts.find(sh => sh.employeeId === emp.id && sh.status === 'Open');
        s.currentShift = activeShift || null;
      });
      return emp;
    }
    return null;
  }

  public logout() {
    this.commit((s) => {
      s.currentEmployee = null;
      s.currentShift = null;
    });
  }

  // --- Product Management ---
  public saveProduct(product: Product) {
    this.commit((s) => {
      const idx = s.products.findIndex(p => p.id === product.id);
      if (idx !== -1) {
        s.products[idx] = product;
      } else {
        s.products.push(product);
      }
      
      // Automatic trigger low stock check
      this.checkStockAlerts(s, product);
    });
  }

  public deleteProduct(id: string) {
    this.commit((s) => {
      const prod = s.products.find(p => p.id === id);
      if (prod) {
        if (!s.deletedRecords) s.deletedRecords = [];
        s.deletedRecords.push({
          id: prod.id,
          type: 'Product',
          name: prod.name,
          deletedAt: new Date().toISOString(),
          deletedBy: s.currentEmployee?.name || 'Manager',
          originalData: JSON.parse(JSON.stringify(prod))
        });
        s.products = s.products.filter(p => p.id !== id);
        
        // Log Audit
        s.auditLogs.unshift({
          id: `al-del-prod-${Date.now()}`,
          action: 'Delete Product (Soft)',
          user: s.currentEmployee?.name || 'Manager',
          role: s.currentEmployee?.role || 'Admin',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toTimeString().split(' ')[0],
          oldValue: prod.name,
          newValue: 'Soft Deleted',
          details: `Soft deleted product: ${prod.name} (SKU: ${prod.sku}). Saved to Trash Bin for recovery.`
        });
      }
    });
  }

  // --- Customer Management ---
  public saveCustomer(customer: Customer) {
    this.commit((s) => {
      const idx = s.customers.findIndex(c => c.id === customer.id);
      if (idx !== -1) {
        s.customers[idx] = customer;
      } else {
        s.customers.push(customer);
      }
    });
  }

  public deleteCustomer(id: string) {
    this.commit((s) => {
      const cust = s.customers.find(c => c.id === id);
      if (cust) {
        if (!s.deletedRecords) s.deletedRecords = [];
        s.deletedRecords.push({
          id: cust.id,
          type: 'Customer',
          name: cust.name,
          deletedAt: new Date().toISOString(),
          deletedBy: s.currentEmployee?.name || 'Manager',
          originalData: JSON.parse(JSON.stringify(cust))
        });
        s.customers = s.customers.filter(c => c.id !== id);

        // Log Audit
        s.auditLogs.unshift({
          id: `al-del-cust-${Date.now()}`,
          action: 'Delete Customer (Soft)',
          user: s.currentEmployee?.name || 'Manager',
          role: s.currentEmployee?.role || 'Admin',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toTimeString().split(' ')[0],
          oldValue: cust.name,
          newValue: 'Soft Deleted',
          details: `Soft deleted customer: ${cust.name}. Saved to Trash Bin for recovery.`
        });
      }
    });
  }

  // --- CRM Point System & Credit Payments ---
  public adjustCustomerPoints(customerId: string, pointsChange: number, type: 'Earned' | 'Redeemed' | 'Manual' | 'Expired' | 'Bonus', reason: string) {
    this.commit((s) => {
      const customer = s.customers.find(c => c.id === customerId);
      if (customer) {
        const oldPoints = customer.loyaltyPoints;
        customer.loyaltyPoints = Math.max(0, customer.loyaltyPoints + pointsChange);
        if (!customer.pointsHistory) customer.pointsHistory = [];
        customer.pointsHistory.unshift({
          id: `pt-${Date.now()}`,
          date: new Date().toISOString(),
          pointsChange,
          type,
          reason
        });

        // Add audit log
        s.auditLogs.unshift({
          id: `al-${Date.now()}`,
          action: 'Points Adjustment',
          user: s.currentEmployee?.name || 'Manager',
          role: s.currentEmployee?.role || 'Admin',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toTimeString().split(' ')[0],
          oldValue: `Points: ${oldPoints}`,
          newValue: `Points: ${customer.loyaltyPoints}`,
          details: `Manual points adjustment: ${pointsChange} (${type}) for ${customer.name}. Reason: ${reason}`
        });
      }
    });
  }

  public repayCustomerCredit(customerId: string, amount: number, notes: string) {
    this.commit((s) => {
      const customer = s.customers.find(c => c.id === customerId);
      if (customer) {
        const oldBalance = customer.creditBalance;
        customer.creditBalance = Math.max(0, customer.creditBalance - amount);
        if (!customer.creditHistory) customer.creditHistory = [];
        customer.creditHistory.unshift({
          id: `cr-${Date.now()}`,
          date: new Date().toISOString(),
          amount: -amount,
          type: 'Repayment',
          notes
        });

        // Add cash flow entry
        s.cashFlow.unshift({
          id: `cf-cr-${Date.now()}`,
          date: new Date().toISOString(),
          type: 'In',
          amount,
          category: 'Credit Repayment',
          paymentMethod: 'Cash',
          notes: `Credit repayment from ${customer.name}. Notes: ${notes}`
        });

        // Add audit log
        s.auditLogs.unshift({
          id: `al-${Date.now()}`,
          action: 'Credit Adjustment',
          user: s.currentEmployee?.name || 'Manager',
          role: s.currentEmployee?.role || 'Admin',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toTimeString().split(' ')[0],
          oldValue: `Credit Balance: $${oldBalance.toFixed(2)}`,
          newValue: `Credit Balance: $${customer.creditBalance.toFixed(2)}`,
          details: `Manual credit payment of $${amount.toFixed(2)} for ${customer.name}. Notes: ${notes}`
        });
      }
    });
  }

  // --- Attendance & Commissions ---
  public logAttendance(employeeId: string, status: 'Present' | 'Late' | 'Leave' | 'Absent', leaveType?: 'Sick' | 'Casual' | 'Annual' | 'Unpaid', overtimeMinutes?: number, notes?: string) {
    this.commit((s) => {
      const employee = s.employees.find(e => e.id === employeeId);
      if (employee) {
        s.attendance.unshift({
          id: `att-${Date.now()}`,
          employeeId,
          employeeName: employee.name,
          date: new Date().toISOString().split('T')[0],
          clockIn: status === 'Present' || status === 'Late' ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A',
          clockOut: status === 'Present' || status === 'Late' ? new Date(Date.now() + 8 * 60 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined,
          status,
          leaveType,
          overtimeMinutes,
          notes
        });
      }
    });
  }

  public saveCommissionLog(log: CommissionLog) {
    this.commit((s) => {
      s.commissionLogs.unshift(log);
    });
  }

  // --- Income Stream Management ---
  public saveIncome(income: Income) {
    this.commit((s) => {
      const idx = s.incomes.findIndex(i => i.id === income.id);
      if (idx !== -1) {
        s.incomes[idx] = income;
      } else {
        s.incomes.unshift(income);
        // Record as cash flow
        s.cashFlow.unshift({
          id: `cf-inc-${Date.now()}`,
          date: new Date().toISOString(),
          type: 'In',
          amount: income.amount,
          category: income.category,
          paymentMethod: 'Bank',
          notes: income.description
        });
      }
    });
  }

  public deleteIncome(id: string) {
    this.commit((s) => {
      const income = s.incomes.find(i => i.id === id);
      if (income) {
        s.cashFlow = s.cashFlow.filter(cf => !(cf.amount === income.amount && cf.category === income.category && cf.type === 'In'));
        s.incomes = s.incomes.filter(i => i.id !== id);
      }
    });
  }

  // --- Database Backups & Restore ---
  public createBackup(type: 'Automatic' | 'Manual'): string {
    const backupJson = JSON.stringify(this.state);
    const count = this.state.products.length + this.state.customers.length + this.state.orders.length;
    this.commit((s) => {
      s.backups.unshift({
        id: `bak-${Date.now()}`,
        fileName: `swift_pos_backup_${type.toLowerCase()}_${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)}.json`,
        type,
        createdAt: new Date().toISOString(),
        recordCount: count,
        status: 'Success'
      });
    });
    return backupJson;
  }

  public restoreBackup(backupJson: string): boolean {
    try {
      const parsed = JSON.parse(backupJson);
      if (parsed.products && parsed.customers && parsed.employees) {
        this.commit((s) => {
          Object.assign(s, parsed);
        });
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to restore backup:', err);
      return false;
    }
  }

  // --- Supplier Management ---
  public saveSupplier(supplier: Supplier) {
    this.commit((s) => {
      const idx = s.suppliers.findIndex(su => su.id === supplier.id);
      if (idx !== -1) {
        s.suppliers[idx] = supplier;
      } else {
        s.suppliers.push(supplier);
      }
    });
  }

  public deleteSupplier(id: string) {
    this.commit((s) => {
      const sup = s.suppliers.find(su => su.id === id);
      if (sup) {
        if (!s.deletedRecords) s.deletedRecords = [];
        s.deletedRecords.push({
          id: sup.id,
          type: 'Supplier',
          name: sup.name,
          deletedAt: new Date().toISOString(),
          deletedBy: s.currentEmployee?.name || 'Manager',
          originalData: JSON.parse(JSON.stringify(sup))
        });
        s.suppliers = s.suppliers.filter(su => su.id !== id);

        // Log Audit
        s.auditLogs.unshift({
          id: `al-del-sup-${Date.now()}`,
          action: 'Delete Supplier (Soft)',
          user: s.currentEmployee?.name || 'Manager',
          role: s.currentEmployee?.role || 'Admin',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toTimeString().split(' ')[0],
          oldValue: sup.name,
          newValue: 'Soft Deleted',
          details: `Soft deleted supplier: ${sup.name}. Saved to Trash Bin for recovery.`
        });
      }
    });
  }

  // --- Employee Config ---
  public saveEmployee(employee: Employee) {
    this.commit((s) => {
      const idx = s.employees.findIndex(e => e.id === employee.id);
      
      // Owner Protection: Prevent modifying Owner role or active status if they are the owner
      if (idx !== -1) {
        const existing = s.employees[idx];
        if (existing.role === 'Owner' && employee.role !== 'Owner') {
          s.notifications.unshift({
            id: `notif-sec-${Date.now()}`,
            title: 'Security Exception Blocked',
            message: 'Owner role permissions are protected and cannot be downgraded.',
            type: 'error',
            timestamp: new Date().toISOString(),
            read: false
          });
          employee.role = 'Owner';
        }
        if (existing.role === 'Owner' && !employee.active) {
          s.notifications.unshift({
            id: `notif-sec-${Date.now()}`,
            title: 'Security Exception Blocked',
            message: 'The Owner account must always remain active.',
            type: 'error',
            timestamp: new Date().toISOString(),
            read: false
          });
          employee.active = true;
        }
        s.employees[idx] = employee;
      } else {
        s.employees.push(employee);
      }
    });
  }

  public deleteEmployee(id: string) {
    this.commit((s) => {
      const emp = s.employees.find(e => e.id === id);
      if (emp) {
        if (emp.role === 'Owner') {
          s.notifications.unshift({
            id: `notif-${Date.now()}`,
            title: 'Action Denied',
            message: 'Enterprise Security rules prohibit deletion of the Owner account.',
            type: 'error',
            timestamp: new Date().toISOString(),
            read: false
          });
          return;
        }
        if (!s.deletedRecords) s.deletedRecords = [];
        s.deletedRecords.push({
          id: emp.id,
          type: 'Employee',
          name: emp.name,
          deletedAt: new Date().toISOString(),
          deletedBy: s.currentEmployee?.name || 'Manager',
          originalData: JSON.parse(JSON.stringify(emp))
        });
        s.employees = s.employees.filter(e => e.id !== id);

        // Log Audit
        s.auditLogs.unshift({
          id: `al-del-emp-${Date.now()}`,
          action: 'Delete Employee (Soft)',
          user: s.currentEmployee?.name || 'Manager',
          role: s.currentEmployee?.role || 'Admin',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toTimeString().split(' ')[0],
          oldValue: emp.name,
          newValue: 'Soft Deleted',
          details: `Soft deleted employee account: ${emp.name} (Role: ${emp.role}). Saved to Trash Bin for recovery.`
        });
      }
    });
  }

  // --- Transactions & Order Checkouts ---
  public checkoutOrder(orderData: Omit<Order, 'id' | 'receiptNumber' | 'createdAt'>): Order {
    const randomSuffix = String(Math.floor(10000 + Math.random() * 90000));
    const formattedDate = new Date().toISOString().replace(/T.*/, '').replace(/-/g, '');
    const receiptNumber = `RCPT-${formattedDate}-${randomSuffix}`;
    const id = `ord-${Date.now()}`;
    const createdAt = new Date().toISOString();

    const order: Order = {
      ...orderData,
      id,
      receiptNumber,
      createdAt
    };

    this.commit((s) => {
      // 1. Save the order record
      s.orders.unshift(order);

      // 2. Decrement inventory stocks
      order.items.forEach(item => {
        const prod = s.products.find(p => p.id === item.product.id);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
          this.checkStockAlerts(s, prod);
        }
      });

      // 3. Update customer loyalty and credits if selected
      if (order.customerId) {
        const customer = s.customers.find(c => c.id === order.customerId);
        if (customer) {
          customer.visits += 1;
          customer.totalSpent += order.total;
          
          // Loyalty points generation: $1 spent = 1 point, multiply based on tier
          const multiplier = customer.loyaltyTier === 'Platinum' ? 1.5 : customer.loyaltyTier === 'Gold' ? 1.25 : customer.loyaltyTier === 'Silver' ? 1.1 : 1.0;
          customer.loyaltyPoints += Math.floor(order.total * multiplier);

          // If payment was on Account/Credit, increase customer's outstanding debt
          if (order.paymentType === 'Credit') {
            customer.creditBalance += order.total;
          }

          // Progress customer loyalty tier dynamically based on spent levels
          if (customer.totalSpent >= 4000) {
            customer.loyaltyTier = 'Platinum';
          } else if (customer.totalSpent >= 1500) {
            customer.loyaltyTier = 'Gold';
          } else if (customer.totalSpent >= 500) {
            customer.loyaltyTier = 'Silver';
          }
        }
      }

      // 4. Update the active drawer shift cash balance if it was a Cash transaction
      if (s.currentShift && order.paymentType === 'Cash') {
        s.currentShift.expectedCash += order.total;
        const shiftIndex = s.shifts.findIndex(sh => sh.id === s.currentShift?.id);
        if (shiftIndex !== -1) {
          s.shifts[shiftIndex].expectedCash += order.total;
        }
      }
    });

    return order;
  }

  // --- Refunds & Returns ---
  public refundOrder(orderId: string, notes: string) {
    this.commit((s) => {
      const order = s.orders.find(o => o.id === orderId);
      if (order && order.paymentStatus !== 'Refunded') {
        order.paymentStatus = 'Refunded';
        order.notes = `REFUNDED: ${notes} | ${order.notes || ''}`;

        // Add stocks back
        order.items.forEach(item => {
          const prod = s.products.find(p => p.id === item.product.id);
          if (prod) {
            prod.stock += item.quantity;
          }
        });

        // If credit was used, restore credit balance
        if (order.customerId && order.paymentType === 'Credit') {
          const customer = s.customers.find(c => c.id === order.customerId);
          if (customer) {
            customer.creditBalance = Math.max(0, customer.creditBalance - order.total);
          }
        }

        // Adjust expected shift float if refunded in Cash
        if (s.currentShift && order.paymentType === 'Cash') {
          s.currentShift.expectedCash = Math.max(0, s.currentShift.expectedCash - order.total);
          const shiftIndex = s.shifts.findIndex(sh => sh.id === s.currentShift?.id);
          if (shiftIndex !== -1) {
            s.shifts[shiftIndex].expectedCash = Math.max(0, s.shifts[shiftIndex].expectedCash - order.total);
          }
        }

        s.notifications.unshift({
          id: `notif-${Date.now()}`,
          title: 'Invoice Refund Processed',
          message: `Receipt ${order.receiptNumber} was fully refunded ($${order.total.toFixed(2)}). Items restocked.`,
          type: 'warning',
          timestamp: new Date().toISOString(),
          read: false
        });
      }
    });
  }

  // --- Expense Management ---
  public saveExpense(expense: Expense) {
    this.commit((s) => {
      const idx = s.expenses.findIndex(e => e.id === expense.id);
      if (idx !== -1) {
        s.expenses[idx] = expense;
      } else {
        s.expenses.push(expense);
        // Automatically debit cash flow statement with double-entry operational expenses
        s.cashFlow.unshift({
          id: `cf-exp-${Date.now()}`,
          date: new Date().toISOString(),
          type: 'Out',
          amount: expense.amount,
          category: expense.category,
          paymentMethod: 'Bank',
          referenceId: expense.id,
          notes: expense.description
        });
      }
    });
  }

  public deleteExpense(id: string) {
    this.commit((s) => {
      s.expenses = s.expenses.filter(e => e.id !== id);
    });
  }

  // --- Supplier Orders (Procurement) ---
  public saveSupplierOrder(so: SupplierOrder) {
    this.commit((s) => {
      const idx = s.supplierOrders.findIndex(order => order.id === so.id);
      if (idx !== -1) {
        const oldStatus = s.supplierOrders[idx].status;
        s.supplierOrders[idx] = so;

        // If newly marked as Received, update stocks & adjust supplier balance
        if (so.status === 'Received' && oldStatus !== 'Received') {
          so.items.forEach(item => {
            const prod = s.products.find(p => p.id === item.productId);
            if (prod) {
              prod.stock += item.qty;
            }
          });

          // Increments supplier liability balance if not prepaid
          const supplier = s.customers.find(su => su.id === so.supplierId) || s.suppliers.find(su => su.id === so.supplierId);
          if (supplier && 'outstandingBalance' in supplier) {
            supplier.outstandingBalance += so.totalAmount;
          }

          s.notifications.unshift({
            id: `notif-${Date.now()}`,
            title: 'Purchase Order Received',
            message: `Procurement items from ${so.supplierName} have been added to active stock. Total: $${so.totalAmount.toFixed(2)}.`,
            type: 'success',
            timestamp: new Date().toISOString(),
            read: false
          });
        }
      } else {
        s.supplierOrders.push(so);
      }
    });
  }

  // --- Notifications ---
  public markNotificationRead(id: string) {
    this.commit((s) => {
      const notif = s.notifications.find(n => n.id === id);
      if (notif) notif.read = true;
    });
  }

  public markAllNotificationsRead() {
    this.commit((s) => {
      s.notifications.forEach(n => n.read = true);
    });
  }

  public clearAllNotifications() {
    this.commit((s) => {
      s.notifications = [];
    });
  }

  // --- Warehouse Management ---
  public saveWarehouse(wh: Warehouse) {
    this.commit((s) => {
      const idx = s.warehouses.findIndex(w => w.id === wh.id);
      if (idx !== -1) {
        s.warehouses[idx] = wh;
      } else {
        s.warehouses.push(wh);
      }
    });
  }

  public deleteWarehouse(id: string) {
    this.commit((s) => {
      s.warehouses = s.warehouses.filter(w => w.id !== id);
    });
  }

  // --- Stock Transfers ---
  public saveStockTransfer(transfer: StockTransfer) {
    this.commit((s) => {
      const idx = s.stockTransfers.findIndex(t => t.id === transfer.id);
      if (idx !== -1) {
        const oldStatus = s.stockTransfers[idx].status;
        s.stockTransfers[idx] = transfer;

        // If transfer becomes Completed newly, execute inventory stock shift!
        if (transfer.status === 'Completed' && oldStatus !== 'Completed') {
          transfer.items.forEach(item => {
            const prod = s.products.find(p => p.id === item.productId);
            if (prod) {
              // Adjust transferred Stock counters
              prod.transferredStock = (prod.transferredStock || 0) + item.qty;
              
              // Record stock movements!
              s.stockMovements.unshift({
                id: `sm-tf-out-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                productId: item.productId,
                productName: item.productName,
                sku: item.sku,
                warehouseName: transfer.fromWarehouseName,
                qtyChange: -item.qty,
                type: 'Transfer',
                referenceId: transfer.transferNumber,
                employeeName: s.currentEmployee?.name || 'Manager',
                createdAt: new Date().toISOString()
              });

              s.stockMovements.unshift({
                id: `sm-tf-in-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                productId: item.productId,
                productName: item.productName,
                sku: item.sku,
                warehouseName: transfer.toWarehouseName,
                qtyChange: item.qty,
                type: 'Transfer',
                referenceId: transfer.transferNumber,
                employeeName: s.currentEmployee?.name || 'Manager',
                createdAt: new Date().toISOString()
              });
            }
          });

          s.notifications.unshift({
            id: `notif-${Date.now()}`,
            title: 'Stock Transfer Completed',
            message: `Transfer ${transfer.transferNumber} of ${transfer.items.length} items has been completed.`,
            type: 'success',
            timestamp: new Date().toISOString(),
            read: false
          });
        }
      } else {
        s.stockTransfers.unshift(transfer);
      }
    });
  }

  // --- Stock Adjustments ---
  public saveStockAdjustment(adj: StockAdjustment) {
    this.commit((s) => {
      s.stockAdjustments.unshift(adj);
      
      // Update actual product stock in inventory
      const prod = s.products.find(p => p.id === adj.productId);
      if (prod) {
        const oldStock = prod.stock;
        prod.stock = Math.max(0, prod.stock + adj.qtyChange);
        
        // Log movement
        s.stockMovements.unshift({
          id: `sm-adj-${Date.now()}`,
          productId: adj.productId,
          productName: adj.productName,
          sku: adj.sku,
          warehouseName: adj.warehouseName || 'Distribution Hub',
          qtyChange: adj.qtyChange,
          type: 'Adjustment',
          referenceId: adj.id,
          employeeName: adj.employeeName,
          createdAt: new Date().toISOString()
        });

        // Audit log
        s.auditLogs.unshift({
          id: `al-adj-${Date.now()}`,
          tableName: 'Products',
          recordId: adj.productId,
          fieldName: 'stock',
          oldValue: String(oldStock),
          newValue: String(prod.stock),
          employeeName: adj.employeeName,
          createdAt: new Date().toISOString()
        });

        this.checkStockAlerts(s, prod);
      }
    });
  }

  // --- Audit Log Tracker ---
  public logAudit(log: Omit<AuditLog, 'id' | 'createdAt'>) {
    this.commit((s) => {
      s.auditLogs.unshift({
        ...log,
        id: `al-${Date.now()}`,
        createdAt: new Date().toISOString()
      });
    });
  }

  // --- Batch Tracking ---
  public saveProductBatch(batch: ProductBatch) {
    this.commit((s) => {
      const idx = s.productBatches.findIndex(b => b.id === batch.id);
      if (idx !== -1) {
        s.productBatches[idx] = batch;
      } else {
        s.productBatches.unshift(batch);
      }
    });
  }

  public deleteProductBatch(id: string) {
    this.commit((s) => {
      s.productBatches = s.productBatches.filter(b => b.id !== id);
    });
  }

  // --- Helper to trigger low stock notification alerts ---
  private checkStockAlerts(state: AppState, product: Product) {
    if (product.stock <= product.minStock) {
      // Avoid duplicate active alerts for the same item within the last hour
      const recentAlert = state.notifications.find(
        n => n.title === 'Low Stock Alert' && n.message.includes(product.name) && !n.read
      );
      
      if (!recentAlert) {
        state.notifications.unshift({
          id: `notif-stock-${product.id}-${Date.now()}`,
          title: 'Low Stock Alert',
          message: `${product.name} is running critically low (${product.stock} ${product.unit} remaining). Threshold is ${product.minStock}.`,
          type: product.stock === 0 ? 'error' : 'warning',
          timestamp: new Date().toISOString(),
          read: false
        });
      }
    }
  }
}

// Instantiate database singleton
export const swiftDB = new SwiftDatabase();
