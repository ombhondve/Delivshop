import React, { useState, useMemo } from 'react';
import {
  Banknote,
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Receipt,
  FileText,
  Calendar,
  Search,
  Filter,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Download,
  Printer,
  Share2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Building,
  RefreshCw,
  Wallet,
  ShieldCheck,
  Percent,
  SlidersHorizontal,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDateOnly } from '../../utils/formatters';

// Types
export interface GSTInvoice {
  id: string;
  invoiceNumber: string;
  orderNumber: string;
  retailerName: string;
  retailerGstin: string;
  date: string;
  dueDate: string;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  status: 'PAID' | 'PARTIAL' | 'UNPAID' | 'OVERDUE';
  hsnSummary: { hsn: string; description: string; rate: number; taxable: number; tax: number }[];
}

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  date: string;
  retailerName: string;
  amount: number;
  mode: 'Cash' | 'UPI' | 'Cheque' | 'NEFT/RTGS';
  referenceNumber: string;
  allocatedInvoice: string;
  allocationStatus: 'ALLOCATED' | 'UNALLOCATED_CREDIT';
  cashierSignoff: string;
}

export interface DebtorAgingRow {
  retailerId: string;
  retailerName: string;
  creditLimit: number;
  current: number; // 0-15d
  bucket16_30: number;
  bucket31_60: number;
  bucket60Plus: number;
  totalOutstanding: number;
  dsoDays: number;
  lastContactDate?: string;
  followupNote?: string;
}

export interface CreditorAgingRow {
  supplierId: string;
  supplierName: string;
  current: number;
  bucket16_30: number;
  bucket30Plus: number;
  totalLiability: number;
  paymentTerms: string;
  status: 'SCHEDULED' | 'PENDING' | 'DISBURSED';
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category: 'Fuel & Fleet' | 'Vehicle Maintenance' | 'Cold Storage Power' | 'Depot Rent' | 'Driver Allowances' | 'Warehouse Packaging';
  description: string;
  amount: number;
  voucherNumber: string;
  approvedBy: string;
  receiptAttached: boolean;
}

export interface CreditNoteRecord {
  id: string;
  cnNumber: string;
  date: string;
  retailerName: string;
  rmaNumber: string;
  reason: 'Product Spoilage / Leakage' | 'Short Supply on Delivery' | 'Pricing Correction';
  amount: number;
  gstReversal: number;
  status: 'APPROVED' | 'APPLIED_TO_LEDGER';
}

// Initial Mock Data
const INITIAL_INVOICES: GSTInvoice[] = [
  {
    id: 'INV-1090',
    invoiceNumber: 'INV-2026-1090',
    orderNumber: 'SO-2026-9021',
    retailerName: 'Green Mart Supermarket',
    retailerGstin: '29ABCDE1234F1Z5',
    date: '2026-11-13',
    dueDate: '2026-11-28',
    taxableAmount: 23333.33,
    cgst: 583.33,
    sgst: 583.33,
    igst: 0,
    totalAmount: 24500,
    paidAmount: 24500,
    balanceDue: 0,
    status: 'PAID',
    hsnSummary: [
      { hsn: '0401', description: 'Fresh Toned Milk Pouches', rate: 5, taxable: 15000, tax: 750 },
      { hsn: '1905', description: 'Artisan Sandwich Bread', rate: 5, taxable: 8333.33, tax: 416.67 },
    ],
  },
  {
    id: 'INV-1088',
    invoiceNumber: 'INV-2026-1088',
    orderNumber: 'SO-2026-8944',
    retailerName: 'Apex Groceries & Provisions',
    retailerGstin: '29BBBBB4321A1Z2',
    date: '2026-11-10',
    dueDate: '2026-11-17',
    taxableAmount: 36380.95,
    cgst: 909.52,
    sgst: 909.52,
    igst: 0,
    totalAmount: 38200,
    paidAmount: 0,
    balanceDue: 38200,
    status: 'OVERDUE',
    hsnSummary: [
      { hsn: '0402', description: 'Dairy Butter & Ghee Packs', rate: 12, taxable: 20000, tax: 2400 },
      { hsn: '2009', description: 'Packaged Fruit Nectars', rate: 12, taxable: 16380.95, tax: 1965.71 },
    ],
  },
  {
    id: 'INV-1085',
    invoiceNumber: 'INV-2026-1085',
    orderNumber: 'SO-2026-8812',
    retailerName: 'Kaveri Fresh & Organics',
    retailerGstin: '29CCCC8877D1Z9',
    date: '2026-11-06',
    dueDate: '2026-12-06',
    taxableAmount: 18857.14,
    cgst: 471.43,
    sgst: 471.43,
    igst: 0,
    totalAmount: 19800,
    paidAmount: 0,
    balanceDue: 19800,
    status: 'UNPAID',
    hsnSummary: [
      { hsn: '0403', description: 'Farm Fresh Set Curd Tubs', rate: 5, taxable: 18857.14, tax: 942.86 },
    ],
  },
  {
    id: 'INV-1077',
    invoiceNumber: 'INV-2026-1077',
    orderNumber: 'SO-2026-8701',
    retailerName: 'Urban Pantry Hyper Retail',
    retailerGstin: '29EEEEE9988B1Z7',
    date: '2026-11-02',
    dueDate: '2026-12-02',
    taxableAmount: 47380.95,
    cgst: 1184.52,
    sgst: 1184.52,
    igst: 0,
    totalAmount: 49750,
    paidAmount: 20000,
    balanceDue: 29750,
    status: 'PARTIAL',
    hsnSummary: [
      { hsn: '0401', description: 'Fresh Pasteurized Milk', rate: 5, taxable: 30000, tax: 1500 },
      { hsn: '1905', description: 'Bakery Confectionery', rate: 5, taxable: 17380.95, tax: 869.05 },
    ],
  },
];

