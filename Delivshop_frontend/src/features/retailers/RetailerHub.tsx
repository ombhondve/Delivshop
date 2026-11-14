import React, { useState, useMemo } from 'react';
import {
  Store,
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldAlert,
  FileText,
  CreditCard,
  Package,
  Calendar,
  Layers,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  ExternalLink,
  Download,
  RefreshCw,
  Sliders,
  DollarSign,
  ChevronRight,
  Truck,
  Box,
  CornerDownRight,
  Receipt,
  FileCheck,
  Send,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Drawer } from '../../components/common/Drawer';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDateOnly } from '../../utils/formatters';

// Types for Retailer Hub
export interface DeliveryDock {
  id: string;
  name: string;
  instructions: string;
  isDefault: boolean;
}

export interface RetailerItem {
  id: string;
  code: string;
  tradeName: string;
  legalEntity: string;
  gstin: string;
  pan: string;
  contactPerson: string;
  phone: string;
  email: string;
  assignedRoute: string;
  corridor: string;
  address: string;
  city: string;
  pincode: string;
  latitude: number;
  longitude: number;
  unloadingWindow: string;
  creditLimit: number;
  outstandingBalance: number;
  crateBalance: number; // Returnable transport packaging (BR-12)
  status: 'ACTIVE' | 'CREDIT_HOLD' | 'INACTIVE';
  paymentTerms: string;
  tier: 'Tier 1 - Supermarket' | 'Tier 2 - Grocer' | 'Tier 3 - Kirana';
  docks: DeliveryDock[];
  createdAt: string;
}

export interface OrderHistoryItem {
  id: string;
  orderNumber: string;
  date: string;
  itemsCount: number;
  totalAmount: number;
  routeRun: string;
  deliveryStatus: 'DELIVERED' | 'DISPATCHED' | 'CONFIRMED' | 'CANCELLED';
  paymentStatus: 'PAID' | 'PARTIAL' | 'UNPAID';
}

export interface StandingSubscription {
  id: string;
  itemSku: string;
  itemName: string;
  dailyQty: number;
  unit: string;
  pricePerUnit: number;
  daysOfWeek: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun')[];
  status: 'ACTIVE' | 'PAUSED';
}

export interface UnpaidInvoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  agingDays: number;
  bucket: 'Current (0-15d)' | '16-30 Days' | '31-60 Days' | '60+ Days';
}

