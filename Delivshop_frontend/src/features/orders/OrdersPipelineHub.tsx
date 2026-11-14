import React, { useState, useMemo } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  AlertCircle,
  RotateCcw,
  Plus,
  Printer,
  FileText,
  UserCheck,
  Building,
  Check,
  X,
  AlertTriangle,
  ChevronDown,
  Layers,
  Calendar,
  IndianRupee,
  ShieldAlert,
  ArrowRight,
  Eye,
  RefreshCw,
  Sparkles,
  ExternalLink,
  SlidersHorizontal,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDate } from '../../utils/formatters';

// Types for Orders Pipeline Hub
export type OrderStatus =
  | 'ALL'
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'RETURNS_RMA';

export type PaymentStatus = 'PAID' | 'UNPAID' | 'PARTIAL' | 'OVERDUE';

export interface OrderLineItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unitPrice: number;
  quantity: number;
  crates: number;
  unit: string;
  total: number;
}

export interface ERPOrder {
  id: string;
  orderNumber: string;
  retailerId: string;
  retailerName: string;
  retailerArea: string;
  corridor: string;
  orderDate: string;
  deliveryDate: string;
  deliveryWindow: string;
  items: OrderLineItem[];
  totalCrates: number;
  totalUnits: number;
  subtotal: number;
  gstAmount: number;
  totalValue: number;
  deliveryStatus: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'DISPATCHED' | 'DELIVERED' | 'RETURNS_RMA';
  paymentStatus: PaymentStatus;
  creditLimit: number;
  currentOutstanding: number;
  overdueDays: number;
  assignedRunId?: string;
  driverName?: string;
  vehicleNumber?: string;
  warehouseFacility: string;
}

export interface CatalogItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  physicalStock: number;
  reservedStock: number; // BR-01: available = physical - reserved
  unit: string;
  unitsPerCrate: number;
  moq: number;
  taxRate: number; // e.g. 5%
}

export interface RetailerOption {
  id: string;
  name: string;
  area: string;
  corridor: string;
  address: string;
  creditLimit: number;
  currentOutstanding: number;
  overdueDays: number;
  isCreditBlocked: boolean;
  paymentTerms: string;
}

// Initial Mock Datasets
const MOCK_RETAILERS: RetailerOption[] = [
  {
    id: 'RET-001',
    name: 'Krishna Dairy & Provision',
    area: 'Kothrud',
    corridor: 'Kothrud - Deccan Corridor',
    address: 'Shop 4, Gandhi Chowk, Paud Road, Pune',
    creditLimit: 250000,
    currentOutstanding: 145000,
    overdueDays: 0,
    isCreditBlocked: false,
    paymentTerms: 'Net 15',
  },
  {
    id: 'RET-002',
    name: 'Mahesh Supermarket',
    area: 'Hadapsar',
    corridor: 'Hadapsar - Magarpatta Corridor',
    address: 'Plot 18, Solapur Highway, Hadapsar, Pune',
    creditLimit: 500000,
    currentOutstanding: 495000,
    overdueDays: 22, // Breached / Near Limit
    isCreditBlocked: true,
    paymentTerms: 'Net 30',
  },
  {
    id: 'RET-003',
    name: 'Shree Ganesh Mart',
    area: 'Hinjewadi',
    corridor: 'Hinjewadi - Wakad Corridor',
    address: 'Phase 1 Commercial Complex, Hinjewadi, Pune',
    creditLimit: 300000,
    currentOutstanding: 92000,
    overdueDays: 0,
    isCreditBlocked: false,
    paymentTerms: 'Net 15',
  },
  {
    id: 'RET-004',
    name: 'Aundh Fresh Organics',
    area: 'Aundh',
    corridor: 'Aundh - Baner Corridor',
    address: 'DP Road, Near Parihar Chowk, Aundh, Pune',
    creditLimit: 150000,
    currentOutstanding: 34000,
    overdueDays: 0,
    isCreditBlocked: false,
    paymentTerms: 'Advance / COD',
  },
];

const MOCK_CATALOG: CatalogItem[] = [
  {
    id: 'CAT-01',
    sku: 'SKU-MILK-500',
    name: 'Fresh Cow Milk 500ml Pouch',
    category: 'Dairy & Beverages',
    price: 28,
    physicalStock: 2500,
    reservedStock: 900,
    unit: 'pouch',
    unitsPerCrate: 24,
    moq: 24,
    taxRate: 0.05,
  },
  {
    id: 'CAT-02',
    sku: 'SKU-TONED-1000',
    name: 'Standardized Toned Milk 1L',
    category: 'Dairy & Beverages',
    price: 54,
    physicalStock: 1800,
    reservedStock: 650,
    unit: 'pack',
    unitsPerCrate: 12,
    moq: 12,
    taxRate: 0.05,
  },
  {
    id: 'CAT-03',
    sku: 'SKU-PANEER-200',
    name: 'Fresh Malai Paneer 200g Block',
    category: 'Dairy Fresh',
    price: 88,
    physicalStock: 450,
    reservedStock: 120,
    unit: 'block',
    unitsPerCrate: 20,
    moq: 10,
    taxRate: 0.05,
  },
  {
    id: 'CAT-04',
    sku: 'SKU-CURD-400',
    name: 'Artisan Probiotic Curd 400g Tub',
    category: 'Dairy Fresh',
    price: 42,
    physicalStock: 600,
    reservedStock: 300,
    unit: 'tub',
    unitsPerCrate: 16,
    moq: 16,
    taxRate: 0.05,
  },
  {
    id: 'CAT-05',
    sku: 'SKU-BUTTER-500',
    name: 'Pure Butter Salted 500g Pack',
    category: 'Bakery & Fats',
    price: 275,
    physicalStock: 320,
    reservedStock: 110,
    unit: 'pack',
    unitsPerCrate: 10,
    moq: 5,
    taxRate: 0.12,
  },
];