const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'PAY-01',
    receiptNumber: 'REC-2026-0099',
    date: '2026-11-13',
    retailerName: 'Green Mart Supermarket',
    amount: 24500,
    mode: 'UPI',
    referenceNumber: 'UPI/261113009841',
    allocatedInvoice: 'INV-2026-1090',
    allocationStatus: 'ALLOCATED',
    cashierSignoff: 'Rajesh V (Depot Cashier)',
  },
  {
    id: 'PAY-02',
    receiptNumber: 'REC-2026-0098',
    date: '2026-11-11',
    retailerName: 'Annapurna Daily Kirana',
    amount: 15000,
    mode: 'Cash',
    referenceNumber: 'CSH-RUN-N-041',
    allocatedInvoice: 'INV-2026-1065',
    allocationStatus: 'ALLOCATED',
    cashierSignoff: 'Rajesh V (Depot Cashier)',
  },
  {
    id: 'PAY-03',
    receiptNumber: 'REC-2026-0097',
    date: '2026-11-08',
    retailerName: 'Urban Pantry Hyper Retail',
    amount: 20000,
    mode: 'Cheque',
    referenceNumber: 'CHQ-HDFC-009412',
    allocatedInvoice: 'INV-2026-1077',
    allocationStatus: 'ALLOCATED',
    cashierSignoff: 'Rajesh V (Depot Cashier)',
  },
];

const INITIAL_AR_AGING: DebtorAgingRow[] = [
  {
    retailerId: 'RET-001',
    retailerName: 'Green Mart Supermarket',
    creditLimit: 150000,
    current: 44500,
    bucket16_30: 29750,
    bucket31_60: 0,
    bucket60Plus: 0,
    totalOutstanding: 74250,
    dsoDays: 14,
    lastContactDate: '2026-11-11',
    followupNote: 'Promised RTGS transfer on Friday.',
  },
  {
    retailerId: 'RET-002',
    retailerName: 'Apex Groceries & Provisions',
    creditLimit: 80000,
    current: 0,
    bucket16_30: 38200,
    bucket31_60: 40300,
    bucket60Plus: 0,
    totalOutstanding: 78500,
    dsoDays: 34,
    lastContactDate: '2026-11-13',
    followupNote: 'Account placed on credit hold under BR-10.',
  },
  {
    retailerId: 'RET-005',
    retailerName: 'Urban Pantry Hyper Retail',
    creditLimit: 250000,
    current: 125000,
    bucket16_30: 90000,
    bucket31_60: 0,
    bucket60Plus: 0,
    totalOutstanding: 215000,
    dsoDays: 21,
    lastContactDate: '2026-11-12',
    followupNote: 'Regular enterprise payer, 30-day terms active.',
  },
];

const INITIAL_AP_AGING: CreditorAgingRow[] = [
  {
    supplierId: 'SUP-01',
    supplierName: 'Karnataka Milk Federation (Nandini)',
    current: 425000,
    bucket16_30: 0,
    bucket30Plus: 0,
    totalLiability: 425000,
    paymentTerms: 'Net 7 Days',
    status: 'SCHEDULED',
  },
  {
    supplierId: 'SUP-02',
    supplierName: 'Bonn Agro Foods & Bakeries Ltd',
    current: 184500,
    bucket16_30: 0,
    bucket30Plus: 0,
    totalLiability: 184500,
    paymentTerms: 'Net 15 Days',
    status: 'PENDING',
  },
  {
    supplierId: 'SUP-03',
    supplierName: 'Hindustan Beverages & Agro Corp',
    current: 96800,
    bucket16_30: 0,
    bucket30Plus: 0,
    totalLiability: 96800,
    paymentTerms: 'Net 30 Days',
    status: 'PENDING',
  },
];

const INITIAL_EXPENSES: ExpenseRecord[] = [
  { id: 'EXP-101', date: '2026-11-13', category: 'Fuel & Fleet', description: 'Diesel fuel refill for 4 delivery vans (Van KA-01-E-9011 to 9014)', amount: 14200, voucherNumber: 'EX-2026-081', approvedBy: 'Logistics Supervisor', receiptAttached: true },
  { id: 'EXP-102', date: '2026-11-11', category: 'Cold Storage Power', description: 'Depot 1 refrigeration chiller electricity bill', amount: 32400, voucherNumber: 'EX-2026-079', approvedBy: 'Operations GM', receiptAttached: true },
  { id: 'EXP-103', date: '2026-11-09', category: 'Vehicle Maintenance', description: 'Scheduled brake pad replacement & oil change for Van 02', amount: 6800, voucherNumber: 'EX-2026-075', approvedBy: 'Fleet Manager', receiptAttached: true },
];

const INITIAL_CREDIT_NOTES: CreditNoteRecord[] = [
  { id: 'CN-01', cnNumber: 'CN-2026-0041', date: '2026-11-12', retailerName: 'Green Mart Supermarket', rmaNumber: 'RMA-2026-092', reason: 'Product Spoilage / Leakage', amount: 1200, gstReversal: 60, status: 'APPLIED_TO_LEDGER' },
  { id: 'CN-02', cnNumber: 'CN-2026-0040', date: '2026-11-08', retailerName: 'Apex Groceries & Provisions', rmaNumber: 'RMA-2026-088', reason: 'Short Supply on Delivery', amount: 2400, gstReversal: 120, status: 'APPLIED_TO_LEDGER' },
];