export interface StatementRow {
  id: string;
  date: string;
  refNumber: string;
  type: 'INVOICE' | 'PAYMENT' | 'CREDIT_NOTE';
  description: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

export interface CrateMovement {
  id: string;
  date: string;
  runNumber: string;
  driverName: string;
  cratesDelivered: number;
  cratesReturned: number;
  netChange: number;
  cumulativeBalance: number;
}

// Mock Initial Retailers Data
const INITIAL_RETAILERS: RetailerItem[] = [
  {
    id: 'RET-001',
    code: 'RET-001',
    tradeName: 'Green Mart Supermarket',
    legalEntity: 'Green Mart Retail Ventures LLP',
    gstin: '29ABCDE1234F1Z5',
    pan: 'ABCDE1234F',
    contactPerson: 'Suresh Kumar',
    phone: '+91 98450 11223',
    email: 'procurement@greenmart.in',
    assignedRoute: 'Route A-01: Indiranagar - Koramangala',
    corridor: 'East Corridor',
    address: '104, 100 Feet Road, HAL 2nd Stage, Indiranagar',
    city: 'Bengaluru',
    pincode: '560038',
    latitude: 12.9716,
    longitude: 77.6412,
    unloadingWindow: '06:00 AM - 09:30 AM',
    creditLimit: 150000,
    outstandingBalance: 112450,
    crateBalance: 24,
    status: 'ACTIVE',
    paymentTerms: 'Credit 15 Days',
    tier: 'Tier 1 - Supermarket',
    docks: [
      { id: 'DK-1', name: 'Rear Unloading Bay 1', instructions: 'Ramp access for small freight vans', isDefault: true },
      { id: 'DK-2', name: 'Front Glass Shutter', instructions: 'Only before 07:30 AM before market traffic', isDefault: false },
    ],
    createdAt: '2026-01-15',
  },
  {
    id: 'RET-002',
    code: 'RET-002',
    tradeName: 'Apex Groceries & Provisions',
    legalEntity: 'Apex Retailers Pvt Ltd',
    gstin: '29BBBBB4321A1Z2',
    pan: 'BBBBB4321A',
    contactPerson: 'Vikram Joshi',
    phone: '+91 97412 88990',
    email: 'apex.joshi@gmail.com',
    assignedRoute: 'Route B-02: Whitefield Tech Corridor',
    corridor: 'East Corridor',
    address: 'Plot 45, ITPL Main Road, Hope Farm Junction',
    city: 'Bengaluru',
    pincode: '560066',
    latitude: 12.9845,
    longitude: 77.7499,
    unloadingWindow: '05:30 AM - 08:30 AM',
    creditLimit: 80000,
    outstandingBalance: 78500,
    crateBalance: 18,
    status: 'CREDIT_HOLD',
    paymentTerms: 'Credit 7 Days',
    tier: 'Tier 2 - Grocer',
    docks: [
      { id: 'DK-3', name: 'Basement Goods Lift Door', instructions: 'Call security intercom at arrival', isDefault: true },
    ],
    createdAt: '2026-02-01',
  },
  {
    id: 'RET-003',
    code: 'RET-003',
    tradeName: 'Kaveri Fresh & Organics',
    legalEntity: 'Kaveri Enterprises',
    gstin: '29CCCC8877D1Z9',
    pan: 'CCCC8877D',
    contactPerson: 'Ramesh Gowda',
    phone: '+91 94481 33445',
    email: 'kaverifresh.blr@gmail.com',
    assignedRoute: 'Route C-03: Jayanagar - JP Nagar',
    corridor: 'South Corridor',
    address: '38, 9th Main Road, 4th Block, Jayanagar',
    city: 'Bengaluru',
    pincode: '560011',
    latitude: 12.9298,
    longitude: 77.5826,
    unloadingWindow: '07:00 AM - 10:00 AM',
    creditLimit: 120000,
    outstandingBalance: 34200,
    crateBalance: 12,
    status: 'ACTIVE',
    paymentTerms: 'Credit 30 Days',
    tier: 'Tier 2 - Grocer',
    docks: [
      { id: 'DK-4', name: 'Main Storefront', instructions: 'Side rolling shutter for dairy delivery', isDefault: true },
    ],
    createdAt: '2026-02-18',
  },
  {
    id: 'RET-004',
    code: 'RET-004',
    tradeName: 'Annapurna Daily Kirana',
    legalEntity: 'Annapurna Provisions Proprietorship',
    gstin: '29DDDDE5544C1Z1',
    pan: 'DDDDE5544C',
    contactPerson: 'Manoj Patel',
    phone: '+91 98860 77412',
    email: 'manoj.annapurna@yahoo.com',
    assignedRoute: 'Route D-04: Malleshwaram - Rajajinagar',
    corridor: 'North Corridor',
    address: '77, 8th Cross, Margosa Road, Malleshwaram',
    city: 'Bengaluru',
    pincode: '560003',
    latitude: 13.0035,
    longitude: 77.5714,
    unloadingWindow: '06:00 AM - 08:30 AM',
    creditLimit: 50000,
    outstandingBalance: 12800,
    crateBalance: 8,
    status: 'ACTIVE',
    paymentTerms: 'Credit 7 Days',
    tier: 'Tier 3 - Kirana',
    docks: [
      { id: 'DK-5', name: 'Front Entrance Shelf', instructions: 'Direct handover to shopkeeper Manoj', isDefault: true },
    ],
    createdAt: '2026-03-05',
  },
  {
    id: 'RET-005',
    code: 'RET-005',
    tradeName: 'Urban Pantry Hyper Retail',
    legalEntity: 'Urban Pantry Foodworks Pvt Ltd',
    gstin: '29EEEEE9988B1Z7',
    pan: 'EEEEE9988B',
    contactPerson: 'Priyanka Sen',
    phone: '+91 99001 55667',
    email: 'stores@urbanpantry.in',
    assignedRoute: 'Route A-01: Indiranagar - Koramangala',
    corridor: 'East Corridor',
    address: '5th Block Industrial Layout, Koramangala',
    city: 'Bengaluru',
    pincode: '560095',
    latitude: 12.9352,
    longitude: 77.6245,
    unloadingWindow: '06:30 AM - 10:00 AM',
    creditLimit: 250000,
    outstandingBalance: 215000,
    crateBalance: 32,
    status: 'ACTIVE',
    paymentTerms: 'Credit 30 Days',
    tier: 'Tier 1 - Supermarket',
    docks: [
      { id: 'DK-6', name: 'Dock 1 - Cold Chain Refrigerated Bay', instructions: 'Temperature check required before unload', isDefault: true },
      { id: 'DK-7', name: 'Dock 2 - Dry Goods Receiving', instructions: 'Pallet jack available on site', isDefault: false },
    ],
    createdAt: '2026-03-12',
  },
];

// Sample Data for Retailer 360 Drawer
const SAMPLE_ORDER_HISTORY: OrderHistoryItem[] = [
  { id: 'ORD-9021', orderNumber: 'SO-2026-9021', date: '2026-11-13', itemsCount: 14, totalAmount: 24500, routeRun: 'RUN-E-104', deliveryStatus: 'DELIVERED', paymentStatus: 'PAID' },
  { id: 'ORD-8944', orderNumber: 'SO-2026-8944', date: '2026-11-10', itemsCount: 18, totalAmount: 38200, routeRun: 'RUN-E-099', deliveryStatus: 'DELIVERED', paymentStatus: 'UNPAID' },
  { id: 'ORD-8812', orderNumber: 'SO-2026-8812', date: '2026-11-06', itemsCount: 12, totalAmount: 19800, routeRun: 'RUN-E-091', deliveryStatus: 'DELIVERED', paymentStatus: 'PAID' },
  { id: 'ORD-8701', orderNumber: 'SO-2026-8701', date: '2026-11-02', itemsCount: 22, totalAmount: 49750, routeRun: 'RUN-E-084', deliveryStatus: 'DELIVERED', paymentStatus: 'PARTIAL' },
];

const SAMPLE_SUBSCRIPTIONS: StandingSubscription[] = [
  { id: 'SUB-1', itemSku: 'SKU-MLK-001', itemName: 'Nandini Toned Milk 500ml Pouch', dailyQty: 60, unit: 'Pouches (5 Crates)', pricePerUnit: 24, daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], status: 'ACTIVE' },
  { id: 'SUB-2', itemSku: 'SKU-BRD-004', itemName: 'Artisan Whole Wheat Sandwich Bread', dailyQty: 25, unit: 'Loaves (2 Crates)', pricePerUnit: 42, daysOfWeek: ['Mon', 'Wed', 'Fri'], status: 'ACTIVE' },
  { id: 'SUB-3', itemSku: 'SKU-CURD-002', itemName: 'Farm Fresh Set Curd 400g Tub', dailyQty: 20, unit: 'Tubs (1 Crate)', pricePerUnit: 35, daysOfWeek: ['Tue', 'Thu', 'Sat'], status: 'ACTIVE' },
];

const SAMPLE_UNPAID_INVOICES: UnpaidInvoice[] = [
  { id: 'INV-1089', invoiceNumber: 'INV-2026-1089', invoiceDate: '2026-10-18', dueDate: '2026-11-02', totalAmount: 49750, paidAmount: 20000, balanceDue: 29750, agingDays: 27, bucket: '16-30 Days' },
  { id: 'INV-1142', invoiceNumber: 'INV-2026-1142', invoiceDate: '2026-10-31', dueDate: '2026-11-15', totalAmount: 38200, paidAmount: 0, balanceDue: 38200, agingDays: 14, bucket: 'Current (0-15d)' },
  { id: 'INV-1188', invoiceNumber: 'INV-2026-1188', invoiceDate: '2026-11-08', dueDate: '2026-11-23', totalAmount: 44500, paidAmount: 0, balanceDue: 44500, agingDays: 6, bucket: 'Current (0-15d)' },
];