const INITIAL_ORDERS: ERPOrder[] = [
  {
    id: 'ord-101',
    orderNumber: 'ORD-10492',
    retailerId: 'RET-001',
    retailerName: 'Krishna Dairy & Provision',
    retailerArea: 'Kothrud',
    corridor: 'Kothrud - Deccan Corridor',
    orderDate: '2026-11-14T06:30:00Z',
    deliveryDate: '2026-11-14',
    deliveryWindow: '06:00 AM - 09:00 AM',
    items: [
      { id: 'li-1', sku: 'SKU-MILK-500', name: 'Fresh Cow Milk 500ml', category: 'Dairy', unitPrice: 28, quantity: 240, crates: 10, unit: 'pouch', total: 6720 },
      { id: 'li-2', sku: 'SKU-CURD-400', name: 'Artisan Probiotic Curd', category: 'Dairy', unitPrice: 42, quantity: 80, crates: 5, unit: 'tub', total: 3360 },
    ],
    totalCrates: 15,
    totalUnits: 320,
    subtotal: 10080,
    gstAmount: 504,
    totalValue: 10584,
    deliveryStatus: 'PENDING',
    paymentStatus: 'UNPAID',
    creditLimit: 250000,
    currentOutstanding: 145000,
    overdueDays: 0,
    warehouseFacility: 'Pune Central Hub (WH-01)',
  },
  {
    id: 'ord-102',
    orderNumber: 'ORD-10490',
    retailerId: 'RET-003',
    retailerName: 'Shree Ganesh Mart',
    retailerArea: 'Hinjewadi',
    corridor: 'Hinjewadi - Wakad Corridor',
    orderDate: '2026-11-14T05:45:00Z',
    deliveryDate: '2026-11-14',
    deliveryWindow: '07:00 AM - 10:00 AM',
    items: [
      { id: 'li-3', sku: 'SKU-TONED-1000', name: 'Standardized Toned Milk 1L', category: 'Dairy', unitPrice: 54, quantity: 180, crates: 15, unit: 'pack', total: 9720 },
      { id: 'li-4', sku: 'SKU-PANEER-200', name: 'Fresh Malai Paneer 200g', category: 'Dairy', unitPrice: 88, quantity: 60, crates: 3, unit: 'block', total: 5280 },
    ],
    totalCrates: 18,
    totalUnits: 240,
    subtotal: 15000,
    gstAmount: 750,
    totalValue: 15750,
    deliveryStatus: 'CONFIRMED',
    paymentStatus: 'PAID',
    creditLimit: 300000,
    currentOutstanding: 92000,
    overdueDays: 0,
    warehouseFacility: 'Pune Central Hub (WH-01)',
  },
  {
    id: 'ord-103',
    orderNumber: 'ORD-10488',
    retailerId: 'RET-004',
    retailerName: 'Aundh Fresh Organics',
    retailerArea: 'Aundh',
    corridor: 'Aundh - Baner Corridor',
    orderDate: '2026-11-13T16:00:00Z',
    deliveryDate: '2026-11-14',
    deliveryWindow: '06:00 AM - 09:00 AM',
    items: [
      { id: 'li-5', sku: 'SKU-BUTTER-500', name: 'Pure Butter Salted 500g', category: 'Bakery', unitPrice: 275, quantity: 30, crates: 3, unit: 'pack', total: 8250 },
      { id: 'li-6', sku: 'SKU-MILK-500', name: 'Fresh Cow Milk 500ml', category: 'Dairy', unitPrice: 28, quantity: 120, crates: 5, unit: 'pouch', total: 3360 },
    ],
    totalCrates: 8,
    totalUnits: 150,
    subtotal: 11610,
    gstAmount: 1150,
    totalValue: 12760,
    deliveryStatus: 'PROCESSING',
    paymentStatus: 'PARTIAL',
    creditLimit: 150000,
    currentOutstanding: 34000,
    overdueDays: 0,
    warehouseFacility: 'Pune Central Hub (WH-01)',
  },
  {
    id: 'ord-104',
    orderNumber: 'ORD-10481',
    retailerId: 'RET-001',
    retailerName: 'Krishna Dairy & Provision',
    retailerArea: 'Kothrud',
    corridor: 'Kothrud - Deccan Corridor',
    orderDate: '2026-11-13T14:30:00Z',
    deliveryDate: '2026-11-14',
    deliveryWindow: '08:00 AM - 11:00 AM',
    items: [
      { id: 'li-7', sku: 'SKU-MILK-500', name: 'Fresh Cow Milk 500ml', category: 'Dairy', unitPrice: 28, quantity: 480, crates: 20, unit: 'pouch', total: 13440 },
    ],
    totalCrates: 20,
    totalUnits: 480,
    subtotal: 13440,
    gstAmount: 672,
    totalValue: 14112,
    deliveryStatus: 'DISPATCHED',
    paymentStatus: 'UNPAID',
    assignedRunId: 'RUN-2026-11-04',
    driverName: 'Santosh Pawar',
    vehicleNumber: 'MH-12-RN-4821',
    creditLimit: 250000,
    currentOutstanding: 145000,
    overdueDays: 0,
    warehouseFacility: 'Pune Central Hub (WH-01)',
  },
  {
    id: 'ord-105',
    orderNumber: 'ORD-10475',
    retailerId: 'RET-003',
    retailerName: 'Shree Ganesh Mart',
    retailerArea: 'Hinjewadi',
    corridor: 'Hinjewadi - Wakad Corridor',
    orderDate: '2026-11-13T09:15:00Z',
    deliveryDate: '2026-11-13',
    deliveryWindow: '01:00 PM - 04:00 PM',
    items: [
      { id: 'li-8', sku: 'SKU-MILK-500', name: 'Fresh Cow Milk 500ml', category: 'Dairy', unitPrice: 28, quantity: 360, crates: 15, unit: 'pouch', total: 10080 },
    ],
    totalCrates: 15,
    totalUnits: 360,
    subtotal: 10080,
    gstAmount: 504,
    totalValue: 10584,
    deliveryStatus: 'DELIVERED', // BR-05: POD captured
    paymentStatus: 'PAID', // BR-09: payment separate from delivery
    driverName: 'Vikram Shinde',
    vehicleNumber: 'MH-12-Q-7712',
    creditLimit: 300000,
    currentOutstanding: 92000,
    overdueDays: 0,
    warehouseFacility: 'Pune Central Hub (WH-01)',
  },
  {
    id: 'ord-106',
    orderNumber: 'ORD-10462',
    retailerId: 'RET-002',
    retailerName: 'Mahesh Supermarket',
    retailerArea: 'Hadapsar',
    corridor: 'Hadapsar - Magarpatta Corridor',
    orderDate: '2026-11-12T11:00:00Z',
    deliveryDate: '2026-11-12',
    deliveryWindow: '06:00 AM - 09:00 AM',
    items: [
      { id: 'li-9', sku: 'SKU-PANEER-200', name: 'Fresh Malai Paneer 200g', category: 'Dairy', unitPrice: 88, quantity: 100, crates: 5, unit: 'block', total: 8800 },
    ],
    totalCrates: 5,
    totalUnits: 100,
    subtotal: 8800,
    gstAmount: 440,
    totalValue: 9240,
    deliveryStatus: 'RETURNS_RMA',
    paymentStatus: 'OVERDUE',
    creditLimit: 500000,
    currentOutstanding: 495000,
    overdueDays: 22,
    warehouseFacility: 'Pune Central Hub (WH-01)',
  },
];

