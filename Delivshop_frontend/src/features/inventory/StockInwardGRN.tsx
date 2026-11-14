import React, { useState } from 'react';
import {
  Truck,
  FileCheck,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Building2,
  Calendar,
  Thermometer,
  ShieldCheck,
  Layers,
  Search,
  Eye,
  Printer,
  Download,
  Plus,
  RefreshCw,
  Check,
  X,
  FileText,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export type InwardReceiptType = 'SUPPLIER_PO' | 'INTER_WAREHOUSE_TRANSFER' | 'CUSTOMER_RMA';

export interface InwardLineItem {
  id: string;
  sku: string;
  productName: string;
  expectedQty: number;
  receivedQty: number;
  damagedQty: number;
  unit: string;
  batchNumber: string;
  mfgDate: string;
  expiryDate: string;
  unitCost: number;
}

export interface GoodsReceivedNote {
  id: string;
  grnNumber: string;
  inwardType: InwardReceiptType;
  referenceDocNumber: string; // e.g. PO-2026-0811 or TRF-1029
  vendorOrSourceName: string;
  targetWarehouseId: string;
  targetWarehouseName: string;
  vehicleNumber: string;
  driverName: string;
  challanNumber: string;
  dockTemperatureCelsius: number;
  inspectionPassed: boolean;
  receivedBy: string;
  receivedAt: string;
  totalReceivedUnits: number;
  totalDamagedUnits: number;
  totalCostValue: number;
  status: 'COMPLETED' | 'PARTIAL_SHORTAGE' | 'REJECTED';
  remarks?: string;
  items: InwardLineItem[];
}

const PRESET_POS = [
  {
    poNumber: 'PO-2026-0811',
    supplierName: 'Gujarat Co-operative Milk Marketing Federation (Amul)',
    supplierGstin: '24AAACG1234F1Z8',
    targetWarehouse: 'WH-01',
    warehouseName: 'Pune Central Hub (WH-01)',
    items: [
      {
        id: 'item-1',
        sku: 'SKU-MILK-TM500',
        productName: 'Amul Taaza Toned Milk (500ml)',
        expectedQty: 500,
        receivedQty: 500,
        damagedQty: 0,
        unit: 'Pouch (500ml)',
        batchNumber: 'BAT-AML-2603-01',
        mfgDate: '2026-03-23',
        expiryDate: '2026-03-25',
        unitCost: 24.5,
      },
      {
        id: 'item-2',
        sku: 'SKU-BUTR-SAL500',
        productName: 'Amul Pasteurised Butter (500g)',
        expectedQty: 60,
        receivedQty: 60,
        damagedQty: 0,
        unit: 'Carton (500g)',
        batchNumber: 'BAT-AML-BTR-99',
        mfgDate: '2026-03-10',
        expiryDate: '2026-09-10',
        unitCost: 242.0,
      },
    ],
  },
  {
    poNumber: 'PO-2026-0815',
    supplierName: 'Parag Milk Foods Ltd (Gowardhan)',
    supplierGstin: '27AABCP7890H1Z2',
    targetWarehouse: 'WH-01',
    warehouseName: 'Pune Central Hub (WH-01)',
    items: [
      {
        id: 'item-3',
        sku: 'SKU-MILK-FCM500',
        productName: 'Gowardhan Gold Full Cream Milk (500ml)',
        expectedQty: 400,
        receivedQty: 390,
        damagedQty: 10,
        unit: 'Pouch (500ml)',
        batchNumber: 'BAT-GOW-FCM-44',
        mfgDate: '2026-03-23',
        expiryDate: '2026-03-25',
        unitCost: 31.0,
      },
    ],
  },
  {
    poNumber: 'TRF-WH02-TO-WH01-99',
    supplierName: 'Nashik Regional Depot (WH-02)',
    supplierGstin: 'Inter-Warehouse Transfer',
    targetWarehouse: 'WH-01',
    warehouseName: 'Pune Central Hub (WH-01)',
    items: [
      {
        id: 'item-4',
        sku: 'SKU-PAN-MAL200',
        productName: 'Nandini Malai Fresh Paneer (200g)',
        expectedQty: 80,
        receivedQty: 80,
        damagedQty: 0,
        unit: 'Pack (200g)',
        batchNumber: 'BAT-NAN-PAN-12',
        mfgDate: '2026-03-20',
        expiryDate: '2026-04-04',
        unitCost: 78.0,
      },
    ],
  },
];

const INITIAL_GRN_LOGS: GoodsReceivedNote[] = [
  {
    id: 'grn-001',
    grnNumber: 'GRN-2026-04891',
    inwardType: 'SUPPLIER_PO',
    referenceDocNumber: 'PO-2026-0798',
    vendorOrSourceName: 'Gujarat Co-operative Milk Marketing Federation (Amul)',
    targetWarehouseId: 'WH-01',
    targetWarehouseName: 'Pune Central Hub (WH-01)',
    vehicleNumber: 'MH-12-PQ-8890',
    driverName: 'Sanjay Shinde',
    challanNumber: 'DC-AML-99120',
    dockTemperatureCelsius: 3.4,
    inspectionPassed: true,
    receivedBy: 'Omkar Kulkarni (Dock Lead)',
    receivedAt: '2026-03-22 06:45 AM',
    totalReceivedUnits: 800,
    totalDamagedUnits: 0,
    totalCostValue: 19600.0,
    status: 'COMPLETED',
    remarks: 'Cold chain container verified at 3.4°C. Clean seals, no leaks.',
    items: [
      {
        id: 'line-01',
        sku: 'SKU-MILK-TM500',
        productName: 'Amul Taaza Toned Milk (500ml)',
        expectedQty: 800,
        receivedQty: 800,
        damagedQty: 0,
        unit: 'Pouch (500ml)',
        batchNumber: 'BAT-2026-M03-A1',
        mfgDate: '2026-03-22',
        expiryDate: '2026-03-24',
        unitCost: 24.5,
      },
    ],
  },
  {
    id: 'grn-002',
    grnNumber: 'GRN-2026-04892',
    inwardType: 'INTER_WAREHOUSE_TRANSFER',
    referenceDocNumber: 'TRF-PUN-NAS-012',
    vendorOrSourceName: 'Pune Central Hub (WH-01)',
    targetWarehouseId: 'WH-02',
    targetWarehouseName: 'Nashik Regional Depot (WH-02)',
    vehicleNumber: 'MH-15-TR-4411',
    driverName: 'Vikram Pawar',
    challanNumber: 'IWT-MAN-0045',
    dockTemperatureCelsius: 4.1,
    inspectionPassed: true,
    receivedBy: 'Rohan Deshmukh',
    receivedAt: '2026-03-22 11:30 AM',
    totalReceivedUnits: 200,
    totalDamagedUnits: 4,
    totalCostValue: 15288.0,
    status: 'PARTIAL_SHORTAGE',
    remarks: '4 paneer packs punctured due to crate shift on ghat road.',
    items: [
      {
        id: 'line-02',
        sku: 'SKU-PAN-MAL200',
        productName: 'Nandini Malai Fresh Paneer (200g)',
        expectedQty: 200,
        receivedQty: 196,
        damagedQty: 4,
        unit: 'Pack (200g)',
        batchNumber: 'BAT-ND-901',
        mfgDate: '2026-03-18',
        expiryDate: '2026-04-02',
        unitCost: 78.0,
      },
    ],
  },
];

export const StockInwardGRN: React.FC = () => {
  // Mode: 'terminal' (receiving dock workflow) or 'history' (past GRN archives)
  const [activeView, setActiveView] = useState<'terminal' | 'history'>('terminal');

  // Inward Form States
  const [inwardType, setInwardType] = useState<InwardReceiptType>('SUPPLIER_PO');
  const [selectedPoNumber, setSelectedPoNumber] = useState<string>(PRESET_POS[0].poNumber);
  const [targetWarehouseId, setTargetWarehouseId] = useState<string>('WH-01');
  const [vendorChallanNo, setVendorChallanNo] = useState<string>('CHAL-9924-AMUL');
  const [vehicleNumber, setVehicleNumber] = useState<string>('MH-12-DE-5544');
  const [driverName, setDriverName] = useState<string>('Mahesh Jadhav');
  const [dockTemp, setDockTemp] = useState<number>(3.8);
  const [receiverName, setReceiverName] = useState<string>('Dock Officer (Aniket M.)');
  const [remarks, setRemarks] = useState<string>('');

  // Physical Dock Checklist (Mandatory for QC)
  const [chkPackaging, setChkPackaging] = useState<boolean>(true);
  const [chkTemperature, setChkTemperature] = useState<boolean>(true);
  const [chkChallanMatch, setChkChallanMatch] = useState<boolean>(true);
  const [chkHygiene, setChkHygiene] = useState<boolean>(true);

  // Line items loaded from selected PO
  const [lineItems, setLineItems] = useState<InwardLineItem[]>(PRESET_POS[0].items);

  // Past GRNs State
  const [grnList, setGrnList] = useState<GoodsReceivedNote[]>(INITIAL_GRN_LOGS);
  const [selectedGrnForModal, setSelectedGrnForModal] = useState<GoodsReceivedNote | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // When PO selection changes, load line items
  const handlePoChange = (poNum: string) => {
    setSelectedPoNumber(poNum);
    const found = PRESET_POS.find((p) => p.poNumber === poNum);
    if (found) {
      setLineItems(found.items);
      setTargetWarehouseId(found.targetWarehouse);
    }
  };

  // Line item updates
  const handleItemUpdate = (itemId: string, field: keyof InwardLineItem, val: any) => {
    setLineItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, [field]: val } : item))
    );
  };

  // Complete and Confirm GRN (Rule BR-02: Physical stock increases only upon verified GRN sign-off)
  const handleConfirmGrn = (e: React.FormEvent) => {
    e.preventDefault();

    if (!chkPackaging || !chkTemperature || !chkChallanMatch || !chkHygiene) {
      alert('All 4 Quality Control & Cold-Chain checklist items must be physically verified before GRN sign-off.');
      return;
    }

    if (dockTemp > 8.0) {
      alert('Cold-chain breach warning: Temperature > 8.0°C exceeds safe dairy transport thresholds. Reject or quarantine lot.');
      return;
    }

    const totalReceived = lineItems.reduce((acc, i) => acc + Number(i.receivedQty || 0), 0);
    const totalDamaged = lineItems.reduce((acc, i) => acc + Number(i.damagedQty || 0), 0);
    const totalCost = lineItems.reduce(
      (acc, i) => acc + Number(i.receivedQty || 0) * Number(i.unitCost || 0),
      0
    );

    const generatedGrnNumber = `GRN-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const currentPo = PRESET_POS.find((p) => p.poNumber === selectedPoNumber);

    const newGrn: GoodsReceivedNote = {
      id: `grn-${Date.now()}`,
      grnNumber: generatedGrnNumber,
      inwardType: inwardType,
      referenceDocNumber: selectedPoNumber,
      vendorOrSourceName: currentPo?.supplierName || 'Authorized Vendor',
      targetWarehouseId: targetWarehouseId,
      targetWarehouseName:
        targetWarehouseId === 'WH-01'
          ? 'Pune Central Hub (WH-01)'
          : targetWarehouseId === 'WH-02'
          ? 'Nashik Regional Depot (WH-02)'
          : 'Mumbai Express Dock (WH-03)',
      vehicleNumber: vehicleNumber,
      driverName: driverName,
      challanNumber: vendorChallanNo,
      dockTemperatureCelsius: Number(dockTemp),
      inspectionPassed: true,
      receivedBy: receiverName,
      receivedAt: new Date().toLocaleString('en-IN'),
      totalReceivedUnits: totalReceived,
      totalDamagedUnits: totalDamaged,
      totalCostValue: totalCost,
      status: totalDamaged > 0 ? 'PARTIAL_SHORTAGE' : 'COMPLETED',
      remarks: remarks || 'Dock inspection signed off with verified batch numbers.',
      items: [...lineItems],
    };

    setGrnList((prev) => [newGrn, ...prev]);
    setSelectedGrnForModal(newGrn);
    setSuccessBanner(
      `Official ${generatedGrnNumber} signed! Stock balance increased by +${totalReceived} units in ${newGrn.targetWarehouseName} (Rule BR-02 enforced).`
    );

    // Reset line items for next receiving
    setTimeout(() => {
      setSuccessBanner(null);
    }, 6000);
  };

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white p-4 rounded-xl border border-[#D6D3C8] shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#064E3B] text-white flex items-center justify-center shadow">
              <Truck className="w-5 h-5 text-[#6EE7B7]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1F2937] tracking-tight">Inward Dock & GRN Terminal</h1>
              <p className="text-xs text-[#64748B]">
                Physical receiving for Supplier POs and Transfers. Stock increments strictly on verified GRN (BR-02).
              </p>
            </div>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-1 bg-[#F9FAFB] p-1 border border-[#D6D3C8] rounded-lg">
          <button
            onClick={() => setActiveView('terminal')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeView === 'terminal'
                ? 'bg-[#064E3B] text-white shadow-sm'
                : 'text-[#64748B] hover:text-[#1F2937]'
            }`}
          >
            Dock Receiving Terminal
          </button>
          <button
            onClick={() => setActiveView('history')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeView === 'history'
                ? 'bg-[#064E3B] text-white shadow-sm'
                : 'text-[#64748B] hover:text-[#1F2937]'
            }`}
          >
            GRN Records Ledger ({grnList.length})
          </button>
        </div>
      </div>

      {successBanner && (
        <div className="p-3 bg-[#D1FAE5] border border-[#047857] text-[#064E3B] rounded-lg text-xs flex items-center justify-between animate-fadeIn font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />
            <span>{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner(null)} className="text-[#064E3B] hover:text-black">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* DOCK RECEIVING TERMINAL VIEW */}
      {activeView === 'terminal' && (
        <form onSubmit={handleConfirmGrn} className="space-y-4">
          {/* Section 1: Inward Source & Vehicle Manifest */}
          <Card className="p-4 bg-white border border-[#D6D3C8] space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="font-bold text-sm text-[#1F2937] flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-[#047857]" /> 1. Inward Consignment Reference & Vehicle Details
              </h2>
              <span className="text-[11px] text-[#64748B]">Verify against physical lorry challan</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-medium text-[#1F2937] mb-1">Inward Category</label>
                <select
                  value={inwardType}
                  onChange={(e) => setInwardType(e.target.value as any)}
                  className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white font-medium"
                >
                  <option value="SUPPLIER_PO">Supplier Purchase Order (PO)</option>
                  <option value="INTER_WAREHOUSE_TRANSFER">Inter-Warehouse Stock Transfer</option>
                  <option value="CUSTOMER_RMA">Approved Customer Return (RMA)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#1F2937] mb-1">PO / Transfer Manifest #</label>
                <select
                  value={selectedPoNumber}
                  onChange={(e) => handlePoChange(e.target.value)}
                  className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white font-mono font-bold"
                >
                  {PRESET_POS.map((po) => (
                    <option key={po.poNumber} value={po.poNumber}>
                      {po.poNumber} — {po.supplierName.substring(0, 25)}...
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#1F2937] mb-1">Target Receiving Warehouse (BR-08)</label>
                <select
                  value={targetWarehouseId}
                  onChange={(e) => setTargetWarehouseId(e.target.value)}
                  className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white font-medium"
                >
                  <option value="WH-01">Pune Central Hub (WH-01)</option>
                  <option value="WH-02">Nashik Regional Depot (WH-02)</option>
                  <option value="WH-03">Mumbai Express Dock (WH-03)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#1F2937] mb-1">Vendor Delivery Challan # *</label>
                <input
                  type="text"
                  required
                  value={vendorChallanNo}
                  onChange={(e) => setVendorChallanNo(e.target.value)}
                  className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono"
                  placeholder="e.g. DC-99120"
                />
              </div>

              <div>
                <label className="block font-medium text-[#1F2937] mb-1">Inbound Vehicle Number *</label>
                <input
                  type="text"
                  required
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono uppercase"
                  placeholder="e.g. MH-12-DE-5544"
                />
              </div>

              <div>
                <label className="block font-medium text-[#1F2937] mb-1">Carrier Driver Name</label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full p-2 border border-[#D6D3C8] rounded-md"
                  placeholder="e.g. Mahesh Jadhav"
                />
              </div>

              <div>
                <label className="block font-medium text-[#1F2937] mb-1">Cold Chain Dock Temp (°C)</label>
                <div className="relative">
                  <Thermometer className="w-4 h-4 absolute left-2.5 top-2 text-[#2563EB]" />
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={dockTemp}
                    onChange={(e) => setDockTemp(Number(e.target.value))}
                    className={`w-full pl-8 pr-2 py-1.5 border rounded-md font-mono font-bold ${
                      dockTemp > 6.0 ? 'border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]' : 'border-[#D6D3C8]'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#1F2937] mb-1">Receiving Dock Officer</label>
                <input
                  type="text"
                  required
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  className="w-full p-2 border border-[#D6D3C8] rounded-md"
                />
              </div>
            </div>
          </Card>

          {/* Section 2: QC Inspection Gate */}
          <Card className="p-4 bg-[#F0FDF4] border border-[#A7AE9F] space-y-3">
            <div className="flex items-center justify-between border-b border-[#D1FAE5] pb-2">
              <h2 className="font-bold text-sm text-[#064E3B] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#047857]" /> 2. Mandatory Dock Quality & Cold Chain Gate
              </h2>
              <span className="text-[11px] font-semibold text-[#047857]">All 4 inspection gates required</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <label className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-[#D6D3C8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={chkPackaging}
                  onChange={(e) => setChkPackaging(e.target.checked)}
                  className="mt-0.5 rounded text-[#047857] focus:ring-[#047857]"
                />
                <div>
                  <div className="font-semibold text-[#1F2937]">Packaging & Seals Verified</div>
                  <div className="text-[10px] text-[#64748B]">No punctures, pouch burst, or broken crate seals</div>
                </div>
              </label>

              <label className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-[#D6D3C8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={chkTemperature}
                  onChange={(e) => setChkTemperature(e.target.checked)}
                  className="mt-0.5 rounded text-[#047857] focus:ring-[#047857]"
                />
                <div>
                  <div className="font-semibold text-[#1F2937]">Cold Chain Compliance</div>
                  <div className="text-[10px] text-[#64748B]">Digital thermometer confirms temperature ≤ 6.0°C</div>
                </div>
              </label>

              <label className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-[#D6D3C8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={chkChallanMatch}
                  onChange={(e) => setChkChallanMatch(e.target.checked)}
                  className="mt-0.5 rounded text-[#047857] focus:ring-[#047857]"
                />
                <div>
                  <div className="font-semibold text-[#1F2937]">Challan & Invoice Reconciled</div>
                  <div className="text-[10px] text-[#64748B]">Physical count matches vendor delivery memo count</div>
                </div>
              </label>

              <label className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-[#D6D3C8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={chkHygiene}
                  onChange={(e) => setChkHygiene(e.target.checked)}
                  className="mt-0.5 rounded text-[#047857] focus:ring-[#047857]"
                />
                <div>
                  <div className="font-semibold text-[#1F2937]">Vehicle Hygiene & Odor Clean</div>
                  <div className="text-[10px] text-[#64748B]">FSSAI transport sanitization criteria satisfied</div>
                </div>
              </label>
            </div>
          </Card>

          {/* Section 3: Line Items, Batches & Expiry Dates */}
          <Card className="p-4 bg-white border border-[#D6D3C8] space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="font-bold text-sm text-[#1F2937] flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#047857]" /> 3. Line Items, Batch Numbers & Expiry Recording
              </h2>
              <span className="text-[11px] text-[#64748B]">Batches recorded here populate FEFO picking queues</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F9FAFB] text-[#64748B] border-b">
                    <th className="py-2.5 px-3">Item Name & SKU</th>
                    <th className="py-2.5 px-3 text-right">PO Expected</th>
                    <th className="py-2.5 px-3 text-right">Good Received (Stock +)</th>
                    <th className="py-2.5 px-3 text-right">Damaged / Rejected</th>
                    <th className="py-2.5 px-3">Batch Number *</th>
                    <th className="py-2.5 px-3">Mfg Date</th>
                    <th className="py-2.5 px-3">Expiry Date *</th>
                    <th className="py-2.5 px-3 text-right">Cost Price (₹)</th>
                    <th className="py-2.5 px-3 text-right">Net Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {lineItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAFBF9]">
                      <td className="py-2 px-3">
                        <div className="font-semibold text-[#1F2937]">{item.productName}</div>
                        <div className="text-[10px] text-[#64748B] font-mono">{item.sku}</div>
                      </td>

                      <td className="py-2 px-3 text-right font-mono text-[#64748B]">
                        {item.expectedQty} {item.unit}
                      </td>

                      <td className="py-2 px-3 text-right">
                        <input
                          type="number"
                          min={0}
                          value={item.receivedQty}
                          onChange={(e) => handleItemUpdate(item.id, 'receivedQty', Number(e.target.value))}
                          className="w-20 p-1 border border-[#D6D3C8] rounded text-right font-mono font-bold text-[#047857]"
                        />
                      </td>

                      <td className="py-2 px-3 text-right">
                        <input
                          type="number"
                          min={0}
                          value={item.damagedQty}
                          onChange={(e) => handleItemUpdate(item.id, 'damagedQty', Number(e.target.value))}
                          className="w-16 p-1 border border-[#D6D3C8] rounded text-right font-mono text-[#DC2626]"
                        />
                      </td>

                      <td className="py-2 px-3">
                        <input
                          type="text"
                          required
                          value={item.batchNumber}
                          onChange={(e) => handleItemUpdate(item.id, 'batchNumber', e.target.value)}
                          className="w-32 p-1 border border-[#D6D3C8] rounded font-mono text-xs uppercase"
                        />
                      </td>

                      <td className="py-2 px-3">
                        <input
                          type="date"
                          value={item.mfgDate}
                          onChange={(e) => handleItemUpdate(item.id, 'mfgDate', e.target.value)}
                          className="p-1 border border-[#D6D3C8] rounded font-mono text-xs"
                        />
                      </td>

                      <td className="py-2 px-3">
                        <input
                          type="date"
                          required
                          value={item.expiryDate}
                          onChange={(e) => handleItemUpdate(item.id, 'expiryDate', e.target.value)}
                          className="p-1 border border-[#D6D3C8] rounded font-mono text-xs text-[#DC2626] font-bold"
                        />
                      </td>

                      <td className="py-2 px-3 text-right font-mono">
                        ₹{item.unitCost.toFixed(2)}
                      </td>

                      <td className="py-2 px-3 text-right font-mono font-bold text-[#1F2937]">
                        ₹{(item.receivedQty * item.unitCost).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-medium text-[#1F2937] mb-1">
                Dock Receiver Inspection Remarks / Discrepancy Notes
              </label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. All cartons inspected on dock bay 3. Seals intact. Driver signed copy attached."
                className="w-full p-2 border border-[#D6D3C8] rounded-md text-xs"
              />
            </div>
          </Card>

          {/* Bottom Confirmation Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#F0FDF4] p-4 rounded-xl border border-[#A7AE9F]">
            <div className="text-xs text-[#064E3B]">
              <strong className="block font-bold text-sm">Rule BR-02 Inward Assurance:</strong>
              Confirming this GRN immediately increments physical stock in <strong>{targetWarehouseId}</strong> and establishes the batch ledger.
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="bg-[#047857] hover:bg-[#065F46] text-white font-bold px-6 shadow"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" /> Sign-Off & Generate Official GRN
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* HISTORICAL GRN LEDGER VIEW */}
      {activeView === 'history' && (
        <Card className="p-4 bg-white border border-[#D6D3C8] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-sm text-[#1F2937]">Goods Received Notes (GRN) Historical Register</h2>
              <p className="text-xs text-[#64748B]">Audited inward transactions and signed dock delivery slips</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F9FAFB] text-[#64748B] border-b">
                  <th className="py-2.5 px-3">GRN #</th>
                  <th className="py-2.5 px-3">Date & Time</th>
                  <th className="py-2.5 px-3">Inward Type & Ref #</th>
                  <th className="py-2.5 px-3">Supplier / Source</th>
                  <th className="py-2.5 px-3">Warehouse</th>
                  <th className="py-2.5 px-3 text-right">Received Units</th>
                  <th className="py-2.5 px-3 text-right">Value (₹)</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {grnList.map((g) => (
                  <tr key={g.id} className="hover:bg-[#FAFBF9]">
                    <td className="py-2 px-3 font-mono font-bold text-[#047857]">{g.grnNumber}</td>
                    <td className="py-2 px-3 text-[#64748B]">{g.receivedAt}</td>
                    <td className="py-2 px-3">
                      <span className="font-mono text-[#1F2937] font-semibold">{g.referenceDocNumber}</span>
                      <div className="text-[10px] text-[#64748B]">{g.inwardType}</div>
                    </td>
                    <td className="py-2 px-3 font-medium text-[#1F2937]">{g.vendorOrSourceName}</td>
                    <td className="py-2 px-3 font-mono text-[#334155]">{g.targetWarehouseId}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-[#1F2937]">
                      {g.totalReceivedUnits}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[#374151]">
                      ₹{g.totalCostValue.toLocaleString()}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <Badge
                        variant={g.status === 'COMPLETED' ? 'success' : g.status === 'PARTIAL_SHORTAGE' ? 'warning' : 'danger'}
                        size="sm"
                      >
                        {g.status}
                      </Badge>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        onClick={() => setSelectedGrnForModal(g)}
                        className="px-2 py-1 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] rounded text-xs inline-flex items-center gap-1 font-medium"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Slip
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* INSPECTABLE & PRINTABLE GRN SLIP MODAL */}
      <Modal
        isOpen={!!selectedGrnForModal}
        onClose={() => setSelectedGrnForModal(null)}
        title="Official Goods Received Note (GRN)"
        subtitle="Permanent warehouse inventory receipt and commercial audit slip"
        size="lg"
      >
        {selectedGrnForModal && (
          <div className="space-y-4 text-xs font-sans">
            {/* Header / Slip Details */}
            <div className="border border-[#D6D3C8] p-4 rounded-lg bg-[#FAFBF9] space-y-3">
              <div className="flex justify-between items-start border-b pb-2">
                <div>
                  <span className="text-[10px] text-[#64748B] uppercase tracking-wider block">DELIVSHOP LOGISTICS HUB</span>
                  <h3 className="font-extrabold text-base text-[#064E3B] font-mono">{selectedGrnForModal.grnNumber}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#64748B] block">Generated: {selectedGrnForModal.receivedAt}</span>
                  <Badge variant={selectedGrnForModal.status === 'COMPLETED' ? 'success' : 'warning'}>
                    {selectedGrnForModal.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#64748B] block">Vendor / Source Supplier:</span>
                  <strong className="text-[#1F2937]">{selectedGrnForModal.vendorOrSourceName}</strong>
                </div>
                <div>
                  <span className="text-[#64748B] block">Target Warehouse Facility:</span>
                  <strong className="text-[#1F2937]">{selectedGrnForModal.targetWarehouseName}</strong>
                </div>
                <div>
                  <span className="text-[#64748B] block">Inbound Vehicle & Driver:</span>
                  <span className="font-mono">{selectedGrnForModal.vehicleNumber}</span> ({selectedGrnForModal.driverName})
                </div>
                <div>
                  <span className="text-[#64748B] block">Vendor Delivery Challan #:</span>
                  <span className="font-mono font-bold">{selectedGrnForModal.challanNumber}</span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Verified Dock Temperature:</span>
                  <strong className="text-[#2563EB]">{selectedGrnForModal.dockTemperatureCelsius}°C (Pass)</strong>
                </div>
                <div>
                  <span className="text-[#64748B] block">Dock Sign-Off Officer:</span>
                  <strong>{selectedGrnForModal.receivedBy}</strong>
                </div>
              </div>
            </div>

            {/* Line items table */}
            <div className="border border-[#D6D3C8] rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F0FDF4] text-[#064E3B] font-bold border-b">
                    <th className="py-2 px-3">Item / SKU</th>
                    <th className="py-2 px-3">Batch Number</th>
                    <th className="py-2 px-3">Expiry Date</th>
                    <th className="py-2 px-3 text-right">Received Qty</th>
                    <th className="py-2 px-3 text-right">Damaged</th>
                    <th className="py-2 px-3 text-right">Cost (₹)</th>
                    <th className="py-2 px-3 text-right">Total (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {selectedGrnForModal.items.map((it) => (
                    <tr key={it.id}>
                      <td className="py-2 px-3">
                        <div className="font-semibold text-[#1F2937]">{it.productName}</div>
                        <div className="font-mono text-[10px] text-[#64748B]">{it.sku}</div>
                      </td>
                      <td className="py-2 px-3 font-mono">{it.batchNumber}</td>
                      <td className="py-2 px-3 font-mono text-[#DC2626] font-semibold">{it.expiryDate}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-[#047857]">
                        {it.receivedQty} {it.unit}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[#DC2626]">{it.damagedQty}</td>
                      <td className="py-2 px-3 text-right font-mono">₹{it.unitCost.toFixed(2)}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold">
                        ₹{(it.receivedQty * it.unitCost).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded text-xs text-[#4B5563]">
              <strong>Inspection Remarks:</strong> {selectedGrnForModal.remarks}
            </div>

            <div className="flex justify-between items-center pt-3 border-t">
              <div className="text-xs text-[#047857] font-semibold">
                ✓ Rule BR-02: Available inventory increased upon this GRN confirmation.
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    window.print();
                  }}
                  className="text-xs"
                >
                  <Printer className="w-3.5 h-3.5 mr-1" /> Print Official Slip
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setSelectedGrnForModal(null)}
                  className="bg-[#047857] text-white text-xs"
                >
                  Done
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default StockInwardGRN;
