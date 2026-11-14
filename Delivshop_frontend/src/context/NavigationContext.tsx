import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

export type ErpModule =
  | 'dashboard'
  | 'products'
  | 'orders'
  | 'inventory'
  | 'distribution'
  | 'retailers'
  | 'suppliers'
  | 'finance'
  | 'reports'
  | 'employees'
  | 'settings';

export type LegacyTab =
  | 'companies'
  | 'shops'
  | 'drivers'
  | 'vehicles'
  | 'routes'
  | 'assignments'
  | 'shop-orders'
  | 'deliveries'
  | 'collections';

export type ActiveTab = ErpModule | LegacyTab;

export interface WarehouseFacility {
  id: string;
  code: string;
  name: string;
  city: string;
  state: string;
  type: string;
  isPrimary?: boolean;
}

export const WAREHOUSES: WarehouseFacility[] = [
  {
    id: 'WH-01',
    code: 'WH-01',
    name: 'Pune Central Hub',
    city: 'Pune',
    state: 'MH',
    type: 'Primary DC & Cold Chain',
    isPrimary: true,
  },
  {
    id: 'WH-02',
    code: 'WH-02',
    name: 'Nashik Regional Depot',
    city: 'Nashik',
    state: 'MH',
    type: 'Procurement & Inward Dock',
  },
  {
    id: 'WH-03',
    code: 'WH-03',
    name: 'Mumbai Express Dock',
    city: 'Mumbai',
    state: 'MH',
    type: 'Urban Fulfillment Terminal',
  },
];

export interface RouteState {
  path: string;
  search: string;
  activeTab: ActiveTab;
  subTab: string | null;
  shopId: string | null;
  companyId: string | null;
  driverId: string | null;
  vehicleId: string | null;
  routeId: string | null;
  entityId: string | null;
  isNotFound: boolean;
  isLogin: boolean;
}

export interface NavigationContextValue extends RouteState {
  // Facility / Warehouse State (BR-08)
  activeWarehouseId: string;
  activeWarehouse: WarehouseFacility;
  warehouses: WarehouseFacility[];
  setActiveWarehouseId: (warehouseId: string) => void;

  // Spotlight search state
  spotlightOpen: boolean;
  setSpotlightOpen: (open: boolean) => void;
  toggleSpotlight: () => void;

  // Navigation helpers
  navigate: (to: string) => void;
  selectTab: (tab: ActiveTab, subTab?: string) => void;
  selectModule: (module: ErpModule, subTab?: string) => void;
  goBack: () => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export function parsePath(pathname: string): {
  activeTab: ActiveTab;
  subTab: string | null;
  shopId: string | null;
  companyId: string | null;
  driverId: string | null;
  vehicleId: string | null;
  routeId: string | null;
  entityId: string | null;
  isNotFound: boolean;
  isLogin: boolean;
} {
  // Normalize path by removing trailing slash, keeping leading slash
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  // 1. Check Login route
  if (cleanPath === '/login') {
    return {
      activeTab: 'dashboard',
      subTab: null,
      shopId: null,
      companyId: null,
      driverId: null,
      vehicleId: null,
      routeId: null,
      entityId: null,
      isNotFound: false,
      isLogin: true,
    };
  }

  // 2. Root or /admin -> dashboard
  if (cleanPath === '/' || cleanPath === '/admin' || cleanPath === '/dashboard' || cleanPath === '/admin/dashboard') {
    return {
      activeTab: 'dashboard',
      subTab: null,
      shopId: null,
      companyId: null,
      driverId: null,
      vehicleId: null,
      routeId: null,
      entityId: null,
      isNotFound: false,
      isLogin: false,
    };
  }

  // 3. Check /companies/:companyId
  const companyMatch = cleanPath.match(/^(?:\/admin)?\/companies\/([^\/]+)$/);
  if (companyMatch) {
    const id = decodeURIComponent(companyMatch[1]);
    return {
      activeTab: 'companies',
      subTab: null,
      shopId: null,
      companyId: id,
      driverId: null,
      vehicleId: null,
      routeId: null,
      entityId: id,
      isNotFound: false,
      isLogin: false,
    };
  }

  // 4. Check /shops/:shopId
  const shopMatch = cleanPath.match(/^(?:\/admin)?\/shops\/([^\/]+)$/);
  if (shopMatch) {
    const id = decodeURIComponent(shopMatch[1]);
    return {
      activeTab: 'shops',
      subTab: null,
      shopId: id,
      companyId: null,
      driverId: null,
      vehicleId: null,
      routeId: null,
      entityId: id,
      isNotFound: false,
      isLogin: false,
    };
  }

  // 5. Check /drivers/:driverId
  const driverMatch = cleanPath.match(/^(?:\/admin)?\/drivers\/([^\/]+)$/);
  if (driverMatch) {
    const id = decodeURIComponent(driverMatch[1]);
    return {
      activeTab: 'drivers',
      subTab: null,
      shopId: null,
      companyId: null,
      driverId: id,
      vehicleId: null,
      routeId: null,
      entityId: id,
      isNotFound: false,
      isLogin: false,
    };
  }

  // 6. Check /vehicles/:vehicleId
  const vehicleMatch = cleanPath.match(/^(?:\/admin)?\/vehicles\/([^\/]+)$/);
  if (vehicleMatch) {
    const id = decodeURIComponent(vehicleMatch[1]);
    return {
      activeTab: 'vehicles',
      subTab: null,
      shopId: null,
      companyId: null,
      driverId: null,
      vehicleId: id,
      routeId: null,
      entityId: id,
      isNotFound: false,
      isLogin: false,
    };
  }

  // 7. Check /routes/:routeId
  const routeMatch = cleanPath.match(/^(?:\/admin)?\/routes\/([^\/]+)$/);
  if (routeMatch) {
    const id = decodeURIComponent(routeMatch[1]);
    return {
      activeTab: 'routes',
      subTab: null,
      shopId: null,
      companyId: null,
      driverId: null,
      vehicleId: null,
      routeId: id,
      entityId: id,
      isNotFound: false,
      isLogin: false,
    };
  }

  // 8. Check 11 Enterprise ERP Modules with optional sub-tab or entityId
  const erpMatch = cleanPath.match(
    /^(?:\/admin)?\/(dashboard|products|orders|inventory|distribution|retailers|suppliers|finance|reports|employees|settings)(?:\/([^\/]+))?$/
  );
  if (erpMatch) {
    const mod = erpMatch[1] as ErpModule;
    const sub = erpMatch[2] ? decodeURIComponent(erpMatch[2]) : null;

    // Check if sub looks like an ID (e.g. for retailers/:id or suppliers/:id)
    const isEntityId = sub && (mod === 'retailers' || mod === 'suppliers') && sub !== 'list' && sub !== 'orders' && sub !== 'ledger';

    return {
      activeTab: mod,
      subTab: sub,
      shopId: mod === 'retailers' && isEntityId ? sub : null,
      companyId: mod === 'suppliers' && isEntityId ? sub : null,
      driverId: null,
      vehicleId: null,
      routeId: null,
      entityId: isEntityId ? sub : null,
      isNotFound: false,
      isLogin: false,
    };
  }

  // 9. Check legacy operational tabs
  const legacyMatch = cleanPath.match(
    /^(?:\/admin)?\/(companies|shops|drivers|vehicles|routes|assignments|shop-orders|deliveries|collections)(?:\/([^\/]+))?$/
  );
  if (legacyMatch) {
    const legTab = legacyMatch[1] as LegacyTab;
    const sub = legacyMatch[2] ? decodeURIComponent(legacyMatch[2]) : null;
    return {
      activeTab: legTab,
      subTab: sub,
      shopId: null,
      companyId: null,
      driverId: null,
      vehicleId: null,
      routeId: null,
      entityId: null,
      isNotFound: false,
      isLogin: false,
    };
  }

  // 10. Unknown route -> Not Found
  return {
    activeTab: 'dashboard',
    subTab: null,
    shopId: null,
    companyId: null,
    driverId: null,
    vehicleId: null,
    routeId: null,
    entityId: null,
    isNotFound: true,
    isLogin: false,
  };
}

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [currentSearch, setCurrentSearch] = useState<string>(() => window.location.search || '');
  const [activeWarehouseId, setActiveWarehouseIdState] = useState<string>(() => {
    return localStorage.getItem('delivshop_active_warehouse') || 'WH-01';
  });
  const [spotlightOpen, setSpotlightOpen] = useState<boolean>(false);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      setCurrentSearch(window.location.search || '');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const setActiveWarehouseId = useCallback((id: string) => {
    setActiveWarehouseIdState(id);
    localStorage.setItem('delivshop_active_warehouse', id);
  }, []);