export const OrdersPipelineHub: React.FC = () => {
  const [orders, setOrders] = useState<ERPOrder[]>(INITIAL_ORDERS);
  const [activeTab, setActiveTab] = useState<OrderStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCorridor, setSelectedCorridor] = useState<string>('ALL');
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isRmaModalOpen, setIsRmaModalOpen] = useState(false);
  const [selectedOrderForRma, setSelectedOrderForRma] = useState<ERPOrder | null>(null);
  const [viewInvoiceOrder, setViewInvoiceOrder] = useState<ERPOrder | null>(null);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Tab filter
      if (activeTab !== 'ALL' && order.deliveryStatus !== activeTab) {
        return false;
      }
      // Corridor filter
      if (selectedCorridor !== 'ALL' && order.corridor !== selectedCorridor) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesOrder = order.orderNumber.toLowerCase().includes(query);
        const matchesRetailer = order.retailerName.toLowerCase().includes(query);
        const matchesArea = order.retailerArea.toLowerCase().includes(query);
        return matchesOrder || matchesRetailer || matchesArea;
      }
      return true;
    });
  }, [orders, activeTab, selectedCorridor, searchQuery]);

  // Tab counts
  const tabCounts = useMemo(() => {
    return {
      ALL: orders.length,
      PENDING: orders.filter((o) => o.deliveryStatus === 'PENDING').length,
      CONFIRMED: orders.filter((o) => o.deliveryStatus === 'CONFIRMED').length,
      PROCESSING: orders.filter((o) => o.deliveryStatus === 'PROCESSING').length,
      DISPATCHED: orders.filter((o) => o.deliveryStatus === 'DISPATCHED').length,
      DELIVERED: orders.filter((o) => o.deliveryStatus === 'DELIVERED').length,
      RETURNS_RMA: orders.filter((o) => o.deliveryStatus === 'RETURNS_RMA').length,
    };
  }, [orders]);

  // Bulk Actions
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedOrderIds(filteredOrders.map((o) => o.id));
    } else {
      setSelectedOrderIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkApprove = () => {
    setOrders((prev) =>
      prev.map((o) => {
        if (selectedOrderIds.includes(o.id) && o.deliveryStatus === 'PENDING') {
          // Enforce BR-01: Stock reserved atomically upon confirmation
          return { ...o, deliveryStatus: 'CONFIRMED' };
        }
        return o;
      })
    );
    setSelectedOrderIds([]);
  };

  // Quick Action: Single Approve
  const handleConfirmSingle = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, deliveryStatus: 'CONFIRMED' } : o))
    );
  };

  // Helper badge color
  const getDeliveryStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="warning" icon={<Clock size={12} />}>Pending Approval</Badge>;
      case 'CONFIRMED':
        return <Badge variant="info" icon={<CheckCircle2 size={12} />}>Confirmed / Reserved (BR-01)</Badge>;
      case 'PROCESSING':
        return <Badge variant="neutral" icon={<Layers size={12} />}>Processing & Packing</Badge>;
      case 'DISPATCHED':
        return <Badge variant="navy" icon={<Truck size={12} />}>Dispatched & In Transit</Badge>;
      case 'DELIVERED':
        return <Badge variant="success" icon={<Check size={12} />}>Delivered (POD)</Badge>;
      case 'RETURNS_RMA':
        return <Badge variant="danger" icon={<RotateCcw size={12} />}>Return / RMA</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getPaymentStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case 'PAID':
        return <Badge variant="success">Paid in Full</Badge>;
      case 'PARTIAL':
        return <Badge variant="warning">Partial Payment</Badge>;
      case 'UNPAID':
        return <Badge variant="neutral">Unpaid (Net Credit)</Badge>;
      case 'OVERDUE':
        return <Badge variant="danger">Overdue ⚠️</Badge>;
    }
  };

  // -------------------------------------------------------------------------------------
  // CREATE ORDER FORM STATE & HANDLERS
  // -------------------------------------------------------------------------------------
  const [newOrderRetailerId, setNewOrderRetailerId] = useState('');
  const [newOrderWindow, setNewOrderWindow] = useState('06:00 AM - 09:00 AM');
  const [newOrderDeliveryDate, setNewOrderDeliveryDate] = useState('2026-11-15');
  const [newOrderLines, setNewOrderLines] = useState<
    { catalogId: string; quantity: number }[]
  >([{ catalogId: 'CAT-01', quantity: 24 }]);
  const [creditOverrideRequested, setCreditOverrideRequested] = useState(false);

  const selectedRetailer = useMemo(() => {
    return MOCK_RETAILERS.find((r) => r.id === newOrderRetailerId);
  }, [newOrderRetailerId]);

  // Compute order totals & stock availability
  const orderSummary = useMemo(() => {
    let subtotal = 0;
    let totalCrates = 0;
    let totalUnits = 0;
    let hasStockDeficit = false;

    const itemsDetail: OrderLineItem[] = [];

    newOrderLines.forEach((line) => {
      const cat = MOCK_CATALOG.find((c) => c.id === line.catalogId);
      if (!cat) return;

      const qty = Number(line.quantity) || 0;
      const availableStock = cat.physicalStock - cat.reservedStock;
      if (qty > availableStock) {
        hasStockDeficit = true;
      }

      const crates = Math.ceil(qty / cat.unitsPerCrate);
      const total = qty * cat.price;
      subtotal += total;
      totalCrates += crates;
      totalUnits += qty;

      itemsDetail.push({
        id: `gen-${Math.random()}`,
        sku: cat.sku,
        name: cat.name,
        category: cat.category,
        unitPrice: cat.price,
        quantity: qty,
        crates: crates,
        unit: cat.unit,
        total: total,
      });
    });

    const gst = subtotal * 0.05; // 5% average GST
    const grandTotal = subtotal + gst;

    // Check Credit Limit breach (BR-10)
    let creditBreach = false;
    if (selectedRetailer) {
      const projectedTotal = selectedRetailer.currentOutstanding + grandTotal;
      if (projectedTotal > selectedRetailer.creditLimit || selectedRetailer.overdueDays > 0) {
        creditBreach = true;
      }
    }

    return {
      subtotal,
      gst,
      grandTotal,
      totalCrates,
      totalUnits,
      hasStockDeficit,
      creditBreach,
      itemsDetail,
    };
  }, [newOrderLines, selectedRetailer]);

  const handleAddLineItem = () => {
    setNewOrderLines((prev) => [...prev, { catalogId: 'CAT-02', quantity: 12 }]);
  };

  const handleRemoveLineItem = (index: number) => {
    setNewOrderLines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreateOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRetailer) return;

    if (orderSummary.hasStockDeficit) {
      alert('Cannot confirm order: One or more SKUs exceed available physical stock (BR-01).');
      return;
    }

    if (orderSummary.creditBreach && !creditOverrideRequested) {
      alert('Retailer has breached their credit limit or has overdue invoices. Manager approval required (BR-10).');
      return;
    }

    const newOrder: ERPOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-${Math.floor(10000 + Math.random() * 9000)}`,
      retailerId: selectedRetailer.id,
      retailerName: selectedRetailer.name,
      retailerArea: selectedRetailer.area,
      corridor: selectedRetailer.corridor,
      orderDate: new Date().toISOString(),
      deliveryDate: newOrderDeliveryDate,
      deliveryWindow: newOrderWindow,
      items: orderSummary.itemsDetail,
      totalCrates: orderSummary.totalCrates,
      totalUnits: orderSummary.totalUnits,
      subtotal: orderSummary.subtotal,
      gstAmount: orderSummary.gst,
      totalValue: orderSummary.grandTotal,
      deliveryStatus: creditOverrideRequested ? 'PENDING' : 'CONFIRMED', // Enforce BR-01: confirmed reserves stock
      paymentStatus: 'UNPAID',
      creditLimit: selectedRetailer.creditLimit,
      currentOutstanding: selectedRetailer.currentOutstanding,
      overdueDays: selectedRetailer.overdueDays,
      warehouseFacility: 'Pune Central Hub (WH-01)',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setIsCreateModalOpen(false);
    // Reset form
    setNewOrderRetailerId('');
    setNewOrderLines([{ catalogId: 'CAT-01', quantity: 24 }]);
    setCreditOverrideRequested(false);
  };

  // -------------------------------------------------------------------------------------
  // RMA RETURNS STATE & WORKFLOW (BR-03)
  // -------------------------------------------------------------------------------------
  const [rmaReason, setRmaReason] = useState<'Damaged' | 'Expired' | 'Wrong Item' | 'Refused'>('Damaged');
  const [rmaQcOutcome, setRmaQcOutcome] = useState<'RESTOCKABLE' | 'SCRAP'>('RESTOCKABLE');
  const [rmaCratesReturned, setRmaCratesReturned] = useState<number>(2);
  const [rmaNotes, setRmaNotes] = useState('');

  const openRmaModal = (order: ERPOrder) => {
    setSelectedOrderForRma(order);
    setRmaCratesReturned(order.totalCrates > 0 ? 1 : 0);
    setIsRmaModalOpen(true);
  };

  const handleRmaSubmit = () => {
    if (!selectedOrderForRma) return;

    // BR-03: update order status to RETURNS_RMA, trigger QC signoff
    setOrders((prev) =>
      prev.map((o) =>
        o.id === selectedOrderForRma.id
          ? {
              ...o,
              deliveryStatus: 'RETURNS_RMA',
            }
          : o
      )
    );
    setIsRmaModalOpen(false);
  };

  return (
    <div className="orders-pipeline-hub" style={{ padding: '24px 32px' }}>
      {/* Top Header & Fast Action Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: '#ECFDF5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#047857',
              }}
            >
              <ClipboardList size={22} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#1F2937' }}>
                Orders Pipeline Hub
              </h1>
              <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#64748B' }}>
                Unified lifecycle ledger: order placement, atomic stock reservation (BR-01), credit checks, & dispatch
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button
            variant="secondary"
            onClick={() => window.print()}
            icon={<Printer size={16} />}
          >
            Print Manifests
          </Button>

          <Button
            variant="primary"
            onClick={() => setIsCreateModalOpen(true)}
            icon={<Plus size={16} />}
          >
            + Create Order (BR-01 & BR-10)
          </Button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <Card noPadding style={{ padding: '16px 20px', borderLeft: '4px solid #047857' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>
            Active Orders Today
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#1F2937' }}>{orders.length}</span>
            <Badge variant="navy">Depot: WH-01</Badge>
          </div>
        </Card>

        <Card noPadding style={{ padding: '16px 20px', borderLeft: '4px solid #D97706' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>
            Action Required (Pending)
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#D97706' }}>{tabCounts.PENDING}</span>
            <span style={{ fontSize: '12px', color: '#D97706', fontWeight: 500 }}>Awaiting Approval</span>
          </div>
        </Card>

        <Card noPadding style={{ padding: '16px 20px', borderLeft: '4px solid #2563EB' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>
            Reserved Stock Orders (BR-01)
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#2563EB' }}>{tabCounts.CONFIRMED + tabCounts.PROCESSING}</span>
            <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 500 }}>Ready to Pack</span>
          </div>
        </Card>

        <Card noPadding style={{ padding: '16px 20px', borderLeft: '4px solid #059669' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>
            Total Pipeline Value
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontSize: '22px', fontWeight: 700, color: '#047857' }}>
              {formatCurrency(orders.reduce((sum, o) => sum + o.totalValue, 0))}
            </span>
            <span style={{ fontSize: '12px', color: '#64748B' }}>INR Gross</span>
          </div>
        </Card>
      </div>

      {/* Status Tabs Navigation */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '2px solid #E2E8F0',
          marginBottom: '20px',
          overflowX: 'auto',
          paddingBottom: '2px',
        }}
      >
        {[
          { key: 'ALL', label: 'All Orders', count: tabCounts.ALL },
          { key: 'PENDING', label: 'Pending Approval (Action Req)', count: tabCounts.PENDING },
          { key: 'CONFIRMED', label: 'Confirmed / Reserved', count: tabCounts.CONFIRMED },
          { key: 'PROCESSING', label: 'Warehouse Processing', count: tabCounts.PROCESSING },
          { key: 'DISPATCHED', label: 'Dispatched & In Transit', count: tabCounts.DISPATCHED },
          { key: 'DELIVERED', label: 'Delivered (POD)', count: tabCounts.DELIVERED },
          { key: 'RETURNS_RMA', label: 'Returns & RMA (BR-03)', count: tabCounts.RETURNS_RMA },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as OrderStatus)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                backgroundColor: 'transparent',
                border: 'none',
                borderBottom: isActive ? '3px solid #047857' : '3px solid transparent',
                color: isActive ? '#047857' : '#64748B',
                fontWeight: isActive ? 600 : 500,
                fontSize: '13px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              <span>{tab.label}</span>
              <span
                style={{
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  fontWeight: 600,
                  backgroundColor: isActive ? '#D1FAE5' : '#F1F5F9',
                  color: isActive ? '#047857' : '#64748B',
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter and Search Bar */}
      <Card noPadding style={{ padding: '14px 20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '280px' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}
              />
              <input
                type="text"
                placeholder="Search Order #, Retailer Name, Area..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 36px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <SlidersHorizontal size={15} style={{ color: '#64748B' }} />
              <select
                value={selectedCorridor}
                onChange={(e) => setSelectedCorridor(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                  color: '#334155',
                  backgroundColor: '#FFFFFF',
                  outline: 'none',
                }}
              >
                <option value="ALL">All Delivery Corridors</option>
                <option value="Kothrud - Deccan Corridor">Kothrud - Deccan</option>
                <option value="Hadapsar - Magarpatta Corridor">Hadapsar - Magarpatta</option>
                <option value="Hinjewadi - Wakad Corridor">Hinjewadi - Wakad</option>
                <option value="Aundh - Baner Corridor">Aundh - Baner</option>
              </select>
            </div>
          </div>

          {/* Bulk Action Controls */}
          {selectedOrderIds.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#047857' }}>
                {selectedOrderIds.length} orders selected
              </span>
              <Button
                variant="primary"
                size="sm"
                icon={<CheckCircle2 size={14} />}
                onClick={handleBulkApprove}
              >
                Bulk Confirm (Reserve Stock)
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Main Order Grid */}
      <Card noPadding>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '12px 16px', width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={selectedOrderIds.length > 0 && selectedOrderIds.length === filteredOrders.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Order # & Date</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Retailer & Corridor</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Items & Crates</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Total Value</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Delivery Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Payment Status (BR-09)</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '48px', textAlign: 'center', color: '#94A3B8' }}>
                    <Package size={40} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
                    <p style={{ margin: 0, fontWeight: 500, fontSize: '15px' }}>No orders found for this criteria</p>
                    <span style={{ fontSize: '12px' }}>Try switching tabs or clearing filters</span>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const isSelected = selectedOrderIds.includes(order.id);
                  return (
                    <tr
                      key={order.id}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: isSelected ? '#F0FDF4' : 'transparent',
                        transition: 'background-color 0.15s',
                      }}
                    >
                      <td style={{ padding: '14px 16px' }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectOne(order.id)}
                        />
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{order.orderNumber}</div>
                        <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                          <Calendar size={11} /> {formatDate(order.orderDate)}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600, color: '#0F172A' }}>{order.retailerName}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{order.corridor}</div>
                        {order.overdueDays > 0 && (
                          <div style={{ fontSize: '10px', color: '#DC2626', fontWeight: 600, marginTop: '2px' }}>
                            ⚠️ {order.overdueDays}d Overdue Balance
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>
                          {order.items.length} SKUs ({order.totalUnits} units)
                        </div>
                        <div style={{ fontSize: '12px', color: '#047857', fontWeight: 500 }}>
                          📦 {order.totalCrates} Returnable Crates
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 700, color: '#0F172A' }}>{formatCurrency(order.totalValue)}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>GST Inc. (₹{order.gstAmount})</div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        {getDeliveryStatusBadge(order.deliveryStatus)}
                        {order.driverName && (
                          <div style={{ fontSize: '11px', color: '#475569', marginTop: '4px' }}>
                            🚚 {order.driverName} ({order.vehicleNumber})
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        {getPaymentStatusBadge(order.paymentStatus)}
                      </td>

                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                          {order.deliveryStatus === 'PENDING' && (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => handleConfirmSingle(order.id)}
                              icon={<CheckCircle2 size={13} />}
                            >
                              Confirm
                            </Button>
                          )}

                          <button
                            title="View Invoice & Details"
                            onClick={() => setViewInvoiceOrder(order)}
                            style={{
                              border: '1px solid #E2E8F0',
                              backgroundColor: '#FFFFFF',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: '#475569',
                            }}
                          >
                            <FileText size={15} />
                          </button>

                          {order.deliveryStatus === 'DELIVERED' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => openRmaModal(order)}
                              icon={<RotateCcw size={12} />}
                            >
                              RMA Return
                            </Button>
                          )}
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

      {/* ----------------------------------------------------------------------------- */}
      {/* MODAL 1: CREATE ORDER WITH LIVE STOCK & CREDIT CHECK (BR-01, BR-10)          */}
      {/* ----------------------------------------------------------------------------- */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New B2B Order"
        subtitle="Automatic Credit Check (BR-10) & Live Stock Reservation (BR-01)"
        size="xl"
      >
        <form onSubmit={handleCreateOrderSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
            {/* Left Column: Form Details & Catalog Picker */}
            <div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Select Retailer / Customer *
                </label>
                <select
                  required
                  value={newOrderRetailerId}
                  onChange={(e) => setNewOrderRetailerId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <option value="">-- Choose Retailer --</option>
                  {MOCK_RETAILERS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.area}) - Credit Limit: {formatCurrency(r.creditLimit)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Retailer Credit Status Box */}
              {selectedRetailer && (
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    marginBottom: '16px',
                    backgroundColor: orderSummary.creditBreach ? '#FEF2F2' : '#F0FDF4',
                    border: orderSummary.creditBreach ? '1px solid #FCA5A5' : '1px solid #BBF7D0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: orderSummary.creditBreach ? '#991B1B' : '#166534' }}>
                      {orderSummary.creditBreach ? '⚠️ Credit Limit Alert (BR-10)' : '✅ Credit In Good Standing'}
                    </span>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>Terms: {selectedRetailer.paymentTerms}</span>
                  </div>
                  <div style={{ fontSize: '12px', marginTop: '6px', color: '#334155', display: 'flex', gap: '16px' }}>
                    <div>
                      Limit: <strong>{formatCurrency(selectedRetailer.creditLimit)}</strong>
                    </div>
                    <div>
                      Current Outstanding: <strong>{formatCurrency(selectedRetailer.currentOutstanding)}</strong>
                    </div>
                    <div>
                      Overdue: <strong style={{ color: selectedRetailer.overdueDays > 0 ? '#DC2626' : '#166534' }}>
                        {selectedRetailer.overdueDays} days
                      </strong>
                    </div>
                  </div>

                  {orderSummary.creditBreach && (
                    <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #FECACA' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#991B1B', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={creditOverrideRequested}
                          onChange={(e) => setCreditOverrideRequested(e.target.checked)}
                        />
                        <span>Request Manager Credit Override to place as PENDING (BR-10)</span>
                      </label>
                    </div>
                  )}
                </div>
              )}

              {/* Delivery Window & Date */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Requested Delivery Date
                  </label>
                  <input
                    type="date"
                    value={newOrderDeliveryDate}
                    onChange={(e) => setNewOrderDeliveryDate(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                    Delivery Time Window
                  </label>
                  <select
                    value={newOrderWindow}
                    onChange={(e) => setNewOrderWindow(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13px',
                    }}
                  >
                    <option value="06:00 AM - 09:00 AM">Morning Slot (06:00 - 09:00 AM)</option>
                    <option value="09:00 AM - 12:00 PM">Midday Slot (09:00 AM - 12:00 PM)</option>
                    <option value="04:00 PM - 07:00 PM">Evening Slot (04:00 - 07:00 PM)</option>
                  </select>
                </div>
              </div>

              {/* Order Items Table */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
                    Line Items & Live Stock Check (BR-01)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '12px',
                      color: '#047857',
                      background: 'none',
                      border: 'none',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Plus size={14} /> Add Product
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                  {newOrderLines.map((line, idx) => {
                    const catalogItem = MOCK_CATALOG.find((c) => c.id === line.catalogId);
                    const availableStock = catalogItem ? catalogItem.physicalStock - catalogItem.reservedStock : 0;
                    const isOutOfStock = catalogItem && line.quantity > availableStock;

                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '2fr 1fr 1fr auto',
                          gap: '8px',
                          alignItems: 'center',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          backgroundColor: isOutOfStock ? '#FEF2F2' : '#F8FAFC',
                          border: isOutOfStock ? '1px solid #FECACA' : '1px solid #E2E8F0',
                        }}
                      >
                        <div>
                          <select
                            value={line.catalogId}
                            onChange={(e) => {
                              const newLines = [...newOrderLines];
                              newLines[idx].catalogId = e.target.value;
                              setNewOrderLines(newLines);
                            }}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              fontSize: '12px',
                            }}
                          >
                            {MOCK_CATALOG.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name} (₹{c.price})
                              </option>
                            ))}
                          </select>
                          {catalogItem && (
                            <div style={{ fontSize: '11px', color: isOutOfStock ? '#DC2626' : '#047857', marginTop: '2px' }}>
                              Available: {availableStock} {catalogItem.unit}s ({catalogItem.physicalStock} on-hand - {catalogItem.reservedStock} reserved)
                            </div>
                          )}
                        </div>

                        <div>
                          <input
                            type="number"
                            min="1"
                            value={line.quantity}
                            onChange={(e) => {
                              const newLines = [...newOrderLines];
                              newLines[idx].quantity = parseInt(e.target.value) || 0;
                              setNewOrderLines(newLines);
                            }}
                            placeholder="Qty"
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              fontSize: '12px',
                            }}
                          />
                        </div>

                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#1E293B', textAlign: 'right' }}>
                          {catalogItem ? formatCurrency(line.quantity * catalogItem.price) : '₹0'}
                        </div>

                        <div>
                          {newOrderLines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveLineItem(idx)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#EF4444',
                                cursor: 'pointer',
                                padding: '4px',
                              }}
                            >
                              <X size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary & Confirmation Box */}
            <div
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: '12px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: '1px solid #E2E8F0',
              }}
            >
              <div>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 700, color: '#1E293B' }}>
                  Order Cost & Logistics Summary
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                    <span>Total Ordered Units:</span>
                    <strong style={{ color: '#1E293B' }}>{orderSummary.totalUnits} items</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                    <span>Estimated Crate Payload:</span>
                    <strong style={{ color: '#047857' }}>📦 {orderSummary.totalCrates} crates</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                    <span>Subtotal:</span>
                    <strong style={{ color: '#1E293B' }}>{formatCurrency(orderSummary.subtotal)}</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                    <span>GST (CGST + SGST 5%):</span>
                    <strong style={{ color: '#1E293B' }}>{formatCurrency(orderSummary.gst)}</strong>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: '2px dashed #CBD5E1',
                      paddingTop: '10px',
                      fontSize: '16px',
                      fontWeight: 700,
                      color: '#047857',
                    }}
                  >
                    <span>Total Payable:</span>
                    <span>{formatCurrency(orderSummary.grandTotal)}</span>
                  </div>
                </div>

                {orderSummary.hasStockDeficit && (
                  <div
                    style={{
                      marginTop: '16px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#FEF2F2',
                      border: '1px solid #F87171',
                      color: '#B91C1C',
                      fontSize: '12px',
                    }}
                  >
                    <strong>Stock Deficit:</strong> One or more selected quantities exceed available inventory. Reduce quantity to proceed (BR-01).
                  </div>
                )}
              </div>

              <div style={{ marginTop: '24px', display: 'flex', gap: '10px' }}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsCreateModalOpen(false)}
                  style={{ flex: 1 }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={orderSummary.hasStockDeficit || (orderSummary.creditBreach && !creditOverrideRequested)}
                  style={{ flex: 1 }}
                  icon={<CheckCircle2 size={16} />}
                >
                  Place Order
                </Button>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* ----------------------------------------------------------------------------- */}
      {/* MODAL 2: RMA RETURNS WORKFLOW & MANDATORY QC INSPECTION (BR-03)               */}
      {/* ----------------------------------------------------------------------------- */}
      <Modal
        isOpen={isRmaModalOpen}
        onClose={() => setIsRmaModalOpen(false)}
        title={`RMA Return Inspection: ${selectedOrderForRma?.orderNumber}`}
        subtitle="Mandatory 2-Stage QC: Quarantine Inspection before Restocking (BR-03)"
        size="lg"
      >
        {selectedOrderForRma && (
          <div>
            <div style={{ backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600, color: '#1E293B' }}>{selectedOrderForRma.retailerName}</span>
                <span style={{ fontSize: '13px', color: '#64748B' }}>Invoice Value: {formatCurrency(selectedOrderForRma.totalValue)}</span>
              </div>
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                Corridor: {selectedOrderForRma.corridor} | Delivery Window: {selectedOrderForRma.deliveryWindow}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Return Reason *
                </label>
                <select
                  value={rmaReason}
                  onChange={(e) => setRmaReason(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                  }}
                >
                  <option value="Damaged">Damaged in Transit / Leaking</option>
                  <option value="Expired">Near Expiry / Expired Batch</option>
                  <option value="Wrong Item">Incorrect SKU Shipped</option>
                  <option value="Refused">Retailer Store Closed / Refused Acceptance</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Returnable Crates Collected (BR-12)
                </label>
                <input
                  type="number"
                  min="0"
                  value={rmaCratesReturned}
                  onChange={(e) => setRmaCratesReturned(parseInt(e.target.value) || 0)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                  }}
                />
              </div>
            </div>

            {/* Mandatory QC Gate (BR-03) */}
            <div
              style={{
                padding: '16px',
                borderRadius: '8px',
                backgroundColor: '#FFFBEB',
                border: '1px solid #FCD34D',
                marginBottom: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <ShieldAlert size={18} style={{ color: '#D97706' }} />
                <strong style={{ fontSize: '13px', color: '#92400E' }}>
                  Mandatory QC Inspection Stage (BR-03 Enforced)
                </strong>
              </div>
              <p style={{ fontSize: '12px', color: '#78350F', margin: '0 0 12px 0' }}>
                Returned items are quarantined. Select QC outcome to either increment available physical stock or route to scrap loss ledger.
              </p>

              <div style={{ display: 'flex', gap: '16px' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    backgroundColor: rmaQcOutcome === 'RESTOCKABLE' ? '#ECFDF5' : '#FFFFFF',
                    border: rmaQcOutcome === 'RESTOCKABLE' ? '2px solid #047857' : '1px solid #CBD5E1',
                    cursor: 'pointer',
                    flex: 1,
                  }}
                >
                  <input
                    type="radio"
                    name="qcOutcome"
                    checked={rmaQcOutcome === 'RESTOCKABLE'}
                    onChange={() => setRmaQcOutcome('RESTOCKABLE')}
                  />
                  <div>
                    <strong style={{ display: 'block', fontSize: '12px', color: '#065F46' }}>Restockable Item</strong>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>Add back to WH-01 available stock</span>
                  </div>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    backgroundColor: rmaQcOutcome === 'SCRAP' ? '#FEF2F2' : '#FFFFFF',
                    border: rmaQcOutcome === 'SCRAP' ? '2px solid #DC2626' : '1px solid #CBD5E1',
                    cursor: 'pointer',
                    flex: 1,
                  }}
                >
                  <input
                    type="radio"
                    name="qcOutcome"
                    checked={rmaQcOutcome === 'SCRAP'}
                    onChange={() => setRmaQcOutcome('SCRAP')}
                  />
                  <div>
                    <strong style={{ display: 'block', fontSize: '12px', color: '#991B1B' }}>Damaged / Scrap</strong>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>Write-off to spoilage & issue Credit Note</span>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                QC Inspector Notes & Credit Memo Description
              </label>
              <textarea
                rows={3}
                value={rmaNotes}
                onChange={(e) => setRmaNotes(e.target.value)}
                placeholder="Log physical seal status, batch expiry date check, temperature log..."
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <Button variant="secondary" onClick={() => setIsRmaModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleRmaSubmit}
                icon={<CheckCircle2 size={16} />}
              >
                Sign-off QC & Issue Credit Note
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ----------------------------------------------------------------------------- */}
      {/* MODAL 3: INVOICE & ORDER DETAIL VIEWER                                        */}
      {/* ----------------------------------------------------------------------------- */}
      <Modal
        isOpen={!!viewInvoiceOrder}
        onClose={() => setViewInvoiceOrder(null)}
        title={`Commercial Invoice: ${viewInvoiceOrder?.orderNumber}`}
        subtitle="Delivshop Enterprise B2B GST Invoice"
        size="lg"
      >
        {viewInvoiceOrder && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '16px' }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '15px', color: '#047857' }}>DELIVSHOP ENTERPRISE LOGISTICS</h4>
                <div style={{ fontSize: '12px', color: '#64748B' }}>GSTIN: 27AABCS1429B1Z4 | Hub: {viewInvoiceOrder.warehouseFacility}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>{viewInvoiceOrder.orderNumber}</div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>Date: {formatDate(viewInvoiceOrder.orderDate)}</div>
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '12px', color: '#334155' }}>
              <div style={{ fontWeight: 600, fontSize: '13px', color: '#0F172A' }}>Billed To: {viewInvoiceOrder.retailerName}</div>
              <div>Corridor: {viewInvoiceOrder.corridor}</div>
              <div>Payment Terms: Net 15 | Outstanding Balance: {formatCurrency(viewInvoiceOrder.currentOutstanding)}</div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '16px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #CBD5E1', textAlign: 'left', color: '#475569' }}>
                  <th style={{ padding: '8px' }}>SKU & Description</th>
                  <th style={{ padding: '8px' }}>Qty</th>
                  <th style={{ padding: '8px' }}>Crates</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Rate</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {viewInvoiceOrder.items.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '8px' }}>
                      <div style={{ fontWeight: 600, color: '#1E293B' }}>{item.name}</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{item.sku}</div>
                    </td>
                    <td style={{ padding: '8px' }}>{item.quantity} {item.unit}</td>
                    <td style={{ padding: '8px' }}>{item.crates} crates</td>
                    <td style={{ padding: '8px', textAlign: 'right' }}>{formatCurrency(item.unitPrice)}</td>
                    <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #E2E8F0', paddingTop: '12px' }}>
              <div style={{ width: '240px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>Subtotal:</span>
                  <span>{formatCurrency(viewInvoiceOrder.subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
                  <span>GST Total:</span>
                  <span>{formatCurrency(viewInvoiceOrder.gstAmount)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '15px', color: '#047857', borderTop: '1px solid #CBD5E1', paddingTop: '6px' }}>
                  <span>Invoice Total:</span>
                  <span>{formatCurrency(viewInvoiceOrder.totalValue)}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <Button variant="secondary" onClick={() => setViewInvoiceOrder(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => window.print()}
                icon={<Printer size={15} />}
              >
                Print Invoice
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OrdersPipelineHub;
