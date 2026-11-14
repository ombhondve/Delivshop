import React, { useState, useMemo } from 'react';
import {
  Building2,
  Search,
  Plus,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  Clock,
  FileText,
  CreditCard,
  Package,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Truck,
  ArrowRight,
  ExternalLink,
  Download,
  Filter,
  DollarSign,
  Landmark,
  ArrowUpRight,
  Send,
  Eye,
  SlidersHorizontal,
  Layers,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDateOnly } from '../../utils/formatters';

// Types
export interface Supplier {
  id: string;
  code: string;
  name: string;
  category: 'Dairy & Eggs' | 'Bakery & Grains' | 'Beverages & Syrups' | 'FMCG & Provisions' | 'Packaging & Crates';
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  gstin: string;
  pan: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  paymentTerms: 'Net 7 Days' | 'Net 15 Days' | 'Net 30 Days' | 'Advance Payment' | 'Cash on Delivery';
  leadTimeDays: number;
  openPoCount: number;
  totalPayableLiability: number;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export type POStatus = 'DRAFT' | 'APPROVED' | 'SENT_TO_VENDOR' | 'PARTIALLY_RECEIVED' | 'COMPLETED' | 'CANCELLED';

export interface POLineItem {
  sku: string;
  name: string;
  quantity: number;
  receivedQty: number;
  unit: string;
  contractRate: number;
  total: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  targetWarehouseId: string;
  targetWarehouseName: string;
  orderDate: string;
  expectedDeliveryDate: string;
  status: POStatus;
  items: POLineItem[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  grnId?: string;
  notes?: string;
}

export interface SupplierLedgerEntry {
  id: string;
  date: string;
  refNumber: string;
  type: 'VENDOR_BILL' | 'PAYMENT_VOUCHER' | 'DEBIT_NOTE';
  description: string;
  debit: number; // Reduces liability (payments / returns)
  credit: number; // Increases liability (vendor bills)
  runningBalance: number;
  paymentMode?: string;
}

// Initial Mock Data
const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'SUP-01',
    code: 'SUP-01',
    name: 'Karnataka Milk Federation (Nandini)',
    category: 'Dairy & Eggs',
    contactPerson: 'Sridhar Rao',
    phone: '+91 80 2558 4000',
    email: 'b2b.orders@kmfnandini.coop',
    address: 'KMF Complex, Dr. M.H. Marigowda Road',
    city: 'Bengaluru',
    gstin: '29AAABK0123P1ZX',
    pan: 'AAABK0123P',
    bankName: 'State Bank of India',
    accountNumber: '••••••••8912',
    ifscCode: 'SBIN0004134',
    paymentTerms: 'Net 7 Days',
    leadTimeDays: 1,
    openPoCount: 2,
    totalPayableLiability: 425000,
    status: 'ACTIVE',
    createdAt: '2026-01-10',
  },
  {
    id: 'SUP-02',
    code: 'SUP-02',
    name: 'Bonn Agro Foods & Bakeries Ltd',
    category: 'Bakery & Grains',
    contactPerson: 'Harpreet Singh',
    phone: '+91 98140 22334',
    email: 'supply@bonnbread.com',
    address: 'Industrial Area Phase 2, Peenya',
    city: 'Bengaluru',
    gstin: '29AABCB9988D1Z4',
    pan: 'AABCB9988D',
    bankName: 'HDFC Bank',
    accountNumber: '••••••••4521',
    ifscCode: 'HDFC0000240',
    paymentTerms: 'Net 15 Days',
    leadTimeDays: 2,
    openPoCount: 1,
    totalPayableLiability: 184500,
    status: 'ACTIVE',
    createdAt: '2026-01-22',
  },
  {
    id: 'SUP-03',
    code: 'SUP-03',
    name: 'Hindustan Beverages & Agro Corp',
    category: 'Beverages & Syrups',
    contactPerson: 'Anirudh Roy',
    phone: '+91 99300 77122',
    email: 'distributor.desk@hb-agro.in',
    address: 'Plot 12, Whitefield Export Zone',
    city: 'Bengaluru',
    gstin: '29AACCH5544K1Z9',
    pan: 'AACCH5544K',
    bankName: 'ICICI Bank',
    accountNumber: '••••••••7734',
    ifscCode: 'ICIC0000002',
    paymentTerms: 'Net 30 Days',
    leadTimeDays: 3,
    openPoCount: 1,
    totalPayableLiability: 96800,
    status: 'ACTIVE',
    createdAt: '2026-02-05',
  },
  {
    id: 'SUP-04',
    code: 'SUP-04',
    name: 'Supreme Polymer Packaging Solutions',
    category: 'Packaging & Crates',
    contactPerson: 'Kailash Mehra',
    phone: '+91 98200 44556',
    email: 'orders@supremepolymer.in',
    address: 'Bommasandra Industrial Area, Hosur Road',
    city: 'Bengaluru',
    gstin: '29AABCS1122M1ZQ',
    pan: 'AABCS1122M',
    bankName: 'Axis Bank',
    accountNumber: '••••••••3319',
    ifscCode: 'UTIB0000045',
    paymentTerms: 'Net 30 Days',
    leadTimeDays: 5,
    openPoCount: 0,
    totalPayableLiability: 54000,
    status: 'ACTIVE',
    createdAt: '2026-02-14',
  },
];

