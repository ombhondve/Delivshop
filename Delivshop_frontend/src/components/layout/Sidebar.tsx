import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Boxes,
  Truck,
  Store,
  Building2,
  Wallet,
  BarChart3,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Milk,
  LogOut,
  AlertTriangle,
  Radio,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigation, ErpModule, ActiveTab } from '../../context/NavigationContext';

export type { ActiveTab, ErpModule };

export interface SubNavItem {
  id: string;
  label: string;
  badge?: string;
}

export interface NavModuleConfig {
  id: ErpModule;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: 'warning' | 'danger' | 'success' | 'info';
  subItems?: SubNavItem[];
}

export interface NavGroup {
  title: string;
  modules: NavModuleConfig[];
}

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab, subTab?: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const { subTab } = useNavigation();

  // Track which accordion modules are currently expanded
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => ({
    orders: true,
    inventory: false,
    distribution: false,
    finance: false,
  }));

  // Auto-expand the active module accordion when it changes
  useEffect(() => {
    if (activeTab && !isCollapsed) {
      setExpandedModules((prev) => ({
        ...prev,
        [activeTab]: true,
      }));
    }
  }, [activeTab, isCollapsed]);

  const toggleAccordion = (moduleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const navGroups: NavGroup[] = [
    {
      title: 'GROUP 1: OVERVIEW',
      modules: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          icon: <LayoutDashboard size={18} />,
        },
      ],
    },
    {
      title: 'GROUP 2: COMMERCE & FULFILLMENT',
      modules: [
        {
          id: 'products',
          label: 'Products Hub',
          icon: <Package size={18} />,
          subItems: [
            { id: 'catalog', label: 'Products & Variants' },
            { id: 'taxonomy', label: 'Categories & Brands' },
            { id: 'pricing', label: 'Pricing Matrix' },
            { id: 'barcodes', label: 'Barcodes & Labels' },
          ],
        },
        {
          id: 'orders',
          label: 'Orders & Subscriptions',
          icon: <ClipboardList size={18} />,
          badge: '14',
          badgeColor: 'warning',
          subItems: [
            { id: 'list', label: 'Orders Ledger', badge: '14' },
            { id: 'create', label: 'Create Order' },
            { id: 'subscriptions', label: 'Standing Subscriptions' },
            { id: 'returns', label: 'Returns & RMA Hub' },
          ],
        },
        {
          id: 'inventory',
          label: 'Inventory & Stock',
          icon: <Boxes size={18} />,
          badge: '3 Low',
          badgeColor: 'danger',
          subItems: [
            { id: 'stock', label: 'Stock Master Grid', badge: '3' },
            { id: 'inward', label: 'Inward Dock & GRN' },
            { id: 'crates', label: 'Crate & Asset Ledger' },
            { id: 'transfers', label: 'Outward & Transfers' },
            { id: 'batches', label: 'Batch & Expiry Tracker' },
            { id: 'audit', label: 'Stock Audits' },
          ],
        },
        {
          id: 'distribution',
          label: 'Distribution & Fleet',
          icon: <Truck size={18} />,
          badge: '5 Active',
          badgeColor: 'success',
          subItems: [
            { id: 'dispatch', label: 'Dispatch & Run Builder' },
            { id: 'settlement', label: 'Driver Cash Settlement' },
            { id: 'tracking', label: 'Live GPS Tracking', badge: 'Live' },
            { id: 'fleet', label: 'Fleet & Driver Roster' },
            { id: 'routes', label: 'Route Corridors' },
            { id: 'pod', label: 'POD Archive' },
          ],
        },
      ],
    },
    {
      title: 'GROUP 3: ENTITIES & ACCOUNTS',
      modules: [
        {
          id: 'retailers',
          label: 'Retailers (360)',
          icon: <Store size={18} />,
          subItems: [
            { id: 'list', label: 'Retailer Master Directory' },
          ],
        },
        {
          id: 'suppliers',
          label: 'Suppliers & POs',
          icon: <Building2 size={18} />,
          subItems: [
            { id: 'list', label: 'Supplier Master Directory' },
            { id: 'orders', label: 'Purchase Orders (POs)' },
            { id: 'ledger', label: 'Supplier Payables Ledger' },
          ],
        },
        {
          id: 'finance',
          label: 'Finance & Cashier',
          icon: <Wallet size={18} />,
          badge: 'Alert',
          badgeColor: 'warning',
          subItems: [
            { id: 'overview', label: 'Executive Financial Cockpit' },
            { id: 'invoices', label: 'Invoices & Billing' },
            { id: 'payments', label: 'Payments Received' },
            { id: 'receivables', label: 'AR Aging Ledger' },
            { id: 'payables', label: 'AP Aging Ledger' },
            { id: 'cashier', label: 'Cashier Settlement Desk' },
            { id: 'adjustments', label: 'Expenses & Credit Notes' },
            { id: 'tax', label: 'Tax & GST Compliance' },
          ],
        },
      ],
    },
    {
      title: 'GROUP 4: GOVERNANCE & SETTINGS',
      modules: [
        {
          id: 'reports',
          label: 'Reports & BI',
          icon: <BarChart3 size={18} />,
          subItems: [
            { id: 'sales', label: 'Sales & Revenue BI' },
            { id: 'operations', label: 'Operations Velocity' },
            { id: 'pnl', label: 'Profit & Loss (P&L)' },
          ],
        },
        {
          id: 'employees',
          label: 'Staff & RBAC',
          icon: <Users size={18} />,
          subItems: [
            { id: 'list', label: 'Staff Directory' },
            { id: 'roles', label: 'Roles & Access Matrix' },
          ],
        },
        {
          id: 'settings',
          label: 'Settings & Audit',
          icon: <Settings size={18} />,
          subItems: [
            { id: 'facilities', label: 'Company Profile & Hubs' },
            { id: 'rules', label: 'Automation & Business Rules' },
            { id: 'integrations', label: 'Integrations & Webhooks' },
            { id: 'audit', label: 'Security & Audit Trail' },
          ],
        },
      ],
    },
  ];

  const handleModuleClick = (mod: NavModuleConfig) => {
    // If has subItems and not expanded, expand it
    if (mod.subItems && mod.subItems.length > 0) {
      if (!expandedModules[mod.id]) {
        setExpandedModules((prev) => ({ ...prev, [mod.id]: true }));
      }
      // If clicking module directly, select default first sub-item or module root
      const defaultSub = mod.subItems[0]?.id;
      onSelectTab(mod.id, defaultSub);
    } else {
      onSelectTab(mod.id);
    }

    if (isMobileOpen) {
      onCloseMobile();
    }
  };

  const handleSubItemClick = (modId: ErpModule, subItemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectTab(modId, subItemId);
    if (isMobileOpen) {
      onCloseMobile();
    }
  };

  const renderBadge = (badge?: string, color: string = 'info') => {
    if (!badge) return null;
    let bg = 'rgba(255, 255, 255, 0.2)';
    let text = '#FFFFFF';
    if (color === 'warning') {
      bg = '#F59E0B';
      text = '#78350F';
    } else if (color === 'danger') {
      bg = '#EF4444';
      text = '#FFFFFF';
    } else if (color === 'success') {
      bg = '#10B981';
      text = '#064E3B';
    }

    return (
      <span
        style={{
          fontSize: '10px',
          fontWeight: 700,
          backgroundColor: bg,
          color: text,
          padding: '2px 6px',
          borderRadius: '9999px',
          letterSpacing: '0.02em',
          lineHeight: 1,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
        }}
      >
        {badge === 'Live' && <Radio size={10} className="animate-pulse" />}
        {badge}
      </span>
    );
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          className="sidebar-mobile-backdrop"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
        />
      )}

      <aside
        className={`app-sidebar ${isCollapsed ? 'is-collapsed' : ''} ${
          isMobileOpen ? 'is-mobile-open' : ''
        }`}
        style={{ width: isCollapsed ? '68px' : '260px' }}
      >
        {/* Brand Header */}
        <div className="sidebar-brand-container">
          <div className="sidebar-brand">
            <div className="brand-logo-icon" style={{ cursor: 'pointer' }} onClick={() => onSelectTab('dashboard')}>
              <Milk size={20} className="text-white" />
            </div>
            {!isCollapsed && (
              <div className="brand-text-block" style={{ cursor: 'pointer' }} onClick={() => onSelectTab('dashboard')}>
                <span className="brand-name">DELIVSHOP</span>
                <span className="brand-tagline">ENTERPRISE ERP</span>
              </div>
            )}
          </div>

          {/* Mobile Close Button */}
          <button
            type="button"
            className="sidebar-mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation List */}
        <div className="sidebar-nav-wrapper" style={{ padding: '12px 8px' }}>
          <nav className="sidebar-nav" style={{ gap: '6px' }}>
            {navGroups.map((group, groupIdx) => (
              <div key={group.title} style={{ marginBottom: groupIdx !== navGroups.length - 1 ? '10px' : 0 }}>
                {!isCollapsed && (
                  <div
                    className="nav-section-title"
                    style={{
                      fontSize: '9.5px',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: 'rgba(255, 255, 255, 0.4)',
                      padding: '4px 10px 4px 10px',
                      textTransform: 'uppercase',
                    }}
                  >
                    {group.title}
                  </div>
                )}

                {group.modules.map((mod) => {
                  const isActive = activeTab === mod.id;
                  const isExpanded = !!expandedModules[mod.id] && !isCollapsed;
                  const hasSubItems = mod.subItems && mod.subItems.length > 0;

                  return (
                    <div key={mod.id} style={{ marginBottom: '2px' }}>
                      <button
                        type="button"
                        className={`nav-item ${isActive ? 'active' : ''}`}
                        onClick={() => handleModuleClick(mod)}
                        title={isCollapsed ? `${mod.label}${mod.badge ? ` (${mod.badge})` : ''}` : undefined}
                        style={{
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          padding: isCollapsed ? '10px 0' : '9px 12px',
                          justifyContent: isCollapsed ? 'center' : 'flex-start',
                          borderRadius: '8px',
                          width: '100%',
                        }}
                      >
                        <span className="nav-icon-container" style={{ color: isActive ? '#FFFFFF' : '#94A3B8' }}>
                          {mod.icon}
                        </span>

                        {!isCollapsed && (
                          <>
                            <span className="nav-label" style={{ fontSize: '13px', fontWeight: isActive ? 600 : 500, marginLeft: '10px' }}>
                              {mod.label}
                            </span>

                            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {renderBadge(mod.badge, mod.badgeColor)}
                              {hasSubItems && (
                                <span
                                  onClick={(e) => toggleAccordion(mod.id, e)}
                                  style={{
                                    display: 'inline-flex',
                                    padding: '2px',
                                    borderRadius: '4px',
                                    color: 'rgba(255, 255, 255, 0.6)',
                                    cursor: 'pointer',
                                  }}
                                  title={isExpanded ? 'Collapse section' : 'Expand section'}
                                >
                                  <ChevronDown
                                    size={14}
                                    style={{
                                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                      transition: 'transform 0.2s ease',
                                    }}
                                  />
                                </span>
                              )}
                            </div>
                          </>
                        )}

                        {/* Collapsed dot alert badge */}
                        {isCollapsed && mod.badge && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '6px',
                              right: '12px',
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: mod.badgeColor === 'danger' ? '#EF4444' : '#F59E0B',
                              boxShadow: '0 0 0 2px var(--color-sidebar)',
                            }}
                          />
                        )}
                      </button>

                      {/* Accordion Sub-navigation Items */}
                      {!isCollapsed && hasSubItems && isExpanded && (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            paddingLeft: '32px',
                            paddingRight: '6px',
                            marginTop: '2px',
                            marginBottom: '6px',
                            borderLeft: '1.5px solid rgba(255, 255, 255, 0.12)',
                            marginLeft: '20px',
                          }}
                        >
                          {mod.subItems!.map((item) => {
                            const isSubActive =
                              isActive && (subTab === item.id || (!subTab && mod.subItems![0].id === item.id));

                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={(e) => handleSubItemClick(mod.id, item.id, e)}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  padding: '5px 8px',
                                  borderRadius: '6px',
                                  fontSize: '12px',
                                  color: isSubActive ? '#34D399' : 'rgba(255, 255, 255, 0.75)',
                                  backgroundColor: isSubActive ? 'rgba(52, 211, 153, 0.12)' : 'transparent',
                                  fontWeight: isSubActive ? 600 : 400,
                                  border: 'none',
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                  transition: 'all 0.15s ease',
                                  width: '100%',
                                }}
                                onMouseEnter={(e) => {
                                  if (!isSubActive) {
                                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                                    e.currentTarget.style.color = '#FFFFFF';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (!isSubActive) {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.75)';
                                  }
                                }}
                              >
                                <span>{item.label}</span>
                                {item.badge && (
                                  <span
                                    style={{
                                      fontSize: '9.5px',
                                      fontWeight: 700,
                                      padding: '1px 5px',
                                      borderRadius: '999px',
                                      backgroundColor: 'rgba(255, 255, 255, 0.15)',
                                      color: '#E2E8F0',
                                    }}
                                  >
                                    {item.badge}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Desktop Mini-Dock Collapse Toggle */}
        <div className="sidebar-collapse-container" style={{ padding: '8px' }}>
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand navigation dock' : 'Collapse into mini dock'}
            title={isCollapsed ? 'Expand navigation dock' : 'Collapse into mini dock'}
            style={{
              padding: '7px 10px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isCollapsed ? 'center' : 'flex-start',
              gap: '8px',
              width: '100%',
            }}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!isCollapsed && <span style={{ fontSize: '11.5px', fontWeight: 600 }}>Collapse Mini Dock</span>}
          </button>
        </div>

        {/* User Mini Profile Footer */}
        {user && (
          <div
            className="sidebar-user-footer"
            style={{
              padding: isCollapsed ? '12px 6px' : '12px 14px',
              justifyContent: isCollapsed ? 'center' : 'flex-start',
            }}
          >
            <div className="user-avatar-circle" title={user.name}>
              {user.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </div>
            {!isCollapsed && (
              <div className="user-info-text">
                <span className="user-display-name">{user.name}</span>
                <span className="user-role-label">{user.role || 'Super Admin'}</span>
              </div>
            )}
            {!isCollapsed && (
              <button
                type="button"
                className="user-logout-quick-btn"
                onClick={() => logout()}
                title="Sign out of portal"
                aria-label="Sign out"
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        )}
      </aside>
    </>
  );
};
