import React, { useState, useMemo } from 'react';
import {
  PackageOpen,
  Truck,
  Store,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  Building2,
  Calendar,
  Layers,
  FileSpreadsheet,
  Download,
  ShieldAlert,
  Send,
  Printer,
  ChevronRight,
  Clock,
  X,
  Check,
  Percent,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export type CrateAssetType = 'STD_BLUE_12L' | 'HEAVY_GREY_20KG' | 'INSULATED_COLD_BOX' | 'EURO_PALLET';

export interface RetailerCrateAccount {
  id: string;
  shopCode: string;
  shopName: string;
  ownerName: string;
  routeName: string;
  contactPhone: string;
  cratesDelivered: number; // Cumulative or period
  cratesReturned: number;
  netHeldBalance: number; // BR-12: cratesDelivered - cratesReturned
  lastReturnDate: string;
  daysSinceLastReturn: number;
  status: 'NORMAL' | 'HIGH_HOLDING' | 'DELINQUENT';
}

export interface RouteCrateRunLog {
  id: string;
  runCode: string;
  routeName: string;
  vehicleNumber: string;
  driverName: string;
  dispatchTime: string;
  cratesLoaded: number;
  cratesDeliveredToStores: number;
  emptyCratesRetrieved: number;
  varianceBalance: number; // loaded - (delivered + returned)
  status: 'IN_TRANSIT' | 'RECONCILED' | 'VARIANCE_FLAG';
}

export interface CrateTypeInventory {
  id: CrateAssetType;
  name: string;
  description: string;
  unitValueInr: number;
  inDepotStock: number;
  inFieldCustomerStock: number;
  damagedScrapStock: number;
  colorHex: string;
}

const INITIAL_CRATE_TYPES: CrateTypeInventory[] = [
  {
    id: 'STD_BLUE_12L',
    name: 'Standard Blue Dairy Crate (12L / 24 Pouch)',
    description: 'Food-grade HDPE stackable crate for 500ml and 1L milk poly pouches',
    unitValueInr: 250,
    inDepotStock: 4850,
    inFieldCustomerStock: 3420,
    damagedScrapStock: 85,
    colorHex: '#2563EB',
  },
  {
    id: 'HEAVY_GREY_20KG',
    name: 'Heavy-Duty Grey Bulk Crate (20kg)',
    description: 'Reinforced crate for vacuum paneer blocks, curd tubs, and butter cartons',
    unitValueInr: 450,
    inDepotStock: 1240,
    inFieldCustomerStock: 890,
    damagedScrapStock: 22,
    colorHex: '#4B5563',
  },
  {
    id: 'INSULATED_COLD_BOX',
    name: 'Insulated EPP Cold Chain Box (35L)',
    description: 'Expanded polypropylene thermal box with ice gel pack slots for ice creams',
    unitValueInr: 1200,
    inDepotStock: 320,
    inFieldCustomerStock: 145,
    damagedScrapStock: 6,
    colorHex: '#047857',
  },
  {
    id: 'EURO_PALLET',
    name: 'Standard Polyethylene Euro Pallet (1200x800)',
    description: 'Heavy distribution pallets for warehouse rack storage and cross-docking',
    unitValueInr: 2800,
    inDepotStock: 180,
    inFieldCustomerStock: 35,
    damagedScrapStock: 2,
    colorHex: '#D97706',
  },
];

const INITIAL_RETAILER_ACCOUNTS: RetailerCrateAccount[] = [
  {
    id: 'ret-01',
    shopCode: 'SHP-1002',
    shopName: 'Krishna Dairy & Provision',
    ownerName: 'Gopal Krishna',
    routeName: 'Route 1 - Kothrud Express',
    contactPhone: '+91 98220 11990',
    cratesDelivered: 180,
    cratesReturned: 115,
    netHeldBalance: 65, // Delinquent! > 50
    lastReturnDate: '2026-03-12',
    daysSinceLastReturn: 10,
    status: 'DELINQUENT',
  },
  {
    id: 'ret-02',
    shopCode: 'SHP-1005',
    shopName: 'Shree Ganesh Milk Centre',
    ownerName: 'Santosh Gaikwad',
    routeName: 'Route 2 - Hadapsar Bypass',
    contactPhone: '+91 98224 44551',
    cratesDelivered: 240,
    cratesReturned: 202,
    netHeldBalance: 38, // High holding
    lastReturnDate: '2026-03-20',
    daysSinceLastReturn: 2,
    status: 'HIGH_HOLDING',
  },
  {
    id: 'ret-03',
    shopCode: 'SHP-1011',
    shopName: 'Pooja Supermarket & Dairy',
    ownerName: 'Vikram Seth',
    routeName: 'Route 3 - Baner / Aundh',
    contactPhone: '+91 94220 55667',
    cratesDelivered: 310,
    cratesReturned: 298,
    netHeldBalance: 12, // Normal
    lastReturnDate: '2026-03-22',
    daysSinceLastReturn: 0,
    status: 'NORMAL',
  },
  {
    id: 'ret-04',
    shopCode: 'SHP-1018',
    shopName: 'Sai Krupa Milk Agency',
    ownerName: 'Dattatray Shinde',
    routeName: 'Route 1 - Kothrud Express',
    contactPhone: '+91 98900 12345',
    cratesDelivered: 195,
    cratesReturned: 140,
    netHeldBalance: 55, // Delinquent!
    lastReturnDate: '2026-03-14',
    daysSinceLastReturn: 8,
    status: 'DELINQUENT',
  },
  {
    id: 'ret-05',
    shopCode: 'SHP-1024',
    shopName: 'Omkar Daily Needs',
    ownerName: 'Prashant More',
    routeName: 'Route 4 - Pimpri Hub',
    contactPhone: '+91 98231 99001',
    cratesDelivered: 120,
    cratesReturned: 106,
    netHeldBalance: 14,
    lastReturnDate: '2026-03-21',
    daysSinceLastReturn: 1,
    status: 'NORMAL',
  },
];

const INITIAL_RUN_LOGS: RouteCrateRunLog[] = [
  {
    id: 'run-01',
    runCode: 'RUN-2026-0322-A1',
    routeName: 'Route 1 - Kothrud Express',
    vehicleNumber: 'MH-12-RN-9921',
    driverName: 'Suresh Patil',
    dispatchTime: '05:30 AM',
    cratesLoaded: 120,
    cratesDeliveredToStores: 120,
    emptyCratesRetrieved: 108,
    varianceBalance: -12, // 12 unreturned in field
    status: 'RECONCILED',
  },
  {
    id: 'run-02',
    runCode: 'RUN-2026-0322-B2',
    routeName: 'Route 2 - Hadapsar Bypass',
    vehicleNumber: 'MH-12-PQ-8890',
    driverName: 'Ramesh Jadhav',
    dispatchTime: '06:00 AM',
    cratesLoaded: 140,
    cratesDeliveredToStores: 140,
    emptyCratesRetrieved: 135,
    varianceBalance: -5,
    status: 'RECONCILED',
  },
  {
    id: 'run-03',
    runCode: 'RUN-2026-0322-C3',
    routeName: 'Route 3 - Baner / Aundh',
    vehicleNumber: 'MH-14-DE-3312',
    driverName: 'Tanaji Shinde',
    dispatchTime: '06:30 AM',
    cratesLoaded: 95,
    cratesDeliveredToStores: 60,
    emptyCratesRetrieved: 45,
    varianceBalance: 0,
    status: 'IN_TRANSIT',
  },
];

export const CrateAssetLedger: React.FC = () => {
  // Active Tab
  const [activeTab, setActiveTab] = useState<'retailers' | 'runs' | 'assets'>('retailers');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'NORMAL' | 'HIGH_HOLDING' | 'DELINQUENT'>('ALL');
  const [routeFilter, setRouteFilter] = useState('ALL');

  // Data States
  const [retailers, setRetailers] = useState<RetailerCrateAccount[]>(INITIAL_RETAILER_ACCOUNTS);
  const [runs, setRuns] = useState<RouteCrateRunLog[]>(INITIAL_RUN_LOGS);
  const [crateTypes, setCrateTypes] = useState<CrateTypeInventory[]>(INITIAL_CRATE_TYPES);

  // Modal States
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [selectedRetailer, setSelectedRetailer] = useState<RetailerCrateAccount | null>(null);
  const [logType, setLogType] = useState<'RETURN' | 'ISSUE' | 'SCRAP'>('RETURN');
  const [logCrateType, setLogCrateType] = useState<CrateAssetType>('STD_BLUE_12L');
  const [logQty, setLogQty] = useState<number>(20);
  const [logDriverName, setLogDriverName] = useState<string>('Route Driver (Suresh Patil)');
  const [logNotes, setLogNotes] = useState<string>('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Reminder alert drawer for delinquent retailers
  const [reminderSentId, setReminderSentId] = useState<string | null>(null);

  // Filtered Retailer Accounts
  const filteredRetailers = useMemo(() => {
    return retailers.filter((r) => {
      const matchesSearch =
        r.shopName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.shopCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.ownerName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
      const matchesRoute = routeFilter === 'ALL' || r.routeName === routeFilter;

      return matchesSearch && matchesStatus && matchesRoute;
    });
  }, [retailers, searchQuery, statusFilter, routeFilter]);

  // Aggregate stats
  const aggregateStats = useMemo(() => {
    const totalHeldInField = retailers.reduce((acc, r) => acc + r.netHeldBalance, 0);
    const delinquentStores = retailers.filter((r) => r.status === 'DELINQUENT').length;
    const totalDepotCrates = crateTypes.reduce((acc, c) => acc + c.inDepotStock, 0);
    const totalAssetValue = crateTypes.reduce(
      (acc, c) => acc + (c.inDepotStock + c.inFieldCustomerStock) * c.unitValueInr,
      0
    );

    return { totalHeldInField, delinquentStores, totalDepotCrates, totalAssetValue };
  }, [retailers, crateTypes]);

  // Quick Open Log Return Modal for specific retailer
  const handleOpenLogModal = (ret: RetailerCrateAccount, type: 'RETURN' | 'ISSUE') => {
    setSelectedRetailer(ret);
    setLogType(type);
    setLogQty(type === 'RETURN' ? Math.min(20, ret.netHeldBalance) : 20);
    setIsLogModalOpen(true);
  };

  // Submit Crate Transaction (BR-12)
  const handleExecuteCrateLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRetailer || logQty <= 0) return;

    const delta = logType === 'RETURN' ? -logQty : logQty;

    setRetailers((prev) =>
      prev.map((ret) => {
        if (ret.id === selectedRetailer.id) {
          const newDelivered = logType === 'ISSUE' ? ret.cratesDelivered + logQty : ret.cratesDelivered;
          const newReturned = logType === 'RETURN' ? ret.cratesReturned + logQty : ret.cratesReturned;
          const newBalance = Math.max(0, newDelivered - newReturned);

          let newStatus: RetailerCrateAccount['status'] = 'NORMAL';
          if (newBalance > 50) newStatus = 'DELINQUENT';
          else if (newBalance > 30) newStatus = 'HIGH_HOLDING';

          return {
            ...ret,
            cratesDelivered: newDelivered,
            cratesReturned: newReturned,
            netHeldBalance: newBalance,
            lastReturnDate: logType === 'RETURN' ? new Date().toISOString().split('T')[0] : ret.lastReturnDate,
            daysSinceLastReturn: logType === 'RETURN' ? 0 : ret.daysSinceLastReturn,
            status: newStatus,
          };
        }
        return ret;
      })
    );

    setFeedbackMsg(
      `Successfully logged ${logType === 'RETURN' ? 'Return of' : 'Dispatch of'} ${logQty} crates for ${
        selectedRetailer.shopName
      }. Running balance updated per Rule BR-12!`
    );

    setTimeout(() => {
      setFeedbackMsg(null);
      setIsLogModalOpen(false);
    }, 2200);
  };

  // Send WhatsApp/SMS Crate Recall Alert
  const handleSendRecallReminder = (ret: RetailerCrateAccount) => {
    setReminderSentId(ret.id);
    setTimeout(() => {
      alert(`Automated WhatsApp Notice Sent to ${ret.shopName} (${ret.contactPhone}): Please return ${ret.netHeldBalance} empty plastic crates during tomorrow's morning delivery run.`);
      setReminderSentId(null);
    }, 800);
  };

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white p-4 rounded-xl border border-[#D6D3C8] shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-[#064E3B] text-white flex items-center justify-center shadow">
              <PackageOpen className="w-5 h-5 text-[#6EE7B7]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1F2937] tracking-tight">Returnable Crate & Asset Ledger (RTP)</h1>
              <p className="text-xs text-[#64748B]">
                Track plastic crates, insulated cold boxes, and pallets delivered vs returned empty per store (BR-12)
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const rows = [
                ['Shop Code', 'Shop Name', 'Route', 'Delivered', 'Returned', 'Net Held Balance', 'Status'],
                ...retailers.map((r) => [r.shopCode, r.shopName, r.routeName, r.cratesDelivered, r.cratesReturned, r.netHeldBalance, r.status]),
              ];
              const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
              const link = document.createElement('a');
              link.setAttribute('href', encodeURI(csvContent));
              link.setAttribute('download', `Crate_Asset_Ledger_${Date.now()}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="text-xs border-[#D6D3C8]"
          >
            <Download className="w-3.5 h-3.5 mr-1 text-[#047857]" /> Export Ledger
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setSelectedRetailer(retailers[0]);
              setLogType('RETURN');
              setLogQty(20);
              setIsLogModalOpen(true);
            }}
            className="text-xs bg-[#047857] hover:bg-[#065F46] text-white"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" /> Log Empty Crate Return
          </Button>
        </div>
      </div>

      {/* RTP Top KPI Counters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-3 bg-white border-l-4 border-l-[#047857]">
          <span className="text-xs text-[#64748B] font-medium">Physical Depot Crates</span>
          <div className="text-xl font-bold text-[#1F2937] mt-0.5">
            {aggregateStats.totalDepotCrates.toLocaleString()} <span className="text-xs font-normal text-[#64748B]">Ready</span>
          </div>
          <span className="text-[11px] text-[#047857]">Clean & sanitized for dispatch</span>
        </Card>

        <Card className="p-3 bg-white border-l-4 border-l-[#2563EB]">
          <span className="text-xs text-[#64748B] font-medium">Active In-Field (Customer Balances)</span>
          <div className="text-xl font-bold text-[#2563EB] mt-0.5">
            {aggregateStats.totalHeldInField.toLocaleString()} <span className="text-xs font-normal text-[#64748B]">Crates</span>
          </div>
          <span className="text-[11px] text-[#2563EB]">Held across retail store network</span>
        </Card>

        <Card className="p-3 bg-white border-l-4 border-l-[#DC2626]">
          <span className="text-xs text-[#64748B] font-medium">Delinquent Store Holdings 🛑</span>
          <div className="text-xl font-bold text-[#DC2626] mt-0.5">
            {aggregateStats.delinquentStores} Stores
          </div>
          <span className="text-[11px] text-[#DC2626]">Holding &gt; 50 unreturned crates (&gt; 7d)</span>
        </Card>

        <Card className="p-3 bg-white border-l-4 border-l-[#059669]">
          <span className="text-xs text-[#64748B] font-medium">Total Packaging Asset Valuation</span>
          <div className="text-xl font-bold text-[#064E3B] mt-0.5">
            ₹{(aggregateStats.totalAssetValue / 100000).toFixed(2)} Lakh
          </div>
          <span className="text-[11px] text-[#059669]">Circulating capital protected</span>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-[#D6D3C8] bg-[#F9FAFB] p-1.5 rounded-lg gap-2 text-sm">
        <button
          onClick={() => setActiveTab('retailers')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
            activeTab === 'retailers'
              ? 'bg-[#064E3B] text-white shadow-sm'
              : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white'
          }`}
        >
          <Store className="w-4 h-4" />
          Retailer Crate Balances (BR-12)
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              activeTab === 'retailers' ? 'bg-[#047857] text-[#D1FAE5]' : 'bg-[#E5E7EB] text-[#4B5563]'
            }`}
          >
            {retailers.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('runs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
            activeTab === 'runs'
              ? 'bg-[#064E3B] text-white shadow-sm'
              : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white'
          }`}
        >
          <Truck className="w-4 h-4" />
          Daily Route Dispatch & Return Logs
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              activeTab === 'runs' ? 'bg-[#047857] text-[#D1FAE5]' : 'bg-[#E5E7EB] text-[#4B5563]'
            }`}
          >
            {runs.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('assets')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
            activeTab === 'assets'
              ? 'bg-[#064E3B] text-white shadow-sm'
              : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          Packaging Asset Master Types
        </button>
      </div>

      {/* TAB 1: RETAILER CRATE BALANCES */}
      {activeTab === 'retailers' && (
        <div className="space-y-4">
          {/* Filter and Search Bar */}
          <Card className="p-3 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#9CA3AF]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Retailer Store Name, Code, or Owner..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#D6D3C8] focus:ring-1 focus:ring-[#047857]"
                />
              </div>

              <div className="flex items-center gap-2 text-xs">
                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-2.5 py-1.5 border border-[#D6D3C8] rounded-md bg-white text-[#1F2937]"
                >
                  <option value="ALL">All Holding Levels</option>
                  <option value="NORMAL">Normal (&lt; 30 Crates)</option>
                  <option value="HIGH_HOLDING">High Holding (30 - 50 Crates) ⚠️</option>
                  <option value="DELINQUENT">Delinquent Critical (&gt; 50 Crates) 🛑</option>
                </select>

                {/* Route Filter */}
                <select
                  value={routeFilter}
                  onChange={(e) => setRouteFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-[#D6D3C8] rounded-md bg-white text-[#1F2937]"
                >
                  <option value="ALL">All Delivery Routes</option>
                  <option value="Route 1 - Kothrud Express">Route 1 - Kothrud Express</option>
                  <option value="Route 2 - Hadapsar Bypass">Route 2 - Hadapsar Bypass</option>
                  <option value="Route 3 - Baner / Aundh">Route 3 - Baner / Aundh</option>
                  <option value="Route 4 - Pimpri Hub">Route 4 - Pimpri Hub</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Master Retailer Crate Grid */}
          <Card className="overflow-hidden bg-white shadow-sm border border-[#D6D3C8]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F0FDF4] text-[#064E3B] font-semibold border-b border-[#D6D3C8]">
                    <th className="py-3 px-3">Retailer Store & Code</th>
                    <th className="py-3 px-3">Assigned Route</th>
                    <th className="py-3 px-3 text-right">Cumulative Delivered</th>
                    <th className="py-3 px-3 text-right">Empty Returned</th>
                    <th className="py-3 px-3 text-right font-bold">Net Held Balance (BR-12)</th>
                    <th className="py-3 px-3 text-center">Last Return Activity</th>
                    <th className="py-3 px-3 text-center">Risk Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredRetailers.map((ret) => (
                    <tr key={ret.id} className="hover:bg-[#FAFBF9] transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#1F2937]">{ret.shopName}</div>
                        <div className="text-[11px] text-[#64748B] font-mono">
                          {ret.shopCode} • {ret.ownerName}
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 bg-[#F1F5F9] rounded text-[11px] text-[#334155]">
                          {ret.routeName}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono text-[#1F2937]">
                        {ret.cratesDelivered}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono text-[#047857]">
                        {ret.cratesReturned}
                      </td>

                      {/* Net Held Balance (BR-12) */}
                      <td className="py-2.5 px-3 text-right">
                        <div
                          className={`font-mono font-bold text-sm ${
                            ret.status === 'DELINQUENT'
                              ? 'text-[#DC2626]'
                              : ret.status === 'HIGH_HOLDING'
                              ? 'text-[#D97706]'
                              : 'text-[#064E3B]'
                          }`}
                        >
                          {ret.netHeldBalance} Crates
                        </div>
                        <div className="text-[9px] text-[#9CA3AF]">Delivered - Returned</div>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <div className="font-mono text-[11px] text-[#1F2937]">{ret.lastReturnDate}</div>
                        <div className="text-[10px] text-[#64748B]">
                          {ret.daysSinceLastReturn === 0
                            ? 'Today'
                            : `${ret.daysSinceLastReturn} days ago`}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        {ret.status === 'DELINQUENT' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#991B1B] text-[10px] font-bold">
                            <ShieldAlert className="w-3 h-3" /> Delinquent Holding
                          </span>
                        ) : ret.status === 'HIGH_HOLDING' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-bold">
                            <AlertTriangle className="w-3 h-3" /> High Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" /> Normal Balance
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenLogModal(ret, 'RETURN')}
                            title="Log Empty Crate Collection"
                            className="px-2 py-1 bg-[#F0FDF4] hover:bg-[#D1FAE5] text-[#047857] rounded text-[11px] font-medium"
                          >
                            Receive Empty
                          </button>

                          {ret.status === 'DELINQUENT' && (
                            <button
                              onClick={() => handleSendRecallReminder(ret)}
                              title="Send Recall Notice via WhatsApp"
                              disabled={reminderSentId === ret.id}
                              className="p-1 hover:bg-[#FEE2E2] text-[#DC2626] rounded"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: ROUTE DISPATCH & RETURN RUNS */}
      {activeTab === 'runs' && (
        <Card className="p-4 bg-white border border-[#D6D3C8] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-sm text-[#1F2937]">Daily Delivery Run Crate Reconciliation Logs</h2>
              <p className="text-xs text-[#64748B]">
                Track crates taken out on morning delivery runs vs empty crates brought back into the depot
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F9FAFB] text-[#64748B] border-b">
                  <th className="py-2.5 px-3">Run Code</th>
                  <th className="py-2.5 px-3">Delivery Route</th>
                  <th className="py-2.5 px-3">Vehicle & Driver</th>
                  <th className="py-2.5 px-3 text-right">Depot Loaded</th>
                  <th className="py-2.5 px-3 text-right">Delivered to Stores</th>
                  <th className="py-2.5 px-3 text-right">Empty Brought Back</th>
                  <th className="py-2.5 px-3 text-right">Net Depot Variance</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {runs.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAFBF9]">
                    <td className="py-2 px-3 font-mono font-bold text-[#047857]">{r.runCode}</td>
                    <td className="py-2 px-3 font-medium text-[#1F2937]">{r.routeName}</td>
                    <td className="py-2 px-3">
                      <span className="font-mono text-[#1F2937]">{r.vehicleNumber}</span>
                      <span className="text-[11px] text-[#64748B] block">{r.driverName}</span>
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[#1F2937]">{r.cratesLoaded}</td>
                    <td className="py-2 px-3 text-right font-mono text-[#2563EB]">{r.cratesDeliveredToStores}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-[#047857]">
                      {r.emptyCratesRetrieved}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[#64748B]">
                      {r.varianceBalance}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <Badge
                        variant={r.status === 'RECONCILED' ? 'success' : r.status === 'IN_TRANSIT' ? 'info' : 'warning'}
                        size="sm"
                      >
                        {r.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 3: PACKAGING ASSET TYPES MASTER */}
      {activeTab === 'assets' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {crateTypes.map((type) => (
            <Card key={type.id} className="p-4 bg-white border border-[#D6D3C8] space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#1F2937]">{type.name}</h3>
                  <p className="text-xs text-[#64748B] mt-0.5">{type.description}</p>
                </div>
                <span className="px-2 py-1 rounded font-mono text-xs font-bold text-white" style={{ backgroundColor: type.colorHex }}>
                  ₹{type.unitValueInr} / unit
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E5E7EB] text-xs">
                <div className="bg-[#F0FDF4] p-2 rounded border border-[#A7AE9F]">
                  <span className="text-[#064E3B] text-[10px] block font-medium">In-Depot Stock</span>
                  <span className="text-sm font-bold text-[#047857] font-mono">{type.inDepotStock.toLocaleString()}</span>
                </div>
                <div className="bg-[#EFF6FF] p-2 rounded border border-[#BFDBFE]">
                  <span className="text-[#1E40AF] text-[10px] block font-medium">In Field (Retailers)</span>
                  <span className="text-sm font-bold text-[#2563EB] font-mono">{type.inFieldCustomerStock.toLocaleString()}</span>
                </div>
                <div className="bg-[#FEF2F2] p-2 rounded border border-[#FECACA]">
                  <span className="text-[#991B1B] text-[10px] block font-medium">Scrap / Damaged</span>
                  <span className="text-sm font-bold text-[#DC2626] font-mono">{type.damagedScrapStock.toLocaleString()}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* LOG CRATE TRANSACTION MODAL */}
      <Modal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        title={logType === 'RETURN' ? 'Log Empty Crate Return from Store' : 'Issue Crates to Store'}
        subtitle={`Enforcing BR-12 RTP Running Balance for ${selectedRetailer?.shopName}`}
        size="md"
      >
        <form onSubmit={handleExecuteCrateLog} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-[#1F2937] mb-1">Retailer Store</label>
            <select
              value={selectedRetailer?.id || ''}
              onChange={(e) => setSelectedRetailer(retailers.find((r) => r.id === e.target.value) || null)}
              className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white font-medium"
            >
              {retailers.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.shopName} ({r.shopCode}) — Held: {r.netHeldBalance} Crates
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#1F2937] mb-1">Packaging Asset Type</label>
              <select
                value={logCrateType}
                onChange={(e) => setLogCrateType(e.target.value as any)}
                className="w-full p-2 border border-[#D6D3C8] rounded-md bg-white"
              >
                {crateTypes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#1F2937] mb-1">
                {logType === 'RETURN' ? 'Empty Crates Collected *' : 'Crates Issued *'}
              </label>
              <input
                type="number"
                min={1}
                required
                value={logQty}
                onChange={(e) => setLogQty(Number(e.target.value))}
                className="w-full p-2 border border-[#D6D3C8] rounded-md font-mono font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-[#1F2937] mb-1">Collection Driver / Carrier</label>
            <input
              type="text"
              required
              value={logDriverName}
              onChange={(e) => setLogDriverName(e.target.value)}
              className="w-full p-2 border border-[#D6D3C8] rounded-md"
            />
          </div>

          <div>
            <label className="block font-medium text-[#1F2937] mb-1">Crate Physical Condition & Notes</label>
            <input
              type="text"
              value={logNotes}
              onChange={(e) => setLogNotes(e.target.value)}
              placeholder="e.g. All 20 crates washed, undamaged handles verified by driver."
              className="w-full p-2 border border-[#D6D3C8] rounded-md"
            />
          </div>

          {feedbackMsg && (
            <div className="p-2 bg-[#D1FAE5] text-[#065F46] rounded text-xs flex items-center gap-1.5 font-medium">
              <Check className="w-4 h-4" /> {feedbackMsg}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#D6D3C8]">
            <Button type="button" size="sm" variant="outline" onClick={() => setIsLogModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" variant="primary" className="bg-[#047857] text-white">
              Confirm Crate Handover
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CrateAssetLedger;
