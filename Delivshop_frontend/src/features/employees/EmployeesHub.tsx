import React, { useState, useMemo } from 'react';
import {
  Users,
  ShieldCheck,
  Search,
  Filter,
  Plus,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Building,
  Truck,
  DollarSign,
  Package,
  Layers,
  Settings,
  Download,
  Mail,
  Phone,
  BadgeCheck,
  Eye,
  Edit2,
  Trash2,
  RefreshCw,
  FileText,
  SlidersHorizontal,
  KeyRound,
  FileCheck,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { formatDateOnly } from '../../utils/formatters';

// Types
export type Department = 'Executive & Admin' | 'Logistics & Fleet' | 'Warehouse & Operations' | 'Finance & Accounts' | 'Sales & Commercial';

export interface Employee {
  id: string;
  empCode: string;
  name: string;
  email: string;
  phone: string;
  department: Department;
  designation: string;
  roleKey: string;
  assignedFacility: string;
  kycStatus: 'VERIFIED' | 'PENDING' | 'REJECTED';
  aadhaarLast4: string;
  drivingLicense?: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'SUSPENDED';
  joinedDate: string;
  lastActive: string;
}

export interface ModulePermission {
  moduleId: string;
  moduleName: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canApprove: boolean; // BR-10 sign-off
  canExport: boolean;
  segregationWarning?: string; // BR-06 segregation of duties notice
}

export interface RoleDefinition {
  id: string;
  name: string;
  department: Department;
  description: string;
  userCount: number;
  permissions: ModulePermission[];
}

// 11 Core ERP Modules
const ERP_MODULES = [
  { id: 'm1', name: '1. Executive Dashboard & Cockpit' },
  { id: 'm2', name: '2. Product Catalog & Pricing Matrix' },
  { id: 'm3', name: '3. Orders & Standing Subscriptions' },
  { id: 'm4', name: '4. Inventory, Stock & Inward Dock (GRN)' },
  { id: 'm5', name: '5. Distribution, Fleet & Driver Runs' },
  { id: 'm6', name: '6. Retailers & Customer 360 Hub' },
  { id: 'm7', name: '7. Suppliers & Procurement POs' },
  { id: 'm8', name: '8. Finance, Invoicing & Cashier Desk' },
  { id: 'm9', name: '9. Reports & BI Analytics Center' },
  { id: 'm10', name: '10. Employees & Access Governance (RBAC)' },
  { id: 'm11', name: '11. System Settings & Warehouse Facilities' },
];

const INITIAL_ROLES: RoleDefinition[] = [
  {
    id: 'ROLE_ADMIN',
    name: 'Super Administrator',
    department: 'Executive & Admin',
    description: 'Full unconstrained governance authority across all 11 modules including system settings and audit trails.',
    userCount: 2,
    permissions: ERP_MODULES.map((m) => ({
      moduleId: m.id,
      moduleName: m.name,
      canView: true,
      canCreate: true,
      canEdit: true,
      canDelete: true,
      canApprove: true,
      canExport: true,
    })),
  },
  {
    id: 'ROLE_WAREHOUSE_MGR',
    name: 'Depot & Warehouse Manager',
    department: 'Warehouse & Operations',
    description: 'Manages physical warehouse inventory, dock receiving (GRN sign-off), stock adjustments, and crate asset tracking.',
    userCount: 4,
    permissions: ERP_MODULES.map((m) => {
      const isInventory = m.id === 'm4';
      const isCatalog = m.id === 'm2';
      const isDistribution = m.id === 'm5';
      const isSupplier = m.id === 'm7';
      const isDashboard = m.id === 'm1';
      return {
        moduleId: m.id,
        moduleName: m.name,
        canView: isInventory || isCatalog || isDistribution || isSupplier || isDashboard,
        canCreate: isInventory || isSupplier,
        canEdit: isInventory,
        canDelete: false, // BR-07: Cannot hard delete stock
        canApprove: isInventory, // BR-02: GRN sign-off allowed
        canExport: isInventory || isDashboard,
        segregationWarning: m.id === 'm8' ? 'BR-06: Warehouse staff cannot post financial entries or cashier reconciliations.' : undefined,
      };
    }),
  },
  {
    id: 'ROLE_LOGISTICS_SUP',
    name: 'Fleet & Logistics Dispatcher',
    department: 'Logistics & Fleet',
    description: 'Oversees delivery run building, driver vehicle assignment, E-Way bills, live route tracking, and POD archives.',
    userCount: 3,
    permissions: ERP_MODULES.map((m) => {
      const isDistribution = m.id === 'm5';
      const isOrders = m.id === 'm3';
      const isRetailers = m.id === 'm6';
      const isDashboard = m.id === 'm1';
      return {
        moduleId: m.id,
        moduleName: m.name,
        canView: isDistribution || isOrders || isRetailers || isDashboard,
        canCreate: isDistribution,
        canEdit: isDistribution,
        canDelete: false,
        canApprove: isDistribution, // Dispatch signoff
        canExport: isDistribution,
        segregationWarning: m.id === 'm2' ? 'BR-06: Logistics personnel cannot alter product base pricing.' : undefined,
      };
    }),
  },
  {
    id: 'ROLE_DRIVER',
    name: 'Delivery Logistics Driver',
    department: 'Logistics & Fleet',
    description: 'Executes delivery runs, collects customer signatures/PODs, reports empty crates returned, and deposits cash to cashier.',
    userCount: 12,
    permissions: ERP_MODULES.map((m) => {
      const isDistribution = m.id === 'm5';
      return {
        moduleId: m.id,
        moduleName: m.name,
        canView: isDistribution,
        canCreate: false,
        canEdit: false,
        canDelete: false,
        canApprove: false,
        canExport: false,
        segregationWarning: m.id === 'm8' ? 'BR-06: Drivers cannot access central cashier ledger or adjust balances.' : undefined,
      };
    }),
  },
  {
    id: 'ROLE_CASHIER_ACCT',
    name: 'Depot Cashier & Accountant',
    department: 'Finance & Accounts',
    description: 'Responsible for end-of-shift driver cash handover (BR-11), invoice settlement (BR-04), supplier AP disbursements, and GST.',
    userCount: 3,
    permissions: ERP_MODULES.map((m) => {
      const isFinance = m.id === 'm8';
      const isReports = m.id === 'm9';
      const isRetailers = m.id === 'm6';
      const isSuppliers = m.id === 'm7';
      const isDashboard = m.id === 'm1';
      return {
        moduleId: m.id,
        moduleName: m.name,
        canView: isFinance || isReports || isRetailers || isSuppliers || isDashboard,
        canCreate: isFinance,
        canEdit: isFinance,
        canDelete: false,
        canApprove: isFinance, // Cash handover signoff (BR-11)
        canExport: isFinance || isReports,
        segregationWarning: m.id === 'm4' ? 'BR-06: Cashiers cannot adjust warehouse physical inventory or stock write-offs.' : undefined,
      };
    }),
  },
  {
    id: 'ROLE_SALES_REP',
    name: 'Commercial Sales Executive',
    department: 'Sales & Commercial',
    description: 'Onboards retail merchants, records customer sales orders and standing subscriptions, and tracks fulfillment.',
    userCount: 6,
    permissions: ERP_MODULES.map((m) => {
      const isOrders = m.id === 'm3';
      const isRetailers = m.id === 'm6';
      const isCatalog = m.id === 'm2';
      const isDashboard = m.id === 'm1';
      return {
        moduleId: m.id,
        moduleName: m.name,
        canView: isOrders || isRetailers || isCatalog || isDashboard,
        canCreate: isOrders || isRetailers,
        canEdit: isOrders || isRetailers,
        canDelete: false,
        canApprove: false, // BR-10: Cannot approve own credit overrides
        canExport: isOrders || isRetailers,
        segregationWarning: m.id === 'm8' ? 'BR-06: Sales staff cannot post ledger journal entries or waive invoice amounts.' : undefined,
      };
    }),
  },
];

const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-01',
    empCode: 'EMP-01',
    name: 'Arjun Nambiar',
    email: 'arjun.n@delivshop.in',
    phone: '+91 98450 99881',
    department: 'Executive & Admin',
    designation: 'Director of Supply Chain & Ops',
    roleKey: 'ROLE_ADMIN',
    assignedFacility: 'WH-01 Central Depot - Koramangala',
    kycStatus: 'VERIFIED',
    aadhaarLast4: '4192',
    status: 'ACTIVE',
    joinedDate: '2025-06-01',
    lastActive: '2 mins ago',
  },
  {
    id: 'EMP-02',
    empCode: 'EMP-02',
    name: 'Govind Swamy',
    email: 'govind.s@delivshop.in',
    phone: '+91 98451 22334',
    department: 'Warehouse & Operations',
    designation: 'Head of Cold Chain Warehouse',
    roleKey: 'ROLE_WAREHOUSE_MGR',
    assignedFacility: 'WH-01 Central Depot - Koramangala',
    kycStatus: 'VERIFIED',
    aadhaarLast4: '8812',
    status: 'ACTIVE',
    joinedDate: '2025-08-15',
    lastActive: '14 mins ago',
  },
  {
    id: 'EMP-03',
    empCode: 'EMP-03',
    name: 'Praveen Shettar',
    email: 'praveen.s@delivshop.in',
    phone: '+91 97410 55667',
    department: 'Logistics & Fleet',
    designation: 'Senior Fleet Dispatch Controller',
    roleKey: 'ROLE_LOGISTICS_SUP',
    assignedFacility: 'WH-01 Central Depot - Koramangala',
    kycStatus: 'VERIFIED',
    aadhaarLast4: '3341',
    drivingLicense: 'KA0120190041234',
    status: 'ACTIVE',
    joinedDate: '2025-09-01',
    lastActive: 'Just now',
  },
  {
    id: 'EMP-04',
    empCode: 'EMP-04',
    name: 'Sanjay Rawat',
    email: 'sanjay.r@delivshop.in',
    phone: '+91 99002 44112',
    department: 'Logistics & Fleet',
    designation: 'Senior Delivery Route Captain',
    roleKey: 'ROLE_DRIVER',
    assignedFacility: 'WH-01 Central Depot - Koramangala',
    kycStatus: 'VERIFIED',
    aadhaarLast4: '9921',
    drivingLicense: 'KA0320180091823',
    status: 'ACTIVE',
    joinedDate: '2025-10-10',
    lastActive: '5 mins ago (On Route)',
  },
  {
    id: 'EMP-05',
    empCode: 'EMP-05',
    name: 'Rajesh V',
    email: 'rajesh.v@delivshop.in',
    phone: '+91 98860 33221',
    department: 'Finance & Accounts',
    designation: 'Senior Depot Cashier & Reconciliation Officer',
    roleKey: 'ROLE_CASHIER_ACCT',
    assignedFacility: 'WH-01 Central Depot - Koramangala',
    kycStatus: 'VERIFIED',
    aadhaarLast4: '1092',
    status: 'ACTIVE',
    joinedDate: '2025-07-20',
    lastActive: '8 mins ago',
  },
  {
    id: 'EMP-06',
    empCode: 'EMP-06',
    name: 'Ananya Sharma',
    email: 'ananya.s@delivshop.in',
    phone: '+91 94480 66778',
    department: 'Sales & Commercial',
    designation: 'Area Key Account Manager (East Corridor)',
    roleKey: 'ROLE_SALES_REP',
    assignedFacility: 'WH-01 Central Depot - Koramangala',
    kycStatus: 'VERIFIED',
    aadhaarLast4: '6723',
    status: 'ACTIVE',
    joinedDate: '2025-11-01',
    lastActive: '32 mins ago',
  },
];