  const activeWarehouse = useMemo(() => {
    return WAREHOUSES.find((w) => w.id === activeWarehouseId) || WAREHOUSES[0];
  }, [activeWarehouseId]);

  const toggleSpotlight = useCallback(() => {
    setSpotlightOpen((prev) => !prev);
  }, []);

  // Global Ctrl+K / Cmd+K listener for Spotlight palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        toggleSpotlight();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSpotlight]);

  const routeDetails = useMemo(() => parsePath(currentPath), [currentPath]);

  const navigate = useCallback((to: string) => {
    const targetUrl = new URL(to, window.location.origin);
    const targetPath = targetUrl.pathname || '/';
    const targetSearch = targetUrl.search || '';

    if (targetPath !== window.location.pathname || targetSearch !== window.location.search) {
      window.history.pushState(null, '', to);
      setCurrentPath(targetPath);
      setCurrentSearch(targetSearch);
      window.scrollTo(0, 0);
    }
  }, []);

  const selectTab = useCallback((tab: ActiveTab, subTab?: string) => {
    let targetPath: string;
    if (tab === 'dashboard') {
      targetPath = '/dashboard';
    } else if (subTab) {
      targetPath = `/${tab}/${subTab}`;
    } else {
      targetPath = `/${tab}`;
    }
    navigate(targetPath);
  }, [navigate]);

  const selectModule = useCallback((module: ErpModule, subTab?: string) => {
    selectTab(module, subTab);
  }, [selectTab]);

  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/dashboard');
    }
  }, [navigate]);

  const value: NavigationContextValue = {
    path: currentPath,
    search: currentSearch,
    activeTab: routeDetails.activeTab,
    subTab: routeDetails.subTab,
    shopId: routeDetails.shopId,
    companyId: routeDetails.companyId,
    driverId: routeDetails.driverId,
    vehicleId: routeDetails.vehicleId,
    routeId: routeDetails.routeId,
    entityId: routeDetails.entityId,
    isNotFound: routeDetails.isNotFound,
    isLogin: routeDetails.isLogin,
    activeWarehouseId,
    activeWarehouse,
    warehouses: WAREHOUSES,
    setActiveWarehouseId,
    spotlightOpen,
    setSpotlightOpen,
    toggleSpotlight,
    navigate,
    selectTab,
    selectModule,
    goBack,
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextValue => {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return ctx;
};