const SAMPLE_LEDGER: StatementRow[] = [
  { id: 'LED-1', date: '2026-10-18', refNumber: 'INV-2026-1089', type: 'INVOICE', description: 'Tax Invoice for Daily Grocery Indent', debit: 49750, credit: 0, runningBalance: 49750 },
  { id: 'LED-2', date: '2026-10-25', refNumber: 'REC-2026-081', type: 'PAYMENT', description: 'Cheque Realization HDFC Bank #002341', debit: 0, credit: 20000, runningBalance: 29750 },
  { id: 'LED-3', date: '2026-10-28', refNumber: 'CN-2026-014', type: 'CREDIT_NOTE', description: 'Credit Note for damaged milk pouches (RMA-402)', debit: 0, credit: 1200, runningBalance: 28550 },
  { id: 'LED-4', date: '2026-10-31', refNumber: 'INV-2026-1142', type: 'INVOICE', description: 'Tax Invoice for Weekend Restock', debit: 38200, credit: 0, runningBalance: 66750 },
  { id: 'LED-5', date: '2026-11-08', refNumber: 'INV-2026-1188', type: 'INVOICE', description: 'Tax Invoice for FMCG Restock', debit: 44500, credit: 0, runningBalance: 111250 },
];

const SAMPLE_CRATE_MOVEMENTS: CrateMovement[] = [
  { id: 'CRT-1', date: '2026-11-13', runNumber: 'RUN-E-104', driverName: 'Sanjay Rawat', cratesDelivered: 12, cratesReturned: 8, netChange: 4, cumulativeBalance: 24 },
  { id: 'CRT-2', date: '2026-11-10', runNumber: 'RUN-E-099', driverName: 'Anand Kumar', cratesDelivered: 15, cratesReturned: 15, netChange: 0, cumulativeBalance: 20 },
  { id: 'CRT-3', date: '2026-11-06', runNumber: 'RUN-E-091', driverName: 'Sanjay Rawat', cratesDelivered: 10, cratesReturned: 6, netChange: 4, cumulativeBalance: 20 },
  { id: 'CRT-4', date: '2026-11-02', runNumber: 'RUN-E-084', driverName: 'Deepak V', cratesDelivered: 18, cratesReturned: 12, netChange: 6, cumulativeBalance: 16 },
];