const INITIAL_POS: PurchaseOrder[] = [
  {
    id: 'PO-2026-0081',
    poNumber: 'PO-2026-0081',
    supplierId: 'SUP-01',
    supplierName: 'Karnataka Milk Federation (Nandini)',
    targetWarehouseId: 'WH-01',
    targetWarehouseName: 'Central Depot - Koramangala',
    orderDate: '2026-11-13',
    expectedDeliveryDate: '2026-11-14',
    status: 'SENT_TO_VENDOR',
    subtotal: 216000,
    taxAmount: 10800,
    totalAmount: 226800,
    items: [
      { sku: 'SKU-MLK-001', name: 'Nandini Toned Milk 500ml Pouch', quantity: 6000, receivedQty: 0, unit: 'Pouches', contractRate: 23.5, total: 141000 },
      { sku: 'SKU-CURD-002', name: 'Farm Fresh Set Curd 400g Tub', quantity: 2500, receivedQty: 0, unit: 'Tubs', contractRate: 30.0, total: 75000 },
    ],
    notes: 'Morning priority dock arrival required before 04:30 AM.',
  },
  {
    id: 'PO-2026-0079',
    poNumber: 'PO-2026-0079',
    supplierId: 'SUP-02',
    supplierName: 'Bonn Agro Foods & Bakeries Ltd',
    targetWarehouseId: 'WH-01',
    targetWarehouseName: 'Central Depot - Koramangala',
    orderDate: '2026-11-12',
    expectedDeliveryDate: '2026-11-14',
    status: 'PARTIALLY_RECEIVED',
    subtotal: 142000,
    taxAmount: 7100,
    totalAmount: 149100,
    grnId: 'GRN-2026-0094',
    items: [
      { sku: 'SKU-BRD-004', name: 'Artisan Whole Wheat Sandwich Bread', quantity: 2000, receivedQty: 1200, unit: 'Loaves', contractRate: 38.0, total: 76000 },
      { sku: 'SKU-BRD-005', name: 'Milk Bread Jumbo 400g', quantity: 2000, receivedQty: 1000, unit: 'Loaves', contractRate: 33.0, total: 66000 },
    ],
    notes: 'Remainder 1800 loaves dispatching via second truck.',
  },
  {
    id: 'PO-2026-0075',
    poNumber: 'PO-2026-0075',
    supplierId: 'SUP-03',
    supplierName: 'Hindustan Beverages & Agro Corp',
    targetWarehouseId: 'WH-02',
    targetWarehouseName: 'North Distribution Hub - Peenya',
    orderDate: '2026-11-09',
    expectedDeliveryDate: '2026-11-12',
    status: 'COMPLETED',
    subtotal: 92000,
    taxAmount: 16560,
    totalAmount: 108560,
    grnId: 'GRN-2026-0088',
    items: [
      { sku: 'SKU-BEV-001', name: 'Natural Mango Nectar 1L Tetra', quantity: 1200, receivedQty: 1200, unit: 'Packs', contractRate: 65.0, total: 78000 },
      { sku: 'SKU-BEV-003', name: 'Sparkling Apple Fizz 300ml Can', quantity: 400, receivedQty: 400, unit: 'Cans', contractRate: 35.0, total: 14000 },
    ],
    notes: 'Fully verified and signed off at Inward Dock (GRN-2026-0088).',
  },
];

const INITIAL_LEDGER: Record<string, SupplierLedgerEntry[]> = {
  'SUP-01': [
    { id: 'LED-1', date: '2026-11-01', refNumber: 'BILL-NND-9921', type: 'VENDOR_BILL', description: 'Raw Milk Supply Batch #KMF-441', debit: 0, credit: 385000, runningBalance: 385000 },
    { id: 'LED-2', date: '2026-11-05', refNumber: 'PV-2026-031', type: 'PAYMENT_VOUCHER', description: 'NEFT Payment via SBI UTR: SBIN261105001', debit: 385000, credit: 0, runningBalance: 0, paymentMode: 'NEFT Bank Transfer' },
    { id: 'LED-3', date: '2026-11-10', refNumber: 'BILL-NND-9988', type: 'VENDOR_BILL', description: 'Dairy & Curd Consignment Batch #KMF-502', debit: 0, credit: 430000, runningBalance: 430000 },
    { id: 'LED-4', date: '2026-11-12', refNumber: 'DN-2026-008', type: 'DEBIT_NOTE', description: 'Debit Note: Leaked milk pouches rejected during GRN #0090', debit: 5000, credit: 0, runningBalance: 425000 },
  ],
  'SUP-02': [
    { id: 'LED-5', date: '2026-10-28', refNumber: 'BILL-BN-1044', type: 'VENDOR_BILL', description: 'Weekly Bakery Supply #B441', debit: 0, credit: 184500, runningBalance: 184500 },
  ],
};

