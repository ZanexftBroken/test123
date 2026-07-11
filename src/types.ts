/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  description: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number; // Low stock alert threshold
  image: string; // Base64 or Object URL
  unit: string; // e.g. "Pcs", "Kg", "Box", "Cup"
  active: boolean;
  createdAt: string;
}

export interface ProductVariant {
  id: string;
  name: string; // e.g. "Red / M" or "Titanium"
  sku: string;
  barcode: string;
  stock: number;
  price: number;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  shortName?: string;
  sku: string;
  barcode: string;
  qrCode?: string;
  brand?: string;
  description: string;
  category: string;
  subCategory?: string;
  supplierId?: string;
  warehouseId?: string;
  location?: string;
  costPrice: number;
  sellingPrice: number;
  retailPrice?: number;
  wholesalePrice?: number;
  vipPrice?: number;
  promotionPrice?: number;
  minimumPrice?: number;
  maximumDiscount?: number;
  profitMargin?: number;
  stock: number;
  minStock: number; // Low stock alert threshold
  image: string; // Base64 or Object URL
  images?: string[]; // Multiple images support
  unit: string; // e.g. "Pcs", "Kg", "Box", "Cup"
  active: boolean;
  createdAt: string;
  updatedAt?: string;
  
  // Enterprise Part 3 Additions:
  productType?: 'Simple' | 'Variable' | 'Bundle' | 'Service' | 'Digital';
  variants?: ProductVariant[];
  bundleProducts?: { productId: string; qty: number }[]; // For bundle products
  serialRequired?: boolean;
  serialNumbers?: string[]; // IMEI or Device tracking Serial roster
  warrantyPeriod?: string; // e.g. "12 Months"
  
  // Tracked stock buckets
  reservedStock?: number;
  incomingStock?: number;
  damagedStock?: number;
  returnedStock?: number;
  lostStock?: number;
  transferredStock?: number;
}

export interface Warehouse {
  id: string;
  name: string;
  image: string;
  manager: string;
  address: string;
  capacity: number; // in unit capacity
  status: 'Active' | 'Inactive';
}

export interface StockTransfer {
  id: string;
  transferNumber: string;
  fromWarehouseId: string;
  fromWarehouseName: string;
  toWarehouseId: string;
  toWarehouseName: string;
  items: {
    productId: string;
    productName: string;
    sku: string;
    qty: number;
  }[];
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Completed' | 'Rejected';
  notes: string;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  warehouseId?: string;
  warehouseName?: string;
  qtyChange: number; // e.g. +10 or -5
  type: 'Correction' | 'Damage' | 'Lost' | 'Found';
  reason: string;
  employeeName: string;
  createdAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  warehouseName?: string;
  qtyChange: number;
  type: 'Purchase' | 'Sale' | 'Return' | 'Transfer' | 'Damage' | 'Adjustment' | 'Manual Edit';
  referenceId: string; // e.g. Order ID, PO number, Transfer ID, etc.
  employeeName: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  tableName?: string; // e.g. "Products", "Warehouses"
  recordId?: string;
  fieldName?: string;
  oldValue: string;
  newValue: string;
  employeeName?: string;
  createdAt?: string;

  // Manual adjustment logging support
  action?: string;
  user?: string;
  role?: string;
  date?: string;
  time?: string;
  details?: string;
}

export interface ProductBatch {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber: string;
  manufacturingDate: string;
  expiryDate: string;
  qty: number;
  supplierBatch?: string;
  purchaseBatch?: string;
  createdAt: string;
}

export interface CustomerPointHistory {
  id: string;
  date: string;
  pointsChange: number;
  type: 'Earned' | 'Redeemed' | 'Manual' | 'Expired' | 'Bonus';
  reason: string;
  expiryDate?: string;
}

export interface CustomerCreditHistory {
  id: string;
  date: string;
  amount: number; // Positive for borrowing (sale on credit), negative for repayments
  type: 'Borrow' | 'Repayment';
  referenceId?: string; // e.g. receiptNumber
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  loyaltyTier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'VIP';
  loyaltyPoints: number;
  creditLimit: number;
  creditBalance: number; // Outstanding balance on credit
  totalSpent: number;
  visits: number;
  notes: string;
  createdAt: string;

  // CRM Part 4 additions:
  customerCode?: string;
  photo?: string;
  address?: string;
  birthday?: string;
  gender?: string;
  tags?: string[];
  status?: 'Active' | 'Inactive' | 'Suspended';
  updatedAt?: string;
  pointsHistory?: CustomerPointHistory[];
  creditHistory?: CustomerCreditHistory[];
  paymentDueDate?: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  companyName: string;
  address: string;
  outstandingBalance: number;
  paymentTerms?: string; // e.g. "Net 30", "Net 15", "COD"
  createdAt: string;
}

export interface RolePermissions {
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  approve: boolean;
  refund: boolean;
  discount: boolean;
  priceOverride: boolean;
  inventoryAdjustment: boolean;
  expenseApproval: boolean;
  userManagement: boolean;
  reports: boolean;
  settings: boolean;
}

export interface Employee {
  id: string;
  name: string;
  role: 'Owner' | 'Admin' | 'Manager' | 'Supervisor' | 'Cashier' | 'Warehouse Staff' | 'Inventory Staff' | 'Accountant' | 'Delivery Staff' | string;
  pin: string;
  email: string;
  active: boolean;
  createdAt: string;

  // Enterprise Authentication additions:
  username?: string;
  password?: string;
  branch?: string;