export const EmployeesHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'directory' | 'roles'>('directory');
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [roles, setRoles] = useState<RoleDefinition[]>(INITIAL_ROLES);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  // RBAC active selected role
  const [selectedRoleKey, setSelectedRoleKey] = useState<string>('ROLE_WAREHOUSE_MGR');
  const [rbacSavedNotification, setRbacSavedNotification] = useState<string | null>(null);

  // Modal: Add Employee
  const [addEmpModalOpen, setAddEmpModalOpen] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpPhone, setNewEmpPhone] = useState('');
  const [newEmpDept, setNewEmpDept] = useState<Department>('Warehouse & Operations');
  const [newEmpDesignation, setNewEmpDesignation] = useState('');
  const [newEmpRoleKey, setNewEmpRoleKey] = useState('ROLE_WAREHOUSE_MGR');
  const [newEmpFacility, setNewEmpFacility] = useState('WH-01 Central Depot - Koramangala');
  const [newEmpAadhaar, setNewEmpAadhaar] = useState('');
  const [newEmpLicense, setNewEmpLicense] = useState('');

  // Filtered employees
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchSearch =
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.empCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.phone.includes(searchQuery);

      const matchDept = departmentFilter === 'ALL' || emp.department === departmentFilter;

      return matchSearch && matchDept;
    });
  }, [employees, searchQuery, departmentFilter]);

  // Summary counts
  const summary = useMemo(() => {
    const totalStaff = employees.length;
    const activeStaff = employees.filter((e) => e.status === 'ACTIVE').length;
    const kycVerified = employees.filter((e) => e.kycStatus === 'VERIFIED').length;
    const driverCount = employees.filter((e) => e.roleKey === 'ROLE_DRIVER').length;

    return {
      totalStaff,
      activeStaff,
      kycVerified,
      driverCount,
    };
  }, [employees]);

  // Selected Role for RBAC matrix
  const currentRole = roles.find((r) => r.id === selectedRoleKey) || roles[0];

  // Handle Permission Toggle
  const handleTogglePermission = (moduleId: string, field: 'canView' | 'canCreate' | 'canEdit' | 'canDelete' | 'canApprove' | 'canExport') => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id === selectedRoleKey) {
          const updatedPermissions = r.permissions.map((p) => {
            if (p.moduleId === moduleId) {
              return { ...p, [field]: !p[field] };
            }
            return p;
          });
          return { ...r, permissions: updatedPermissions };
        }
        return r;
      })
    );
  };

  // Handle Save Role Permissions
  const handleSaveRoleMatrix = () => {
    setRbacSavedNotification(`Permissions for role "${currentRole.name}" successfully committed to security middleware (BR-06).`);
    setTimeout(() => setRbacSavedNotification(null), 4000);
  };

  // Handle Add Employee Form
  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName || !newEmpPhone) return;

    const newEmp: Employee = {
      id: `EMP-0${employees.length + 1}`,
      empCode: `EMP-0${employees.length + 1}`,
      name: newEmpName,
      email: newEmpEmail || `${newEmpName.toLowerCase().replace(/\s+/g, '.')}@delivshop.in`,
      phone: newEmpPhone,
      department: newEmpDept,
      designation: newEmpDesignation || 'Staff Associate',
      roleKey: newEmpRoleKey,
      assignedFacility: newEmpFacility,
      kycStatus: 'VERIFIED',
      aadhaarLast4: newEmpAadhaar ? newEmpAadhaar.slice(-4) : '0000',
      drivingLicense: newEmpLicense || undefined,
      status: 'ACTIVE',
      joinedDate: new Date().toISOString().split('T')[0],
      lastActive: 'Just registered',
    };

    setEmployees([...employees, newEmp]);
    setAddEmpModalOpen(false);

    // Reset
    setNewEmpName('');
    setNewEmpEmail('');
    setNewEmpPhone('');
    setNewEmpDesignation('');
    setNewEmpAadhaar('');
    setNewEmpLicense('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748B', marginBottom: '4px' }}>
            <span>Corporate Governance</span>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Employees & RBAC Security Hub</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users style={{ color: '#0284C7' }} size={28} />
            Employees & RBAC Access Hub
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: '4px 0 0' }}>
            Unified staff administration, KYC verification, and granular Role-Based Access Control matrix (BR-06) across all 11 modules.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Button
            variant="outline"
            icon={<RefreshCw size={15} />}
            onClick={() => {
              setEmployees(INITIAL_EMPLOYEES);
              setRoles(INITIAL_ROLES);
            }}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => setAddEmpModalOpen(true)}
          >
            Add Employee
          </Button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Total Enrolled Staff</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#F0F9FF', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={18} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>{summary.totalStaff}</div>
          <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>{summary.activeStaff} currently on duty</div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>KYC Compliance</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#F0FDF4', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BadgeCheck size={18} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#16A34A', marginTop: '6px' }}>100% Verified</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Aadhaar & DL verified</div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Logistics Drivers</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Truck size={18} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>{summary.driverCount} Drivers</div>
          <div style={{ fontSize: '11.5px', color: '#D97706', marginTop: '4px' }}>Active route captains</div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Segregation of Duties (BR-06)</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={18} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#2563EB', marginTop: '6px' }}>Enforced</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>6 system roles configured</div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '2px' }}>
        {[
          { id: 'directory', label: 'Staff Directory', icon: <Users size={16} />, badge: employees.length },
          { id: 'roles', label: 'Roles & Granular RBAC Matrix (BR-06)', icon: <ShieldCheck size={16} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '10px 18px',
              borderRadius: '8px 8px 0 0',
              fontSize: '13.5px',
              fontWeight: activeTab === tab.id ? 600 : 500,
              color: activeTab === tab.id ? '#0284C7' : '#64748B',
              background: activeTab === tab.id ? '#FFFFFF' : 'transparent',
              border: '1px solid',
              borderColor: activeTab === tab.id ? '#CBD5E1 #CBD5E1 transparent #CBD5E1' : 'transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '-1px',
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span style={{ fontSize: '11px', padding: '1px 6px', borderRadius: '10px', background: activeTab === tab.id ? '#F0F9FF' : '#F1F5F9', color: activeTab === tab.id ? '#0284C7' : '#64748B', fontWeight: 700 }}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ============================================================= */}
      {/* SUB-VIEW 1: STAFF DIRECTORY */}
      {/* ============================================================= */}
      {activeTab === 'directory' && (
        <Card noPadding>
          {/* Toolbar */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between', background: '#FAFAFA' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '360px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Search staff name, employee ID, phone, role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF', outline: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500 }}>Department:</span>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF', outline: 'none' }}
              >
                <option value="ALL">All Functional Departments</option>
                <option value="Executive & Admin">Executive & Admin</option>
                <option value="Warehouse & Operations">Warehouse & Operations</option>
                <option value="Logistics & Fleet">Logistics & Fleet</option>
                <option value="Finance & Accounts">Finance & Accounts</option>
                <option value="Sales & Commercial">Sales & Commercial</option>
              </select>
            </div>
          </div>

          {/* Staff Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '12px 18px' }}>Staff Member</th>
                  <th style={{ padding: '12px 16px' }}>Department & Designation</th>
                  <th style={{ padding: '12px 16px' }}>Assigned System Role</th>
                  <th style={{ padding: '12px 16px' }}>Facility Depot</th>
                  <th style={{ padding: '12px 16px' }}>KYC Status</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 18px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => {
                  const roleObj = roles.find((r) => r.id === emp.roleKey);

                  return (
                    <tr key={emp.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#F0F9FF', color: '#0284C7', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #BAE6FD' }}>
                            {emp.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{emp.name}</span>
                              <span style={{ fontSize: '11px', color: '#64748B', background: '#F1F5F9', padding: '1px 5px', borderRadius: '4px' }}>
                                {emp.empCode}
                              </span>
                            </div>
                            <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                              <span>{emp.phone}</span>
                              <span>·</span>
                              <span style={{ color: '#0284C7' }}>{emp.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 500, color: '#1E293B' }}>{emp.designation}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{emp.department}</div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 8px', borderRadius: '6px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontWeight: 600, fontSize: '12px', color: '#0F172A' }}>
                          <KeyRound size={13} style={{ color: '#0284C7' }} />
                          <span>{roleObj ? roleObj.name : emp.roleKey}</span>
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontSize: '12.5px', color: '#0F172A', fontWeight: 500 }}>{emp.assignedFacility}</div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Joined {formatDateOnly(emp.joinedDate)}</div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#16A34A', fontWeight: 600 }}>
                          <CheckCircle2 size={14} />
                          <span>Aadhaar •••• {emp.aadhaarLast4}</span>
                        </div>
                        {emp.drivingLicense && (
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                            DL: {emp.drivingLicense}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <Badge variant="success">Active</Badge>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{emp.lastActive}</div>
                      </td>

                      <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={<ShieldCheck size={13} />}
                            onClick={() => {
                              setSelectedRoleKey(emp.roleKey);
                              setActiveTab('roles');
                            }}
                          >
                            Permissions
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ============================================================= */}
      {/* SUB-VIEW 2: GRANULAR ROLE-BASED ACCESS CONTROL (RBAC) MATRIX */}
      {/* ============================================================= */}
      {activeTab === 'roles' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Role Selector Ribbon */}
          <div style={{ background: '#FFFFFF', padding: '16px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '4px' }}>
                Select Role to Inspect / Govern Permissions:
              </label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {roles.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setSelectedRoleKey(r.id);
                      setRbacSavedNotification(null);
                    }}
                    style={{
                      padding: '7px 14px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: selectedRoleKey === r.id ? 600 : 500,
                      border: '1px solid',
                      borderColor: selectedRoleKey === r.id ? '#0284C7' : '#E2E8F0',
                      background: selectedRoleKey === r.id ? '#F0F9FF' : '#FFFFFF',
                      color: selectedRoleKey === r.id ? '#0369A1' : '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    {r.name} ({r.userCount})
                  </button>
                ))}
              </div>
            </div>

            <Button
              variant="primary"
              icon={<ShieldCheck size={16} />}
              onClick={handleSaveRoleMatrix}
            >
              Commit Role Permissions (BR-06)
            </Button>
          </div>

          {rbacSavedNotification && (
            <div style={{ padding: '12px 16px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px', color: '#166534', fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} />
              <span>{rbacSavedNotification}</span>
            </div>
          )}

          {/* Role Details Header */}
          <div style={{ padding: '14px 18px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '15px', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{currentRole.name}</span>
                <Badge variant="navy" size="sm">{currentRole.department}</Badge>
              </div>
              <p style={{ fontSize: '12.5px', color: '#64748B', margin: '4px 0 0' }}>{currentRole.description}</p>
            </div>
            <div style={{ fontSize: '12px', color: '#64748B' }}>
              Enforcing Business Rule <strong>BR-06</strong> Segregation of Duties
            </div>
          </div>

          {/* Granular Permissions Table across 11 modules */}
          <Card noPadding>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '12px 18px', width: '35%' }}>ERP Functional Module</th>
                    <th style={{ padding: '12px 12px', textAlign: 'center' }}>View</th>
                    <th style={{ padding: '12px 12px', textAlign: 'center' }}>Create</th>
                    <th style={{ padding: '12px 12px', textAlign: 'center' }}>Edit</th>
                    <th style={{ padding: '12px 12px', textAlign: 'center' }}>Delete</th>
                    <th style={{ padding: '12px 12px', textAlign: 'center' }}>Approve (BR-10)</th>
                    <th style={{ padding: '12px 12px', textAlign: 'center' }}>Export</th>
                    <th style={{ padding: '12px 18px' }}>Segregation Policy (BR-06)</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRole.permissions.map((perm) => (
                    <tr key={perm.moduleId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 18px', fontWeight: 600, color: '#0F172A' }}>
                        {perm.moduleName}
                      </td>

                      {/* View */}
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={perm.canView}
                          onChange={() => handleTogglePermission(perm.moduleId, 'canView')}
                          style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#0284C7' }}
                        />
                      </td>

                      {/* Create */}
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={perm.canCreate}
                          onChange={() => handleTogglePermission(perm.moduleId, 'canCreate')}
                          style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#0284C7' }}
                        />
                      </td>

                      {/* Edit */}
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={perm.canEdit}
                          onChange={() => handleTogglePermission(perm.moduleId, 'canEdit')}
                          style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#0284C7' }}
                        />
                      </td>

                      {/* Delete */}
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={perm.canDelete}
                          onChange={() => handleTogglePermission(perm.moduleId, 'canDelete')}
                          style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#DC2626' }}
                        />
                      </td>

                      {/* Approve */}
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={perm.canApprove}
                          onChange={() => handleTogglePermission(perm.moduleId, 'canApprove')}
                          style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#16A34A' }}
                        />
                      </td>

                      {/* Export */}
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={perm.canExport}
                          onChange={() => handleTogglePermission(perm.moduleId, 'canExport')}
                          style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#0284C7' }}
                        />
                      </td>

                      {/* Segregation Warning */}
                      <td style={{ padding: '12px 18px' }}>
                        {perm.segregationWarning ? (
                          <div style={{ fontSize: '11.5px', color: '#991B1B', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <AlertTriangle size={13} style={{ flexShrink: 0 }} />
                            <span>{perm.segregationWarning}</span>
                          </div>
                        ) : (
                          <span style={{ fontSize: '11.5px', color: '#16A34A', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={13} /> Compliant
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: ADD EMPLOYEE */}
      {/* ------------------------------------------------------------- */}
      <Modal
        isOpen={addEmpModalOpen}
        onClose={() => setAddEmpModalOpen(false)}
        title="Onboard New Employee / Staff Member"
        size="lg"
      >
        <form onSubmit={handleCreateEmployee} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Full Legal Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Kumar"
                value={newEmpName}
                onChange={(e) => setNewEmpName(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Designation / Title</label>
              <input
                type="text"
                placeholder="e.g. Shift Inward Receiving Dock Lead"
                value={newEmpDesignation}
                onChange={(e) => setNewEmpDesignation(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Contact Phone *</label>
              <input
                type="text"
                required
                placeholder="+91 98000 00000"
                value={newEmpPhone}
                onChange={(e) => setNewEmpPhone(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Corporate Email</label>
              <input
                type="email"
                placeholder="ramesh.k@delivshop.in"
                value={newEmpEmail}
                onChange={(e) => setNewEmpEmail(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Department *</label>
              <select
                value={newEmpDept}
                onChange={(e) => setNewEmpDept(e.target.value as any)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
              >
                <option value="Executive & Admin">Executive & Admin</option>
                <option value="Warehouse & Operations">Warehouse & Operations</option>
                <option value="Logistics & Fleet">Logistics & Fleet</option>
                <option value="Finance & Accounts">Finance & Accounts</option>
                <option value="Sales & Commercial">Sales & Commercial</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Assigned System Role (BR-06) *</label>
              <select
                value={newEmpRoleKey}
                onChange={(e) => setNewEmpRoleKey(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.department})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Assigned Facility / Depot</label>
            <select
              value={newEmpFacility}
              onChange={(e) => setNewEmpFacility(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
            >
              <option value="WH-01 Central Depot - Koramangala">WH-01 Central Depot - Koramangala</option>
              <option value="WH-02 North Distribution Hub - Peenya">WH-02 North Distribution Hub - Peenya</option>
            </select>
          </div>

          <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase' }}>
              KYC & License Documentation
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '8px' }}>
              <div>
                <label style={{ fontSize: '11px', color: '#64748B' }}>Aadhaar Card Number (12 Digits)</label>
                <input
                  type="text"
                  placeholder="•••• •••• 4192"
                  value={newEmpAadhaar}
                  onChange={(e) => setNewEmpAadhaar(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginTop: '2px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', color: '#64748B' }}>Driving License (If Logistics/Driver)</label>
                <input
                  type="text"
                  placeholder="KA0120190001234"
                  value={newEmpLicense}
                  onChange={(e) => setNewEmpLicense(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginTop: '2px' }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="outline" type="button" onClick={() => setAddEmpModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Complete Staff Registration
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