export const SupplierHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'vendors' | 'orders' | 'ledger'>('vendors');
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(INITIAL_POS);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [poStatusFilter, setPoStatusFilter] = useState('ALL');

  // Supplier payables ledger selected vendor
  const [selectedLedgerSupplierId, setSelectedLedgerSupplierId] = useState<string>('SUP-01');

  // Modals
  const [newSupplierModalOpen, setNewSupplierModalOpen] = useState(false);
  const [newPoModalOpen, setNewPoModalOpen] = useState(false);
  const [disbursementModalOpen, setDisbursementModalOpen] = useState(false);
  const [viewPoModal, setViewPoModal] = useState<PurchaseOrder | null>(null);

  // New Supplier Form State
  const [newSupName, setNewSupName] = useState('');
  const [newSupCategory, setNewSupCategory] = useState<'Dairy & Eggs' | 'Bakery & Grains' | 'Beverages & Syrups' | 'FMCG & Provisions' | 'Packaging & Crates'>('Dairy & Eggs');
  const [newSupContact, setNewSupContact] = useState('');
  const [newSupPhone, setNewSupPhone] = useState('');
  const [newSupEmail, setNewSupEmail] = useState('');
  const [newSupAddress, setNewSupAddress] = useState('');
  const [newSupGstin, setNewSupGstin] = useState('');
  const [newSupPan, setNewSupPan] = useState('');
  const [newSupBank, setNewSupBank] = useState('');
  const [newSupAccount, setNewSupAccount] = useState('');
  const [newSupIfsc, setNewSupIfsc] = useState('');
  const [newSupTerms, setNewSupTerms] = useState<'Net 7 Days' | 'Net 15 Days' | 'Net 30 Days' | 'Advance Payment' | 'Cash on Delivery'>('Net 15 Days');

  // New PO Form State
  const [poSupplierId, setPoSupplierId] = useState(suppliers[0]?.id || 'SUP-01');
  const [poWarehouse, setPoWarehouse] = useState('WH-01');
  const [poDeliveryDate, setPoDeliveryDate] = useState('2026-11-16');
  const [poItemName, setPoItemName] = useState('');
  const [poItemQty, setPoItemQty] = useState('500');
  const [poItemRate, setPoItemRate] = useState('45');
  const [poNotes, setPoNotes] = useState('');

  // Payment Disbursement Form State
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('NEFT Bank Transfer');
  const [payRef, setPayRef] = useState('');
  const [paySuccessMsg, setPaySuccessMsg] = useState<string | null>(null);

  // Summary Metrics
  const summary = useMemo(() => {
    const totalSuppliers = suppliers.length;
    const totalPayables = suppliers.reduce((acc, s) => acc + s.totalPayableLiability, 0);
    const openPos = purchaseOrders.filter((p) => p.status !== 'COMPLETED' && p.status !== 'CANCELLED');
    const openPoCommitment = openPos.reduce((acc, p) => acc + p.totalAmount, 0);

    return {
      totalSuppliers,
      totalPayables,
      openPoCount: openPos.length,
      openPoCommitment,
      avgLeadTime: (suppliers.reduce((acc, s) => acc + s.leadTimeDays, 0) / (totalSuppliers || 1)).toFixed(1),
    };
  }, [suppliers, purchaseOrders]);

  // Filtered Suppliers
  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.gstin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.city.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = categoryFilter === 'ALL' || s.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [suppliers, searchQuery, categoryFilter]);

  // Filtered POs
  const filteredPOs = useMemo(() => {
    return purchaseOrders.filter((po) => {
      const matchSearch =
        po.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        po.supplierName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = poStatusFilter === 'ALL' || po.status === poStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [purchaseOrders, searchQuery, poStatusFilter]);

  // Handle Add Supplier
  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupName || !newSupPhone) return;

    const newSup: Supplier = {
      id: `SUP-0${suppliers.length + 1}`,
      code: `SUP-0${suppliers.length + 1}`,
      name: newSupName,
      category: newSupCategory,
      contactPerson: newSupContact,
      phone: newSupPhone,
      email: newSupEmail,
      address: newSupAddress,
      city: 'Bengaluru',
      gstin: newSupGstin || '29AAAAA0000A1Z5',
      pan: newSupPan || 'AAAAA0000A',
      bankName: newSupBank || 'HDFC Bank',
      accountNumber: newSupAccount ? `••••••••${newSupAccount.slice(-4)}` : '••••••••1234',
      ifscCode: newSupIfsc || 'HDFC0000123',
      paymentTerms: newSupTerms,
      leadTimeDays: 2,
      openPoCount: 0,
      totalPayableLiability: 0,
      status: 'ACTIVE',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setSuppliers([newSup, ...suppliers]);
    setNewSupplierModalOpen(false);
    // Reset
    setNewSupName('');
    setNewSupContact('');
    setNewSupPhone('');
    setNewSupEmail('');
    setNewSupGstin('');
  };

  // Handle Create PO
  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    const sup = suppliers.find((s) => s.id === poSupplierId) || suppliers[0];
    const qty = parseFloat(poItemQty) || 100;
    const rate = parseFloat(poItemRate) || 50;
    const lineTotal = qty * rate;
    const tax = lineTotal * 0.05; // 5% GST assumption
    const total = lineTotal + tax;

    const newPO: PurchaseOrder = {
      id: `PO-2026-00${purchaseOrders.length + 82}`,
      poNumber: `PO-2026-00${purchaseOrders.length + 82}`,
      supplierId: sup.id,
      supplierName: sup.name,
      targetWarehouseId: poWarehouse,
      targetWarehouseName: poWarehouse === 'WH-01' ? 'Central Depot - Koramangala' : 'North Hub - Peenya',
      orderDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: poDeliveryDate,
      status: 'APPROVED',
      subtotal: lineTotal,
      taxAmount: tax,
      totalAmount: total,
      items: [
        {
          sku: 'SKU-NEW-01',
          name: poItemName || 'Consignment Item Stock',
          quantity: qty,
          receivedQty: 0,
          unit: 'Units',
          contractRate: rate,
          total: lineTotal,
        },
      ],
      notes: poNotes,
    };

    setPurchaseOrders([newPO, ...purchaseOrders]);
    setNewPoModalOpen(false);
    setPoItemName('');
  };

  // Handle Record Disbursement / Payment Voucher
  const handleRecordDisbursement = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(payAmount);
    if (isNaN(amt) || amt <= 0) return;

    const currentLedger = INITIAL_LEDGER[selectedLedgerSupplierId] || [];
    const prevBalance = currentLedger.length > 0 ? currentLedger[currentLedger.length - 1].runningBalance : 0;
    const newBal = Math.max(prevBalance - amt, 0);

    const newEntry: SupplierLedgerEntry = {
      id: `LED-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      refNumber: payRef || `PV-2026-${Math.floor(100 + Math.random() * 900)}`,
      type: 'PAYMENT_VOUCHER',
      description: `Disbursement via ${payMode}`,
      debit: amt,
      credit: 0,
      runningBalance: newBal,
      paymentMode: payMode,
    };

    INITIAL_LEDGER[selectedLedgerSupplierId] = [...currentLedger, newEntry];

    // Update supplier liability
    setSuppliers((prev) =>
      prev.map((s) => (s.id === selectedLedgerSupplierId ? { ...s, totalPayableLiability: newBal } : s))
    );

    setPaySuccessMsg(`Disbursement of ${formatCurrency(amt)} recorded successfully.`);
    setDisbursementModalOpen(false);
    setPayAmount('');
    setPayRef('');
  };

  const selectedSupplierForLedger = suppliers.find((s) => s.id === selectedLedgerSupplierId) || suppliers[0];
  const ledgerEntries = INITIAL_LEDGER[selectedLedgerSupplierId] || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748B', marginBottom: '4px' }}>
            <span>Commercial Operations</span>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Suppliers & Procurement Hub</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Building2 style={{ color: '#2563EB' }} size={28} />
            Suppliers & Procurement Hub
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: '4px 0 0' }}>
            Vendor directory, purchase order generation & tracking, inward dock receiving links, and supplier payables ledger.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Button
            variant="outline"
            icon={<RefreshCw size={15} />}
            onClick={() => {
              setSuppliers(INITIAL_SUPPLIERS);
              setPurchaseOrders(INITIAL_POS);
            }}
          >
            Refresh
          </Button>
          <Button
            variant="outline"
            icon={<Plus size={16} />}
            onClick={() => setNewSupplierModalOpen(true)}
          >
            Add Supplier
          </Button>
          <Button
            variant="primary"
            icon={<Package size={16} />}
            onClick={() => setNewPoModalOpen(true)}
          >
            Create Purchase Order
          </Button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        {/* Card 1: Active Vendors */}
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Enrolled Suppliers
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Building2 size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A' }}>{summary.totalSuppliers}</span>
            <span style={{ fontSize: '13px', color: '#16A34A', fontWeight: 600 }}>Active Tier-1</span>
          </div>
          <div style={{ marginTop: '8px', fontSize: '12px', color: '#64748B' }}>
            Avg Fulfillment Lead Time: <span style={{ fontWeight: 600, color: '#0F172A' }}>{summary.avgLeadTime} days</span>
          </div>
        </div>

        {/* Card 2: Open PO Commitment */}
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Open PO Commitment
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#F0FDFA', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Package size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A' }}>{formatCurrency(summary.openPoCommitment)}</span>
          </div>
          <div style={{ marginTop: '8px', fontSize: '12px', color: '#0D9488', fontWeight: 500 }}>
            {summary.openPoCount} POs in transit / awaiting inward GRN
          </div>
        </div>

        {/* Card 3: Total Accounts Payable (AP) */}
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total AP Liability
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CreditCard size={20} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '26px', fontWeight: 700, color: '#D97706' }}>{formatCurrency(summary.totalPayables)}</span>
          </div>
          <div style={{ marginTop: '8px', fontSize: '12px', color: '#64748B' }}>
            Net supplier liability owed on verified bills
          </div>
        </div>

        {/* Card 4: Dock Inward Shortcut */}
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Stock Verification (BR-02)
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#F1F5F9', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Truck size={20} />
            </div>
          </div>
          <div style={{ marginTop: '10px', fontSize: '13px', color: '#334155' }}>
            Stock increases only on <strong>Inward GRN receipt</strong> sign-off.
          </div>
          <div style={{ marginTop: '8px' }}>
            <button
              onClick={() => setActiveTab('orders')}
              style={{
                fontSize: '12.5px',
                color: '#2563EB',
                fontWeight: 600,
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>View Dock Receiving Queue</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '2px' }}>
        {[
          { id: 'vendors', label: 'Supplier Master Directory', icon: <Building2 size={16} /> },
          { id: 'orders', label: 'Purchase Orders & Inward Dock', icon: <Package size={16} />, badge: summary.openPoCount },
          { id: 'ledger', label: 'Supplier Payables Ledger (AP)', icon: <FileText size={16} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '10px 18px',
              borderRadius: '8px 8px 0 0',
              fontSize: '13.5px',
              fontWeight: activeTab === tab.id ? 600 : 500,
              color: activeTab === tab.id ? '#2563EB' : '#64748B',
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
              <span
                style={{
                  fontSize: '11px',
                  padding: '1px 6px',
                  borderRadius: '10px',
                  background: activeTab === tab.id ? '#EFF6FF' : '#F1F5F9',
                  color: activeTab === tab.id ? '#2563EB' : '#64748B',
                  fontWeight: 700,
                }}
              >
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ============================================================= */}
      {/* SUB-VIEW 1: SUPPLIER MASTER DIRECTORY */}
      {/* ============================================================= */}
      {activeTab === 'vendors' && (
        <Card noPadding>
          {/* Filter Bar */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between', background: '#FAFAFA' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Search vendor name, contact, GSTIN..."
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

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500 }}>Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  background: '#FFFFFF',
                  outline: 'none',
                }}
              >
                <option value="ALL">All Categories</option>
                <option value="Dairy & Eggs">Dairy & Eggs</option>
                <option value="Bakery & Grains">Bakery & Grains</option>
                <option value="Beverages & Syrups">Beverages & Syrups</option>
                <option value="Packaging & Crates">Packaging & Crates</option>
              </select>
            </div>
          </div>

          {/* Directory Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '12px 18px' }}>Supplier / Entity</th>
                  <th style={{ padding: '12px 16px' }}>Category & Lead Time</th>
                  <th style={{ padding: '12px 16px' }}>Primary Contact</th>
                  <th style={{ padding: '12px 16px' }}>Bank & NEFT Info</th>
                  <th style={{ padding: '12px 16px' }}>Payment Terms</th>
                  <th style={{ padding: '12px 16px' }}>Net Payable (₹)</th>
                  <th style={{ padding: '12px 18px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{supplier.name}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        Code: {supplier.code} · GSTIN: <span style={{ fontFamily: 'monospace' }}>{supplier.gstin}</span>
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <Badge variant="navy" size="sm">{supplier.category}</Badge>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px' }}>
                        Lead Time: {supplier.leadTimeDays} {supplier.leadTimeDays === 1 ? 'day' : 'days'}
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 500, color: '#1E293B' }}>{supplier.contactPerson}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{supplier.phone}</div>
                      <div style={{ fontSize: '11.5px', color: '#2563EB' }}>{supplier.email}</div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#1E293B' }}>
                        <Landmark size={13} style={{ color: '#64748B' }} />
                        <span>{supplier.bankName}</span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', fontFamily: 'monospace', marginTop: '2px' }}>
                        A/C: {supplier.accountNumber} · {supplier.ifscCode}
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ fontSize: '12.5px', color: '#0F172A', fontWeight: 500 }}>{supplier.paymentTerms}</span>
                      <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '2px' }}>Direct Bank Transfer</div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: supplier.totalPayableLiability > 0 ? '#D97706' : '#16A34A' }}>
                        {formatCurrency(supplier.totalPayableLiability)}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                        {supplier.openPoCount} open POs
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<FileText size={13} />}
                          onClick={() => {
                            setSelectedLedgerSupplierId(supplier.id);
                            setActiveTab('ledger');
                          }}
                        >
                          View Ledger
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ============================================================= */}
      {/* SUB-VIEW 2: PURCHASE ORDERS & INWARD DOCK SHORTCUT */}
      {/* ============================================================= */}
      {activeTab === 'orders' && (
        <Card noPadding>
          {/* Filter Bar */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between', background: '#FAFAFA' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                { id: 'ALL', label: 'All Orders' },
                { id: 'APPROVED', label: 'Approved' },
                { id: 'SENT_TO_VENDOR', label: 'Sent to Vendor' },
                { id: 'PARTIALLY_RECEIVED', label: 'Partially Received' },
                { id: 'COMPLETED', label: 'Completed' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setPoStatusFilter(pill.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '12.5px',
                    fontWeight: poStatusFilter === pill.id ? 600 : 500,
                    border: '1px solid',
                    borderColor: poStatusFilter === pill.id ? '#2563EB' : '#E2E8F0',
                    background: poStatusFilter === pill.id ? '#EFF6FF' : '#FFFFFF',
                    color: poStatusFilter === pill.id ? '#1D4ED8' : '#64748B',
                    cursor: 'pointer',
                  }}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <Button
              size="sm"
              variant="primary"
              icon={<Plus size={14} />}
              onClick={() => setNewPoModalOpen(true)}
            >
              New PO Wizard
            </Button>
          </div>

          {/* PO Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '12px 18px' }}>PO Number</th>
                  <th style={{ padding: '12px 16px' }}>Supplier</th>
                  <th style={{ padding: '12px 16px' }}>Target Warehouse</th>
                  <th style={{ padding: '12px 16px' }}>Order Date & Due</th>
                  <th style={{ padding: '12px 16px' }}>Amount (Incl GST)</th>
                  <th style={{ padding: '12px 16px' }}>PO Lifecycle Status</th>
                  <th style={{ padding: '12px 18px', textAlign: 'right' }}>Dock GRN Shortcut</th>
                </tr>
              </thead>
              <tbody>
                {filteredPOs.map((po) => (
                  <tr key={po.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{po.poNumber}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        {po.items.length} line item(s)
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 500, color: '#1E293B' }}>{po.supplierName}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>ID: {po.supplierId}</div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#0F172A', fontWeight: 500 }}>
                        <MapPin size={13} style={{ color: '#0D9488' }} />
                        <span>{po.targetWarehouseName}</span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                        Code: {po.targetWarehouseId}
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ color: '#1E293B' }}>Ordered: {formatDateOnly(po.orderDate)}</div>
                      <div style={{ fontSize: '12px', color: '#16A34A', fontWeight: 500, marginTop: '2px' }}>
                        Expected: {formatDateOnly(po.expectedDeliveryDate)}
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700, color: '#0F172A' }}>{formatCurrency(po.totalAmount)}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        Tax: {formatCurrency(po.taxAmount)}
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      {po.status === 'APPROVED' && <Badge variant="info">Approved</Badge>}
                      {po.status === 'SENT_TO_VENDOR' && <Badge variant="warning">Sent to Vendor</Badge>}
                      {po.status === 'PARTIALLY_RECEIVED' && <Badge variant="navy">Partially Received</Badge>}
                      {po.status === 'COMPLETED' && <Badge variant="success">Completed (GRN Verified)</Badge>}
                    </td>

                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Eye size={13} />}
                          onClick={() => setViewPoModal(po)}
                        >
                          Details
                        </Button>

                        {/* BR-02 Shortcut to Inward Dock */}
                        {po.status !== 'COMPLETED' ? (
                          <Button
                            size="sm"
                            variant="primary"
                            icon={<Truck size={13} />}
                            onClick={() => {
                              alert(`Navigating to Inward Dock Receiving Terminal (GRN) for Purchase Order ${po.poNumber}.\nWarehouse: ${po.targetWarehouseName}\nSupplier: ${po.supplierName}\n\n(Business Rule BR-02: Stock balance increases upon GRN receipt confirmation.)`);
                            }}
                          >
                            Receive at Dock (GRN)
                          </Button>
                        ) : (
                          <span style={{ fontSize: '12px', color: '#16A34A', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={14} /> Signed Off ({po.grnId})
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ============================================================= */}
      {/* SUB-VIEW 3: SUPPLIER PAYABLES LEDGER */}
      {/* ============================================================= */}
      {activeTab === 'ledger' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Supplier Picker & Balance Bar */}
          <div style={{ background: '#FFFFFF', padding: '16px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '4px' }}>
                  Select Supplier Statement:
                </label>
                <select
                  value={selectedLedgerSupplierId}
                  onChange={(e) => {
                    setSelectedLedgerSupplierId(e.target.value);
                    setPaySuccessMsg(null);
                  }}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    color: '#0F172A',
                    background: '#FFFFFF',
                    minWidth: '280px',
                  }}
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span style={{ fontSize: '12px', color: '#64748B', display: 'block' }}>Payment Terms:</span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>{selectedSupplierForLedger.paymentTerms}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '12px', color: '#64748B', textTransform: 'uppercase' }}>Net Balance Owed</span>
                <div style={{ fontSize: '24px', fontWeight: 700, color: '#D97706' }}>
                  {formatCurrency(selectedSupplierForLedger.totalPayableLiability)}
                </div>
              </div>

              <Button
                variant="primary"
                icon={<ArrowUpRight size={15} />}
                onClick={() => setDisbursementModalOpen(true)}
              >
                Record Payment Voucher
              </Button>
            </div>
          </div>

          {paySuccessMsg && (
            <div style={{ padding: '12px 16px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px', color: '#166534', fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} />
              <span>{paySuccessMsg}</span>
            </div>
          )}

          {/* Ledger Table */}
          <Card noPadding>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAFAFA' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                Chronological Statement of Account: {selectedSupplierForLedger.name}
              </h3>
              <Button size="sm" variant="outline" icon={<Download size={13} />}>
                Export Statement
              </Button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11.5px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '10px 16px' }}>Date</th>
                    <th style={{ padding: '10px 14px' }}>Reference #</th>
                    <th style={{ padding: '10px 14px' }}>Transaction Type</th>
                    <th style={{ padding: '10px 14px' }}>Description</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Debit (- Liability)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Credit (+ Liability)</th>
                    <th style={{ padding: '10px 16px', textAlign: 'right' }}>Running Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {ledgerEntries.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#64748B' }}>
                        No transactions recorded for this supplier.
                      </td>
                    </tr>
                  ) : (
                    ledgerEntries.map((entry) => (
                      <tr key={entry.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '12px 16px', color: '#64748B' }}>{formatDateOnly(entry.date)}</td>
                        <td style={{ padding: '12px 14px', fontWeight: 600, color: '#0F172A' }}>{entry.refNumber}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontWeight: 600,
                              background: entry.type === 'VENDOR_BILL' ? '#FEF3C7' : entry.type === 'PAYMENT_VOUCHER' ? '#F0FDF4' : '#EFF6FF',
                              color: entry.type === 'VENDOR_BILL' ? '#92400E' : entry.type === 'PAYMENT_VOUCHER' ? '#166534' : '#1D4ED8',
                            }}
                          >
                            {entry.type === 'VENDOR_BILL' ? 'Vendor Bill' : entry.type === 'PAYMENT_VOUCHER' ? 'Payment Voucher' : 'Debit Note'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', color: '#334155' }}>
                          {entry.description}
                          {entry.paymentMode && (
                            <span style={{ fontSize: '11px', color: '#64748B', display: 'block', marginTop: '2px' }}>
                              Mode: {entry.paymentMode}
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 600, color: entry.debit > 0 ? '#16A34A' : '#94A3B8' }}>
                          {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 600, color: entry.credit > 0 ? '#D97706' : '#94A3B8' }}>
                          {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>
                          {formatCurrency(entry.runningBalance)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: ADD SUPPLIER */}
      {/* ------------------------------------------------------------- */}
      <Modal
        isOpen={newSupplierModalOpen}
        onClose={() => setNewSupplierModalOpen(false)}
        title="Add Vendor / Supplier"
        size="lg"
      >
        <form onSubmit={handleCreateSupplier} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Company / Vendor Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Heritage Agro Products Ltd"
                value={newSupName}
                onChange={(e) => setNewSupName(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Category *</label>
              <select
                value={newSupCategory}
                onChange={(e) => setNewSupCategory(e.target.value as any)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
              >
                <option value="Dairy & Eggs">Dairy & Eggs</option>
                <option value="Bakery & Grains">Bakery & Grains</option>
                <option value="Beverages & Syrups">Beverages & Syrups</option>
                <option value="FMCG & Provisions">FMCG & Provisions</option>
                <option value="Packaging & Crates">Packaging & Crates</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Contact Person</label>
              <input
                type="text"
                placeholder="Key Account Mgr"
                value={newSupContact}
                onChange={(e) => setNewSupContact(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Phone *</label>
              <input
                type="text"
                required
                placeholder="+91 98000 00000"
                value={newSupPhone}
                onChange={(e) => setNewSupPhone(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Email</label>
              <input
                type="email"
                placeholder="sales@vendor.com"
                value={newSupEmail}
                onChange={(e) => setNewSupEmail(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>GSTIN</label>
              <input
                type="text"
                placeholder="29AAAAA0000A1Z5"
                value={newSupGstin}
                onChange={(e) => setNewSupGstin(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Agreed Payment Terms</label>
              <select
                value={newSupTerms}
                onChange={(e) => setNewSupTerms(e.target.value as any)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
              >
                <option value="Net 7 Days">Net 7 Days</option>
                <option value="Net 15 Days">Net 15 Days</option>
                <option value="Net 30 Days">Net 30 Days</option>
                <option value="Advance Payment">Advance Payment</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
              </select>
            </div>
          </div>

          <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase' }}>
              Bank Account Details (NEFT / RTGS)
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '8px' }}>
              <input
                type="text"
                placeholder="Bank Name (e.g. HDFC)"
                value={newSupBank}
                onChange={(e) => setNewSupBank(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
              />
              <input
                type="text"
                placeholder="Account Number"
                value={newSupAccount}
                onChange={(e) => setNewSupAccount(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
              />
              <input
                type="text"
                placeholder="IFSC Code"
                value={newSupIfsc}
                onChange={(e) => setNewSupIfsc(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="outline" type="button" onClick={() => setNewSupplierModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Supplier
            </Button>
          </div>
        </form>
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* MODAL: CREATE PURCHASE ORDER WIZARD */}
      {/* ------------------------------------------------------------- */}
      <Modal
        isOpen={newPoModalOpen}
        onClose={() => setNewPoModalOpen(false)}
        title="Create Purchase Order (PO Wizard)"
        size="lg"
      >
        <form onSubmit={handleCreatePO} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Select Vendor *</label>
            <select
              value={poSupplierId}
              onChange={(e) => setPoSupplierId(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.category})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Target Warehouse Facility *</label>
              <select
                value={poWarehouse}
                onChange={(e) => setPoWarehouse(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
              >
                <option value="WH-01">WH-01 Central Depot - Koramangala</option>
                <option value="WH-02">WH-02 North Distribution Hub - Peenya</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Expected Delivery Date *</label>
              <input
                type="date"
                required
                value={poDeliveryDate}
                onChange={(e) => setPoDeliveryDate(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
          </div>

          <div style={{ background: '#F8FAFC', padding: '14px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase' }}>
              Item Lines
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '10px', marginTop: '8px' }}>
              <div>
                <label style={{ fontSize: '11px', color: '#64748B' }}>Product Description</label>
                <input
                  type="text"
                  placeholder="e.g. Whole Milk 500ml Pouch"
                  value={poItemName}
                  onChange={(e) => setPoItemName(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginTop: '2px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', color: '#64748B' }}>Quantity</label>
                <input
                  type="number"
                  value={poItemQty}
                  onChange={(e) => setPoItemQty(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginTop: '2px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', color: '#64748B' }}>Contract Rate (₹)</label>
                <input
                  type="number"
                  value={poItemRate}
                  onChange={(e) => setPoItemRate(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12.5px', marginTop: '2px' }}
                />
              </div>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Dock Receiving Notes</label>
            <input
              type="text"
              placeholder="e.g. Early morning dock slot confirmed with security"
              value={poNotes}
              onChange={(e) => setPoNotes(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="outline" type="button" onClick={() => setNewPoModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Approve & Dispatch PO
            </Button>
          </div>
        </form>
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* MODAL: RECORD DISBURSEMENT / PAYMENT VOUCHER */}
      {/* ------------------------------------------------------------- */}
      <Modal
        isOpen={disbursementModalOpen}
        onClose={() => setDisbursementModalOpen(false)}
        title={`Record Payment Disbursement to ${selectedSupplierForLedger.name}`}
        size="md"
      >
        <form onSubmit={handleRecordDisbursement} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Disbursement Amount (₹) *</label>
            <input
              type="number"
              required
              placeholder="e.g. 50000"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Payment Mode</label>
            <select
              value={payMode}
              onChange={(e) => setPayMode(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
            >
              <option value="NEFT Bank Transfer">NEFT Bank Transfer</option>
              <option value="RTGS Urgent Transfer">RTGS Urgent Transfer</option>
              <option value="Corporate Account Cheque">Corporate Account Cheque</option>
              <option value="UPI Commercial Handle">UPI Commercial Handle</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Bank Reference / UTR Number</label>
            <input
              type="text"
              placeholder="e.g. HDFC2026111400892"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="outline" type="button" onClick={() => setDisbursementModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Post Payment Voucher
            </Button>
          </div>
        </form>
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* MODAL: VIEW PO DETAILS */}
      {/* ------------------------------------------------------------- */}
      {viewPoModal && (
        <Modal
          isOpen={!!viewPoModal}
          onClose={() => setViewPoModal(null)}
          title={`Purchase Order: ${viewPoModal.poNumber}`}
          size="lg"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: '#F8FAFC', padding: '14px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Vendor</span>
                <div style={{ fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{viewPoModal.supplierName}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Target Warehouse</span>
                <div style={{ fontWeight: 600, color: '#0F172A', marginTop: '2px' }}>{viewPoModal.targetWarehouseName}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Order Date</span>
                <div style={{ color: '#334155', marginTop: '2px' }}>{formatDateOnly(viewPoModal.orderDate)}</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>Expected Delivery</span>
                <div style={{ color: '#16A34A', fontWeight: 600, marginTop: '2px' }}>{formatDateOnly(viewPoModal.expectedDeliveryDate)}</div>
              </div>
            </div>

            <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11.5px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '8px 12px' }}>Item Description</th>
                    <th style={{ padding: '8px 12px', textAlign: 'center' }}>Ordered</th>
                    <th style={{ padding: '8px 12px', textAlign: 'center' }}>Received</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Contract Rate</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {viewPoModal.items.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 500, color: '#0F172A' }}>{item.name}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'center' }}>{item.quantity} {item.unit}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'center', color: item.receivedQty > 0 ? '#16A34A' : '#64748B', fontWeight: 600 }}>{item.receivedQty}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{formatCurrency(item.contractRate)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: '#64748B' }}>
                {viewPoModal.notes && `Notes: ${viewPoModal.notes}`}
              </span>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Total Value: </span>
                <span style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A' }}>{formatCurrency(viewPoModal.totalAmount)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
              <Button variant="outline" onClick={() => setViewPoModal(null)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
