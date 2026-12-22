import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AppState,
  ClaimStatus,
  CompanySettings,
  Dealer,
  DealerApplication,
  DealerStatus,
  IssueCategory,
  Lead,
  LeadStatus,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ProductCategory,
  Role,
  WarrantyClaim,
  WarrantyRegistration,
} from '@/types';
import { createInitialState } from '@/data/seedData';
import { addMonths } from '@/utils/format';

const STORAGE_KEY = 'ishaan_infotech_ev_dms_v1';

interface PlaceOrderPayload {
  paymentMethod: PaymentMethod;
  shippingAddress: string;
  notes?: string;
}

interface NewClaimPayload {
  productId: string;
  serialNumber: string;
  purchaseDate: string;
  issueCategory: IssueCategory;
  description: string;
  documentName?: string;
  documentDataUrl?: string;
}

interface NewRegistrationPayload {
  category: ProductCategory;
  productId: string;
  serialNumber: string;
  purchaseDate: string;
  dealerInvoiceNumber: string;
  customerName: string;
  customerMobile: string;
  documentName?: string;
  documentDataUrl?: string;
}

interface AppContextValue {
  state: AppState;
  currentDealer: Dealer;
  // Auth & Navigation helpers
  login: (role: Role, dealerId?: string) => void;
  logout: () => void;
  switchRole: (role: Role) => void;
  setActiveDealer: (dealerId: string) => void;
  // Dealer CRUD
  addDealer: (dealer: Omit<Dealer, 'id' | 'joinedDate'>) => Dealer;
  updateDealer: (id: string, updates: Partial<Dealer>) => void;
  setDealerStatus: (id: string, status: DealerStatus) => void;
  // Applications Workflow
  approveApplication: (id: string, remarks?: string) => Dealer | null;
  rejectApplication: (id: string, remarks: string) => void;
  requestApplicationInfo: (id: string, remarks: string) => void;
  addApplicationRemark: (id: string, remarks: string) => void;
  // Products CRUD
  addProduct: (product: Omit<Product, 'id' | 'lastUpdated'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  // Inventory
  adjustStock: (
    productId: string,
    mode: 'add' | 'reduce' | 'set',
    quantity: number,
    reason: string
  ) => { ok: boolean; message: string };
  updateMinStockLevel: (productId: string, level: number) => void;
  // Cart
  addToCart: (productId: string, quantity: number) => { ok: boolean; message: string };
  updateCartQuantity: (productId: string, quantity: number) => { ok: boolean; message: string };
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  // Orders Workflow
  placeOrder: (payload: PlaceOrderPayload) => { ok: boolean; order?: Order; message: string };
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    extra?: { trackingNumber?: string; courierPartner?: string; expectedDelivery?: string; notes?: string }
  ) => { ok: boolean; message: string };
  // Warranty Claims
  submitWarrantyClaim: (payload: NewClaimPayload) => WarrantyClaim;
  updateClaimStatus: (claimId: string, status: ClaimStatus, remarks?: string) => void;
  submitClaimAdditionalInfo: (claimId: string, info: string, docName?: string) => void;
  // Warranty Registration
  registerWarranty: (payload: NewRegistrationPayload) => WarrantyRegistration;
  // Leads CRM
  addLead: (lead: Omit<Lead, 'id' | 'createdDate' | 'notes'>) => Lead;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  addLeadNote: (id: string, text: string) => void;
  updateLeadStatus: (id: string, status: LeadStatus) => void;
  // Notifications & Settings
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role: Role) => void;
  updateSettings: (updates: Partial<CompanySettings>) => void;
  // Demo Control Center
  resetDemoData: () => void;
  loadSampleApplication: () => DealerApplication;
  loadSampleOrder: () => Order | null;
  loadSampleClaim: () => WarrantyClaim;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.dealers) || !Array.isArray(parsed.products)) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted storage environments
    }
  }, [state]);

  const currentDealer =
    state.dealers.find((d) => d.id === state.auth.currentDealerId) || state.dealers[0];

  const todayISO = () => new Date().toISOString().split('T')[0];
  const nowISO = () => new Date().toISOString();

  const login = useCallback((role: Role, dealerId?: string) => {
    setState((prev) => ({
      ...prev,
      auth: {
        isAuthenticated: true,
        role,
        currentDealerId: dealerId || prev.auth.currentDealerId || 'DEALER001',
      },
    }));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      auth: { ...prev.auth, isAuthenticated: false },
    }));
  }, []);

  const switchRole = useCallback((role: Role) => {
    setState((prev) => ({
      ...prev,
      auth: { ...prev.auth, isAuthenticated: true, role },
    }));
  }, []);

  const setActiveDealer = useCallback((dealerId: string) => {
    setState((prev) => ({
      ...prev,
      auth: { ...prev.auth, currentDealerId: dealerId },
    }));
  }, []);

  const addDealer = useCallback(
    (input: Omit<Dealer, 'id' | 'joinedDate'>): Dealer => {
      const id = `DEALER${String(state.counters.dealer).padStart(3, '0')}`;
      const created: Dealer = {
        ...input,
        id,
        joinedDate: todayISO(),
      };
      setState((prev) => ({
        ...prev,
        dealers: [created, ...prev.dealers],
        counters: { ...prev.counters, dealer: prev.counters.dealer + 1 },
        activityLog: [
          {
            id: `ACT-${Date.now()}`,
            dealerId: id,
            title: 'Dealer Created',
            description: `${created.businessName} (${id}) added to network.`,
            timestamp: nowISO(),
            actor: prev.settings.adminName,
          },
          ...prev.activityLog,
        ],
        notifications: [
          {
            id: `NTF-${Date.now()}`,
            title: 'New Dealer Added',
            message: `${created.businessName} (${id}) joined from ${created.city}.`,
            audience: 'admin',
            type: 'success',
            read: false,
            timestamp: nowISO(),
            link: `/admin/dealers/${id}`,
          },
          ...prev.notifications,
        ],
      }));
      return created;
    },
    [state.counters.dealer]
  );

  const updateDealer = useCallback((id: string, updates: Partial<Dealer>) => {
    setState((prev) => ({
      ...prev,
      dealers: prev.dealers.map((d) => (d.id === id ? { ...d, ...updates } : d)),
      activityLog: [
        {
          id: `ACT-${Date.now()}`,
          dealerId: id,
          title: 'Dealer Profile Updated',
          description: `Profile details updated for ${id}.`,
          timestamp: nowISO(),
          actor: prev.auth.role === 'admin' ? prev.settings.adminName : 'Dealer Self-Service',
        },
        ...prev.activityLog,
      ],
    }));
  }, []);

  const setDealerStatus = useCallback((id: string, status: DealerStatus) => {
    setState((prev) => {
      const dealer = prev.dealers.find((d) => d.id === id);
      return {
        ...prev,
        dealers: prev.dealers.map((d) => (d.id === id ? { ...d, status } : d)),
        activityLog: [
          {
            id: `ACT-${Date.now()}`,
            dealerId: id,
            title: `Dealer Status: ${status}`,
            description: `${dealer?.businessName || id} changed to ${status}.`,
            timestamp: nowISO(),
            actor: prev.settings.adminName,
          },
          ...prev.activityLog,
        ],
      };
    });
  }, []);

  const approveApplication = useCallback(
    (id: string, remarks?: string): Dealer | null => {
      const app = state.applications.find((a) => a.id === id);
      if (!app || app.status === 'Approved') return null;
      const dealerId = `DEALER${String(state.counters.dealer).padStart(3, '0')}`;
      const createdDealer: Dealer = {
        id: dealerId,
        dealerName: app.applicantName,
        businessName: app.businessName,
        contactPerson: app.applicantName,
        email: app.email,
        mobile: app.mobile,
        address: app.address,
        city: app.city,
        state: app.state,
        pinCode: app.pinCode,
        gstNumber: app.gstNumber,
        dealerType: app.dealerType,
        territory: app.territory,
        status: 'Active',
        joinedDate: todayISO(),
        creditLimit: 1000000,
      };
      setState((prev) => {
        const current = prev.applications.find((a) => a.id === id);
        if (!current || current.status === 'Approved') return prev;
        return {
          ...prev,
          dealers: [createdDealer, ...prev.dealers],
          applications: prev.applications.map((a) =>
            a.id === id
              ? {
                  ...a,
                  status: 'Approved',
                  adminRemarks: remarks || 'Application verified and approved. Dealer account activated.',
                  createdDealerId: dealerId,
                }
              : a
          ),
          counters: { ...prev.counters, dealer: prev.counters.dealer + 1 },
          activityLog: [
            {
              id: `ACT-${Date.now()}`,
              dealerId,
              title: 'Application Approved',
              description: `Approved ${current.id} and provisioned active dealer ${dealerId} (${current.businessName}).`,
              timestamp: nowISO(),
              actor: prev.settings.adminName,
            },
            ...prev.activityLog,
          ],
          notifications: [
            {
              id: `NTF-${Date.now()}`,
              title: 'Dealer Approved & Activated',
              message: `${current.businessName} approved as ${dealerId}.`,
              audience: 'admin',
              type: 'success',
              read: false,
              timestamp: nowISO(),
              link: `/admin/dealers/${dealerId}`,
            },
            ...prev.notifications,
          ],
        };
      });
      return createdDealer;
    },
    [state.applications, state.counters.dealer]
  );

  const rejectApplication = useCallback((id: string, remarks: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, status: 'Rejected', adminRemarks: remarks } : a
      ),
    }));
  }, []);

  const requestApplicationInfo = useCallback((id: string, remarks: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, status: 'Info Requested', adminRemarks: remarks } : a
      ),
    }));
  }, []);

  const addApplicationRemark = useCallback((id: string, remarks: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, adminRemarks: remarks } : a
      ),
    }));
  }, []);

  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'lastUpdated'>): Product => {
      const nextNum = state.products.length + 1;
      const id = `PRD-${String(nextNum).padStart(3, '0')}-${Math.floor(Math.random() * 90 + 10)}`;
      const created: Product = {
        ...input,
        id,
        lastUpdated: todayISO(),
      };
      setState((prev) => ({
        ...prev,
        products: [created, ...prev.products],
        stockHistory: [
          {
            id: `STK-${Date.now()}`,
            productId: id,
            productName: created.name,
            sku: created.sku,
            changeType: 'Added',
            quantityChange: created.stock,
            previousStock: 0,
            newStock: created.stock,
            reason: 'Initial stock on product creation',
            performedBy: prev.settings.adminName,
            timestamp: nowISO(),
          },
          ...prev.stockHistory,
        ],
        notifications: [
          {
            id: `NTF-${Date.now()}`,
            title: 'New Product Added',
            message: `${created.name} is now available in the Dealer Catalogue.`,
            audience: 'dealer',
            type: 'info',
            read: false,
            timestamp: nowISO(),
            link: `/dealer/products/${id}`,
          },
          ...prev.notifications,
        ],
      }));
      return created;
    },
    [state.products.length]
  );

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setState((prev) => {
      const existing = prev.products.find((p) => p.id === id);
      if (!existing) return prev;
      const updated = { ...existing, ...updates, lastUpdated: todayISO() };
      const stockChanged = updates.stock !== undefined && updates.stock !== existing.stock;
      return {
        ...prev,
        products: prev.products.map((p) => (p.id === id ? updated : p)),
        stockHistory: stockChanged
          ? [
              {
                id: `STK-${Date.now()}`,
                productId: id,
                productName: updated.name,
                sku: updated.sku,
                changeType: 'Updated',
                quantityChange: updated.stock - existing.stock,
                previousStock: existing.stock,
                newStock: updated.stock,
                reason: 'Updated from Product Catalogue',
                performedBy: prev.settings.adminName,
                timestamp: nowISO(),
              },
              ...prev.stockHistory,
            ]
          : prev.stockHistory,
      };
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      cart: prev.cart.filter((c) => c.productId !== id),
    }));
  }, []);

  const adjustStock = useCallback(
    (productId: string, mode: 'add' | 'reduce' | 'set', quantity: number, reason: string) => {
      if (isNaN(quantity) || quantity < 0) {
        return { ok: false, message: 'Please enter a valid non-negative quantity.' };
      }
      const prod = state.products.find((p) => p.id === productId);
      if (!prod) return { ok: false, message: 'Product not found.' };

      const prevStock = prod.stock;
      let newStock = prevStock;
      if (mode === 'add') newStock = prevStock + quantity;
      else if (mode === 'reduce') newStock = prevStock - quantity;
      else newStock = quantity;

      if (newStock < 0) {
        return { ok: false, message: `Cannot reduce stock below 0 (available: ${prevStock}).` };
      }

      const changeType = mode === 'add' ? 'Added' : mode === 'reduce' ? 'Reduced' : 'Updated';
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, stock: newStock, lastUpdated: todayISO() } : p
        ),
        stockHistory: [
          {
            id: `STK-${Date.now()}`,
            productId,
            productName: prod.name,
            sku: prod.sku,
            changeType,
            quantityChange: newStock - prevStock,
            previousStock: prevStock,
            newStock,
            reason: reason || `Manual stock ${mode}`,
            performedBy: prev.settings.adminName,
            timestamp: nowISO(),
          },
          ...prev.stockHistory,
        ],
        notifications:
          newStock <= prod.minStockLevel
            ? [
                {
                  id: `NTF-${Date.now()}`,
                  title: newStock === 0 ? 'Out of Stock Alert' : 'Low Stock Alert',
                  message: `${prod.name} (${prod.sku}) is now at ${newStock} units.`,
                  audience: 'admin',
                  type: 'warning',
                  read: false,
                  timestamp: nowISO(),
                  link: '/admin/inventory',
                },
                ...prev.notifications,
              ]
            : prev.notifications,
      }));
      return { ok: true, message: `Stock updated to ${newStock} units.` };
    },
    [state.products]
  );

  const updateMinStockLevel = useCallback((productId: string, level: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, minStockLevel: Math.max(0, level), lastUpdated: todayISO() } : p
      ),
    }));
  }, []);

  const addToCart = useCallback(
    (productId: string, quantity: number) => {
      const prod = state.products.find((p) => p.id === productId);
      if (!prod) return { ok: false, message: 'Product not found.' };
      if (prod.stock <= 0) return { ok: false, message: 'This product is currently out of stock.' };
      const existingQty = state.cart.find((c) => c.productId === productId)?.quantity || 0;
      const desired = existingQty + quantity;
      if (desired > prod.stock) {
        return {
          ok: false,
          message: `Only ${prod.stock} units available in stock (${existingQty} already in cart).`,
        };
      }
      setState((prev) => {
        const exists = prev.cart.some((c) => c.productId === productId);
        return {
          ...prev,
          cart: exists
            ? prev.cart.map((c) => (c.productId === productId ? { ...c, quantity: desired } : c))
            : [...prev.cart, { productId, quantity }],
        };
      });
      return { ok: true, message: `Added ${quantity} × ${prod.name} to cart.` };
    },
    [state.products, state.cart]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        setState((prev) => ({ ...prev, cart: prev.cart.filter((c) => c.productId !== productId) }));
        return { ok: true, message: 'Item removed from cart.' };
      }
      const prod = state.products.find((p) => p.id === productId);
      if (!prod) return { ok: false, message: 'Product not found.' };
      if (quantity > prod.stock) {
        return { ok: false, message: `Maximum available stock is ${prod.stock} units.` };
      }
      setState((prev) => ({
        ...prev,
        cart: prev.cart.map((c) => (c.productId === productId ? { ...c, quantity } : c)),
      }));
      return { ok: true, message: 'Quantity updated.' };
    },
    [state.products]
  );

  const removeFromCart = useCallback((productId: string) => {
    setState((prev) => ({ ...prev, cart: prev.cart.filter((c) => c.productId !== productId) }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const placeOrder = useCallback(
    (payload: PlaceOrderPayload) => {
      if (state.cart.length === 0) {
        return { ok: false, message: 'Your cart is empty.' };
      }
      // Validate inventory before mutating anything
      for (const item of state.cart) {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod) return { ok: false, message: 'One or more products are no longer available.' };
        if (item.quantity > prod.stock) {
          return {
            ok: false,
            message: `Insufficient stock for ${prod.name}. Available: ${prod.stock}, Requested: ${item.quantity}.`,
          };
        }
      }

      const dealer = currentDealer;
      const orderNum = state.counters.order;
      const invNum = state.counters.invoice;
      const orderId = `ORD-2026-${orderNum}`;
      const invoiceNumber = `II/26-27/${invNum}`;

      const items = state.cart.map((ci) => {
        const prod = state.products.find((p) => p.id === ci.productId)!;
        const lineTotal = prod.dealerPrice * ci.quantity;
        return {
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          category: prod.category,
          quantity: ci.quantity,
          unitPrice: prod.dealerPrice,
          gstRate: prod.gstRate,
          lineTotal,
        };
      });

      const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
      const taxAmount = Math.round(items.reduce((s, i) => s + (i.lineTotal * i.gstRate) / 100, 0));
      const totalAmount = subtotal + taxAmount;
      const totalQuantity = items.reduce((s, i) => s + i.quantity, 0);

      const paymentStatus: PaymentStatus =
        payload.paymentMethod === 'Simulated Online Payment'
          ? 'Paid'
          : payload.paymentMethod === 'Credit Account'
          ? 'Credit'
          : 'Demo COD';

      const newOrder: Order = {
        id: orderId,
        invoiceNumber,
        dealerId: dealer.id,
        dealerName: dealer.dealerName,
        businessName: dealer.businessName,
        city: dealer.city,
        state: dealer.state,
        items,
        totalQuantity,
        subtotal,
        taxAmount,
        totalAmount,
        orderDate: todayISO(),
        paymentMethod: payload.paymentMethod,
        paymentStatus,
        status: 'Pending',
        shippingAddress: payload.shippingAddress || dealer.address,
        notes: payload.notes,
        stockRestored: false,
        timeline: [
          {
            id: `${orderId}-t1`,
            title: 'Order Placed',
            description: `Submitted by ${dealer.businessName} (${dealer.id}). Payment: ${payload.paymentMethod}.`,
            timestamp: nowISO(),
            actor: dealer.dealerName,
            status: 'Pending',
          },
        ],
      };

      setState((prev) => {
        const newStockEntries = items.map((item, idx) => {
          const prod = prev.products.find((p) => p.id === item.productId)!;
          return {
            id: `STK-${Date.now()}-${idx}`,
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            changeType: 'Order Placed' as const,
            quantityChange: -item.quantity,
            previousStock: prod.stock,
            newStock: prod.stock - item.quantity,
            reason: `Allocated to ${orderId} (${dealer.businessName})`,
            performedBy: 'System',
            timestamp: nowISO(),
          };
        });

        return {
          ...prev,
          products: prev.products.map((p) => {
            const ordered = items.find((i) => i.productId === p.id);
            return ordered ? { ...p, stock: p.stock - ordered.quantity, lastUpdated: todayISO() } : p;
          }),
          stockHistory: [...newStockEntries, ...prev.stockHistory],
          orders: [newOrder, ...prev.orders],
          cart: [],
          counters: {
            ...prev.counters,
            order: prev.counters.order + 1,
            invoice: prev.counters.invoice + 1,
          },
          activityLog: [
            {
              id: `ACT-${Date.now()}`,
              dealerId: dealer.id,
              title: 'Order Placed',
              description: `${dealer.businessName} placed ${orderId} (${totalQuantity} units).`,
              timestamp: nowISO(),
              actor: dealer.dealerName,
            },
            ...prev.activityLog,
          ],
          notifications: [
            {
              id: `NTF-${Date.now()}-a`,
              title: `New Order: ${orderId}`,
              message: `${dealer.businessName} placed an order worth ₹${totalAmount.toLocaleString('en-IN')}.`,
              audience: 'admin',
              type: 'info',
              read: false,
              timestamp: nowISO(),
              link: `/admin/orders/${orderId}`,
            },
            {
              id: `NTF-${Date.now()}-d`,
              title: `Order Confirmed: ${orderId}`,
              message: 'Your order has been received and awaits admin approval.',
              audience: 'dealer',
              dealerId: dealer.id,
              type: 'success',
              read: false,
              timestamp: nowISO(),
              link: `/dealer/orders/${orderId}`,
            },
            ...prev.notifications,
          ],
        };
      });

      return { ok: true, order: newOrder, message: `Order ${orderId} placed successfully!` };
    },
    [state.cart, state.products, state.counters, currentDealer]
  );

  const updateOrderStatus = useCallback(
    (
      orderId: string,
      status: OrderStatus,
      extra?: { trackingNumber?: string; courierPartner?: string; expectedDelivery?: string; notes?: string }
    ) => {
      const target = state.orders.find((o) => o.id === orderId);
      if (!target) return { ok: false, message: 'Order not found.' };

      // Guard against duplicate cancellation/restoration
      const shouldRestoreStock = status === 'Cancelled' && !target.stockRestored;

      setState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order) return prev;
        // Double-check inside updater to guarantee exact-once restoration
        const restoreNow = status === 'Cancelled' && !order.stockRestored;

        const eventTitle = {
          Pending: 'Order Set to Pending',
          Approved: 'Order Approved',
          Dispatched: 'Order Dispatched',
          Delivered: 'Order Delivered',
          Cancelled: 'Order Cancelled',
        }[status];

        const eventDesc =
          status === 'Dispatched'
            ? `Dispatched via ${extra?.courierPartner || order.courierPartner || 'BlueDart Surface'}. Tracking: ${
                extra?.trackingNumber || order.trackingNumber || 'TBD'
              }.`
            : status === 'Cancelled'
            ? `${extra?.notes || 'Cancelled by Admin.'}${
                restoreNow ? ' Inventory restored once to warehouse stock.' : ''
              }`
            : extra?.notes || `Order moved to ${status} by ${prev.settings.adminName}.`;

        const updatedProducts = restoreNow
          ? prev.products.map((p) => {
              const ordItem = order.items.find((i) => i.productId === p.id);
              return ordItem ? { ...p, stock: p.stock + ordItem.quantity, lastUpdated: todayISO() } : p;
            })
          : prev.products;

        const restoreHistory = restoreNow
          ? order.items.map((item, idx) => {
              const prod = prev.products.find((p) => p.id === item.productId);
              const prevQty = prod?.stock ?? 0;
              return {
                id: `STK-${Date.now()}-r-${idx}`,
                productId: item.productId,
                productName: item.productName,
                sku: item.sku,
                changeType: 'Order Cancelled' as const,
                quantityChange: item.quantity,
                previousStock: prevQty,
                newStock: prevQty + item.quantity,
                reason: `Single-time restoration for cancelled ${orderId}`,
                performedBy: prev.settings.adminName,
                timestamp: nowISO(),
              };
            })
          : [];

        return {
          ...prev,
          products: updatedProducts,
          stockHistory: [...restoreHistory, ...prev.stockHistory],
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status,
                  trackingNumber: extra?.trackingNumber ?? o.trackingNumber,
                  courierPartner: extra?.courierPartner ?? o.courierPartner,
                  expectedDelivery: extra?.expectedDelivery ?? o.expectedDelivery,
                  notes: extra?.notes ?? o.notes,
                  paymentStatus:
                    status === 'Delivered' && o.paymentStatus === 'Demo COD' ? 'Paid' : o.paymentStatus,
                  stockRestored: restoreNow ? true : o.stockRestored,
                  timeline: [
                    ...o.timeline,
                    {
                      id: `${orderId}-t-${Date.now()}`,
                      title: eventTitle,
                      description: eventDesc,
                      timestamp: nowISO(),
                      actor: `${prev.settings.adminName} (Admin)`,
                      status,
                    },
                  ],
                }
              : o
          ),
          notifications: [
            {
              id: `NTF-${Date.now()}`,
              title: `Order ${orderId} ${status}`,
              message:
                status === 'Dispatched' && extra?.trackingNumber
                  ? `Shipped via ${extra.courierPartner || 'Courier'} (${extra.trackingNumber}).`
                  : `Your order status has been updated to ${status}.`,
              audience: 'dealer',
              dealerId: order.dealerId,
              type: status === 'Cancelled' ? 'warning' : 'success',
              read: false,
              timestamp: nowISO(),
              link: `/dealer/orders/${orderId}`,
            },
            ...prev.notifications,
          ],
        };
      });

      return {
        ok: true,
        message: shouldRestoreStock
          ? `Order ${orderId} cancelled & stock restored.`
          : `Order ${orderId} marked as ${status}.`,
      };
    },
    [state.orders]
  );

  const submitWarrantyClaim = useCallback(
    (payload: NewClaimPayload): WarrantyClaim => {
      const prod = state.products.find((p) => p.id === payload.productId) || state.products[0];
      const dealer = currentDealer;
      const claimId = `CLM-2026-${state.counters.claim}`;
      const newClaim: WarrantyClaim = {
        id: claimId,
        dealerId: dealer.id,
        dealerName: dealer.dealerName,
        businessName: dealer.businessName,
        productId: prod.id,
        productName: prod.name,
        serialNumber: payload.serialNumber,
        purchaseDate: payload.purchaseDate,
        warrantyValidUntil: addMonths(payload.purchaseDate, prod.warrantyMonths),
        claimDate: todayISO(),
        issueCategory: payload.issueCategory,
        description: payload.description,
        documentName: payload.documentName,
        documentDataUrl: payload.documentDataUrl,
        status: 'Submitted',
        timeline: [
          {
            id: `${claimId}-t1`,
            title: 'Claim Submitted',
            description: `Claim raised by ${dealer.businessName} for ${payload.issueCategory}.`,
            timestamp: nowISO(),
            actor: dealer.dealerName,
            status: 'Submitted',
          },
        ],
      };

      setState((prev) => ({
        ...prev,
        warrantyClaims: [newClaim, ...prev.warrantyClaims],
        counters: { ...prev.counters, claim: prev.counters.claim + 1 },
        activityLog: [
          {
            id: `ACT-${Date.now()}`,
            dealerId: dealer.id,
            title: 'Warranty Claim Submitted',
            description: `Filed ${claimId} for ${prod.name} (${payload.serialNumber}).`,
            timestamp: nowISO(),
            actor: dealer.dealerName,
          },
          ...prev.activityLog,
        ],
        notifications: [
          {
            id: `NTF-${Date.now()}`,
            title: `New Warranty Claim: ${claimId}`,
            message: `${dealer.businessName} submitted a ${payload.issueCategory} claim for ${prod.name}.`,
            audience: 'admin',
            type: 'warning',
            read: false,
            timestamp: nowISO(),
            link: `/admin/warranty-claims/${claimId}`,
          },
          ...prev.notifications,
        ],
      }));
      return newClaim;
    },
    [state.products, state.counters.claim, currentDealer]
  );

  const updateClaimStatus = useCallback((claimId: string, status: ClaimStatus, remarks?: string) => {
    setState((prev) => {
      const claim = prev.warrantyClaims.find((c) => c.id === claimId);
      if (!claim) return prev;
      return {
        ...prev,
        warrantyClaims: prev.warrantyClaims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                status,
                adminRemarks: remarks !== undefined && remarks.trim() ? remarks.trim() : c.adminRemarks,
                timeline: [
                  ...c.timeline,
                  {
                    id: `${claimId}-t-${Date.now()}`,
                    title: status,
                    description: remarks?.trim() || `Claim status updated to ${status}.`,
                    timestamp: nowISO(),
                    actor: `${prev.settings.adminName} (Admin)`,
                    status,
                  },
                ],
              }
            : c
        ),
        notifications: [
          {
            id: `NTF-${Date.now()}`,
            title: `Warranty Claim ${claimId}: ${status}`,
            message: remarks?.trim() || `Your claim status changed to ${status}.`,
            audience: 'dealer',
            dealerId: claim.dealerId,
            type: status === 'Rejected' ? 'warning' : 'success',
            read: false,
            timestamp: nowISO(),
            link: `/dealer/warranty-claims/${claimId}`,
          },
          ...prev.notifications,
        ],
      };
    });
  }, []);

  const submitClaimAdditionalInfo = useCallback((claimId: string, info: string, docName?: string) => {
    setState((prev) => {
      const claim = prev.warrantyClaims.find((c) => c.id === claimId);
      if (!claim) return prev;
      return {
        ...prev,
        warrantyClaims: prev.warrantyClaims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                status: 'Under Review',
                additionalInfoResponse: info,
                documentName: docName || c.documentName,
                timeline: [
                  ...c.timeline,
                  {
                    id: `${claimId}-info-${Date.now()}`,
                    title: 'Additional Info Submitted',
                    description: info,
                    timestamp: nowISO(),
                    actor: claim.dealerName,
                    status: 'Under Review',
                  },
                ],
              }
            : c
        ),
        notifications: [
          {
            id: `NTF-${Date.now()}`,
            title: `Info Received: ${claimId}`,
            message: `${claim.businessName} submitted the requested documentation.`,
            audience: 'admin',
            type: 'info',
            read: false,
            timestamp: nowISO(),
            link: `/admin/warranty-claims/${claimId}`,
          },
          ...prev.notifications,
        ],
      };
    });
  }, []);

  const registerWarranty = useCallback(
    (payload: NewRegistrationPayload): WarrantyRegistration => {
      const prod = state.products.find((p) => p.id === payload.productId) || state.products[0];
      const reg: WarrantyRegistration = {
        id: `WRG-2026-${state.counters.registration}`,
        dealerId: currentDealer.id,
        dealerName: currentDealer.businessName,
        category: payload.category,
        productId: prod.id,
        productName: prod.name,
        serialNumber: payload.serialNumber,
        purchaseDate: payload.purchaseDate,
        dealerInvoiceNumber: payload.dealerInvoiceNumber,
        customerName: payload.customerName,
        customerMobile: payload.customerMobile,
        documentName: payload.documentName,
        documentDataUrl: payload.documentDataUrl,
        registeredAt: nowISO(),
        warrantyValidUntil: addMonths(payload.purchaseDate, prod.warrantyMonths),
      };
      setState((prev) => ({
        ...prev,
        warrantyRegistrations: [reg, ...prev.warrantyRegistrations],
        counters: { ...prev.counters, registration: prev.counters.registration + 1 },
      }));
      return reg;
    },
    [state.products, state.counters.registration, currentDealer]
  );

  const addLead = useCallback(
    (input: Omit<Lead, 'id' | 'createdDate' | 'notes'>): Lead => {
      const created: Lead = {
        ...input,
        id: `LED-2026-${state.counters.lead}`,
        createdDate: todayISO(),
        notes: [],
      };
      setState((prev) => ({
        ...prev,
        leads: [created, ...prev.leads],
        counters: { ...prev.counters, lead: prev.counters.lead + 1 },
      }));
      return created;
    },
    [state.counters.lead]
  );

  const updateLead = useCallback((id: string, updates: Partial<Lead>) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, ...updates } : l)),
    }));
  }, []);

  const deleteLead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.filter((l) => l.id !== id),
    }));
  }, []);

  const addLeadNote = useCallback((id: string, text: string) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) =>
        l.id === id
          ? {
              ...l,
              notes: [
                {
                  id: `ln-${Date.now()}`,
                  text,
                  author: prev.settings.adminName,
                  timestamp: nowISO(),
                },
                ...l.notes,
              ],
            }
          : l
      ),
    }));
  }, []);

  const updateLeadStatus = useCallback((id: string, status: LeadStatus) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, status } : l)),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback((role: Role) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.audience === role || n.audience === 'both' ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const updateSettings = useCallback((updates: Partial<CompanySettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...updates } }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    fresh.auth = { ...state.auth };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setState(fresh);
  }, [state.auth]);

  const loadSampleApplication = useCallback((): DealerApplication => {
    const id = `APP-2026-${state.counters.application}`;
    const app: DealerApplication = {
      id,
      applicantName: 'Nikhil Deshpande',
      businessName: 'Apex Volt EV Distributors',
      email: `nikhil.${state.counters.application}@apexvolt.example`,
      mobile: '+91 98223 77890',
      city: 'Mysuru',
      state: 'Karnataka',
      pinCode: '570001',
      address: 'Bannimantap Industrial Layout, Ring Road',
      gstNumber: '29AABCA7718L1Z9',
      dealerType: 'Authorized Dealer',
      territory: 'South Karnataka West',
      experienceYears: 6,
      showroomAreaSqFt: 2500,
      investmentCapacity: '₹25L – ₹40L',
      applicationDate: todayISO(),
      status: 'Pending',
    };
    setState((prev) => ({
      ...prev,
      applications: [app, ...prev.applications],
      counters: { ...prev.counters, application: prev.counters.application + 1 },
      notifications: [
        {
          id: `NTF-${Date.now()}`,
          title: 'Sample Application Loaded',
          message: `${app.businessName} (${app.city}) added to Dealer Applications.`,
          audience: 'admin',
          type: 'info',
          read: false,
          timestamp: nowISO(),
          link: '/admin/applications',
        },
        ...prev.notifications,
      ],
    }));
    return app;
  }, [state.counters.application]);

  const loadSampleOrder = useCallback((): Order | null => {
    const prod = state.products.find((p) => p.id === 'PRD-006' && p.stock >= 2) || state.products.find((p) => p.stock >= 2);
    if (!prod) return null;
    const dealer = state.dealers.find((d) => d.id === 'DEALER001') || state.dealers[0];
    const orderNum = state.counters.order;
    const orderId = `ORD-2026-${orderNum}`;
    const qty = 2;
    const subtotal = prod.dealerPrice * qty;
    const taxAmount = Math.round((subtotal * prod.gstRate) / 100);
    const totalAmount = subtotal + taxAmount;
    const order: Order = {
      id: orderId,
      invoiceNumber: `II/26-27/${state.counters.invoice}`,
      dealerId: dealer.id,
      dealerName: dealer.dealerName,
      businessName: dealer.businessName,
      city: dealer.city,
      state: dealer.state,
      items: [
        {
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          category: prod.category,
          quantity: qty,
          unitPrice: prod.dealerPrice,
          gstRate: prod.gstRate,
          lineTotal: subtotal,
        },
      ],
      totalQuantity: qty,
      subtotal,
      taxAmount,
      totalAmount,
      orderDate: todayISO(),
      paymentMethod: 'Simulated Online Payment',
      paymentStatus: 'Paid',
      status: 'Pending',
      shippingAddress: dealer.address,
      stockRestored: false,
      timeline: [
        {
          id: `${orderId}-t1`,
          title: 'Order Placed (Demo Seed)',
          description: `Sample order created from Demo Control Center for ${dealer.businessName}.`,
          timestamp: nowISO(),
          actor: dealer.dealerName,
          status: 'Pending',
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === prod.id ? { ...p, stock: p.stock - qty, lastUpdated: todayISO() } : p)),
      stockHistory: [
        {
          id: `STK-${Date.now()}`,
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          changeType: 'Order Placed',
          quantityChange: -qty,
          previousStock: prod.stock,
          newStock: prod.stock - qty,
          reason: `Sample order ${orderId} from Demo Control Center`,
          performedBy: 'Demo Control',
          timestamp: nowISO(),
        },
        ...prev.stockHistory,
      ],
      orders: [order, ...prev.orders],
      counters: { ...prev.counters, order: prev.counters.order + 1, invoice: prev.counters.invoice + 1 },
    }));
    return order;
  }, [state.products, state.dealers, state.counters]);

  const loadSampleClaim = useCallback((): WarrantyClaim => {
    const prod = state.products.find((p) => p.id === 'PRD-004') || state.products[0];
    const dealer = state.dealers.find((d) => d.id === 'DEALER001') || state.dealers[0];
    const id = `CLM-2026-${state.counters.claim}`;
    const claim: WarrantyClaim = {
      id,
      dealerId: dealer.id,
      dealerName: dealer.dealerName,
      businessName: dealer.businessName,
      productId: prod.id,
      productName: prod.name,
      serialNumber: `SN-DEMO-${state.counters.claim}-BAT`,
      purchaseDate: '2026-06-15',
      warrantyValidUntil: addMonths('2026-06-15', prod.warrantyMonths),
      claimDate: todayISO(),
      issueCategory: 'Battery Issue',
      description: 'Sample demo claim: Intermittent CAN communication loss reported during fast charge.',
      documentName: 'demo_bms_diagnostic.pdf',
      status: 'Submitted',
      timeline: [
        {
          id: `${id}-t1`,
          title: 'Claim Submitted (Demo Seed)',
          description: 'Generated from Demo Control Center.',
          timestamp: nowISO(),
          actor: dealer.dealerName,
          status: 'Submitted',
        },
      ],
    };
    setState((prev) => ({
      ...prev,
      warrantyClaims: [claim, ...prev.warrantyClaims],
      counters: { ...prev.counters, claim: prev.counters.claim + 1 },
    }));
    return claim;
  }, [state.products, state.dealers, state.counters.claim]);

  return (
    <AppContext.Provider
      value={{
        state,
        currentDealer,
        login,
        logout,
        switchRole,
        setActiveDealer,
        addDealer,
        updateDealer,
        setDealerStatus,
        approveApplication,
        rejectApplication,
        requestApplicationInfo,
        addApplicationRemark,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        updateMinStockLevel,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        submitWarrantyClaim,
        updateClaimStatus,
        submitClaimAdditionalInfo,
        registerWarranty,
        addLead,
        updateLead,
        deleteLead,
        addLeadNote,
        updateLeadStatus,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
        loadSampleApplication,
        loadSampleOrder,
        loadSampleClaim,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
