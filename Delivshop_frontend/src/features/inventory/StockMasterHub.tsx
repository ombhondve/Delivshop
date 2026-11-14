import React, { useState, useMemo } from 'react';
import {
  Boxes,
  Building2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  ArrowUpDown,
  RefreshCw,
  Plus,
  Sliders,
  Calendar,
  Layers,
  ArrowRightLeft,
  FileText,
  Clock,
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
  X,
  Check,
  AlertCircle,
  Download,
  Info,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export interface WarehouseStockRecord {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  category: string;
  warehouseId: string; // 'WH-01' | 'WH-02' | 'WH-03'
  warehouseName: string;
  physicalOnHand: number;
  reservedStock: number;
  availableStock: number; // BR-01: physicalOnHand - reservedStock
  reorderLevel: number;
  safetyStock: number;
  unit: string;
  unitCost: number;
  earliestExpiryDate: string;
  daysToExpiry: number;
  batchesCount: number;
}

export interface StockBatchDetail {
  id: string;
  batchNumber: string;
  warehouseId: string;
  mfgDate: string;
  expiryDate: string;
  quantityRemaining: number;
  unitCost: number;
  status: 'ACTIVE' | 'NEAR_EXPIRY' | 'EXPIRED';
  fefoRank: number; // 1 = first to expire
}

export interface StockAdjustmentPayload {
  productId: string;
  warehouseId: string;
  adjustmentType: 'INCREASE' | 'DECREASE' | 'DAMAGE' | 'EXPIRY' | 'CYCLE_COUNT_CORRECTION';
  quantityChange: number;
  reason: string;
  authorizedBy: string;
  referenceDoc?: string;
}

const WAREHOUSES = [
  { id: 'ALL', name: 'All Warehouses (Global)' },
  { id: 'WH-01', name: 'Pune Central Hub (WH-01)', location: 'Hadapsar, Pune' },
  { id: 'WH-02', name: 'Nashik Regional Depot (WH-02)', location: 'Ambad MIDC, Nashik' },
  { id: 'WH-03', name: 'Mumbai Express Dock (WH-03)', location: 'Bhiwandi, Mumbai' },
];

const INITIAL_STOCK_DATA: WarehouseStockRecord[] = [
  {
    id: 'stk-001',
    productId: 'prod-001',
    sku: 'SKU-MILK-TM500',
    productName: 'Amul Taaza Toned Milk (500ml)',
    category: 'Fresh Milk',
    warehouseId: 'WH-01',
    warehouseName: 'Pune Central Hub (WH-01)',
    physicalOnHand: 1250,
    reservedStock: 320,
    availableStock: 930, // 1250 - 320 (BR-01)
    reorderLevel: 400,
    safetyStock: 150,
    unit: 'Pouch (500ml)',
    unitCost: 24.5,
    earliestExpiryDate: '2026-03-24',
    daysToExpiry: 2,
    batchesCount: 2,
  },
  {
    id: 'stk-002',
    productId: 'prod-001',
    sku: 'SKU-MILK-TM500',
    productName: 'Amul Taaza Toned Milk (500ml)',
    category: 'Fresh Milk',
    warehouseId: 'WH-02',
    warehouseName: 'Nashik Regional Depot (WH-02)',
    physicalOnHand: 340,
    reservedStock: 190,
    availableStock: 150, // Low stock in Nashik
    reorderLevel: 250,
    safetyStock: 80,
    unit: 'Pouch (500ml)',
    unitCost: 24.5,
    earliestExpiryDate: '2026-03-24',
    daysToExpiry: 2,
    batchesCount: 1,
  },
  {
    id: 'stk-003',
    productId: 'prod-002',
    sku: 'SKU-MILK-FCM500',
    productName: 'Gowardhan Gold Full Cream Milk (500ml)',
    category: 'Fresh Milk',
    warehouseId: 'WH-01',
    warehouseName: 'Pune Central Hub (WH-01)',
    physicalOnHand: 820,
    reservedStock: 280,
    availableStock: 540,
    reorderLevel: 350,
    safetyStock: 100,
    unit: 'Pouch (500ml)',
    unitCost: 31.0,
    earliestExpiryDate: '2026-03-25',
    daysToExpiry: 3,
    batchesCount: 2,
  },
  {
    id: 'stk-004',
    productId: 'prod-003',
    sku: 'SKU-PAN-MAL200',
    productName: 'Nandini Malai Fresh Paneer (200g)',
    category: 'Paneer & Curd',
    warehouseId: 'WH-01',
    warehouseName: 'Pune Central Hub (WH-01)',
    physicalOnHand: 95,
    reservedStock: 45,
    availableStock: 50, // Low stock warning
    reorderLevel: 150,
    safetyStock: 50,
    unit: 'Pack (200g)',
    unitCost: 78.0,
    earliestExpiryDate: '2026-04-02',
    daysToExpiry: 11,
    batchesCount: 1,
  },
  {
    id: 'stk-005',
    productId: 'prod-004',
    sku: 'SKU-GHEE-CW1000',
    productName: 'Mother Dairy Pure Cow Ghee (1L Tin)',
    category: 'Ghee & Butter',
    warehouseId: 'WH-01',
    warehouseName: 'Pune Central Hub (WH-01)',
    physicalOnHand: 190,
    reservedStock: 25,
    availableStock: 165,
    reorderLevel: 80,
    safetyStock: 30,
    unit: 'Tin (1 Liter)',
    unitCost: 560.0,
    earliestExpiryDate: '2026-11-20',
    daysToExpiry: 240,
    batchesCount: 3,
  },
  {
    id: 'stk-006',
    productId: 'prod-005',
    sku: 'SKU-BUTR-SAL500',
    productName: 'Amul Pasteurised Butter (500g)',
    category: 'Ghee & Butter',
    warehouseId: 'WH-03',
    warehouseName: 'Mumbai Express Dock (WH-03)',
    physicalOnHand: 210,
    reservedStock: 35,
    availableStock: 175,
    reorderLevel: 120,
    safetyStock: 40,
    unit: 'Carton (500g)',
    unitCost: 242.0,
    earliestExpiryDate: '2026-08-15',
    daysToExpiry: 145,
    batchesCount: 2,
  },
  {
    id: 'stk-007',
    productId: 'prod-006',
    sku: 'SKU-CRD-CUP200',
    productName: 'Warana Set Dahi / Curd (200g Cup)',
    category: 'Paneer & Curd',
    warehouseId: 'WH-01',
    warehouseName: 'Pune Central Hub (WH-01)',
    physicalOnHand: 0,
    reservedStock: 0,
    availableStock: 0, // Stockout
    reorderLevel: 200,
    safetyStock: 60,
    unit: 'Cup (200g)',
    unitCost: 18.0,
    earliestExpiryDate: 'N/A',
    daysToExpiry: 0,
    batchesCount: 0,
  },
];

const INITIAL_BATCHES: Record<string, StockBatchDetail[]> = {
  'stk-001': [
    {
      id: 'bat-101',
      batchNumber: 'BAT-2026-M03-A1',
      warehouseId: 'WH-01',
      mfgDate: '2026-03-22',
      expiryDate: '2026-03-24',
      quantityRemaining: 450,
      unitCost: 24.5,
      status: 'NEAR_EXPIRY',
      fefoRank: 1, // Earliest! Pick first
    },
    {
      id: 'bat-102',
      batchNumber: 'BAT-2026-M03-B2',
      warehouseId: 'WH-01',
      mfgDate: '2026-03-23',
      expiryDate: '2026-03-25',
      quantityRemaining: 800,
      unitCost: 24.5,
      status: 'ACTIVE',
      fefoRank: 2,
    },
  ],
  'stk-003': [
    {
      id: 'bat-201',
      batchNumber: 'BAT-GW-044',
      warehouseId: 'WH-01',
      mfgDate: '2026-03-22',
      expiryDate: '2026-03-25',
      quantityRemaining: 820,
      unitCost: 31.0,
      status: 'ACTIVE',
      fefoRank: 1,
    },
  ],
  'stk-004': [
    {
      id: 'bat-301',
      batchNumber: 'BAT-ND-901',
      warehouseId: 'WH-01',
      mfgDate: '2026-03-18',
      expiryDate: '2026-04-02',
      quantityRemaining: 95,
      unitCost: 78.0,
      status: 'ACTIVE',
      fefoRank: 1,
    },
  ],
};

export const StockMasterHub: React.FC = () => {
  // Facility Scope state (BR-08)
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('WH-01');

  // Filter Pill state
  const [activeFilterPill, setActiveFilterPill] = useState<'ALL' | 'AVAILABLE' | 'LOW_STOCK' | 'STOCKOUT'>('ALL');

  // Search & Category filter
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Stock Records State
  const [stockRecords, setStockRecords] = useState<WarehouseStockRecord[]>(INITIAL_STOCK_DATA);

  // Batch Detail Drawer State
  const [activeBatchStock, setActiveBatchStock] = useState<WarehouseStockRecord | null>(null);

  // Stock Adjustment Modal State
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [targetStockRecord, setTargetStockRecord] = useState<WarehouseStockRecord | null>(null);
  const [adjustmentType, setAdjustmentType] = useState<StockAdjustmentPayload['adjustmentType']>('INCREASE');
  const [adjustQty, setAdjustQty] = useState<number>(10);
  const [adjustReason, setAdjustReason] = useState<string>('');
  const [adjustAuthorizedBy, setAdjustAuthorizedBy] = useState<string>('Warehouse Manager (Omkar K.)');
  const [adjustRefDoc, setAdjustRefDoc] = useState<string>('');
  const [adjustFeedback, setAdjustFeedback] = useState<string | null>(null);

  // Inter-Warehouse Transfer Modal State
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferRecord, setTransferRecord] = useState<WarehouseStockRecord | null>(null);
  const [destWarehouseId, setDestWarehouseId] = useState<string>('WH-02');
  const [transferQty, setTransferQty] = useState<number>(50);
  const [transferVehicleNo, setTransferVehicleNo] = useState<string>('MH-12-RN-9921');

  // Filtered Stock List
  const filteredStock = useMemo(() => {
    return stockRecords.filter((item) => {
      // 1. Warehouse Facility Filter (BR-08)
      const matchesWarehouse = selectedWarehouseId === 'ALL' || item.warehouseId === selectedWarehouseId;

      // 2. Search Query
      const matchesSearch =
        item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase());

      // 3. Category Filter
      const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;

      // 4. Instant Filter Pills
      let matchesPill = true;
      if (activeFilterPill === 'AVAILABLE') {
        matchesPill = item.availableStock > item.reorderLevel;
      } else if (activeFilterPill === 'LOW_STOCK') {
        matchesPill = item.availableStock > 0 && item.availableStock <= item.reorderLevel;
      } else if (activeFilterPill === 'STOCKOUT') {
        matchesPill = item.availableStock <= 0;
      }

      return matchesWarehouse && matchesSearch && matchesCategory && matchesPill;
    });
  }, [stockRecords, selectedWarehouseId, searchQuery, categoryFilter, activeFilterPill]);

  // Aggregate stats based on current facility selection
  const facilityStats = useMemo(() => {
    const scoped =
      selectedWarehouseId === 'ALL'
        ? stockRecords
        : stockRecords.filter((r) => r.warehouseId === selectedWarehouseId);

    const totalPhysical = scoped.reduce((acc, r) => acc + r.physicalOnHand, 0);
    const totalReserved = scoped.reduce((acc, r) => acc + r.reservedStock, 0);
    const totalAvailable = scoped.reduce((acc, r) => acc + r.availableStock, 0);
    const lowStockCount = scoped.filter((r) => r.availableStock > 0 && r.availableStock <= r.reorderLevel).length;
    const stockoutCount = scoped.filter((r) => r.availableStock <= 0).length;
    const inventoryValuation = scoped.reduce((acc, r) => acc + r.physicalOnHand * r.unitCost, 0);

    return { totalPhysical, totalReserved, totalAvailable, lowStockCount, stockoutCount, inventoryValuation };
  }, [stockRecords, selectedWarehouseId]);

  // Handle Adjustment submission (BR-01 & BR-10)
  const handleExecuteAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStockRecord || adjustQty <= 0) return;

    if (!adjustReason.trim()) {
      alert('Mandatory Rule BR-10: A detailed justification reason is required for any physical stock adjustment.');
      return;
    }

    const multiplier = adjustmentType === 'INCREASE' ? 1 : -1;
    const quantityDelta = adjustQty * multiplier;

    setStockRecords((prev) =>
      prev.map((rec) => {
        if (rec.id === targetStockRecord.id) {
          const newPhysical = Math.max(0, rec.physicalOnHand + quantityDelta);
          const newAvailable = Math.max(0, newPhysical - rec.reservedStock); // Enforcing BR-01: available = physical - reserved
          return {
            ...rec,
            physicalOnHand: newPhysical,
            availableStock: newAvailable,
          };
        }
        return rec;
      })
    );

    setAdjustFeedback(`Successfully logged adjustment of ${quantityDelta > 0 ? '+' : ''}${quantityDelta} ${targetStockRecord.unit}. Available stock updated!`);
    setTimeout(() => {
      setAdjustFeedback(null);
      setIsAdjustmentModalOpen(false);
      setAdjustReason('');
    }, 2000);
  };

  // Handle Inter-warehouse stock transfer dispatch
  const handleExecuteTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferRecord || transferQty <= 0) return;

    if (transferQty > transferRecord.availableStock) {
      alert(`Cannot transfer ${transferQty} units: Exceeds currently available stock (${transferRecord.availableStock}) in ${transferRecord.warehouseName}!`);
      return;
    }

    // Deduct physical & available from source warehouse
    setStockRecords((prev) =>
      prev.map((rec) => {
        if (rec.id === transferRecord.id) {
          const newPhysical = rec.physicalOnHand - transferQty;
          return {
            ...rec,
            physicalOnHand: newPhysical,
            availableStock: newPhysical - rec.reservedStock,
          };
        }
        return rec;
      })
    );

    alert(`Transfer Manifest Dispatched: ${transferQty} units of ${transferRecord.productName} transferred from ${transferRecord.warehouseName} to ${WAREHOUSES.find(w => w.id === destWarehouseId)?.name} via Vehicle ${transferVehicleNo}. Stock in-transit.`);
    setIsTransferModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Facility Selector */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white p-4 rounded-xl border border-[#D6D3C8] shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#064E3B] text-white flex items-center justify-center shadow">
              <Boxes className="w-5 h-5 text-[#6EE7B7]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1F2937] tracking-tight">Stock Master & Warehouse Hub</h1>
              <p className="text-xs text-[#64748B]">
                Physical stock, reservations, multi-depot isolation (BR-08), and atomic availability (BR-01)
              </p>
            </div>
          </div>
        </div>

        {/* Multi-Facility Pinned Selector (BR-08) */}
        <div className="flex items-center gap-2 bg-[#F0FDF4] p-1.5 rounded-lg border border-[#A7AE9F]">
          <Building2 className="w-4 h-4 text-[#047857] ml-1" />
          <span className="text-xs font-semibold text-[#064E3B] whitespace-nowrap">Depot Facility:</span>
          <select
            value={selectedWarehouseId}
            onChange={(e) => setSelectedWarehouseId(e.target.value)}
            className="text-xs font-bold text-[#064E3B] bg-white border border-[#D6D3C8] rounded-md px-2.5 py-1 focus:ring-1 focus:ring-[#047857]"
          >
            {WAREHOUSES.map((wh) => (
              <option key={wh.id} value={wh.id}>
                {wh.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Facility Inventory KPI Counters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-3 bg-white border-l-4 border-l-[#047857]">
          <span className="text-xs text-[#64748B] font-medium">Physical Stock On-Hand</span>
          <div className="text-xl font-bold text-[#1F2937] mt-0.5">
            {facilityStats.totalPhysical.toLocaleString()} <span className="text-xs font-normal text-[#64748B]">Units</span>
          </div>
          <span className="text-[11px] text-[#047857]">Valuation: ₹{facilityStats.inventoryValuation.toLocaleString()}</span>
        </Card>

        <Card className="p-3 bg-white border-l-4 border-l-[#2563EB]">
          <span className="text-xs text-[#64748B] font-medium">Reserved for Orders (BR-01)</span>
          <div className="text-xl font-bold text-[#2563EB] mt-0.5">
            {facilityStats.totalReserved.toLocaleString()} <span className="text-xs font-normal text-[#64748B]">Units</span>
          </div>
          <span className="text-[11px] text-[#2563EB]">Locked in packing & dispatch queue</span>
        </Card>

        <Card className="p-3 bg-white border-l-4 border-l-[#059669]">
          <span className="text-xs text-[#64748B] font-medium">Net Available to Promise</span>
          <div className="text-xl font-bold text-[#047857] mt-0.5">
            {facilityStats.totalAvailable.toLocaleString()} <span className="text-xs font-normal text-[#64748B]">Units</span>
          </div>
          <span className="text-[11px] text-[#059669]">Physical - Reserved stock balance</span>
        </Card>

        <Card className="p-3 bg-white border-l-4 border-l-[#DC2626]">
          <span className="text-xs text-[#64748B] font-medium">Stock Risks & Warnings</span>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xl font-bold text-[#D97706]">{facilityStats.lowStockCount} Low</span>
            <span className="text-gray-300">|</span>
            <span className="text-xl font-bold text-[#DC2626]">{facilityStats.stockoutCount} Out</span>
          </div>
          <span className="text-[11px] text-[#DC2626]">Requires replenishment indents</span>
        </Card>
      </div>

      {/* Reactive Filter Pills & Search Bar */}
      <Card className="p-3 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Instant Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveFilterPill('ALL')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeFilterPill === 'ALL'
                  ? 'bg-[#064E3B] text-white shadow-sm'
                  : 'bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]'
              }`}
            >
              All Stock ({stockRecords.length})
            </button>

            <button
              onClick={() => setActiveFilterPill('AVAILABLE')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeFilterPill === 'AVAILABLE'
                  ? 'bg-[#047857] text-white shadow-sm'
                  : 'bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]'
              }`}
            >
              Available Stock
            </button>

            <button
              onClick={() => setActiveFilterPill('LOW_STOCK')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeFilterPill === 'LOW_STOCK'
                  ? 'bg-[#D97706] text-white shadow-sm'
                  : 'bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]'
              }`}
            >
              Low Stock Warnings ⚠️ ({facilityStats.lowStockCount})
            </button>

            <button
              onClick={() => setActiveFilterPill('STOCKOUT')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeFilterPill === 'STOCKOUT'
                  ? 'bg-[#DC2626] text-white shadow-sm'
                  : 'bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]'
              }`}
            >
              Stockouts 🛑 ({facilityStats.stockoutCount})
            </button>
          </div>

          {/* Search & Export */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#9CA3AF]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKU or Product..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#D6D3C8] w-48 focus:ring-1 focus:ring-[#047857]"
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const csvRows = [
                  ['SKU', 'Product Name', 'Facility', 'Physical', 'Reserved', 'Available', 'Reorder Level', 'Unit Cost'],
                  ...filteredStock.map((r) => [r.sku, r.productName, r.warehouseName, r.physicalOnHand, r.reservedStock, r.availableStock, r.reorderLevel, r.unitCost]),
                ];
                const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map((e) => e.join(',')).join('\n');
                const link = document.createElement('a');
                link.setAttribute('href', encodeURI(csvContent));
                link.setAttribute('download', `Stock_Report_${selectedWarehouseId}_${Date.now()}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              className="text-xs border-[#D6D3C8] text-[#1F2937]"
            >
              <Download className="w-3.5 h-3.5 mr-1 text-[#047857]" /> Export
            </Button>
          </div>
        </div>
      </Card>

      {/* Reactive Stock Data Grid */}
      <Card className="overflow-hidden bg-white shadow-sm border border-[#D6D3C8]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F0FDF4] text-[#064E3B] font-semibold border-b border-[#D6D3C8]">
                <th className="py-3 px-3">SKU & Item Name</th>
                <th className="py-3 px-3">Warehouse Facility (BR-08)</th>
                <th className="py-3 px-3 text-right">Physical On-Hand</th>
                <th className="py-3 px-3 text-right">Reserved (BR-01)</th>
                <th className="py-3 px-3 text-right font-bold">Net Available Stock</th>
                <th className="py-3 px-3 text-right">Reorder Threshold</th>
                <th className="py-3 px-3 text-right">Inventory Value</th>
                <th className="py-3 px-3 text-center">FEFO Expiry Track</th>
                <th className="py-3 px-3 text-center">Stock Health</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredStock.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-[#64748B]">
                    No stock records matching your facility selection or filters.
                  </td>
                </tr>
              ) : (
                filteredStock.map((rec) => {
                  const isStockout = rec.availableStock <= 0;
                  const isLowStock = rec.availableStock > 0 && rec.availableStock <= rec.reorderLevel;

                  return (
                    <tr key={rec.id} className="hover:bg-[#FAFBF9] transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#1F2937]">{rec.productName}</div>
                        <div className="text-[11px] text-[#64748B] font-mono flex items-center gap-2">
                          <span>{rec.sku}</span>
                          <span>•</span>
                          <span>{rec.unit}</span>
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#334155] bg-[#F1F5F9] px-2 py-0.5 rounded">
                          <Building2 className="w-3 h-3 text-[#64748B]" />
                          {rec.warehouseId}
                        </span>
                        <div className="text-[10px] text-[#64748B] mt-0.5">{rec.warehouseName}</div>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono text-[#1F2937]">
                        {rec.physicalOnHand.toLocaleString()}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono text-[#2563EB]">
                        {rec.reservedStock > 0 ? `-${rec.reservedStock.toLocaleString()}` : '0'}
                      </td>

                      {/* Available Stock Highlight (BR-01) */}
                      <td className="py-2.5 px-3 text-right">
                        <div
                          className={`font-mono font-bold text-sm ${
                            isStockout ? 'text-[#DC2626]' : isLowStock ? 'text-[#D97706]' : 'text-[#047857]'
                          }`}
                        >
                          {rec.availableStock.toLocaleString()}
                        </div>
                        <div className="text-[9px] text-[#9CA3AF]">Physical - Reserved</div>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono text-[#64748B]">
                        {rec.reorderLevel.toLocaleString()}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono text-[#374151]">
                        ₹{(rec.physicalOnHand * rec.unitCost).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>

                      {/* FEFO Batch Indicator */}
                      <td className="py-2.5 px-3 text-center">
                        {rec.batchesCount > 0 ? (
                          <button
                            onClick={() => setActiveBatchStock(rec)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#EFF6FF] text-[#1E40AF] hover:bg-[#DBEAFE] rounded text-[11px] font-medium"
                          >
                            <Clock className="w-3 h-3" />
                            <span>{rec.batchesCount} Batches ({rec.daysToExpiry}d)</span>
                          </button>
                        ) : (
                          <span className="text-[#9CA3AF] text-[11px]">No active lot</span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        {isStockout ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#FEE2E2] text-[#991B1B] rounded-full text-[10px] font-bold">
                            <XCircle className="w-3 h-3" /> Stockout
                          </span>
                        ) : isLowStock ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#FEF3C7] text-[#92400E] rounded-full text-[10px] font-bold">
                            <AlertTriangle className="w-3 h-3" /> Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#D1FAE5] text-[#065F46] rounded-full text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" /> Healthy
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setTargetStockRecord(rec);
                              setIsAdjustmentModalOpen(true);
                            }}
                            title="Perform Stock Adjustment"
                            className="px-2 py-1 bg-[#F0FDF4] hover:bg-[#D1FAE5] text-[#047857] rounded text-[11px] font-medium transition-colors"
                          >
                            Adjust
                          </button>
                          <button
                            onClick={() => {
                              setTransferRecord(rec);
                              setIsTransferModalOpen(true);
                            }}
                            title="Inter-Warehouse Stock Transfer"
                            className="p-1 hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#2563EB] rounded"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                          </button>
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

      {/* FEFO BATCH INSPECTION DRAWER */}
      {activeBatchStock && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
            <div>
              <div className="p-4 border-b border-[#D6D3C8] bg-[#F0FDF4] flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#064E3B]">{activeBatchStock.productName}</h3>
                  <div className="text-xs text-[#64748B] font-mono">
                    FEFO Batches in {activeBatchStock.warehouseName}
                  </div>
                </div>
                <button
                  onClick={() => setActiveBatchStock(null)}
                  className="p-1 rounded hover:bg-white text-[#64748B]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                <div className="p-2.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded text-xs text-[#1E40AF] flex items-start gap-2">
                  <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <span>
                    <strong>FEFO Rule Enforced:</strong> Outward picking and order reservation automatically allocate the earliest expiring batch first.
                  </span>
                </div>

                {INITIAL_BATCHES[activeBatchStock.id]?.map((b) => (
                  <div key={b.id} className="p-3 border border-[#D6D3C8] rounded-lg bg-[#FAFBF9] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-[#1F2937] font-mono">{b.batchNumber}</span>
                        {b.fefoRank === 1 && (
                          <span className="px-1.5 py-0.2 rounded bg-[#064E3B] text-white text-[9px] font-bold">
                            PRIORITY 1 (PICK FIRST)
                          </span>
                        )}
                      </div>
                      <Badge variant={b.status === 'NEAR_EXPIRY' ? 'warning' : 'success'} size="sm">
                        {b.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-[#64748B]">
                      <div>
                        <span>Mfg Date: </span>
                        <strong className="text-[#1F2937]">{b.mfgDate}</strong>
                      </div>
                      <div>
                        <span>Expiry Date: </span>
                        <strong className="text-[#DC2626]">{b.expiryDate}</strong>
                      </div>
                      <div>
                        <span>Remaining Lot: </span>
                        <strong className="text-[#047857]">{b.quantityRemaining} units</strong>
                      </div>
                      <div>
                        <span>Lot Cost: </span>
                        <span className="font-mono">₹{b.unitCost}</span>
                      </div>
                    </div>
                  </div>
                )) || (
                  <div className="text-center py-6 text-xs text-[#64748B]">
                    No granular batch items recorded for this SKU.
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-[#D6D3C8] bg-[#F9FAFB] flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setActiveBatchStock(null)}>
                Close Batch Inspector
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* STOCK ADJUSTMENT MODAL (BR-10) */}
      <Modal
        isOpen={isAdjustmentModalOpen}
        onClose={() => setIsAdjustmentModalOpen(false)}
        title="Physical Stock Adjustment Terminal"
        subtitle={`Adjust inventory balance for ${targetStockRecord?.productName} at ${targetStockRecord?.warehouseName}`}
        size="md"
      >
        <form onSubmit={handleExecuteAdjustment} className="space-y-4 text-xs">
          <div className="p-2.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-lg text-[#92400E]">
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <ShieldCheck className="w-4 h-4 text-[#D97706]" /> Enforcing Business Rule BR-10 & BR-01
            </div>
            <div>
              All manual additions, write-offs, or cycle discrepancy corrections require an authorized manager name and audit reason.
            </div>
          </div>

          <div>
            <label className="block font-medium text-[#1F2937] mb-1">Adjustment Type *</label>
            <select
              value={adjustmentType}
              onChange={(e) => setAdjustmentType(e.target.value as any)}
              className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white font-medium"
            >
              <option value="INCREASE">Stock Receipt / Found Stock (+ Increase)</option>
              <option value="DECREASE">Physical Count Shortage (- Decrease)</option>
              <option value="DAMAGE">Damaged / Broken in Warehouse (- Write Off)</option>
              <option value="EXPIRY">Expired / Rotten Goods Scrap (- Write Off)</option>
              <option value="CYCLE_COUNT_CORRECTION">Cycle Count Audit Discrepancy Correction</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Quantity ({targetStockRecord?.unit}) *</label>
              <input
                type="number"
                min={1}
                required
                value={adjustQty}
                onChange={(e) => setAdjustQty(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Reference Doc / Memo #</label>
              <input
                type="text"
                placeholder="e.g. AUDIT-2026-03"
                value={adjustRefDoc}
                onChange={(e) => setAdjustRefDoc(e.target.value)}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-[#1F2937] mb-1">Authorizing Staff / Manager *</label>
            <input
              type="text"
              required
              value={adjustAuthorizedBy}
              onChange={(e) => setAdjustAuthorizedBy(e.target.value)}
              className="w-full p-2 border border-[#D6D3C8] rounded-md"
            />
          </div>

          <div>
            <label className="block font-medium text-[#1F2937] mb-1">
              Mandatory Justification Reason (BR-10) *
            </label>
            <textarea
              required
              rows={3}
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              placeholder="Provide exact operational cause for discrepancy (e.g. Broken pouch during unloading, blind count variance, etc.)..."
              className="w-full p-2 border border-[#D6D3C8] rounded-md"
            />
          </div>

          {adjustFeedback && (
            <div className="p-2 bg-[#D1FAE5] text-[#065F46] rounded text-xs flex items-center gap-1.5 font-medium">
              <Check className="w-4 h-4" /> {adjustFeedback}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#D6D3C8]">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setIsAdjustmentModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" variant="primary" className="bg-[#047857] text-white">
              Authorize Stock Adjustment
            </Button>
          </div>
        </form>
      </Modal>

      {/* INTER-WAREHOUSE TRANSFER MODAL */}
      <Modal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        title="Inter-Warehouse Stock Transfer"
        subtitle={`Transfer stock of ${transferRecord?.productName} from ${transferRecord?.warehouseName}`}
        size="md"
      >
        <form onSubmit={handleExecuteTransfer} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-[#1F2937] mb-1">Destination Warehouse *</label>
            <select
              value={destWarehouseId}
              onChange={(e) => setDestWarehouseId(e.target.value)}
              className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white font-medium"
            >
              {WAREHOUSES.filter((w) => w.id !== 'ALL' && w.id !== transferRecord?.warehouseId).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#1F2937] mb-1">
                Transfer Quantity (Max: {transferRecord?.availableStock}) *
              </label>
              <input
                type="number"
                min={1}
                max={transferRecord?.availableStock || 9999}
                required
                value={transferQty}
                onChange={(e) => setTransferQty(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Fleet Vehicle Number *</label>
              <input
                type="text"
                required
                value={transferVehicleNo}
                onChange={(e) => setTransferVehicleNo(e.target.value)}
                placeholder="e.g. MH-12-RN-9921"
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono uppercase"
              />
            </div>
          </div>

          <div className="p-2.5 bg-[#F0FDF4] border border-[#A7AE9F] rounded text-xs text-[#064E3B]">
            <strong>Transfer Logistics Notice:</strong> Stock will be moved to <em>In-Transit</em> status and deducted from {transferRecord?.warehouseName}. The destination dock must complete an Inward GRN verification to receive stock into its available pool.
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#D6D3C8]">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setIsTransferModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" variant="primary" className="bg-[#047857] text-white">
              Dispatch Inter-Warehouse Transfer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StockMasterHub;