export const RetailerHub: React.FC = () => {
  const [retailers, setRetailers] = useState<RetailerItem[]>(INITIAL_RETAILERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [corridorFilter, setCorridorFilter] = useState<string>('ALL');

  // Drawer state
  const [selectedRetailer, setSelectedRetailer] = useState<RetailerItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<string>('profile');

  // Temporary Credit Override State (BR-10)
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [overrideAmount, setOverrideAmount] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideDays, setOverrideDays] = useState('7');
  const [overrideSuccessNotice, setOverrideSuccessNotice] = useState<string | null>(null);

  // New Retailer Modal
  const [newRetailerModalOpen, setNewRetailerModalOpen] = useState(false);
  const [newTradeName, setNewTradeName] = useState('');
  const [newLegalEntity, setNewLegalEntity] = useState('');
  const [newGstin, setNewGstin] = useState('');
  const [newPan, setNewPan] = useState('');
  const [newContactPerson, setNewContactPerson] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('Bengaluru');
  const [newPincode, setNewPincode] = useState('560001');
  const [newRoute, setNewRoute] = useState('Route A-01: Indiranagar - Koramangala');
  const [newCorridor, setNewCorridor] = useState('East Corridor');
  const [newCreditLimit, setNewCreditLimit] = useState('100000');
  const [newPaymentTerms, setNewPaymentTerms] = useState('Credit 15 Days');
  const [newTier, setNewTier] = useState<'Tier 1 - Supermarket' | 'Tier 2 - Grocer' | 'Tier 3 - Kirana'>('Tier 2 - Grocer');
  const [newUnloadingWindow, setNewUnloadingWindow] = useState('06:00 AM - 09:00 AM');

  // Filtered Retailers
  const filteredRetailers = useMemo(() => {
    return retailers.filter((r) => {
      const matchesSearch =
        r.tradeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.legalEntity.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.phone.includes(searchQuery) ||
        r.gstin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.assignedRoute.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'CREDIT_ALERT'
          ? r.outstandingBalance / r.creditLimit >= 0.85 || r.status === 'CREDIT_HOLD'
          : r.status === statusFilter;

      const matchesCorridor = corridorFilter === 'ALL' || r.corridor === corridorFilter;

      return matchesSearch && matchesStatus && matchesCorridor;
    });
  }, [retailers, searchQuery, statusFilter, corridorFilter]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const totalRetailers = retailers.length;
    const activeRetailers = retailers.filter((r) => r.status === 'ACTIVE').length;
    const totalOutstanding = retailers.reduce((acc, r) => acc + r.outstandingBalance, 0);
    const totalCreditLimit = retailers.reduce((acc, r) => acc + r.creditLimit, 0);
    const totalCratesInField = retailers.reduce((acc, r) => acc + r.crateBalance, 0);
    const creditAlertCount = retailers.filter(
      (r) => r.outstandingBalance / r.creditLimit >= 0.85 || r.status === 'CREDIT_HOLD'
    ).length;

    return {
      totalRetailers,
      activeRetailers,
      totalOutstanding,
      totalCreditLimit,
      totalCratesInField,
      creditAlertCount,
      utilizationRatio: totalCreditLimit > 0 ? (totalOutstanding / totalCreditLimit) * 100 : 0,
    };
  }, [retailers]);

  const handleOpen360 = (retailer: RetailerItem, tab: string = 'profile') => {
    setSelectedRetailer(retailer);
    setDrawerTab(tab);
    setDrawerOpen(true);
    setOverrideSuccessNotice(null);
  };

  const handleCreateRetailer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTradeName || !newPhone) return;

    const newRet: RetailerItem = {
      id: `RET-00${retailers.length + 1}`,
      code: `RET-00${retailers.length + 1}`,
      tradeName: newTradeName,
      legalEntity: newLegalEntity || newTradeName,
      gstin: newGstin || '29AAAAA0000A1Z5',
      pan: newPan || 'AAAAA0000A',
      contactPerson: newContactPerson,
      phone: newPhone,
      email: newEmail,
      assignedRoute: newRoute,
      corridor: newCorridor,
      address: newAddress,
      city: newCity,
      pincode: newPincode,
      latitude: 12.9716,
      longitude: 77.5946,
      unloadingWindow: newUnloadingWindow,
      creditLimit: parseFloat(newCreditLimit) || 50000,
      outstandingBalance: 0,
      crateBalance: 0,
      status: 'ACTIVE',
      paymentTerms: newPaymentTerms,
      tier: newTier,
      docks: [
        { id: `DK-${Date.now()}`, name: 'Primary Store Front', instructions: 'Direct handover', isDefault: true },
      ],
      createdAt: new Date().toISOString().split('T')[0],
    };

    setRetailers([newRet, ...retailers]);
    setNewRetailerModalOpen(false);
    // Reset form
    setNewTradeName('');
    setNewLegalEntity('');
    setNewGstin('');
    setNewContactPerson('');
    setNewPhone('');
    setNewEmail('');
    setNewAddress('');
  };

  const handleApplyCreditOverride = () => {
    if (!selectedRetailer || !overrideAmount) return;
    const addedLimit = parseFloat(overrideAmount);
    if (isNaN(addedLimit) || addedLimit <= 0) return;

    setRetailers((prev) =>
      prev.map((r) =>
        r.id === selectedRetailer.id
          ? {
              ...r,
              creditLimit: r.creditLimit + addedLimit,
              status: 'ACTIVE',
            }
          : r
      )
    );

    setSelectedRetailer((prev) =>
      prev
        ? {
            ...prev,
            creditLimit: prev.creditLimit + addedLimit,
            status: 'ACTIVE',
          }
        : null
    );

    setOverrideSuccessNotice(
      `Temporary credit override of ${formatCurrency(addedLimit)} approved under BR-10. Active for ${overrideDays} days.`
    );
    setOverrideModalOpen(false);
    setOverrideAmount('');
    setOverrideReason('');
  };

  // Drawer Tabs Configuration
  const drawerTabs = [
    { id: 'profile', label: 'Profile & Locations', icon: <MapPin size={15} /> },
    { id: 'orders', label: 'Order History', icon: <Package size={15} /> },
    { id: 'subscriptions', label: 'Standing Subscriptions', icon: <Calendar size={15} /> },
    { id: 'invoices', label: 'Invoices & Overdue', icon: <Receipt size={15} />, badge: '3' },
    { id: 'ledger', label: 'Statement (Ledger)', icon: <FileText size={15} /> },
    { id: 'crates', label: 'Crate Asset Balance', icon: <Box size={15} />, badge: selectedRetailer ? selectedRetailer.crateBalance : 0 },
    { id: 'credit', label: 'Credit Control (BR-10)', icon: <CreditCard size={15} /> },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header & Breadcrumb */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748B', marginBottom: '4px' }}>
            <span>Commercial Operations</span>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Retailers & Customer 360 Hub</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Store style={{ color: '#0D9488' }} size={28} />
            Retailers & Customer 360 Hub
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: '4px 0 0' }}>
            B2B merchant directory, credit risk control, returnable crate tracking, and unified Customer 360 profiles.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Button
            variant="outline"
            icon={<RefreshCw size={15} />}
            onClick={() => setRetailers(INITIAL_RETAILERS)}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => setNewRetailerModalOpen(true)}
          >
            Onboard Retailer
          </Button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        {/* Card 1: Retailers Directory */}
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Active B2B Merchants
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#F0FDFA', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Store size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A' }}>{metrics.activeRetailers}</span>
            <span style={{ fontSize: '13px', color: '#64748B' }}>/ {metrics.totalRetailers} enrolled</span>
          </div>
          <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#16A34A' }}>
            <CheckCircle2 size={14} />
            <span>100% active routes allocated</span>
          </div>
        </div>

        {/* Card 2: Total Receivables */}
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Outstanding (AR)
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CreditCard size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A' }}>{formatCurrency(metrics.totalOutstanding)}</span>
          </div>
          <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
            <span>Credit Limit: {formatCurrency(metrics.totalCreditLimit)} ({metrics.utilizationRatio.toFixed(1)}% utilized)</span>
          </div>
        </div>

        {/* Card 3: Crate Assets in Field (BR-12) */}
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Crate Assets In Field (BR-12)
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A' }}>{metrics.totalCratesInField}</span>
            <span style={{ fontSize: '13px', color: '#64748B' }}>plastic crates held</span>
          </div>
          <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#D97706' }}>
            <RefreshCw size={13} />
            <span>Reusable Transport Packaging running balance</span>
          </div>
        </div>

        {/* Card 4: Credit Risk Alerts */}
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Credit Holds / Alerts (BR-10)
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldAlert size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#DC2626' }}>{metrics.creditAlertCount}</span>
            <span style={{ fontSize: '13px', color: '#64748B' }}>merchants require review</span>
          </div>
          <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#DC2626' }}>
            <AlertTriangle size={13} />
            <span>Near ceiling or payment overdue</span>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <Card noPadding>
        {/* Search & Filter Toolbar */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between', background: '#FAFAFA' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 320px' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Search trade name, legal entity, contact, phone, GSTIN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 36px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13.5px',
                  outline: 'none',
                  background: '#FFFFFF',
                }}
              />
            </div>

            {/* Quick Status Pills */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { id: 'ALL', label: 'All Merchants' },
                { id: 'ACTIVE', label: 'Active' },
                { id: 'CREDIT_ALERT', label: 'Credit Alert ⚠️' },
                { id: 'CREDIT_HOLD', label: 'On Hold' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setStatusFilter(pill.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '12.5px',
                    fontWeight: statusFilter === pill.id ? 600 : 500,
                    border: '1px solid',
                    borderColor: statusFilter === pill.id ? '#0D9488' : '#E2E8F0',
                    background: statusFilter === pill.id ? '#F0FDFA' : '#FFFFFF',
                    color: statusFilter === pill.id ? '#0F766E' : '#64748B',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Corridor Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500 }}>Corridor:</span>
            <select
              value={corridorFilter}
              onChange={(e) => setCorridorFilter(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
                background: '#FFFFFF',
                outline: 'none',
              }}
            >
              <option value="ALL">All Delivery Corridors</option>
              <option value="East Corridor">East Corridor</option>
              <option value="South Corridor">South Corridor</option>
              <option value="North Corridor">North Corridor</option>
            </select>
          </div>
        </div>

        {/* Retailers Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px 18px' }}>Retailer / Legal Entity</th>
                <th style={{ padding: '12px 16px' }}>Contact & Address</th>
                <th style={{ padding: '12px 16px' }}>Assigned Corridor & Route</th>
                <th style={{ padding: '12px 16px' }}>Credit Ceiling & Outstanding</th>
                <th style={{ padding: '12px 16px' }}>Crates (RTP)</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 18px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRetailers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '48px 16px', textAlign: 'center', color: '#64748B' }}>
                    <Store size={36} style={{ color: '#CBD5E1', margin: '0 auto 12px' }} />
                    <p style={{ fontWeight: 600, fontSize: '15px', color: '#334155', margin: 0 }}>No Retailers Found</p>
                    <p style={{ fontSize: '13px', margin: '4px 0 0' }}>Try adjusting your search criteria or filter pills.</p>
                  </td>
                </tr>
              ) : (
                filteredRetailers.map((retailer) => {
                  const utilization = (retailer.outstandingBalance / retailer.creditLimit) * 100;
                  const isNearCeiling = utilization >= 85;

                  return (
                    <tr
                      key={retailer.id}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        transition: 'background 0.15s ease',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      onClick={() => handleOpen360(retailer)}
                    >
                      {/* Name & Legal */}
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '8px',
                              background: '#F1F5F9',
                              color: '#0D9488',
                              fontWeight: 700,
                              fontSize: '14px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              border: '1px solid #E2E8F0',
                            }}
                          >
                            {retailer.tradeName.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{retailer.tradeName}</span>
                              <span style={{ fontSize: '11px', padding: '1px 6px', background: '#F1F5F9', color: '#475569', borderRadius: '4px' }}>
                                {retailer.code}
                              </span>
                            </div>
                            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                              {retailer.legalEntity} · GSTIN: <span style={{ fontFamily: 'monospace' }}>{retailer.gstin}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contact & Address */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ color: '#1E293B', fontWeight: 500 }}>{retailer.contactPerson}</div>
                        <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                          <Phone size={12} /> {retailer.phone}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <MapPin size={11} /> {retailer.city} - {retailer.pincode}
                        </div>
                      </td>

                      {/* Corridor & Route */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Truck size={14} style={{ color: '#0D9488' }} />
                          <span style={{ fontWeight: 500, color: '#0F172A' }}>{retailer.corridor}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px' }}>
                          {retailer.assignedRoute}
                        </div>
                        <div style={{ fontSize: '11px', color: '#10B981', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}>
                          <Clock size={11} /> {retailer.unloadingWindow}
                        </div>
                      </td>

                      {/* Credit Limit & Balance Bar */}
                      <td style={{ padding: '14px 16px', minWidth: '180px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '12.5px' }}>
                          <span style={{ fontWeight: 600, color: isNearCeiling ? '#DC2626' : '#0F172A' }}>
                            {formatCurrency(retailer.outstandingBalance)}
                          </span>
                          <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                            / {formatCurrency(retailer.creditLimit)}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div style={{ width: '100%', height: '6px', background: '#E2E8F0', borderRadius: '3px', marginTop: '5px', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${Math.min(utilization, 100)}%`,
                              height: '100%',
                              background: utilization >= 90 ? '#DC2626' : utilization >= 70 ? '#F59E0B' : '#0D9488',
                              borderRadius: '3px',
                              transition: 'width 0.3s ease',
                            }}
                          />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px', fontSize: '11px', color: '#64748B' }}>
                          <span>{retailer.paymentTerms}</span>
                          <span style={{ color: isNearCeiling ? '#DC2626' : '#64748B', fontWeight: isNearCeiling ? 600 : 400 }}>
                            {utilization.toFixed(0)}% used
                          </span>
                        </div>
                      </td>

                      {/* Crate Balance (BR-12) */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 8px', borderRadius: '6px', background: '#FEF3C7', color: '#B45309', fontWeight: 600, fontSize: '12.5px' }}>
                          <Box size={14} />
                          <span>{retailer.crateBalance} Crates</span>
                        </div>
                        <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                          Field asset ledger
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 16px' }}>
                        {retailer.status === 'ACTIVE' && (
                          <Badge variant="success">Active</Badge>
                        )}
                        {retailer.status === 'CREDIT_HOLD' && (
                          <Badge variant="danger">Credit Hold</Badge>
                        )}
                        {retailer.status === 'INACTIVE' && (
                          <Badge variant="neutral">Inactive</Badge>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 18px', textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={<Eye size={13} />}
                            onClick={() => handleOpen360(retailer)}
                          >
                            360 Profile
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ------------------------------------------------------------- */}
      {/* RETAILER 360 DRAWER WITH 7 DEDICATED TABS */}
      {/* ------------------------------------------------------------- */}
      {selectedRetailer && (
        <Drawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title={selectedRetailer.tradeName}
          subtitle={`${selectedRetailer.legalEntity} · ${selectedRetailer.code}`}
          icon={<Store size={20} />}
          maxWidth="840px"
          tabs={drawerTabs}
          activeTab={drawerTab}
          onSelectTab={(tabId) => setDrawerTab(tabId)}
          metrics={
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Outstanding</span>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                  {formatCurrency(selectedRetailer.outstandingBalance)}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Credit Ceiling</span>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A' }}>
                  {formatCurrency(selectedRetailer.creditLimit)}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Crates Held</span>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#B45309' }}>
                  {selectedRetailer.crateBalance} Units
                </div>
              </div>
            </div>
          }
          headerActions={
            <Button
              size="sm"
              variant="outline"
              icon={<ShieldAlert size={14} />}
              onClick={() => setOverrideModalOpen(true)}
            >
              Credit Override
            </Button>
          }
        >
          {overrideSuccessNotice && (
            <div style={{ marginBottom: '16px', padding: '10px 14px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px', color: '#166534', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} />
              <span>{overrideSuccessNotice}</span>
            </div>
          )}

          {/* TAB 1: Profile & Locations */}
          {drawerTab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                {/* Legal & Registration */}
                <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase', marginBottom: '12px' }}>
                    Tax & Legal Entity Identity
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Trade Name:</span>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedRetailer.tradeName}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Legal Registered:</span>
                      <span style={{ fontWeight: 500, color: '#0F172A' }}>{selectedRetailer.legalEntity}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>GSTIN:</span>
                      <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#0D9488' }}>{selectedRetailer.gstin}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>PAN:</span>
                      <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{selectedRetailer.pan}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Customer Tier:</span>
                      <Badge variant="info">{selectedRetailer.tier}</Badge>
                    </div>
                  </div>
                </div>

                {/* Primary Contact */}
                <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase', marginBottom: '12px' }}>
                    Primary Store Contact
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Contact Manager:</span>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedRetailer.contactPerson}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Phone / WhatsApp:</span>
                      <span style={{ fontWeight: 500, color: '#0F172A' }}>{selectedRetailer.phone}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Email:</span>
                      <span style={{ color: '#2563EB' }}>{selectedRetailer.email}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Unloading Window:</span>
                      <span style={{ fontWeight: 600, color: '#16A34A' }}>{selectedRetailer.unloadingWindow}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Doors & Docks Configuration */}
              <div style={{ background: '#FFFFFF', padding: '18px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MapPin size={16} style={{ color: '#0D9488' }} />
                    Multiple Delivery Doors & Receiving Docks
                  </h4>
                  <Button size="sm" variant="outline" icon={<Plus size={13} />}>Add Receiving Door</Button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {selectedRetailer.docks.map((dock) => (
                    <div
                      key={dock.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        background: dock.isDefault ? '#F0FDFA' : '#FAFAFA',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>{dock.name}</span>
                          {dock.isDefault && <Badge variant="success" size="sm">Primary Delivery Gate</Badge>}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px' }}>
                          Instructions: {dock.instructions}
                        </div>
                      </div>
                      <div style={{ fontSize: '12px', color: '#0D9488', fontWeight: 500 }}>
                        Verified Unloading Point
                      </div>
                    </div>
                  ))}
                </div>

                {/* GPS Coordinates & Map Link */}
                <div style={{ marginTop: '16px', padding: '12px 14px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>Geocoded Delivery Coordinates:</span>
                    <div style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '13px', color: '#0F172A', marginTop: '2px' }}>
                      {selectedRetailer.latitude.toFixed(4)}° N, {selectedRetailer.longitude.toFixed(4)}° E
                    </div>
                  </div>
                  <a
                    href={`https://maps.google.com/?q=${selectedRetailer.latitude},${selectedRetailer.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ textDecoration: 'none' }}
                  >
                    <Button size="sm" variant="secondary" icon={<ExternalLink size={13} />}>
                      Open GPS Location
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Order History */}
          {drawerTab === 'orders' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Fulfillment SLA</span>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#16A34A', marginTop: '2px' }}>99.4%</div>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>Full orders delivered</span>
                </div>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>On-Time Rate</span>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#0D9488', marginTop: '2px' }}>98.2%</div>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>Within dock window</span>
                </div>
                <div style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Avg Order Value</span>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{formatCurrency(33060)}</div>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>Trailing 30 days</span>
                </div>
              </div>

              <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11.5px', textTransform: 'uppercase' }}>
                      <th style={{ padding: '10px 14px' }}>Order #</th>
                      <th style={{ padding: '10px 14px' }}>Date</th>
                      <th style={{ padding: '10px 14px' }}>Run Corridor</th>
                      <th style={{ padding: '10px 14px' }}>Items</th>
                      <th style={{ padding: '10px 14px' }}>Amount</th>
                      <th style={{ padding: '10px 14px' }}>Delivery</th>
                      <th style={{ padding: '10px 14px' }}>Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_ORDER_HISTORY.map((ord) => (
                      <tr key={ord.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '10px 14px', fontWeight: 600, color: '#0F172A' }}>{ord.orderNumber}</td>
                        <td style={{ padding: '10px 14px', color: '#64748B' }}>{formatDateOnly(ord.date)}</td>
                        <td style={{ padding: '10px 14px', color: '#475569' }}>{ord.routeRun}</td>
                        <td style={{ padding: '10px 14px' }}>{ord.itemsCount} SKUs</td>
                        <td style={{ padding: '10px 14px', fontWeight: 600, color: '#0F172A' }}>{formatCurrency(ord.totalAmount)}</td>
                        <td style={{ padding: '10px 14px' }}>
                          <Badge variant="success" size="sm">{ord.deliveryStatus}</Badge>
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          <Badge variant={ord.paymentStatus === 'PAID' ? 'success' : ord.paymentStatus === 'PARTIAL' ? 'warning' : 'danger'} size="sm">
                            {ord.paymentStatus}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Standing Subscriptions */}
          {drawerTab === 'subscriptions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
                  Daily recurring indents automatically reserved in warehouse picking waves each morning.
                </p>
                <Button size="sm" variant="primary" icon={<Plus size={13} />}>Add Subscription</Button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {SAMPLE_SUBSCRIPTIONS.map((sub) => (
                  <div
                    key={sub.id}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{sub.itemName}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        SKU: {sub.itemSku} · Rate: {formatCurrency(sub.pricePerUnit)} / unit
                      </div>
                      <div style={{ display: 'flex', gap: '4px', marginTop: '8px' }}>
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                          const isActive = sub.daysOfWeek.includes(day as any);
                          return (
                            <span
                              key={day}
                              style={{
                                fontSize: '11px',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                background: isActive ? '#0D9488' : '#F1F5F9',
                                color: isActive ? '#FFFFFF' : '#94A3B8',
                                fontWeight: isActive ? 600 : 400,
                              }}
                            >
                              {day}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>
                        {sub.dailyQty} {sub.unit}
                      </div>
                      <div style={{ marginTop: '4px' }}>
                        <Badge variant="success" size="sm">Active Indent</Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Invoices & Overdue */}
          {drawerTab === 'invoices' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                <div style={{ padding: '10px', background: '#F0FDF4', borderRadius: '8px', border: '1px solid #DCFCE7' }}>
                  <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600 }}>Current (0-15d)</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#166534', marginTop: '2px' }}>{formatCurrency(82700)}</div>
                </div>
                <div style={{ padding: '10px', background: '#FEF3C7', borderRadius: '8px', border: '1px solid #FDE68A' }}>
                  <div style={{ fontSize: '11px', color: '#92400E', fontWeight: 600 }}>16-30 Days</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#92400E', marginTop: '2px' }}>{formatCurrency(29750)}</div>
                </div>
                <div style={{ padding: '10px', background: '#FEE2E2', borderRadius: '8px', border: '1px solid #FECACA' }}>
                  <div style={{ fontSize: '11px', color: '#991B1B', fontWeight: 600 }}>31-60 Days</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#991B1B', marginTop: '2px' }}>{formatCurrency(0)}</div>
                </div>
                <div style={{ padding: '10px', background: '#FEE2E2', borderRadius: '8px', border: '1px solid #FECACA' }}>
                  <div style={{ fontSize: '11px', color: '#991B1B', fontWeight: 600 }}>60+ Days</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#991B1B', marginTop: '2px' }}>{formatCurrency(0)}</div>
                </div>
              </div>

              <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11.5px', textTransform: 'uppercase' }}>
                      <th style={{ padding: '10px 14px' }}>Invoice #</th>
                      <th style={{ padding: '10px 14px' }}>Date</th>
                      <th style={{ padding: '10px 14px' }}>Due Date</th>
                      <th style={{ padding: '10px 14px' }}>Total Amount</th>
                      <th style={{ padding: '10px 14px' }}>Paid</th>
                      <th style={{ padding: '10px 14px' }}>Balance Due</th>
                      <th style={{ padding: '10px 14px' }}>Aging Bucket</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_UNPAID_INVOICES.map((inv) => (
                      <tr key={inv.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '10px 14px', fontWeight: 600, color: '#0F172A' }}>{inv.invoiceNumber}</td>
                        <td style={{ padding: '10px 14px', color: '#64748B' }}>{formatDateOnly(inv.invoiceDate)}</td>
                        <td style={{ padding: '10px 14px', color: '#64748B' }}>{formatDateOnly(inv.dueDate)}</td>
                        <td style={{ padding: '10px 14px' }}>{formatCurrency(inv.totalAmount)}</td>
                        <td style={{ padding: '10px 14px', color: '#16A34A' }}>{formatCurrency(inv.paidAmount)}</td>
                        <td style={{ padding: '10px 14px', fontWeight: 700, color: '#DC2626' }}>{formatCurrency(inv.balanceDue)}</td>
                        <td style={{ padding: '10px 14px' }}>
                          <span style={{ fontSize: '11.5px', padding: '2px 8px', borderRadius: '4px', background: inv.agingDays > 15 ? '#FEF3C7' : '#F0FDF4', color: inv.agingDays > 15 ? '#92400E' : '#166534', fontWeight: 600 }}>
                            {inv.bucket} ({inv.agingDays}d)
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: Statement of Account (Ledger) */}
          {drawerTab === 'ledger' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: '#64748B' }}>
                  Audited double-entry chronological debtor ledger.
                </span>
                <Button size="sm" variant="outline" icon={<Download size={13} />}>
                  Export Statement (PDF/Excel)
                </Button>
              </div>

              <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11.5px', textTransform: 'uppercase' }}>
                      <th style={{ padding: '10px 14px' }}>Date</th>
                      <th style={{ padding: '10px 14px' }}>Reference</th>
                      <th style={{ padding: '10px 14px' }}>Type</th>
                      <th style={{ padding: '10px 14px' }}>Description</th>
                      <th style={{ padding: '10px 14px', textAlign: 'right' }}>Debit (+)</th>
                      <th style={{ padding: '10px 14px', textAlign: 'right' }}>Credit (-)</th>
                      <th style={{ padding: '10px 14px', textAlign: 'right' }}>Running Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_LEDGER.map((row) => (
                      <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '10px 14px', color: '#64748B' }}>{formatDateOnly(row.date)}</td>
                        <td style={{ padding: '10px 14px', fontWeight: 600, color: '#0F172A' }}>{row.refNumber}</td>
                        <td style={{ padding: '10px 14px' }}>
                          <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', background: row.type === 'INVOICE' ? '#EFF6FF' : row.type === 'PAYMENT' ? '#F0FDF4' : '#FEF3C7', color: row.type === 'INVOICE' ? '#1D4ED8' : row.type === 'PAYMENT' ? '#15803D' : '#B45309', fontWeight: 600 }}>
                            {row.type}
                          </span>
                        </td>
                        <td style={{ padding: '10px 14px', color: '#475569' }}>{row.description}</td>
                        <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600, color: row.debit > 0 ? '#0F172A' : '#94A3B8' }}>
                          {row.debit > 0 ? formatCurrency(row.debit) : '-'}
                        </td>
                        <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600, color: row.credit > 0 ? '#16A34A' : '#94A3B8' }}>
                          {row.credit > 0 ? formatCurrency(row.credit) : '-'}
                        </td>
                        <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>
                          {formatCurrency(row.runningBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: Crate Asset Balance (BR-12) */}
          {drawerTab === 'crates' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ padding: '14px 16px', background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Box size={24} style={{ color: '#D97706' }} />
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#92400E', margin: 0 }}>
                      Returnable Packaging Balance (BR-12)
                    </h4>
                    <p style={{ fontSize: '12px', color: '#B45309', margin: '2px 0 0' }}>
                      Crates Delivered - Empty Crates Returned = Running merchant liability.
                    </p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '24px', fontWeight: 800, color: '#92400E' }}>
                    {selectedRetailer.crateBalance}
                  </span>
                  <span style={{ fontSize: '12px', color: '#B45309', marginLeft: '4px' }}>Crates in Store</span>
                </div>
              </div>

              <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11.5px', textTransform: 'uppercase' }}>
                      <th style={{ padding: '10px 14px' }}>Date</th>
                      <th style={{ padding: '10px 14px' }}>Delivery Run</th>
                      <th style={{ padding: '10px 14px' }}>Driver</th>
                      <th style={{ padding: '10px 14px', textAlign: 'center' }}>Crates Dropped (+)</th>
                      <th style={{ padding: '10px 14px', textAlign: 'center' }}>Crates Collected (-)</th>
                      <th style={{ padding: '10px 14px', textAlign: 'center' }}>Net Change</th>
                      <th style={{ padding: '10px 14px', textAlign: 'right' }}>Store Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_CRATE_MOVEMENTS.map((mv) => (
                      <tr key={mv.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '10px 14px', color: '#64748B' }}>{formatDateOnly(mv.date)}</td>
                        <td style={{ padding: '10px 14px', fontWeight: 600, color: '#0F172A' }}>{mv.runNumber}</td>
                        <td style={{ padding: '10px 14px', color: '#475569' }}>{mv.driverName}</td>
                        <td style={{ padding: '10px 14px', textAlign: 'center', color: '#2563EB', fontWeight: 600 }}>+{mv.cratesDelivered}</td>
                        <td style={{ padding: '10px 14px', textAlign: 'center', color: '#16A34A', fontWeight: 600 }}>-{mv.cratesReturned}</td>
                        <td style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 600, color: mv.netChange > 0 ? '#DC2626' : '#16A34A' }}>
                          {mv.netChange > 0 ? `+${mv.netChange}` : mv.netChange}
                        </td>
                        <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>
                          {mv.cumulativeBalance}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 7: Credit Control & Overrides (BR-10) */}
          {drawerTab === 'credit' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CreditCard size={16} style={{ color: '#0D9488' }} />
                  Credit Limit Governance & Utilization
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Approved Credit Limit</span>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                      {formatCurrency(selectedRetailer.creditLimit)}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Current Outstanding</span>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#DC2626', marginTop: '2px' }}>
                      {formatCurrency(selectedRetailer.outstandingBalance)}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Available Headroom</span>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#16A34A', marginTop: '2px' }}>
                      {formatCurrency(Math.max(selectedRetailer.creditLimit - selectedRetailer.outstandingBalance, 0))}
                    </div>
                  </div>
                </div>

                {/* Utilization Visual Bar */}
                <div style={{ width: '100%', height: '10px', background: '#E2E8F0', borderRadius: '5px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.min((selectedRetailer.outstandingBalance / selectedRetailer.creditLimit) * 100, 100)}%`,
                      height: '100%',
                      background: (selectedRetailer.outstandingBalance / selectedRetailer.creditLimit) >= 0.85 ? '#DC2626' : '#0D9488',
                      borderRadius: '5px',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                  <span>Payment Terms: {selectedRetailer.paymentTerms}</span>
                  <span style={{ fontWeight: 600 }}>
                    {((selectedRetailer.outstandingBalance / selectedRetailer.creditLimit) * 100).toFixed(1)}% utilized
                  </span>
                </div>
              </div>

              {/* Temporary Override Workflow (BR-10) */}
              <div style={{ background: '#FFFFFF', padding: '16px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                      Temporary Credit Override Workflow (BR-10)
                    </h4>
                    <p style={{ fontSize: '12.5px', color: '#64748B', margin: '4px 0 0' }}>
                      Under Business Rule BR-10, credit overrides require manager sign-off and expire automatically.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    icon={<Sliders size={14} />}
                    onClick={() => setOverrideModalOpen(true)}
                  >
                    Request Limit Override
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Drawer>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: ONBOARD NEW RETAILER */}
      {/* ------------------------------------------------------------- */}
      <Modal
        isOpen={newRetailerModalOpen}
        onClose={() => setNewRetailerModalOpen(false)}
        title="Onboard New B2B Retailer"
        size="lg"
      >
        <form onSubmit={handleCreateRetailer} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Trade Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Star Daily Mart"
                value={newTradeName}
                onChange={(e) => setNewTradeName(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Legal Entity Name</label>
              <input
                type="text"
                placeholder="e.g. Star Retailers Pvt Ltd"
                value={newLegalEntity}
                onChange={(e) => setNewLegalEntity(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>GSTIN (15 Digits)</label>
              <input
                type="text"
                placeholder="29AAAAA0000A1Z5"
                value={newGstin}
                onChange={(e) => setNewGstin(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>PAN</label>
              <input
                type="text"
                placeholder="AAAAA0000A"
                value={newPan}
                onChange={(e) => setNewPan(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Primary Contact Person</label>
              <input
                type="text"
                placeholder="Store Owner / Manager"
                value={newContactPerson}
                onChange={(e) => setNewContactPerson(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Mobile / WhatsApp *</label>
              <input
                type="text"
                required
                placeholder="+91 98000 00000"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Delivery Address</label>
            <input
              type="text"
              placeholder="Door No, Street, Landmark"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Assigned Corridor</label>
              <select
                value={newCorridor}
                onChange={(e) => setNewCorridor(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
              >
                <option value="East Corridor">East Corridor</option>
                <option value="South Corridor">South Corridor</option>
                <option value="North Corridor">North Corridor</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Credit Limit (₹)</label>
              <input
                type="number"
                value={newCreditLimit}
                onChange={(e) => setNewCreditLimit(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Payment Terms</label>
              <select
                value={newPaymentTerms}
                onChange={(e) => setNewPaymentTerms(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
              >
                <option value="Credit 7 Days">Credit 7 Days</option>
                <option value="Credit 15 Days">Credit 15 Days</option>
                <option value="Credit 30 Days">Credit 30 Days</option>
                <option value="Cash On Delivery (COD)">Cash On Delivery (COD)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
            <Button variant="outline" type="button" onClick={() => setNewRetailerModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Complete Onboarding
            </Button>
          </div>
        </form>
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* MODAL: TEMPORARY CREDIT OVERRIDE (BR-10) */}
      {/* ------------------------------------------------------------- */}
      <Modal
        isOpen={overrideModalOpen}
        onClose={() => setOverrideModalOpen(false)}
        title="Temporary Credit Limit Override (BR-10)"
        size="md"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ padding: '10px 12px', background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: '6px', fontSize: '12.5px', color: '#92400E' }}>
            <strong>BR-10 Policy Requirement:</strong> Credit limit increases exceed standard risk controls and require audit-logged approval.
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Additional Credit Amount (₹) *</label>
            <input
              type="number"
              placeholder="e.g. 25000"
              value={overrideAmount}
              onChange={(e) => setOverrideAmount(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Override Expiry Window</label>
            <select
              value={overrideDays}
              onChange={(e) => setOverrideDays(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
            >
              <option value="3">3 Days (Weekend festival rush)</option>
              <option value="7">7 Days (Weekly restock buffer)</option>
              <option value="15">15 Days (Special event)</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Business Justification / Reason *</label>
            <textarea
              rows={3}
              placeholder="e.g. Festival demand surge; customer committed cheque deposit on Monday."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="outline" onClick={() => setOverrideModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleApplyCreditOverride}>
              Authorize Override
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