  // Employee Profile Part 4 additions:
  photo?: string;
  phone?: string;
  address?: string;
  nrcPassport?: string;
  emergencyContact?: string;
  joiningDate?: string;
  salary?: number;
  commission?: number; // base rate in percent e.g. 5 for 5%
  status?: 'Active' | 'Inactive' | 'Terminated' | 'Suspended' | 'Deleted';
  permissions?: RolePermissions;
}

export interface Shift {
  id: string;
  employeeId: string;
  employeeName: string;
  startTime: string;
  endTime?: string;
  initialFloat: number;
  expectedCash: number;
  actualCash?: number;
  notes?: string;
  status: 'Open' | 'Closed';

  // Part 4 Shift additions:
  shiftType?: 'Morning Shift' | 'Evening Shift' | 'Night Shift';
  cashDifference?: number;
  shiftReport?: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  clockIn: string;
  clockOut?: string;
  status: 'Present' | 'Late' | 'Leave' | 'Absent';
  leaveType?: 'Sick' | 'Casual' | 'Annual' | 'Unpaid';
  overtimeMinutes?: number;
  notes?: string;
}

export interface CommissionLog {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  amount: number;
  type: 'Sales' | 'Product' | 'Bonus' | 'Manual';
  referenceId?: string;
  notes?: string;
}

export interface Income {
  id: string;
  category: 'Sales' | 'Other' | 'Manual' | 'Recurring' | string;
  amount: number;
  description: string;
  date: string;
  status: 'Received' | 'Pending';
}

export interface CashFlowEntry {
  id: string;
  date: string;
  type: 'In' | 'Out';
  amount: number;
  category: string;
  paymentMethod: 'Cash' | 'Bank' | 'Mobile Payment' | 'Credit' | 'COD' | 'Mixed';
  referenceId?: string;
  notes?: string;
}

export interface BackupEntry {
  id: string;
  fileName: string;
  type: 'Automatic' | 'Manual';
  createdAt: string;
  recordCount: number;
  status: 'Success' | 'Failed';
}

export interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number; // Stored at purchase time in case of price override
  discount?: number; // Line item discount value
  selectedVariantId?: string; // For variant tracking
}

export interface Order {
  id: string;
  receiptNumber: string;
  items: CartItem[];
  subtotal: number;
  discountType: 'percent' | 'fixed' | 'none';
  discountValue: number;
  taxRate: number; // e.g. 5 for 5%
  taxAmount: number;
  total: number;
  paymentType: 'Cash' | 'Card' | 'Transfer' | 'COD' | 'Credit';
  paymentStatus: 'Paid' | 'Refunded' | 'On Account';
  customerId?: string;
  customerName?: string;
  cashierId: string;
  cashierName: string;
  createdAt: string;
  notes?: string;
  shiftId?: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
  status: 'Paid' | 'Pending' | 'Approved';
  refNumber?: string;
  attachment?: string;
}

export interface SupplierOrder {
  id: string;
  poNumber?: string;
  supplierId: string;
  supplierName: string;
  warehouseId?: string;
  warehouseName?: string;
  items: {
    productId: string;
    productName: string;
    costPrice: number;
    qty: number;
    receivedQty?: number; // Quantity received so far
    damagedQty?: number; // Damaged during delivery qty
  }[];
  status: 'Draft' | 'Pending' | 'Approved' | 'Received' | 'Cancelled';
  subtotal?: number;
  taxAmount?: number;
  taxRate?: number;
  discountValue?: number;
  shippingCost?: number;
  totalAmount: number;
  date: string;
  expectedArrival?: string;
  notes?: string;
  
  // Return history fields
  returns?: {
    id: string;
    qty: number;
    productId: string;
    productName: string;
    reason: string;
    type: 'Refund' | 'Replacement';
    amount?: number;
    date: string;
  }[];
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}

export interface AppState {
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  employees: Employee[];
  shifts: Shift[];
  orders: Order[];
  expenses: Expense[];
  supplierOrders: SupplierOrder[];
  notifications: SystemNotification[];
  currentEmployee: Employee | null;
  currentShift: Shift | null;
  activeTab: 'dashboard' | 'terminal' | 'products' | 'customers' | 'invoices' | 'suppliers' | 'employees' | 'reports' | 'accounting' | 'datadesk' | 'ai_intelligence' | 'audit' | 'backup';
  theme: 'light' | 'dark' | 'auto';
  language: 'EN' | 'MM';
  searchQuery: string;

  // Enterprise additions
  warehouses: Warehouse[];
  stockTransfers: StockTransfer[];
  stockAdjustments: StockAdjustment[];
  stockMovements: StockMovement[];
  auditLogs: AuditLog[];
  productBatches: ProductBatch[];

  // Part 4 Enterprise Accounting, Attendance, Commissions & Backup
  attendance: Attendance[];
  commissionLogs: CommissionLog[];
  incomes: Income[];
  cashFlow: CashFlowEntry[];
  backups: BackupEntry[];

  // Enterprise Security & PWA System Desk Additions
  deletedRecords?: DeletedRecord[];
  securitySettings?: SecuritySettings;
}

export interface DeletedRecord {
  id: string;
  type: 'Product' | 'Customer' | 'Supplier' | 'Employee' | 'Order';
  name: string;
  deletedAt: string;
  deletedBy: string;
  originalData: any;
}

export interface SecuritySettings {
  sessionTimeoutMinutes: number; // e.g. 5, 10, 15, 30, or 0 to disable
  preventDuplicateSessions: boolean;
  pinRequiredActions: {
    refund: boolean;
    priceOverride: boolean;
    deleteSale: boolean;
    largeDiscount: boolean;
    inventoryAdjustment: boolean;
    expenseApproval: boolean;
  };
  customRoles?: {
    name: string;
    permissions: RolePermissions;
  }[];
}

