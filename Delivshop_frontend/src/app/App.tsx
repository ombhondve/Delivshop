import React, { useEffect, Suspense } from 'react';
import { AuthProvider, useAuth } from '../features/auth/AuthContext';
import { NavigationProvider, useNavigation } from '../context/NavigationContext';
import { Layout } from '../components/layout/Layout';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { NotFoundPage } from '../components/layout/NotFoundPage';
import { CinematicLoginExperience } from '../features/auth/locker/CinematicLoginExperience';

// 11 Core Enterprise Module Hubs
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { ProductCatalogHub } from '../features/products/ProductCatalogHub';
import { OrdersPipelineHub } from '../features/orders/OrdersPipelineHub';
import { StockMasterHub } from '../features/inventory/StockMasterHub';
import { DispatchCommandHub } from '../features/distribution/DispatchCommandHub';
import { RetailerHub } from '../features/retailers/RetailerHub';
import { SupplierHub } from '../features/suppliers/SupplierHub';
import { FinanceHub } from '../features/finance/FinanceHub';
import { ReportsCenterHub } from '../features/reports/ReportsCenterHub';
import { EmployeesHub } from '../features/employees/EmployeesHub';
import { SettingsPage } from '../features/settings/SettingsPage';

// Entity Deep-Link Detail Views
import { CompanyDetailPage } from '../features/companies/CompanyDetailPage';
import { ShopDetailPage } from '../features/shops/ShopDetailPage';
import { DriverDetailPage } from '../features/drivers/DriverDetailPage';
import { VehicleDetailPage } from '../features/vehicles/VehicleDetailPage';
import { RouteDetailPage } from '../features/routes/RouteDetailPage';

// Legacy Views & Fallbacks
import { CompanyOverview } from '../features/companies/CompanyOverview';
import { ShopOverview } from '../features/shops/ShopOverview';
import { DriversRoster } from '../features/drivers/DriversRoster';
import { VehiclesOverview } from '../features/vehicles/VehiclesOverview';
import { RoutesOverview } from '../features/routes/RoutesOverview';
import { AssignmentsOverview } from '../features/assignments/AssignmentsOverview';
import { ShopOrdersDispatchPage } from '../features/orders/ShopOrdersDispatchPage';
import { DeliveriesTracking } from '../features/deliveries/DeliveriesTracking';
import { CollectionsLedger } from '../features/collections/CollectionsLedger';

const MainContent: React.FC = () => {
  const {
    path,
    activeTab,
    subTab,
    selectTab,
    shopId,
    companyId,
    driverId,
    vehicleId,
    routeId,
    isNotFound,
    isLogin,
    navigate,
    activeWarehouse,
  } = useNavigation();

  const { user, loading } = useAuth();

  // If unauthenticated and on a protected route, safely redirect to /login?redirect=...
  useEffect(() => {
    if (!loading && !user && !isLogin) {
      const destination = path + window.location.search;
      const safeDestination =
        destination.startsWith('/') && !destination.startsWith('//') && !destination.includes('://')
          ? destination
          : '/dashboard';
      navigate(`/login?redirect=${encodeURIComponent(safeDestination)}`);
    }
  }, [loading, user, isLogin, path, navigate]);

  // If already authenticated and visiting /login directly, redirect to /dashboard
  useEffect(() => {
    if (!loading && user && isLogin) {
      navigate('/dashboard');
    }
  }, [loading, user, isLogin, navigate]);

  // While checking existing session token with backend:
  if (loading) {
    return (
      <div className="login-screen-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: '#64748B' }}>
          <div className="status-dot-idle" style={{ margin: '0 auto 16px auto', width: '12px', height: '12px' }} />
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '13.5px', fontWeight: 600, color: '#064E3B' }}>
            Connecting to Delivshop Enterprise ERP ({activeWarehouse.name})...
          </p>
        </div>
      </div>
    );
  }

  // Authentication gate: unauthenticated users enter via CinematicLoginExperience
  if (!user) {
    return <CinematicLoginExperience />;
  }

  const renderModuleView = () => {
    if (isNotFound) {
      return <NotFoundPage />;
    }

    // Dedicated entity detail pages for deep linking
    if (companyId) {
      return <CompanyDetailPage companyId={companyId} />;
    }
    if (shopId && activeTab === 'shops') {
      return <ShopDetailPage shopId={shopId} />;
    }
    if (driverId) {
      return <DriverDetailPage driverId={driverId} />;
    }
    if (vehicleId) {
      return <VehicleDetailPage vehicleId={vehicleId} />;
    }
    if (routeId) {
      return <RouteDetailPage routeId={routeId} />;
    }

    // 11 Core Enterprise ERP Modules
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;

      case 'products':
        return <ProductCatalogHub />;

      case 'orders':
        return <OrdersPipelineHub />;

      case 'inventory':
        return <StockMasterHub />;

      case 'distribution':
        return <DispatchCommandHub />;

      case 'retailers':
        return <RetailerHub />;

      case 'suppliers':
        return <SupplierHub />;

      case 'finance':
        return <FinanceHub />;

      case 'reports':
        return <ReportsCenterHub />;

      case 'employees':
        return <EmployeesHub />;

      case 'settings':
        return <SettingsPage />;

      // Backward compatible legacy views
      case 'shops':
        return <ShopOverview />;

      case 'companies':
        return <CompanyOverview />;

      case 'drivers':
        return <DriversRoster />;

      case 'vehicles':
        return <VehiclesOverview />;

      case 'routes':
        return <RoutesOverview onDispatchRun={() => selectTab('distribution', 'dispatch')} />;

      case 'assignments':
        return <AssignmentsOverview />;

      case 'shop-orders':
        return <ShopOrdersDispatchPage />;

      case 'deliveries':
        return <DeliveriesTracking />;

      case 'collections':
        return <CollectionsLedger />;

      default:
        return <NotFoundPage />;
    }
  };

  return (
    <div className="dashboard-entrance-wrapper">
      <Layout activeTab={activeTab} onSelectTab={selectTab}>
        <ErrorBoundary key={`${activeTab}-${subTab || 'root'}`}>
          {renderModuleView()}
        </ErrorBoundary>
      </Layout>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <NavigationProvider>
        <MainContent />
      </NavigationProvider>
    </AuthProvider>
  );
};

export default App;
