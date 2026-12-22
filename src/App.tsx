import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { PortalLayout } from '@/layouts/PortalLayout';
import { LoginPage } from '@/pages/LoginPage';

// Admin pages
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { DealerManagement } from '@/pages/admin/DealerManagement';
import { DealerDetail } from '@/pages/admin/DealerDetail';
import { DealerApplications } from '@/pages/admin/DealerApplications';
import { ProductCatalogue } from '@/pages/admin/ProductCatalogue';
import { InventoryManagement } from '@/pages/admin/InventoryManagement';
import { OrderManagement } from '@/pages/admin/OrderManagement';
import { OrderDetail } from '@/pages/admin/OrderDetail';
import { WarrantyClaims } from '@/pages/admin/WarrantyClaims';
import { WarrantyClaimDetail } from '@/pages/admin/WarrantyClaimDetail';
import { SalesRevenue } from '@/pages/admin/SalesRevenue';
import { LeadManagement } from '@/pages/admin/LeadManagement';
import { ReportsAnalytics } from '@/pages/admin/ReportsAnalytics';
import { AdminSettings } from '@/pages/admin/AdminSettings';
import { DemoControlCenter } from '@/pages/admin/DemoControlCenter';

// Dealer pages
import { DealerDashboard } from '@/pages/dealer/DealerDashboard';
import { BrowseProducts } from '@/pages/dealer/BrowseProducts';
import { ProductDetailDealer } from '@/pages/dealer/ProductDetailDealer';
import { CartOrdering } from '@/pages/dealer/CartOrdering';
import { MyOrders } from '@/pages/dealer/MyOrders';
import { WarrantyRegistrationPage } from '@/pages/dealer/WarrantyRegistrationPage';
import { DealerWarrantyClaims } from '@/pages/dealer/DealerWarrantyClaims';
import { InvoicesPage } from '@/pages/dealer/InvoicesPage';
import { DealerProfile } from '@/pages/dealer/DealerProfile';

const ProtectedPortal: React.FC<{ role: 'admin' | 'dealer' }> = ({ role }) => {
  const { state } = useApp();
  if (!state.auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <PortalLayout role={role} />;
};

const RootRedirect: React.FC = () => {
  const { state } = useApp();
  if (!state.auth.isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={state.auth.role === 'admin' ? '/admin/dashboard' : '/dealer/dashboard'} replace />;
};

export const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Admin Portal Routes */}
      <Route path="/admin" element={<ProtectedPortal role="admin" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="dealers" element={<DealerManagement />} />
        <Route path="dealers/:id" element={<DealerDetail />} />
        <Route path="applications" element={<DealerApplications />} />
        <Route path="products" element={<ProductCatalogue />} />
        <Route path="inventory" element={<InventoryManagement />} />
        <Route path="orders" element={<OrderManagement />} />
        <Route path="orders/:id" element={<OrderDetail viewMode="admin" />} />
        <Route path="warranty-claims" element={<WarrantyClaims />} />
        <Route path="warranty-claims/:id" element={<WarrantyClaimDetail viewMode="admin" />} />
        <Route path="sales" element={<SalesRevenue />} />
        <Route path="leads" element={<LeadManagement />} />
        <Route path="reports" element={<ReportsAnalytics />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="demo-control" element={<DemoControlCenter />} />
      </Route>

      {/* Dealer Portal Routes */}
      <Route path="/dealer" element={<ProtectedPortal role="dealer" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DealerDashboard />} />
        <Route path="products" element={<BrowseProducts />} />
        <Route path="products/:id" element={<ProductDetailDealer />} />
        <Route path="cart" element={<CartOrdering />} />
        <Route path="orders" element={<MyOrders />} />
        <Route path="orders/:id" element={<OrderDetail viewMode="dealer" />} />
        <Route path="warranty-registration" element={<WarrantyRegistrationPage />} />
        <Route path="warranty-claims" element={<DealerWarrantyClaims />} />
        <Route path="warranty-claims/:id" element={<WarrantyClaimDetail viewMode="dealer" />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="profile" element={<DealerProfile />} />
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
};

export default App;
