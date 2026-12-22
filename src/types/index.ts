export type Role = 'admin' | 'dealer';

export type DealerStatus = 'Active' | 'Inactive' | 'Suspended';
export type DealerType = 'Authorized Dealer' | 'Distributor' | 'Service Partner' | 'Sub-Dealer';

export interface Dealer {
  id: string;
  dealerName: string;
  businessName: string;
  contactPerson: string;
  email: string;
  mobile: string;
  alternateNumber?: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  gstNumber: string;
  dealerType: DealerType;
  territory: string;
  status: DealerStatus;
  joinedDate: string;
  totalOrdersBase?: number;
  creditLimit?: number;
}

export type ApplicationStatus = 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'Info Requested';

export interface DealerApplication {
  id: string;
  applicantName: string;
  businessName: string;
  email: string;
  mobile: string;
  city: string;
  state: string;
  pinCode: string;
  address: string;
  gstNumber: string;
  dealerType: DealerType;
  territory: string;
  experienceYears: number;
  showroomAreaSqFt: number;
  investmentCapacity: string;
  applicationDate: string;
  status: ApplicationStatus;
  adminRemarks?: string;
  createdDealerId?: string;
}

export type ProductCategory =
  | 'Electric Rickshaws'
  | 'Electric Scooters'
  | 'Lithium Batteries'
  | 'EV Chargers'
  | 'Spare Parts';

export type ProductStatus = 'Active' | 'Inactive';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  description: string;
  dealerPrice: number;
  mrp: number;
  stock: number;
  minStockLevel: number;
  status: ProductStatus;
  image: string;
  unit: string;
  warrantyMonths: number;
  gstRate: number;
  specs: Record<string, string>;
  lastUpdated: string;
}

export interface StockHistoryEntry {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  changeType: 'Added' | 'Reduced' | 'Updated' | 'Order Placed' | 'Order Cancelled';
  quantityChange: number;
  previousStock: number;
  newStock: number;
  reason: string;
  performedBy: string;
  timestamp: string;
}

export type OrderStatus = 'Pending' | 'Approved' | 'Dispatched' | 'Delivered' | 'Cancelled';
export type PaymentStatus = 'Paid' | 'Pending' | 'Credit' | 'Demo COD';
export type PaymentMethod = 'Demo COD' | 'Credit Account' | 'Simulated Online Payment';

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  gstRate: number;
  lineTotal: number;
}

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
  status?: string;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  dealerId: string;
  dealerName: string;
  businessName: string;
  city: string;
  state: string;
  items: OrderItem[];
  totalQuantity: number;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  orderDate: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  shippingAddress: string;
  trackingNumber?: string;
  courierPartner?: string;
  expectedDelivery?: string;
  notes?: string;
  stockRestored?: boolean;
  timeline: TimelineEvent[];
}

export type IssueCategory =
  | 'Battery Issue'
  | 'Motor Issue'
  | 'Controller Issue'
  | 'Charging Issue'
  | 'Electrical Issue'
  | 'Physical Damage'
  | 'Other';

export type ClaimStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Additional Information Required'
  | 'Approved'
  | 'Rejected'
  | 'Resolved';

export interface WarrantyClaim {
  id: string;
  dealerId: string;
  dealerName: string;
  businessName: string;
  productId: string;
  productName: string;
  serialNumber: string;
  purchaseDate: string;
  warrantyValidUntil: string;
  claimDate: string;
  issueCategory: IssueCategory;
  description: string;
  documentName?: string;
  documentDataUrl?: string;
  additionalInfoResponse?: string;
  status: ClaimStatus;
  adminRemarks?: string;
  timeline: TimelineEvent[];
}

export interface WarrantyRegistration {
  id: string;
  dealerId: string;
  dealerName: string;
  category: ProductCategory;
  productId: string;
  productName: string;
  serialNumber: string;
  purchaseDate: string;
  dealerInvoiceNumber: string;
  customerName: string;
  customerMobile: string;
  documentName?: string;
  documentDataUrl?: string;
  registeredAt: string;
  warrantyValidUntil: string;
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Meeting Scheduled'
  | 'Negotiation'
  | 'Converted'
  | 'Lost';

export interface LeadNote {
  id: string;
  text: string;
  author: string;
  timestamp: string;
}

export interface Lead {
  id: string;
  businessName: string;
  contactPerson: string;
  city: string;
  state: string;
  mobile: string;
  email: string;
  source: 'EV Expo 2026' | 'Website Inquiry' | 'Dealer Referral' | 'Cold Outreach' | 'IndiaMART' | 'LinkedIn';
  assignedExec: string;
  status: LeadStatus;
  estimatedValue: number;
  createdDate: string;
  nextFollowUpDate: string;
  notes: LeadNote[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  audience: 'admin' | 'dealer' | 'both';
  dealerId?: string;
  type: 'info' | 'success' | 'warning';
  read: boolean;
  timestamp: string;
  link?: string;
}

export interface ActivityEntry {
  id: string;
  dealerId?: string;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CompanySettings {
  companyName: string;
  tagline: string;
  gstin: string;
  pan: string;
  cin: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  adminName: string;
  adminEmail: string;
  adminRole: string;
  adminPhone: string;
  notifyOnNewOrder: boolean;
  notifyOnLowStock: boolean;
  notifyOnWarrantyClaim: boolean;
  notifyOnDealerApplication: boolean;
  defaultGstRate: number;
  demoModeBanner: boolean;
}

export interface AppState {
  auth: {
    isAuthenticated: boolean;
    role: Role;
    currentDealerId: string;
  };
  dealers: Dealer[];
  applications: DealerApplication[];
  products: Product[];
  stockHistory: StockHistoryEntry[];
  orders: Order[];
  warrantyClaims: WarrantyClaim[];
  warrantyRegistrations: WarrantyRegistration[];
  leads: Lead[];
  notifications: AppNotification[];
  activityLog: ActivityEntry[];
  cart: CartItem[];
  settings: CompanySettings;
  counters: {
    dealer: number;
    application: number;
    order: number;
    claim: number;
    registration: number;
    lead: number;
    invoice: number;
  };
}