export const FinanceHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'payments' | 'receivables' | 'payables' | 'adjustments' | 'tax'>('overview');

  // Master States
  const [invoices, setInvoices] = useState<GSTInvoice[]>(INITIAL_INVOICES);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [creditNotes, setCreditNotes] = useState<CreditNoteRecord[]>(INITIAL_CREDIT_NOTES);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<GSTInvoice | null>(null);
  const [printThermalModal, setPrintThermalModal] = useState(false);
  const [recordPaymentModal, setRecordPaymentModal] = useState(false);
  const [newExpenseModal, setNewExpenseModal] = useState(false);
  const [newCreditNoteModal, setNewCreditNoteModal] = useState(false);

  // Record Payment Form (BR-04)
  const [payRetailer, setPayRetailer] = useState('Apex Groceries & Provisions');
  const [payInvoiceNum, setPayInvoiceNum] = useState('INV-2026-1088');
  const [payAmt, setPayAmt] = useState('38200');
  const [payMode, setPayMode] = useState<'Cash' | 'UPI' | 'Cheque' | 'NEFT/RTGS'>('UPI');
  const [payRef, setPayRef] = useState('UPI/261114009812');

  // New Expense Form
  const [expCategory, setExpCategory] = useState<'Fuel & Fleet' | 'Vehicle Maintenance' | 'Cold Storage Power' | 'Depot Rent' | 'Driver Allowances' | 'Warehouse Packaging'>('Fuel & Fleet');
  const [expDesc, setExpDesc] = useState('');
  const [expAmt, setExpAmt] = useState('');

  // New Credit Note Form
  const [cnRetailer, setCnRetailer] = useState('Apex Groceries & Provisions');
  const [cnRma, setCnRma] = useState('RMA-2026-099');
  const [cnReason, setCnReason] = useState<'Product Spoilage / Leakage' | 'Short Supply on Delivery' | 'Pricing Correction'>('Product Spoilage / Leakage');
  const [cnAmt, setCnAmt] = useState('1500');

  // Financial Metrics Calculation
  const cockpit = useMemo(() => {
    const grossSales = invoices.reduce((acc, inv) => acc + inv.totalAmount, 0) + 1240000; // Simulated historical MTD
    const netCollections = payments.reduce((acc, p) => acc + p.amount, 0) + 1080000;
    const totalAR = INITIAL_AR_AGING.reduce((acc, r) => acc + r.totalOutstanding, 0);
    const totalAP = INITIAL_AP_AGING.reduce((acc, s) => acc + s.totalLiability, 0);
    const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0) + 98000;
    const netCashFlow = netCollections - totalExpenses;
    const collectionEfficiency = grossSales > 0 ? ((netCollections / grossSales) * 100).toFixed(1) : '92.4';

    return {
      grossSales,
      netCollections,
      totalAR,
      totalAP,
      totalExpenses,
      netCashFlow,
      collectionEfficiency,
      dso: 19.4,
    };
  }, [invoices, payments, expenses]);

  // Filtered Invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchSearch =
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.retailerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.orderNumber.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || inv.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [invoices, searchQuery, statusFilter]);

  // Handle Payment Recording (BR-04)
  const handlePostPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(payAmt);
    if (isNaN(amount) || amount <= 0) return;

    const newPayment: PaymentRecord = {
      id: `PAY-${Date.now()}`,
      receiptNumber: `REC-2026-0${payments.length + 100}`,
      date: new Date().toISOString().split('T')[0],
      retailerName: payRetailer,
      amount,
      mode: payMode,
      referenceNumber: payRef,
      allocatedInvoice: payInvoiceNum,
      allocationStatus: 'ALLOCATED',
      cashierSignoff: 'Rajesh V (Depot Cashier)',
    };

    setPayments([newPayment, ...payments]);

    // Update invoice status if matches
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.invoiceNumber === payInvoiceNum) {
          const newPaid = inv.paidAmount + amount;
          const newBalance = Math.max(inv.totalAmount - newPaid, 0);
          return {
            ...inv,
            paidAmount: newPaid,
            balanceDue: newBalance,
            status: newBalance === 0 ? 'PAID' : 'PARTIAL',
          };
        }
        return inv;
      })
    );

    setRecordPaymentModal(false);
  };

  // Handle Create Expense
  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expAmt);
    if (isNaN(amount) || amount <= 0) return;

    const newExp: ExpenseRecord = {
      id: `EXP-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      category: expCategory,
      description: expDesc || 'Approved Operational Expense',
      amount,
      voucherNumber: `EX-2026-0${expenses.length + 82}`,
      approvedBy: 'Finance Controller',
      receiptAttached: true,
    };

    setExpenses([newExp, ...expenses]);
    setNewExpenseModal(false);
    setExpDesc('');
    setExpAmt('');
  };

  // Handle Issue Credit Note
  const handleCreateCreditNote = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(cnAmt);
    if (isNaN(amount) || amount <= 0) return;

    const gstRev = amount * 0.05;
    const newCN: CreditNoteRecord = {
      id: `CN-${Date.now()}`,
      cnNumber: `CN-2026-00${creditNotes.length + 42}`,
      date: new Date().toISOString().split('T')[0],
      retailerName: cnRetailer,
      rmaNumber: cnRma,
      reason: cnReason,
      amount,
      gstReversal: gstRev,
      status: 'APPLIED_TO_LEDGER',
    };

    setCreditNotes([newCN, ...creditNotes]);
    setNewCreditNoteModal(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748B', marginBottom: '4px' }}>
            <span>Corporate Governance</span>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Finance & Cashier Hub</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Banknote style={{ color: '#059669' }} size={28} />
            Finance & Cashier Hub
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: '4px 0 0' }}>
            Cash flow cockpit, GST sales invoices, multi-invoice payment allocation (BR-04), AR/AP aging schedules, expenses & GST returns.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Button
            variant="outline"
            icon={<Download size={15} />}
            onClick={() => alert('Exporting full financial ledger for current fiscal quarter.')}
          >
            Export Ledger
          </Button>
          <Button
            variant="primary"
            icon={<DollarSign size={16} />}
            onClick={() => setRecordPaymentModal(true)}
          >
            Record Collection (BR-04)
          </Button>
        </div>
      </div>

      {/* KPI Cockpit Cards Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        {/* Gross Sales */}
        <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Gross Sales MTD</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#F0FDF4', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', marginTop: '8px' }}>
            {formatCurrency(cockpit.grossSales)}
          </div>
          <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>↑ 12.4% vs last month</span>
          </div>
        </div>

        {/* Net Collections */}
        <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Net Collections</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Wallet size={18} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', marginTop: '8px' }}>
            {formatCurrency(cockpit.netCollections)}
          </div>
          <div style={{ fontSize: '11.5px', color: '#2563EB', marginTop: '4px' }}>
            Efficiency: <span style={{ fontWeight: 600 }}>{cockpit.collectionEfficiency}%</span>
          </div>
        </div>

        {/* Total Receivables AR */}
        <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Accounts Receivable (AR)</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowDownLeft size={18} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#D97706', marginTop: '8px' }}>
            {formatCurrency(cockpit.totalAR)}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>
            DSO: <span style={{ fontWeight: 600, color: '#0F172A' }}>{cockpit.dso} days</span>
          </div>
        </div>

        {/* Total Payables AP */}
        <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Accounts Payable (AP)</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowUpRight size={18} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#DC2626', marginTop: '8px' }}>
            {formatCurrency(cockpit.totalAP)}
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>
            Due across 3 suppliers
          </div>
        </div>

        {/* Net Cash Flow */}
        <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Net Operating Surplus</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: '#F0FDFA', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={18} />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#0D9488', marginTop: '8px' }}>
            {formatCurrency(cockpit.netCashFlow)}
          </div>
          <div style={{ fontSize: '11.5px', color: '#0D9488', marginTop: '4px' }}>
            Healthy runway &gt; 90 days
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid #E2E8F0', paddingBottom: '2px', overflowX: 'auto' }}>
        {[
          { id: 'overview', label: 'Cash Flow Cockpit', icon: <TrendingUp size={15} /> },
          { id: 'invoices', label: 'Invoices & Billing', icon: <Receipt size={15} />, badge: invoices.length },
          { id: 'payments', label: 'Payments Terminal (BR-04)', icon: <DollarSign size={15} /> },
          { id: 'receivables', label: 'AR Aging Schedule', icon: <ArrowDownLeft size={15} /> },
          { id: 'payables', label: 'AP Aging (Suppliers)', icon: <ArrowUpRight size={15} /> },
          { id: 'adjustments', label: 'Expenses & Credit Notes', icon: <FileText size={15} /> },
          { id: 'tax', label: 'GST Tax Center (GSTR-1/3B)', icon: <Percent size={15} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '9px 16px',
              borderRadius: '8px 8px 0 0',
              fontSize: '13px',
              fontWeight: activeTab === tab.id ? 600 : 500,
              color: activeTab === tab.id ? '#059669' : '#64748B',
              background: activeTab === tab.id ? '#FFFFFF' : 'transparent',
              border: '1px solid',
              borderColor: activeTab === tab.id ? '#CBD5E1 #CBD5E1 transparent #CBD5E1' : 'transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              marginBottom: '-1px',
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span style={{ fontSize: '11px', padding: '1px 6px', borderRadius: '10px', background: '#F1F5F9', color: '#475569', fontWeight: 600 }}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ============================================================= */}
      {/* TAB 1: EXECUTIVE CASH FLOW COCKPIT */}
      {/* ============================================================= */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '18px' }}>
            {/* Cash Flow Summary Table */}
            <Card title="Monthly Cash Inflow vs Outflow Trends" subtitle="Cash collections from routes vs procurement and depot OPEX">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '10px' }}>
                {[
                  { month: 'November 2026 (MTD)', inflow: 1104500, outflow: 738000, net: 366500, margin: '33.2%' },
                  { month: 'October 2026', inflow: 2840000, outflow: 1980000, net: 860000, margin: '30.3%' },
                  { month: 'September 2026', inflow: 2620000, outflow: 1850000, net: 770000, margin: '29.4%' },
                ].map((row, idx) => (
                  <div key={idx} style={{ padding: '12px 16px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{row.month}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        Inflow: <span style={{ color: '#16A34A', fontWeight: 600 }}>{formatCurrency(row.inflow)}</span> · Outflow: <span style={{ color: '#DC2626', fontWeight: 600 }}>{formatCurrency(row.outflow)}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                        +{formatCurrency(row.net)}
                      </div>
                      <span style={{ fontSize: '11px', color: '#0D9488', fontWeight: 600 }}>Net Margin {row.margin}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Quick Financial Health Scorecard */}
            <Card title="Working Capital Scorecard" subtitle="Liquidity and risk health checks">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ padding: '10px 12px', background: '#F0FDF4', borderRadius: '6px', border: '1px solid #DCFCE7' }}>
                  <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600 }}>Quick Ratio (Acid-Test)</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#166534', marginTop: '2px' }}>1.84x</div>
                  <div style={{ fontSize: '11px', color: '#166534' }}>Exceeds target benchmark 1.2x</div>
                </div>

                <div style={{ padding: '10px 12px', background: '#EFF6FF', borderRadius: '6px', border: '1px solid #DBEAFE' }}>
                  <div style={{ fontSize: '11px', color: '#1E40AF', fontWeight: 600 }}>Days Sales Outstanding (DSO)</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#1E40AF', marginTop: '2px' }}>19.4 Days</div>
                  <div style={{ fontSize: '11px', color: '#1E40AF' }}>Industry average: 30 days</div>
                </div>

                <div style={{ padding: '10px 12px', background: '#FEF3C7', borderRadius: '6px', border: '1px solid #FDE68A' }}>
                  <div style={{ fontSize: '11px', color: '#92400E', fontWeight: 600 }}>Bad Debt Reserve Ratio</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#92400E', marginTop: '2px' }}>0.42%</div>
                  <div style={{ fontSize: '11px', color: '#92400E' }}>Protected by strict BR-10 credit caps</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 2: INVOICES & BILLING */}
      {/* ============================================================= */}
      {activeTab === 'invoices' && (
        <Card noPadding>
          {/* Filter Toolbar */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between', background: '#FAFAFA' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '360px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Search invoice #, customer name, order #..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', background: '#FFFFFF', outline: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              {['ALL', 'PAID', 'PARTIAL', 'UNPAID', 'OVERDUE'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: statusFilter === status ? 600 : 500,
                    border: '1px solid',
                    borderColor: statusFilter === status ? '#059669' : '#E2E8F0',
                    background: statusFilter === status ? '#ECFDF5' : '#FFFFFF',
                    color: statusFilter === status ? '#065F46' : '#64748B',
                    cursor: 'pointer',
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Invoices Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '12px 18px' }}>Invoice # & Order</th>
                  <th style={{ padding: '12px 16px' }}>Retailer Customer</th>
                  <th style={{ padding: '12px 16px' }}>Invoice Date & Due</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Taxable Amt</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>GST (CGST+SGST)</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Total (₹)</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 18px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{inv.invoiceNumber}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>Order: {inv.orderNumber}</div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 500, color: '#1E293B' }}>{inv.retailerName}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', fontFamily: 'monospace', marginTop: '2px' }}>
                        GSTIN: {inv.retailerGstin}
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ color: '#1E293B' }}>{formatDateOnly(inv.date)}</div>
                      <div style={{ fontSize: '11.5px', color: inv.status === 'OVERDUE' ? '#DC2626' : '#64748B', marginTop: '2px' }}>
                        Due: {formatDateOnly(inv.dueDate)}
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right', color: '#475569' }}>
                      {formatCurrency(inv.taxableAmount)}
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right', color: '#0D9488', fontWeight: 500 }}>
                      {formatCurrency(inv.cgst + inv.sgst + inv.igst)}
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: '#0F172A' }}>{formatCurrency(inv.totalAmount)}</div>
                      {inv.balanceDue > 0 && (
                        <div style={{ fontSize: '11px', color: '#DC2626', marginTop: '2px' }}>
                          Due: {formatCurrency(inv.balanceDue)}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      {inv.status === 'PAID' && <Badge variant="success">Paid</Badge>}
                      {inv.status === 'PARTIAL' && <Badge variant="warning">Partial</Badge>}
                      {inv.status === 'UNPAID' && <Badge variant="navy">Unpaid</Badge>}
                      {inv.status === 'OVERDUE' && <Badge variant="danger">Overdue</Badge>}
                    </td>

                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Printer size={13} />}
                          onClick={() => {
                            setSelectedInvoiceForPrint(inv);
                            setPrintThermalModal(true);
                          }}
                        >
                          Print Thermal
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          icon={<Download size={13} />}
                          onClick={() => alert(`Downloading PDF Tax Invoice ${inv.invoiceNumber}`)}
                        >
                          PDF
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
      {/* TAB 3: PAYMENTS RECEIVED TERMINAL (BR-04) */}
      {/* ============================================================= */}
      {activeTab === 'payments' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ padding: '14px 16px', background: '#F0FDFA', border: '1px solid #CCFBF1', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShieldCheck size={22} style={{ color: '#0D9488' }} />
              <div>
                <span style={{ fontWeight: 700, color: '#0F766E', fontSize: '13.5px' }}>
                  Business Rule BR-04 Enforcement:
                </span>
                <span style={{ fontSize: '12.5px', color: '#115E59', marginLeft: '6px' }}>
                  Every customer payment collected must be linked to a specific invoice or designated as unallocated account credit.
                </span>
              </div>
            </div>
            <Button
              size="sm"
              variant="primary"
              icon={<Plus size={14} />}
              onClick={() => setRecordPaymentModal(true)}
            >
              Record Payment Receipt
            </Button>
          </div>

          <Card noPadding>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '12px 18px' }}>Receipt #</th>
                    <th style={{ padding: '12px 16px' }}>Date</th>
                    <th style={{ padding: '12px 16px' }}>Customer Retailer</th>
                    <th style={{ padding: '12px 16px' }}>Payment Mode</th>
                    <th style={{ padding: '12px 16px' }}>Reference / UTR #</th>
                    <th style={{ padding: '12px 16px' }}>Allocated Invoice (BR-04)</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Amount Collected</th>
                    <th style={{ padding: '12px 18px' }}>Cashier Sign-off</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((pay) => (
                    <tr key={pay.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 18px', fontWeight: 600, color: '#0F172A' }}>{pay.receiptNumber}</td>
                      <td style={{ padding: '14px 16px', color: '#64748B' }}>{formatDateOnly(pay.date)}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 500, color: '#1E293B' }}>{pay.retailerName}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <Badge variant="navy" size="sm">{pay.mode}</Badge>
                      </td>
                      <td style={{ padding: '14px 16px', fontFamily: 'monospace', fontSize: '12.5px', color: '#475569' }}>
                        {pay.referenceNumber}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ fontSize: '12px', padding: '3px 8px', borderRadius: '4px', background: '#EFF6FF', color: '#1D4ED8', fontWeight: 600 }}>
                          {pay.allocatedInvoice}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, color: '#16A34A' }}>
                        +{formatCurrency(pay.amount)}
                      </td>
                      <td style={{ padding: '14px 18px', fontSize: '12px', color: '#64748B' }}>
                        {pay.cashierSignoff}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 4: AR AGING SCHEDULE */}
      {/* ============================================================= */}
      {activeTab === 'receivables' && (
        <Card noPadding>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAFAFA' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                Company-Wide Debtor Aging Schedule (AR)
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '2px 0 0' }}>
                Aging buckets computed from invoice due date.
              </p>
            </div>
            <Button size="sm" variant="outline" icon={<Download size={13} />}>Export Schedule</Button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 18px' }}>Retailer Customer</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Credit Limit</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Current (0-15d)</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>16-30 Days</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>31-60 Days</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>60+ Days Overdue</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Total AR Owed</th>
                  <th style={{ padding: '12px 18px' }}>Follow-up Action</th>
                </tr>
              </thead>
              <tbody>
                {INITIAL_AR_AGING.map((row) => (
                  <tr key={row.retailerId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{row.retailerName}</div>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>DSO: {row.dsoDays} days</div>
                    </td>

                    <td style={{ padding: '14px 14px', textAlign: 'right', color: '#64748B' }}>
                      {formatCurrency(row.creditLimit)}
                    </td>

                    <td style={{ padding: '14px 14px', textAlign: 'right', color: '#16A34A', fontWeight: 600 }}>
                      {formatCurrency(row.current)}
                    </td>

                    <td style={{ padding: '14px 14px', textAlign: 'right', color: row.bucket16_30 > 0 ? '#D97706' : '#94A3B8', fontWeight: row.bucket16_30 > 0 ? 600 : 400 }}>
                      {formatCurrency(row.bucket16_30)}
                    </td>

                    <td style={{ padding: '14px 14px', textAlign: 'right', color: row.bucket31_60 > 0 ? '#DC2626' : '#94A3B8', fontWeight: row.bucket31_60 > 0 ? 700 : 400 }}>
                      {formatCurrency(row.bucket31_60)}
                    </td>

                    <td style={{ padding: '14px 14px', textAlign: 'right', color: row.bucket60Plus > 0 ? '#991B1B' : '#94A3B8', fontWeight: row.bucket60Plus > 0 ? 800 : 400 }}>
                      {formatCurrency(row.bucket60Plus)}
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, color: '#0F172A', fontSize: '14px' }}>
                      {formatCurrency(row.totalOutstanding)}
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ fontSize: '12px', color: '#334155' }}>{row.followupNote}</div>
                      <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                        Logged: {row.lastContactDate}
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
      {/* TAB 5: AP AGING (SUPPLIERS) */}
      {/* ============================================================= */}
      {activeTab === 'payables' && (
        <Card noPadding>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAFAFA' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                Supplier Accounts Payable Aging (AP)
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '2px 0 0' }}>
                Disbursements schedule against verified Goods Received Notes.
              </p>
            </div>
            <Button size="sm" variant="primary" icon={<Download size={13} />} onClick={() => alert('Exporting Corporate Bank NEFT Payment Batch (CSV)')}>
              Export Bank NEFT Batch
            </Button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 18px' }}>Supplier / Vendor</th>
                  <th style={{ padding: '12px 16px' }}>Agreed Terms</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Current (0-15d)</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>16-30 Days</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>30+ Days</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Total Net Liability</th>
                  <th style={{ padding: '12px 18px' }}>Disbursement Queue</th>
                </tr>
              </thead>
              <tbody>
                {INITIAL_AP_AGING.map((row) => (
                  <tr key={row.supplierId} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 18px', fontWeight: 600, color: '#0F172A' }}>{row.supplierName}</td>
                    <td style={{ padding: '14px 16px', color: '#64748B' }}>{row.paymentTerms}</td>
                    <td style={{ padding: '14px 14px', textAlign: 'right', fontWeight: 600, color: '#0F172A' }}>{formatCurrency(row.current)}</td>
                    <td style={{ padding: '14px 14px', textAlign: 'right', color: '#94A3B8' }}>{formatCurrency(row.bucket16_30)}</td>
                    <td style={{ padding: '14px 14px', textAlign: 'right', color: '#94A3B8' }}>{formatCurrency(row.bucket30Plus)}</td>
                    <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, color: '#DC2626', fontSize: '14px' }}>
                      {formatCurrency(row.totalLiability)}
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <Badge variant={row.status === 'SCHEDULED' ? 'warning' : 'neutral'} size="sm">
                        {row.status === 'SCHEDULED' ? 'Scheduled for Friday' : 'Under Review'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ============================================================= */}
      {/* TAB 6: EXPENSES & CREDIT NOTES */}
      {/* ============================================================= */}
      {activeTab === 'adjustments' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
          {/* Operating Overheads */}
          <Card
            title="Operating Overheads & Expenses"
            subtitle="Fuel, fleet repairs, cold chain power, and depot maintenance"
            action={
              <Button size="sm" variant="outline" icon={<Plus size={13} />} onClick={() => setNewExpenseModal(true)}>
                Add Expense
              </Button>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {expenses.map((exp) => (
                <div key={exp.id} style={{ padding: '12px 14px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '13.5px' }}>{exp.description}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                      {exp.category} · {formatDateOnly(exp.date)} · Voucher: {exp.voucherNumber}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: '#DC2626' }}>-{formatCurrency(exp.amount)}</div>
                    <span style={{ fontSize: '11px', color: '#16A34A', fontWeight: 500 }}>Approved</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Customer Credit Notes (Linked to RMAs) */}
          <Card
            title="Customer Credit Notes (BR-03)"
            subtitle="Damaged items, returned stock, and price revisions"
            action={
              <Button size="sm" variant="outline" icon={<Plus size={13} />} onClick={() => setNewCreditNoteModal(true)}>
                Issue Credit Note
              </Button>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {creditNotes.map((cn) => (
                <div key={cn.id} style={{ padding: '12px 14px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '13.5px' }}>
                      {cn.cnNumber} · {cn.retailerName}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                      Reason: {cn.reason} · Ref: {cn.rmaNumber}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: '#059669' }}>{formatCurrency(cn.amount)}</div>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>GST Reversal: {formatCurrency(cn.gstReversal)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 7: TAX & GST COMPLIANCE (GSTR-1 / 3B) */}
      {/* ============================================================= */}
      {activeTab === 'tax' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>GSTR-1 Outward Supplies</span>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>{formatCurrency(1264500)}</div>
              <div style={{ fontSize: '12px', color: '#059669', marginTop: '4px' }}>Eligible B2B Invoices: 38 filed</div>
            </div>

            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>GSTR-3B Input Tax Credit (ITC)</span>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#2563EB', marginTop: '6px' }}>{formatCurrency(54200)}</div>
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>Vendor inward supplies matched</div>
            </div>

            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Net GST Cash Payable</span>
              <div style={{ fontSize: '22px', fontWeight: 700, color: '#D97706', marginTop: '6px' }}>{formatCurrency(9025)}</div>
              <div style={{ fontSize: '12px', color: '#16A34A', marginTop: '4px' }}>Filing Due Date: 20th Nov 2026</div>
            </div>
          </div>

          <Card
            title="HSN Summary Breakdown for Return Filing"
            subtitle="Harmonized System of Nomenclature (HSN) tariff report"
            action={
              <Button size="sm" variant="primary" icon={<FileSpreadsheet size={13} />} onClick={() => alert('Exporting GSTR-1 government offline utility JSON file.')}>
                Export GSTR-1 JSON
              </Button>
            }
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11.5px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '10px 14px' }}>HSN Code</th>
                  <th style={{ padding: '10px 14px' }}>Goods Description</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center' }}>GST Rate</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right' }}>Total Taxable Value</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right' }}>CGST</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right' }}>SGST</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right' }}>Total Tax</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 600, fontFamily: 'monospace' }}>0401</td>
                  <td style={{ padding: '10px 14px' }}>Fresh Pasteurized Milk & Cream</td>
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}>5%</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{formatCurrency(680000)}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{formatCurrency(17000)}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{formatCurrency(17000)}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600 }}>{formatCurrency(34000)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 600, fontFamily: 'monospace' }}>1905</td>
                  <td style={{ padding: '10px 14px' }}>Bread, Pastry, Cakes & Biscuits</td>
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}>5%</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{formatCurrency(310000)}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{formatCurrency(7750)}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{formatCurrency(7750)}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600 }}>{formatCurrency(15500)}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 600, fontFamily: 'monospace' }}>2009</td>
                  <td style={{ padding: '10px 14px' }}>Fruit Juices & Vegetable Juices</td>
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}>12%</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{formatCurrency(274500)}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{formatCurrency(16470)}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>{formatCurrency(16470)}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600 }}>{formatCurrency(32940)}</td>
                </tr>
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: THERMAL PRINT PREVIEW (80mm POS RECEIPT) */}
      {/* ------------------------------------------------------------- */}
      {selectedInvoiceForPrint && (
        <Modal
          isOpen={printThermalModal}
          onClose={() => setPrintThermalModal(false)}
          title="Tax Invoice - Thermal Print Layout (80mm)"
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                fontFamily: 'monospace',
                fontSize: '12px',
                lineHeight: 1.4,
                background: '#FFFFFF',
                padding: '16px',
                border: '1px dashed #94A3B8',
                borderRadius: '6px',
                color: '#0F172A',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                <div style={{ fontWeight: 800, fontSize: '15px' }}>DELIVSHOP DISTRIBUTION DEPOT</div>
                <div>CENTRAL REFRIGERATED FACILITY WH-01</div>
                <div>GSTIN: 29AABCB0921P1Z9</div>
                <div>Ph: +91 80 4455 6677</div>
                <div>----------------------------------------</div>
                <div style={{ fontWeight: 700 }}>GST TAX INVOICE</div>
                <div>----------------------------------------</div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Invoice: {selectedInvoiceForPrint.invoiceNumber}</span>
                <span>Date: {formatDateOnly(selectedInvoiceForPrint.date)}</span>
              </div>
              <div>Customer: {selectedInvoiceForPrint.retailerName}</div>
              <div>Buyer GSTIN: {selectedInvoiceForPrint.retailerGstin}</div>
              <div>----------------------------------------</div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', fontWeight: 700, margin: '4px 0' }}>
                <span>Item/HSN</span>
                <span style={{ textAlign: 'center' }}>Taxable</span>
                <span style={{ textAlign: 'right' }}>Total</span>
              </div>
              <div>----------------------------------------</div>

              {selectedInvoiceForPrint.hsnSummary.map((item, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', margin: '4px 0' }}>
                  <span>{item.description} ({item.hsn})</span>
                  <span style={{ textAlign: 'center' }}>{formatCurrency(item.taxable)}</span>
                  <span style={{ textAlign: 'right' }}>{formatCurrency(item.taxable + item.tax)}</span>
                </div>
              ))}
              <div>----------------------------------------</div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>CGST (Output):</span>
                <span>{formatCurrency(selectedInvoiceForPrint.cgst)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>SGST (Output):</span>
                <span>{formatCurrency(selectedInvoiceForPrint.sgst)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '14px', marginTop: '6px' }}>
                <span>GRAND TOTAL:</span>
                <span>{formatCurrency(selectedInvoiceForPrint.totalAmount)}</span>
              </div>
              <div>----------------------------------------</div>
              <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '11px', color: '#64748B' }}>
                Subject to Bengaluru Jurisdiction.<br />This is a computer generated invoice.
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button variant="outline" onClick={() => setPrintThermalModal(false)}>Close</Button>
              <Button variant="primary" icon={<Printer size={14} />} onClick={() => window.print()}>
                Send to Thermal POS Printer
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: RECORD PAYMENT RECEIPT (BR-04) */}
      {/* ------------------------------------------------------------- */}
      <Modal
        isOpen={recordPaymentModal}
        onClose={() => setRecordPaymentModal(false)}
        title="Record Customer Collection (BR-04)"
        size="md"
      >
        <form onSubmit={handlePostPayment} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ padding: '10px 12px', background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: '6px', fontSize: '12px', color: '#92400E' }}>
            <strong>Rule BR-04:</strong> Every collection must be allocated to an open invoice or explicitly marked as customer deposit credit.
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Select Retailer Customer *</label>
            <select
              value={payRetailer}
              onChange={(e) => setPayRetailer(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
            >
              <option value="Apex Groceries & Provisions">Apex Groceries & Provisions</option>
              <option value="Green Mart Supermarket">Green Mart Supermarket</option>
              <option value="Kaveri Fresh & Organics">Kaveri Fresh & Organics</option>
              <option value="Urban Pantry Hyper Retail">Urban Pantry Hyper Retail</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Allocate to Invoice (BR-04) *</label>
            <select
              value={payInvoiceNum}
              onChange={(e) => setPayInvoiceNum(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
            >
              <option value="INV-2026-1088">INV-2026-1088 (Overdue - Due ₹38,200)</option>
              <option value="INV-2026-1085">INV-2026-1085 (Unpaid - Due ₹19,800)</option>
              <option value="INV-2026-1077">INV-2026-1077 (Partial - Due ₹29,750)</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Amount Collected (₹) *</label>
              <input
                type="number"
                required
                value={payAmt}
                onChange={(e) => setPayAmt(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Payment Instrument *</label>
              <select
                value={payMode}
                onChange={(e) => setPayMode(e.target.value as any)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
              >
                <option value="UPI">UPI Digital Payment</option>
                <option value="Cash">Route Cash Handover</option>
                <option value="NEFT/RTGS">NEFT / RTGS Bank Transfer</option>
                <option value="Cheque">Merchant Cheque</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Transaction Reference / UTR Number</label>
            <input
              type="text"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="outline" type="button" onClick={() => setRecordPaymentModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Post Receipt & Update Invoice
            </Button>
          </div>
        </form>
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* MODAL: ADD EXPENSE */}
      {/* ------------------------------------------------------------- */}
      <Modal
        isOpen={newExpenseModal}
        onClose={() => setNewExpenseModal(false)}
        title="Record Depot Operating Expense"
        size="md"
      >
        <form onSubmit={handleCreateExpense} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Expense Category *</label>
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value as any)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
            >
              <option value="Fuel & Fleet">Fuel & Fleet Refill</option>
              <option value="Vehicle Maintenance">Vehicle Maintenance & Servicing</option>
              <option value="Cold Storage Power">Cold Storage & Chiller Power</option>
              <option value="Depot Rent">Depot Warehouse Facility Rent</option>
              <option value="Driver Allowances">Driver Route Allowances</option>
              <option value="Warehouse Packaging">Warehouse Strapping & Packaging</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Amount (₹) *</label>
            <input
              type="number"
              required
              placeholder="e.g. 8500"
              value={expAmt}
              onChange={(e) => setExpAmt(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Description & Purpose *</label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Diesel fuel top-up for delivery route runs."
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="outline" type="button" onClick={() => setNewExpenseModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Submit Expense</Button>
          </div>
        </form>
      </Modal>

      {/* ------------------------------------------------------------- */}
      {/* MODAL: ISSUE CREDIT NOTE (BR-03) */}
      {/* ------------------------------------------------------------- */}
      <Modal
        isOpen={newCreditNoteModal}
        onClose={() => setNewCreditNoteModal(false)}
        title="Issue Customer Credit Note (BR-03)"
        size="md"
      >
        <form onSubmit={handleCreateCreditNote} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Customer Retailer *</label>
            <select
              value={cnRetailer}
              onChange={(e) => setCnRetailer(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
            >
              <option value="Apex Groceries & Provisions">Apex Groceries & Provisions</option>
              <option value="Green Mart Supermarket">Green Mart Supermarket</option>
              <option value="Kaveri Fresh & Organics">Kaveri Fresh & Organics</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Linked Return RMA #</label>
              <input
                type="text"
                value={cnRma}
                onChange={(e) => setCnRma(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Credit Note Amount (₹) *</label>
              <input
                type="number"
                required
                value={cnAmt}
                onChange={(e) => setCnAmt(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>Reason for Adjustment *</label>
            <select
              value={cnReason}
              onChange={(e) => setCnReason(e.target.value as any)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '13px', marginTop: '4px', background: '#FFFFFF' }}
            >
              <option value="Product Spoilage / Leakage">Product Spoilage / Leakage</option>
              <option value="Short Supply on Delivery">Short Supply on Delivery</option>
              <option value="Pricing Correction">Pricing Correction</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <Button variant="outline" type="button" onClick={() => setNewCreditNoteModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Issue Credit Note</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
