import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigation, ActiveTab, ErpModule, WAREHOUSES, WarehouseFacility } from '../../context/NavigationContext';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import {
  Menu,
  LogOut,
  CheckCircle2,
  User as UserIcon,
  Search,
  Warehouse,
  Bell,
  ChevronDown,
  X,
  AlertTriangle,
  Clock,
  Truck,
  Package,
  Store,
  DollarSign,
  ArrowRight,
  ShieldAlert,
  ExternalLink,
  Plus,
  FileText,
  FileCheck,
  Check,
  Radio,
  ClipboardList,
} from 'lucide-react';

interface HeaderProps {
  activeTab: ActiveTab;
  onOpenMobileSidebar: () => void;
}

interface AlertItem {
  id: string;
  type: 'danger' | 'warning' | 'info';
  title: string;
  desc: string;
  time: string;
  linkTab: ErpModule;
  linkSub?: string;
}

interface SpotlightRecord {
  id: string;
  title: string;
  category: 'Orders' | 'Invoices' | 'Retailers' | 'Products' | 'Fleet' | 'Navigation';
  subtitle: string;
  badge?: string;
  tab: ActiveTab;
  subTab?: string;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onOpenMobileSidebar }) => {
  const { user, logout } = useAuth();
  const {
    subTab,
    shopId,
    isNotFound,
    activeWarehouseId,
    activeWarehouse,
    warehouses,
    setActiveWarehouseId,
    spotlightOpen,
    setSpotlightOpen,
    selectTab,
    navigate,
  } = useNavigation();

  // Dropdown states
  const [warehouseDropdownOpen, setWarehouseDropdownOpen] = useState(false);
  const [alertsDropdownOpen, setAlertsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpotlightIdx, setSelectedSpotlightIdx] = useState(0);

  const warehouseMenuRef = useRef<HTMLDivElement>(null);
  const alertsMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (warehouseMenuRef.current && !warehouseMenuRef.current.contains(e.target as Node)) {
        setWarehouseDropdownOpen(false);
      }
      if (alertsMenuRef.current && !alertsMenuRef.current.contains(e.target as Node)) {
        setAlertsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when spotlight opens
  useEffect(() => {
    if (spotlightOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      setSelectedSpotlightIdx(0);
    } else {
      setSearchQuery('');
    }
  }, [spotlightOpen]);

  // Live Notifications State
  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: 'alt-1',
      type: 'danger',
      title: 'Store Closed Exception',
      desc: 'Driver reported store closed at Sai Krupa Dairy on Route 4 (ORD-10492)',
      time: '12m ago',
      linkTab: 'distribution',
      linkSub: 'tracking',
    },
    {
      id: 'alt-2',
      type: 'warning',
      title: 'Credit Limit Ceiling Breach',
      desc: 'Krishna Dairy credit limit ₹50,000 exceeded by ₹12,400 on incoming order',
      time: '34m ago',
      linkTab: 'retailers',
      linkSub: 'list',
    },
    {
      id: 'alt-3',
      type: 'warning',
      title: 'Low-Stock Expiry Risk',
      desc: 'Whole Milk 500ml batch B-204 expires in 24 hrs at Pune Central Hub (WH-01)',
      time: '1h ago',
      linkTab: 'inventory',
      linkSub: 'batches',
    },
  ]);

  const [unreadCount, setUnreadCount] = useState(3);

  // Spotlight indexed items
  const spotlightRecords: SpotlightRecord[] = [
    // Fast Navigation Jumps
    { id: 'nav-1', title: 'Orders Ledger', category: 'Navigation', subtitle: 'View status of all pending, dispatched and delivered orders', tab: 'orders', subTab: 'list' },
    { id: 'nav-2', title: 'Create Order Terminal', category: 'Navigation', subtitle: 'Step-by-step order entry with live stock & credit validation', tab: 'orders', subTab: 'create' },
    { id: 'nav-3', title: 'Stock Master Grid', category: 'Navigation', subtitle: 'Multi-warehouse on-hand, reserved, and available stock levels', tab: 'inventory', subTab: 'stock' },
    { id: 'nav-4', title: 'Inward Dock & GRN', category: 'Navigation', subtitle: 'Receive POs and transfers, record batches, print GRN receipts', tab: 'inventory', subTab: 'inward' },
    { id: 'nav-5', title: 'Driver Cash Handover', category: 'Navigation', subtitle: 'Reconcile route collections against customer invoices', tab: 'distribution', subTab: 'settlement' },
    { id: 'nav-6', title: 'Crate & Asset Ledger', category: 'Navigation', subtitle: 'Returnable Transport Packaging (RTP) balances across retailers', tab: 'inventory', subTab: 'crates' },
    { id: 'nav-7', title: 'Retailer Master Directory', category: 'Navigation', subtitle: 'Search merchant accounts, addresses, credit terms', tab: 'retailers', subTab: 'list' },
    { id: 'nav-8', title: 'Executive Financial Cockpit', category: 'Navigation', subtitle: 'Gross sales, AR/AP aging, collections, net profit', tab: 'finance', subTab: 'overview' },
    // Orders
    { id: 'ord-10492', title: 'ORD-10492 – Krishna Dairy', category: 'Orders', subtitle: 'Pune North • ₹24,500 • 35 Crates Milk • In Transit', badge: 'DISPATCHED', tab: 'orders', subTab: 'list' },
    { id: 'ord-10493', title: 'ORD-10493 – Anand Supermarket', category: 'Orders', subtitle: 'Kothrud Hub • ₹18,200 • 20 Crates Curd & Paneer', badge: 'CONFIRMED', tab: 'orders', subTab: 'list' },
    { id: 'ord-10494', title: 'ORD-10494 – Daily Fresh Mart', category: 'Orders', subtitle: 'Hadapsar • ₹42,000 • 60 Crates • Packing in Dock', badge: 'PROCESSING', tab: 'orders', subTab: 'list' },
    // Invoices
    { id: 'inv-8821', title: 'INV-8821 – Mahalakshmi Foods', category: 'Invoices', subtitle: '₹34,500 • Due 10 Nov 2026 • Overdue by 4 days', badge: 'OVERDUE', tab: 'finance', subTab: 'invoices' },
    { id: 'inv-8822', title: 'INV-8822 – Fresh Choice Supermart', category: 'Invoices', subtitle: '₹19,800 • Paid via NEFT • Verified by Accounts', badge: 'PAID', tab: 'finance', subTab: 'invoices' },
    // Retailers
    { id: 'ret-01', title: 'Krishna Dairy & Sweets', category: 'Retailers', subtitle: 'Anand Nagar, Pune • GSTIN: 27AABCK1234F1Z5 • Route 4', badge: 'Tier-1', tab: 'retailers', subTab: 'list' },
    { id: 'ret-02', title: 'Om Supermarket Pvt Ltd', category: 'Retailers', subtitle: 'Shivaji Chowk, Nashik • Route 2 • Credit: ₹80,000', badge: 'Tier-1', tab: 'retailers', subTab: 'list' },
    // Products
    { id: 'sku-01', title: 'SKU-MILK-500 – Whole Milk 500ml Pouch', category: 'Products', subtitle: 'Dairy Staples • Cost ₹24.50 • Base Price ₹29.00 • 1,420 Avail', badge: 'Active', tab: 'products', subTab: 'catalog' },
    { id: 'sku-02', title: 'SKU-CURD-400 – Pure Cow Milk Curd 400g Tub', category: 'Products', subtitle: 'Chilled Dairy • Cost ₹36.00 • Base Price ₹45.00 • 380 Avail', badge: 'Active', tab: 'products', subTab: 'catalog' },
    // Fleet
    { id: 'veh-01', title: 'MH-12-AB-1234 – Tata Ace Gold (Van 01)', category: 'Fleet', subtitle: 'Driver: Rajesh Patil • Route 4 Anand Nagar • Loaded 85%', badge: 'ON ROUTE', tab: 'distribution', subTab: 'tracking' },
    { id: 'veh-02', title: 'MH-12-CD-5678 – Mahindra Bolero Maxi (Van 02)', category: 'Fleet', subtitle: 'Driver: Suresh Shinde • Route 1 Kothrud • Dispatched 06:15 AM', badge: 'ON ROUTE', tab: 'distribution', subTab: 'tracking' },
  ];

  const filteredSpotlight = searchQuery.trim() === ''
    ? spotlightRecords.slice(0, 8)
    : spotlightRecords.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const handleSpotlightSelect = (record: SpotlightRecord) => {
    setSpotlightOpen(false);
    selectTab(record.tab, record.subTab);
  };

  const handleSpotlightKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSpotlightIdx((prev) => (prev + 1) % Math.max(1, filteredSpotlight.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSpotlightIdx((prev) => (prev - 1 + filteredSpotlight.length) % Math.max(1, filteredSpotlight.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredSpotlight[selectedSpotlightIdx]) {
        handleSpotlightSelect(filteredSpotlight[selectedSpotlightIdx]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setSpotlightOpen(false);
    }
  };

  // Breadcrumbs title mapping
  const moduleMeta: Record<
    string,
    { category: string; title: string; defaultSubLabel?: string }
  > = {
    dashboard: { category: 'Overview', title: 'Executive Command Center' },
    products: { category: 'Commerce & Fulfillment', title: 'Products & Variants Hub', defaultSubLabel: 'Catalog' },
    orders: { category: 'Commerce & Fulfillment', title: 'Orders & Subscriptions Pipeline', defaultSubLabel: 'Orders Ledger' },
    inventory: { category: 'Commerce & Fulfillment', title: 'Inventory & Physical Stock', defaultSubLabel: 'Stock Master' },
    distribution: { category: 'Commerce & Fulfillment', title: 'Distribution & Fleet Logistics', defaultSubLabel: 'Dispatch Runs' },
    retailers: { category: 'Entities & Accounts', title: 'Retailers & Customer 360', defaultSubLabel: 'Directory' },
    suppliers: { category: 'Entities & Accounts', title: 'Suppliers & Procurement', defaultSubLabel: 'Supplier Directory' },
    finance: { category: 'Entities & Accounts', title: 'Finance, Billing & Cashier Desk', defaultSubLabel: 'Financial Cockpit' },
    reports: { category: 'Governance & BI', title: 'Reports & Analytics Center', defaultSubLabel: 'Operations Velocity' },
    employees: { category: 'Governance & Access', title: 'Staff & Role Permissions', defaultSubLabel: 'Staff Directory' },
    settings: { category: 'System Governance', title: 'System Settings & Audit', defaultSubLabel: 'Facility Hubs' },
    // Legacy tabs
    companies: { category: 'Core Operations', title: 'Company Management' },
    shops: { category: 'Distribution Network', title: 'Retailer Shops' },
    drivers: { category: 'Fleet Management', title: 'Driver Roster' },
    vehicles: { category: 'Fleet Management', title: 'Vehicle Fleet' },
    routes: { category: 'Logistics', title: 'Delivery Routes' },
    assignments: { category: 'Operations', title: 'Daily Assignments' },
    'shop-orders': { category: 'Orders', title: 'Shop Orders & Dispatch' },
    deliveries: { category: 'Logistics', title: 'Live Fleet Deliveries' },
    collections: { category: 'Finance', title: 'Payments & Collections Ledger' },
  };

  const currentMeta = isNotFound
    ? { category: '404 Error', title: 'Page Not Found' }
    : shopId
    ? { category: 'Distribution Network', title: `Shop #${shopId}` }
    : moduleMeta[activeTab] || {
        category: 'ERP Operations',
        title: 'Delivshop Portal',
      };

  const getSubTabLabel = (sub: string | null): string => {
    if (!sub) return '';
    const map: Record<string, string> = {
      catalog: 'Catalog & Variants',
      taxonomy: 'Categories & Brands',
      pricing: 'Pricing Matrix',
      barcodes: 'Barcodes & Labels',
      list: 'Ledger Directory',
      create: 'Create Order Terminal',
      subscriptions: 'Standing Subscriptions',
      returns: 'Returns & RMA Hub',
      stock: 'Stock Master Grid',
      inward: 'Inward Dock & GRN',
      crates: 'Crate & Asset Ledger',
      transfers: 'Transfers & Outward',
      batches: 'Batch & Expiry Tracker',
      audit: 'Stock Audits',
      dispatch: 'Dispatch Command Board',
      settlement: 'Driver Cash Settlement',
      tracking: 'Live GPS Tracking',
      fleet: 'Fleet & Driver Roster',
      routes: 'Route Corridors',
      pod: 'Proof of Delivery (POD)',
      orders: 'Purchase Orders',
      ledger: 'Payables Ledger',
      overview: 'Executive Cockpit',
      invoices: 'Invoices & Billing',
      payments: 'Payments Received',
      receivables: 'AR Aging Schedule',
      payables: 'AP Aging Schedule',
      cashier: 'Cashier Settlement Desk',
      adjustments: 'Expenses & Credits',
      tax: 'Tax & GST Compliance',
      sales: 'Sales & Revenue BI',
      operations: 'Operations Velocity',
      pnl: 'Profit & Loss Statement',
      roles: 'Roles & Access Matrix',
      facilities: 'Multi-Warehouse Hubs',
      rules: 'Business Rules Engine',
      integrations: 'Integrations & Webhooks',
    };
    return map[sub] || sub.charAt(0).toUpperCase() + sub.slice(1);
  };

  return (
    <>
      <header className="app-header" style={{ height: '56px', padding: '0 16px', gap: '12px' }}>
        {/* Left Side: Mobile Toggle + Breadcrumbs */}
        <div className="header-left-group" style={{ gap: '14px', minWidth: 0, flexShrink: 1 }}>
          <button
            type="button"
            className="mobile-menu-toggle-btn"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>

          <div className="header-breadcrumbs" style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>
            <span className="breadcrumb-category" style={{ fontSize: '12.5px', color: '#64748B' }}>
              {currentMeta.category}
            </span>
            <span className="breadcrumb-separator" style={{ color: '#CBD5E1' }}>/</span>
            <span
              style={{
                fontSize: '13.5px',
                fontWeight: 600,
                color: '#1E293B',
                cursor: 'pointer',
              }}
              onClick={() => selectTab(activeTab)}
            >
              {currentMeta.title}
            </span>
            {subTab && (
              <>
                <span className="breadcrumb-separator" style={{ color: '#CBD5E1' }}>/</span>
                <span style={{ fontSize: '13px', fontWeight: 500, color: '#047857' }}>
                  {getSubTabLabel(subTab)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Center: Spotlight Search Trigger Bar */}
        <div style={{ flex: '1 1 auto', maxWidth: '380px', minWidth: '180px' }}>
          <button
            type="button"
            onClick={() => setSpotlightOpen(true)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: '6px 12px',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              color: '#64748B',
              fontSize: '12.5px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#059669';
              e.currentTarget.style.backgroundColor = '#FFFFFF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.backgroundColor = '#F8FAFC';
            }}
            title="Press Ctrl+K or Cmd+K to search"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Search size={14} style={{ color: '#94A3B8' }} />
              <span style={{ color: '#94A3B8' }}>Spotlight Search (Orders, SKUs, Retailers)...</span>
            </div>
            <kbd
              style={{
                fontSize: '10.5px',
                fontWeight: 600,
                color: '#64748B',
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                padding: '1px 5px',
                borderRadius: '4px',
                boxShadow: '0 1px 1px rgba(0,0,0,0.05)',
              }}
            >
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right Side: Quick Actions, Facility Picker, Alerts, User Pill */}
        <div className="header-right-group" style={{ gap: '10px', flexShrink: 0 }}>
          {/* Rapid Action Shortcuts */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={() => selectTab('orders', 'create')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 9px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#064E3B',
                backgroundColor: '#ECFDF5',
                border: '1px solid #A7F3D0',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
              title="Create new order with live stock check"
            >
              <Plus size={13} />
              <span>New Order</span>
            </button>

            <button
              type="button"
              onClick={() => selectTab('inventory', 'inward')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 9px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#1E40AF',
                backgroundColor: '#EFF6FF',
                border: '1px solid #BFDBFE',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
              title="Inward dock receiving & GRN generation"
            >
              <FileCheck size={13} />
              <span>Inward GRN</span>
            </button>
          </div>

          {/* Multi-Warehouse Facility Selector (BR-08) */}
          <div ref={warehouseMenuRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setWarehouseDropdownOpen((prev) => !prev)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                padding: '5px 10px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '7px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#1E293B',
                cursor: 'pointer',
              }}
              title="Switch active facility to scope stock, dispatch, and dock manifests (BR-08)"
            >
              <Warehouse size={14} style={{ color: '#047857' }} />
              <span>{activeWarehouse.name}</span>
              <span
                style={{
                  fontSize: '10px',
                  backgroundColor: '#E2E8F0',
                  color: '#475569',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  fontWeight: 700,
                }}
              >
                {activeWarehouse.code}
              </span>
              <ChevronDown size={13} style={{ color: '#64748B' }} />
            </button>

            {warehouseDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '6px',
                  width: '280px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '8px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                  border: '1px solid #E2E8F0',
                  padding: '6px',
                  zIndex: 60,
                }}
              >
                <div style={{ padding: '6px 8px 4px 8px', fontSize: '11px', fontWeight: 700, color: '#64748B', letterSpacing: '0.05em' }}>
                  SELECT OPERATIONAL DEPOT (BR-08)
                </div>
                {warehouses.map((wh) => {
                  const isSelected = wh.id === activeWarehouseId;
                  return (
                    <div
                      key={wh.id}
                      onClick={() => {
                        setActiveWarehouseId(wh.id);
                        setWarehouseDropdownOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        backgroundColor: isSelected ? '#ECFDF5' : 'transparent',
                        borderLeft: isSelected ? '3px solid #059669' : '3px solid transparent',
                        transition: 'background-color 0.1s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) e.currentTarget.style.backgroundColor = '#F8FAFC';
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 600, color: isSelected ? '#064E3B' : '#1E293B' }}>
                            {wh.name}
                          </span>
                          <span style={{ fontSize: '10px', fontWeight: 700, backgroundColor: '#E2E8F0', color: '#475569', padding: '1px 5px', borderRadius: '4px' }}>
                            {wh.code}
                          </span>
                        </div>
                        <span style={{ fontSize: '11px', color: '#64748B' }}>
                          {wh.type} • {wh.city}
                        </span>
                      </div>
                      {isSelected && <Check size={15} style={{ color: '#059669' }} />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Notification Alert Bell */}
          <div ref={alertsMenuRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => {
                setAlertsDropdownOpen((prev) => !prev);
                setUnreadCount(0);
              }}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                backgroundColor: alertsDropdownOpen ? '#F1F5F9' : '#FFFFFF',
                border: '1px solid #E2E8F0',
                color: '#475569',
                cursor: 'pointer',
              }}
              title="Live Enterprise Alerts Center"
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    backgroundColor: '#EF4444',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #FFFFFF',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {alertsDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '6px',
                  width: '340px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '10px',
                  boxShadow: '0 12px 30px -4px rgba(0, 0, 0, 0.15)',
                  border: '1px solid #E2E8F0',
                  zIndex: 60,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '10px 14px',
                    borderBottom: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#F8FAFC',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Bell size={14} style={{ color: '#047857' }} />
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>Live Alert Center</span>
                  </div>
                  <span
                    onClick={() => setAlerts([])}
                    style={{ fontSize: '11px', color: '#64748B', cursor: 'pointer', fontWeight: 500 }}
                  >
                    Clear All
                  </span>
                </div>

                <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                  {alerts.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '12.5px' }}>
                      No active operational alerts. Everything is smooth!
                    </div>
                  ) : (
                    alerts.map((alt) => (
                      <div
                        key={alt.id}
                        onClick={() => {
                          setAlertsDropdownOpen(false);
                          selectTab(alt.linkTab, alt.linkSub);
                        }}
                        style={{
                          padding: '10px 14px',
                          borderBottom: '1px solid #F1F5F9',
                          display: 'flex',
                          gap: '10px',
                          cursor: 'pointer',
                          transition: 'background-color 0.1s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                      >
                        <div style={{ marginTop: '2px' }}>
                          {alt.type === 'danger' && <AlertTriangle size={15} style={{ color: '#EF4444' }} />}
                          {alt.type === 'warning' && <ShieldAlert size={15} style={{ color: '#F59E0B' }} />}
                          {alt.type === 'info' && <Truck size={15} style={{ color: '#3B82F6' }} />}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E293B' }}>{alt.title}</span>
                            <span style={{ fontSize: '10.5px', color: '#94A3B8' }}>{alt.time}</span>
                          </div>
                          <p style={{ margin: '2px 0 0 0', fontSize: '11.5px', color: '#475569', lineHeight: 1.35 }}>
                            {alt.desc}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Active User & Role Pill */}
          {user && (
            <div className="header-user-container" style={{ gap: '8px' }}>
              <div className="header-user-badge" style={{ padding: '4px 8px' }}>
                <div className="header-avatar-circle" style={{ width: '24px', height: '24px', fontSize: '11px' }}>
                  {user.name ? user.name.charAt(0).toUpperCase() : 'A'}
                </div>
                <div className="header-user-details" style={{ gap: '6px' }}>
                  <span className="header-user-name" style={{ fontSize: '12.5px' }}>{user.name}</span>
                  <Badge variant="info" size="sm">
                    {user.role || 'Super Admin'}
                  </Badge>
                </div>
              </div>

              <Button
                variant="secondary"
                size="sm"
                icon={<LogOut size={13} />}
                onClick={() => logout()}
                className="header-logout-btn"
                title="Sign out of portal"
                style={{ padding: '5px 8px', fontSize: '12px' }}
              >
                <span>Sign Out</span>
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Spotlight Command Palette Modal (Ctrl + K) */}
      {spotlightOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            paddingTop: '80px',
          }}
          onClick={() => setSpotlightOpen(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '620px',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              overflow: 'hidden',
              border: '1px solid #E2E8F0',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Spotlight Search Header Input */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '12px 16px',
                borderBottom: '1px solid #E2E8F0',
                gap: '12px',
              }}
            >
              <Search size={18} style={{ color: '#059669' }} />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedSpotlightIdx(0);
                }}
                onKeyDown={handleSpotlightKeyDown}
                placeholder="Jump to Order (ORD-10492), Invoice, SKU, Retailer, Fleet..."
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                  color: '#1E293B',
                  fontFamily: 'inherit',
                }}
              />
              <button
                type="button"
                onClick={() => setSpotlightOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94A3B8',
                  padding: '4px',
                }}
              >
                <kbd style={{ fontSize: '11px', backgroundColor: '#F1F5F9', border: '1px solid #CBD5E1', padding: '1px 5px', borderRadius: '4px' }}>
                  ESC
                </kbd>
              </button>
            </div>

            {/* Spotlight Search Results List */}
            <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '8px' }}>
              {filteredSpotlight.length === 0 ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: '#94A3B8' }}>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: 500 }}>No results found for "{searchQuery}"</p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '12px' }}>Try searching by order number, retailer name, or SKU code</p>
                </div>
              ) : (
                filteredSpotlight.map((rec, idx) => {
                  const isSelected = idx === selectedSpotlightIdx;
                  return (
                    <div
                      key={rec.id}
                      onClick={() => handleSpotlightSelect(rec)}
                      onMouseEnter={() => setSelectedSpotlightIdx(idx)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        backgroundColor: isSelected ? '#F0FDF4' : 'transparent',
                        borderLeft: isSelected ? '3px solid #059669' : '3px solid transparent',
                        transition: 'all 0.1s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor:
                              rec.category === 'Orders'
                                ? '#FEF3C7'
                                : rec.category === 'Invoices'
                                ? '#EDE9FE'
                                : rec.category === 'Retailers'
                                ? '#DCFCE7'
                                : rec.category === 'Products'
                                ? '#E0F2FE'
                                : rec.category === 'Fleet'
                                ? '#FCE7F3'
                                : '#F1F5F9',
                            color:
                              rec.category === 'Orders'
                                ? '#B45309'
                                : rec.category === 'Invoices'
                                ? '#6D28D9'
                                : rec.category === 'Retailers'
                                ? '#15803D'
                                : rec.category === 'Products'
                                ? '#0369A1'
                                : rec.category === 'Fleet'
                                ? '#BE185D'
                                : '#475569',
                            flexShrink: 0,
                          }}
                        >
                          {rec.category === 'Orders' && <ClipboardList size={16} />}
                          {rec.category === 'Invoices' && <FileText size={16} />}
                          {rec.category === 'Retailers' && <Store size={16} />}
                          {rec.category === 'Products' && <Package size={16} />}
                          {rec.category === 'Fleet' && <Truck size={16} />}
                          {rec.category === 'Navigation' && <ArrowRight size={16} />}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>{rec.title}</span>
                            {rec.badge && (
                              <span
                                style={{
                                  fontSize: '10px',
                                  fontWeight: 700,
                                  backgroundColor: '#E2E8F0',
                                  color: '#334155',
                                  padding: '1px 5px',
                                  borderRadius: '4px',
                                }}
                              >
                                {rec.badge}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {rec.subtitle}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0, marginLeft: '8px' }}>
                        <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase' }}>
                          {rec.category}
                        </span>
                        {isSelected && <ArrowRight size={14} style={{ color: '#059669' }} />}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Spotlight Footer Keyboard Hints */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 16px',
                backgroundColor: '#F8FAFC',
                borderTop: '1px solid #E2E8F0',
                fontSize: '11px',
                color: '#64748B',
              }}
            >
              <div style={{ display: 'flex', gap: '12px' }}>
                <span>↑↓ to navigate</span>
                <span>↵ to select</span>
                <span>ESC to close</span>
              </div>
              <span style={{ fontWeight: 600, color: '#059669' }}>Scoping: {activeWarehouse.name}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
