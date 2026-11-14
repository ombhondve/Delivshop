import React, { useState, useMemo } from 'react';
import {
  Truck,
  Layers,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  ShieldCheck,
  QrCode,
  Search,
  ChevronRight,
  UserCheck,
  Gauge,
  Navigation,
  FileText,
  Boxes,
  Plus,
  ArrowRight,
  ExternalLink,
  Printer,
  Download,
  Check,
  X,
  Phone,
  Radio,
  Eye,
  Camera,
  Signature,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDate } from '../../utils/formatters';

export type DispatchViewTab = 'DISPATCH_BOARD' | 'FLEET_MAP' | 'POD_ARCHIVE';

// Unassigned order item in Panel A
export interface QueuedOrder {
  id: string;
  orderNumber: string;
  retailerName: string;
  area: string;
  corridor: string;
  crates: number;
  weightKg: number;
  value: number;
  deliveryWindow: string;
  assignedRunId?: string;
}

// Vehicle & Driver match in Panel B
export interface DispatchVehicle {
  id: string;
  vehicleNumber: string;
  model: string;
  maxCrateCapacity: number;
  maxWeightCapacityKg: number;
  assignedDriverId: string;
  driverName: string;
  driverPhone: string;
  driverLicenseValid: boolean;
  driverFitnessValid: boolean;
  status: 'AVAILABLE' | 'LOADING' | 'EN_ROUTE' | 'MAINTENANCE';
  currentCorridor: string;
}

// Active Delivery Run / Gate Pass in Panel C
export interface DeliveryRun {
  id: string;
  runNumber: string;
  corridor: string;
  vehicleId: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  scheduledDeparture: string;
  orderIds: string[];
  totalCrates: number;
  totalWeightKg: number;
  totalConsignmentValue: number;
  dockGatePassId: string;
  ewayBillNumber?: string;
  ewayBillGenerated: boolean;
  gatePassStatus: 'DRAFT' | 'READY_FOR_INSPECTION' | 'GATE_CLEARED' | 'IN_TRANSIT';
  driverSignoff: boolean;
  supervisorSignoff: boolean;
}

// Live vehicle tracking entity
export interface LiveFleetVehicle {
  id: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  currentRunNumber: string;
  corridor: string;
  completedStops: number;
  totalStops: number;
  currentStopName: string;
  etaNextStop: string;
  lat: number;
  lng: number;
  speedKmH: number;
  fuelPercent: number;
  hasExceptionAlert: boolean;
  exceptionAlertNote?: string;
}

// POD Archive Record (BR-05, BR-12)
export interface PODRecord {
  id: string;
  podNumber: string;
  orderNumber: string;
  retailerName: string;
  retailerAddress: string;
  corridor: string;
  driverName: string;
  deliveredAt: string;
  cratesDelivered: number;
  emptyCratesReturned: number; // BR-12 RTP balance
  unreturnedCrateVariance: number;
  invoiceAmount: number;
  collectedAmount: number;
  paymentMode: 'CASH' | 'UPI_QR' | 'CREDIT_ACCOUNT';
  hasSignature: boolean;
  hasStamp: boolean;
  photoUrl: string;
  pinVerified: boolean;
}

// Mock Data
const INITIAL_QUEUED_ORDERS: QueuedOrder[] = [
  {
    id: 'qo-1',
    orderNumber: 'ORD-10492',
    retailerName: 'Krishna Dairy & Provision',
    area: 'Kothrud',
    corridor: 'Kothrud - Deccan Corridor',
    crates: 15,
    weightKg: 240,
    value: 10584,
    deliveryWindow: '06:00 - 09:00 AM',
  },
  {
    id: 'qo-2',
    orderNumber: 'ORD-10495',
    retailerName: 'Parihar Fresh Mart',
    area: 'Deccan',
    corridor: 'Kothrud - Deccan Corridor',
    crates: 22,
    weightKg: 350,
    value: 18450,
    deliveryWindow: '06:00 - 09:00 AM',
  },
  {
    id: 'qo-3',
    orderNumber: 'ORD-10498',
    retailerName: 'Karve Road General Store',
    area: 'Karve Nagar',
    corridor: 'Kothrud - Deccan Corridor',
    crates: 18,
    weightKg: 290,
    value: 14200,
    deliveryWindow: '07:00 - 10:00 AM',
  },
  {
    id: 'qo-4',
    orderNumber: 'ORD-10501',
    retailerName: 'Mahesh Supermarket',
    area: 'Hadapsar',
    corridor: 'Hadapsar - Magarpatta Corridor',
    crates: 35,
    weightKg: 560,
    value: 28900,
    deliveryWindow: '06:30 - 09:30 AM',
  },
  {
    id: 'qo-5',
    orderNumber: 'ORD-10504',
    retailerName: 'Magarpatta Daily Mart',
    area: 'Magarpatta',
    corridor: 'Hadapsar - Magarpatta Corridor',
    crates: 40,
    weightKg: 640,
    value: 32500,
    deliveryWindow: '07:00 - 10:00 AM',
  },
  {
    id: 'qo-6',
    orderNumber: 'ORD-10510',
    retailerName: 'Hinjewadi Tech Grocers',
    area: 'Hinjewadi Phase 2',
    corridor: 'Hinjewadi - Wakad Corridor',
    crates: 30,
    weightKg: 480,
    value: 22100,
    deliveryWindow: '08:00 - 11:00 AM',
  },
];

const INITIAL_VEHICLES: DispatchVehicle[] = [
  {
    id: 'veh-1',
    vehicleNumber: 'MH-12-RN-4821',
    model: 'Tata Ace Gold EV (Insulated)',
    maxCrateCapacity: 80,
    maxWeightCapacityKg: 1200,
    assignedDriverId: 'DRV-101',
    driverName: 'Santosh Pawar',
    driverPhone: '+91 98220 14821',
    driverLicenseValid: true,
    driverFitnessValid: true,
    status: 'AVAILABLE',
    currentCorridor: 'Kothrud - Deccan Corridor',
  },
  {
    id: 'veh-2',
    vehicleNumber: 'MH-12-Q-7712',
    model: 'Mahindra Bolero Maxi Truck HD',
    maxCrateCapacity: 110,
    maxWeightCapacityKg: 1750,
    assignedDriverId: 'DRV-102',
    driverName: 'Vikram Shinde',
    driverPhone: '+91 98221 77712',
    driverLicenseValid: true,
    driverFitnessValid: true,
    status: 'AVAILABLE',
    currentCorridor: 'Hadapsar - Magarpatta Corridor',
  },
  {
    id: 'veh-3',
    vehicleNumber: 'MH-12-TF-9043',
    model: 'Ashok Leyland BADA DOST (Reefer)',
    maxCrateCapacity: 140,
    maxWeightCapacityKg: 2000,
    assignedDriverId: 'DRV-103',
    driverName: 'Rajesh Patil',
    driverPhone: '+91 98223 99043',
    driverLicenseValid: true,
    driverFitnessValid: true,
    status: 'AVAILABLE',
    currentCorridor: 'Hinjewadi - Wakad Corridor',
  },
];

const INITIAL_ACTIVE_RUN: DeliveryRun = {
  id: 'run-801',
  runNumber: 'RUN-PUN-0801',
  corridor: 'Kothrud - Deccan Corridor',
  vehicleId: 'veh-1',
  vehicleNumber: 'MH-12-RN-4821',
  driverName: 'Santosh Pawar',
  driverPhone: '+91 98220 14821',
  scheduledDeparture: '05:30 AM',
  orderIds: ['qo-1', 'qo-2', 'qo-3'],
  totalCrates: 55,
  totalWeightKg: 880,
  totalConsignmentValue: 43234, // Under 50k initially, can exceed if large orders added
  dockGatePassId: 'DGP-2026-0801',
  gatePassStatus: 'READY_FOR_INSPECTION',
  driverSignoff: true,
  supervisorSignoff: false,
  ewayBillGenerated: false,
};

const INITIAL_FLEET_TRACKING: LiveFleetVehicle[] = [
  {
    id: 'tr-1',
    vehicleNumber: 'MH-12-RN-4821',
    driverName: 'Santosh Pawar',
    driverPhone: '+91 98220 14821',
    currentRunNumber: 'RUN-PUN-0801',
    corridor: 'Kothrud - Deccan Corridor',
    completedStops: 2,
    totalStops: 5,
    currentStopName: 'Krishna Dairy, Paud Road',
    etaNextStop: '07:15 AM (In 12 mins)',
    lat: 18.5074,
    lng: 73.8077,
    speedKmH: 28,
    fuelPercent: 82,
    hasExceptionAlert: false,
  },
  {
    id: 'tr-2',
    vehicleNumber: 'MH-12-Q-7712',
    driverName: 'Vikram Shinde',
    driverPhone: '+91 98221 77712',
    currentRunNumber: 'RUN-PUN-0798',
    corridor: 'Hadapsar - Magarpatta Corridor',
    completedStops: 4,
    totalStops: 6,
    currentStopName: 'Mega Center Hadapsar',
    etaNextStop: '07:40 AM (Delayed 15m)',
    lat: 18.5089,
    lng: 73.9259,
    speedKmH: 14,
    fuelPercent: 64,
    hasExceptionAlert: true,
    exceptionAlertNote: 'Traffic congestion on Pune-Solapur Highway near Noble Hospital',
  },
  {
    id: 'tr-3',
    vehicleNumber: 'MH-12-TF-9043',
    driverName: 'Rajesh Patil',
    driverPhone: '+91 98223 99043',
    currentRunNumber: 'RUN-PUN-0795',
    corridor: 'Hinjewadi - Wakad Corridor',
    completedStops: 5,
    totalStops: 5,
    currentStopName: 'Depot Return / Unloading',
    etaNextStop: 'Completed (Returning to Dock)',
    lat: 18.5913,
    lng: 73.7389,
    speedKmH: 42,
    fuelPercent: 45,
    hasExceptionAlert: false,
  },
];

const INITIAL_PODS: PODRecord[] = [
  {
    id: 'pod-1',
    podNumber: 'POD-2026-904',
    orderNumber: 'ORD-10475',
    retailerName: 'Shree Ganesh Mart',
    retailerAddress: 'Phase 1 Commercial Complex, Hinjewadi, Pune',
    corridor: 'Hinjewadi - Wakad Corridor',
    driverName: 'Rajesh Patil',
    deliveredAt: '2026-11-13T14:45:00Z',
    cratesDelivered: 15,
    emptyCratesReturned: 14,
    unreturnedCrateVariance: 1, // Retailer kept 1 crate
    invoiceAmount: 10584,
    collectedAmount: 10584,
    paymentMode: 'UPI_QR',
    hasSignature: true,
    hasStamp: true,
    photoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=300&q=80',
    pinVerified: true,
  },
  {
    id: 'pod-2',
    podNumber: 'POD-2026-899',
    orderNumber: 'ORD-10468',
    retailerName: 'Aundh Fresh Organics',
    retailerAddress: 'DP Road, Near Parihar Chowk, Aundh, Pune',
    corridor: 'Aundh - Baner Corridor',
    driverName: 'Santosh Pawar',
    deliveredAt: '2026-11-13T08:30:00Z',
    cratesDelivered: 8,
    emptyCratesReturned: 8,
    unreturnedCrateVariance: 0,
    invoiceAmount: 12760,
    collectedAmount: 12760,
    paymentMode: 'CASH',
    hasSignature: true,
    hasStamp: true,
    photoUrl: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=300&q=80',
    pinVerified: true,
  },
  {
    id: 'pod-3',
    podNumber: 'POD-2026-885',
    orderNumber: 'ORD-10450',
    retailerName: 'Mahesh Supermarket',
    retailerAddress: 'Plot 18, Solapur Highway, Hadapsar, Pune',
    corridor: 'Hadapsar - Magarpatta Corridor',
    driverName: 'Vikram Shinde',
    deliveredAt: '2026-11-12T10:15:00Z',
    cratesDelivered: 35,
    emptyCratesReturned: 30,
    unreturnedCrateVariance: 5, // Missing 5 empty crates logged
    invoiceAmount: 31200,
    collectedAmount: 15000,
    paymentMode: 'CASH',
    hasSignature: true,
    hasStamp: false,
    photoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=300&q=80',
    pinVerified: true,
  },
];

export const DispatchCommandHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DispatchViewTab>('DISPATCH_BOARD');

  // Panel A & B state
  const [queuedOrders, setQueuedOrders] = useState<QueuedOrder[]>(INITIAL_QUEUED_ORDERS);
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>(['qo-1', 'qo-2', 'qo-3']);
  const [selectedCorridorFilter, setSelectedCorridorFilter] = useState('Kothrud - Deccan Corridor');
  const [selectedVehicleId, setSelectedVehicleId] = useState('veh-1');
  const [currentRun, setCurrentRun] = useState<DeliveryRun>(INITIAL_ACTIVE_RUN);

  // E-Way Bill generation state
  const [isGeneratingEway, setIsGeneratingEway] = useState(false);
  const [isGatePassModalOpen, setIsGatePassModalOpen] = useState(false);

  // Fleet map and POD states
  const [fleetVehicles, setFleetVehicles] = useState<LiveFleetVehicle[]>(INITIAL_FLEET_TRACKING);
  const [pods, setPods] = useState<PODRecord[]>(INITIAL_PODS);
  const [podSearch, setPodSearch] = useState('');
  const [selectedPodForDetail, setSelectedPodForDetail] = useState<PODRecord | null>(null);

  // Selected vehicle object
  const activeVehicle = useMemo(() => {
    return INITIAL_VEHICLES.find((v) => v.id === selectedVehicleId) || INITIAL_VEHICLES[0];
  }, [selectedVehicleId]);

  // Orders filtered by corridor
  const corridorOrders = useMemo(() => {
    return queuedOrders.filter((o) => o.corridor === selectedCorridorFilter);
  }, [queuedOrders, selectedCorridorFilter]);

  // Aggregate selected orders load
  const runPayload = useMemo(() => {
    const selected = queuedOrders.filter((o) => selectedOrderIds.includes(o.id));
    const totalCrates = selected.reduce((sum, o) => sum + o.crates, 0);
    const totalWeightKg = selected.reduce((sum, o) => sum + o.weightKg, 0);
    const totalValue = selected.reduce((sum, o) => sum + o.value, 0);

    const crateCapacityPct = Math.round((totalCrates / (activeVehicle.maxCrateCapacity || 1)) * 100);
    const weightCapacityPct = Math.round((totalWeightKg / (activeVehicle.maxWeightCapacityKg || 1)) * 100);
    const isOverCapacity = crateCapacityPct > 100 || weightCapacityPct > 100;
    const requiresEWayBill = totalValue > 50000; // Mandatory Indian GST E-Way Bill Rule

    return {
      selected,
      totalCrates,
      totalWeightKg,
      totalValue,
      crateCapacityPct,
      weightCapacityPct,
      isOverCapacity,
      requiresEWayBill,
    };
  }, [queuedOrders, selectedOrderIds, activeVehicle]);

  // Toggle order selection for the run
  const toggleOrderSelection = (orderId: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  // Generate E-Way Bill Action
  const handleGenerateEWayBill = () => {
    setIsGeneratingEway(true);
    setTimeout(() => {
      const ewayNumber = `EWB-27${Math.floor(100000000000 + Math.random() * 900000000000)}`;
      setCurrentRun((prev) => ({
        ...prev,
        ewayBillNumber: ewayNumber,
        ewayBillGenerated: true,
      }));
      setIsGeneratingEway(false);
    }, 1200);
  };

  // Sign off and Clear Gate Pass
  const handleSupervisorSignoff = () => {
    setCurrentRun((prev) => ({
      ...prev,
      supervisorSignoff: true,
      gatePassStatus: 'GATE_CLEARED',
    }));
  };

  // Filtered POD Archive
  const filteredPods = useMemo(() => {
    if (!podSearch.trim()) return pods;
    const q = podSearch.toLowerCase();
    return pods.filter(
      (p) =>
        p.podNumber.toLowerCase().includes(q) ||
        p.orderNumber.toLowerCase().includes(q) ||
        p.retailerName.toLowerCase().includes(q) ||
        p.driverName.toLowerCase().includes(q)
    );
  }, [pods, podSearch]);

  return (
    <div className="dispatch-command-hub" style={{ padding: '24px 32px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
            <Truck size={22} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#1F2937' }}>
              Distribution & Fleet Command Center
            </h1>
            <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#64748B' }}>
              3-Panel dispatch board, vehicle capacity matching, E-Way Bill generation, live GPS fleet tracking, and POD archive
            </p>
          </div>
        </div>

        {/* View Switcher Pills */}
        <div style={{ display: 'flex', backgroundColor: '#F1F5F9', padding: '4px', borderRadius: '8px', gap: '4px' }}>
          <button
            onClick={() => setActiveTab('DISPATCH_BOARD')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '13px',
              fontWeight: activeTab === 'DISPATCH_BOARD' ? 600 : 500,
              backgroundColor: activeTab === 'DISPATCH_BOARD' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'DISPATCH_BOARD' ? '#047857' : '#64748B',
              boxShadow: activeTab === 'DISPATCH_BOARD' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              cursor: 'pointer',
            }}
          >
            <Layers size={15} /> 3-Panel Dispatch Board
          </button>

          <button
            onClick={() => setActiveTab('FLEET_MAP')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '13px',
              fontWeight: activeTab === 'FLEET_MAP' ? 600 : 500,
              backgroundColor: activeTab === 'FLEET_MAP' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'FLEET_MAP' ? '#047857' : '#64748B',
              boxShadow: activeTab === 'FLEET_MAP' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              cursor: 'pointer',
            }}
          >
            <Navigation size={15} /> Live Fleet Tracking
          </button>

          <button
            onClick={() => setActiveTab('POD_ARCHIVE')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '13px',
              fontWeight: activeTab === 'POD_ARCHIVE' ? 600 : 500,
              backgroundColor: activeTab === 'POD_ARCHIVE' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'POD_ARCHIVE' ? '#047857' : '#64748B',
              boxShadow: activeTab === 'POD_ARCHIVE' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              cursor: 'pointer',
            }}
          >
            <FileCheck size={15} /> POD Archive & Signatures
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VIEW 1: INTEGRATED 3-PANEL DISPATCH BOARD                                  */}
      {/* ========================================================================= */}
      {activeTab === 'DISPATCH_BOARD' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.1fr', gap: '20px' }}>
          {/* PANEL A: UNASSIGNED ORDERS QUEUE */}
          <Card
            title="Panel A: Orders Queue"
            subtitle="Confirmed orders sorted by delivery corridor"
            icon={<Layers size={18} />}
            noPadding
          >
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '4px' }}>
                Filter By Geographic Corridor
              </label>
              <select
                value={selectedCorridorFilter}
                onChange={(e) => setSelectedCorridorFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12px',
                  backgroundColor: '#FFFFFF',
                }}
              >
                <option value="Kothrud - Deccan Corridor">Kothrud - Deccan Corridor</option>
                <option value="Hadapsar - Magarpatta Corridor">Hadapsar - Magarpatta Corridor</option>
                <option value="Hinjewadi - Wakad Corridor">Hinjewadi - Wakad Corridor</option>
              </select>
            </div>

            <div style={{ padding: '12px 16px', maxHeight: '520px', overflowY: 'auto' }}>
              {corridorOrders.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8' }}>
                  No unassigned orders in this corridor.
                </div>
              ) : (
                corridorOrders.map((order) => {
                  const isChecked = selectedOrderIds.includes(order.id);
                  return (
                    <div
                      key={order.id}
                      onClick={() => toggleOrderSelection(order.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        padding: '12px',
                        borderRadius: '8px',
                        backgroundColor: isChecked ? '#F0FDF4' : '#FFFFFF',
                        border: isChecked ? '1px solid #86EFAC' : '1px solid #E2E8F0',
                        marginBottom: '10px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by div click
                        style={{ marginTop: '3px' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ fontWeight: 600, fontSize: '13px', color: '#1E293B' }}>{order.orderNumber}</span>
                          <span style={{ fontWeight: 600, fontSize: '12px', color: '#047857' }}>{formatCurrency(order.value)}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#0F172A', marginTop: '2px' }}>{order.retailerName}</div>
                        <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', gap: '10px', marginTop: '4px' }}>
                          <span>📦 {order.crates} Crates</span>
                          <span>⚖️ {order.weightKg} kg</span>
                          <span>🕒 {order.deliveryWindow}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          {/* PANEL B: VEHICLE & DRIVER CAPACITY MATCHING */}
          <Card
            title="Panel B: Assignment Engine"
            subtitle="Van payload matching & driver qualification check"
            icon={<Truck size={18} />}
            noPadding
          >
            <div style={{ padding: '16px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '4px' }}>
                  Select Vehicle & Driver From Roster
                </label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  {INITIAL_VEHICLES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vehicleNumber} ({v.model}) - {v.driverName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Driver Qualification Audit */}
              <div
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  marginBottom: '16px',
                  fontSize: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 600, color: '#1E293B' }}>Assigned Driver: {activeVehicle.driverName}</span>
                  <Badge variant="success">Shift Active</Badge>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: '#64748B' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={13} style={{ color: '#047857' }} />
                    <span>Commercial Driving License: <strong>Valid / Active</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={13} style={{ color: '#047857' }} />
                    <span>Medical Fitness Certificate: <strong>Cleared (WH-01 Inspection)</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={13} style={{ color: '#2563EB' }} />
                    <span>Contact: {activeVehicle.driverPhone}</span>
                  </div>
                </div>
              </div>

              {/* Capacity Meters */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                  <span style={{ color: '#64748B' }}>Crate Volume Capacity:</span>
                  <strong style={{ color: runPayload.crateCapacityPct > 100 ? '#DC2626' : '#1E293B' }}>
                    {runPayload.totalCrates} / {activeVehicle.maxCrateCapacity} Crates ({runPayload.crateCapacityPct}%)
                  </strong>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.min(runPayload.crateCapacityPct, 100)}%`,
                      height: '100%',
                      backgroundColor: runPayload.crateCapacityPct > 100 ? '#EF4444' : '#047857',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                  <span style={{ color: '#64748B' }}>Payload Weight Limit:</span>
                  <strong style={{ color: runPayload.weightCapacityPct > 100 ? '#DC2626' : '#1E293B' }}>
                    {runPayload.totalWeightKg} / {activeVehicle.maxWeightCapacityKg} kg ({runPayload.weightCapacityPct}%)
                  </strong>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.min(runPayload.weightCapacityPct, 100)}%`,
                      height: '100%',
                      backgroundColor: runPayload.weightCapacityPct > 100 ? '#EF4444' : '#2563EB',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>

              {runPayload.isOverCapacity && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#DC2626',
                    fontSize: '12px',
                    marginBottom: '16px',
                  }}
                >
                  <strong>⚠️ Over Capacity Warning:</strong> Selected payload exceeds vehicle safety parameters. Deselect orders to balance run.
                </div>
              )}

              <Button
                variant="primary"
                disabled={runPayload.selected.length === 0 || runPayload.isOverCapacity}
                style={{ width: '100%' }}
                icon={<ArrowRight size={15} />}
                onClick={() => {
                  setCurrentRun((prev) => ({
                    ...prev,
                    corridor: selectedCorridorFilter,
                    vehicleId: activeVehicle.id,
                    vehicleNumber: activeVehicle.vehicleNumber,
                    driverName: activeVehicle.driverName,
                    driverPhone: activeVehicle.driverPhone,
                    orderIds: selectedOrderIds,
                    totalCrates: runPayload.totalCrates,
                    totalWeightKg: runPayload.totalWeightKg,
                    totalConsignmentValue: runPayload.totalValue,
                  }));
                }}
              >
                Compile Run & Update Gate Pass
              </Button>
            </div>
          </Card>

          {/* PANEL C: DOCK GATE PASS & E-WAY BILL GENERATOR */}
          <Card
            title="Panel C: Dock Gate Pass & E-Way Bill"
            subtitle="Loading manifest, statutory transit e-way bill, & dispatch release"
            icon={<FileCheck size={18} />}
            noPadding
          >
            <div style={{ padding: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: '12px',
                  borderBottom: '1px solid #E2E8F0',
                  marginBottom: '14px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: '#1E293B' }}>{currentRun.runNumber}</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Gate Pass: {currentRun.dockGatePassId}</div>
                </div>
                <Badge variant={currentRun.gatePassStatus === 'GATE_CLEARED' ? 'success' : 'warning'}>
                  {currentRun.gatePassStatus === 'GATE_CLEARED' ? 'Gate Pass Cleared' : 'Inspection Pending'}
                </Badge>
              </div>

              {/* Statutory E-Way Bill Mandatory Box (> ₹50,000) */}
              <div
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  backgroundColor: runPayload.requiresEWayBill ? '#FFFBEB' : '#F8FAFC',
                  border: runPayload.requiresEWayBill ? '1px solid #FCD34D' : '1px solid #E2E8F0',
                  marginBottom: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldCheck size={16} style={{ color: runPayload.requiresEWayBill ? '#D97706' : '#64748B' }} />
                    <strong style={{ fontSize: '12px', color: '#1E293B' }}>
                      GST E-Way Bill (Statutory Transit)
                    </strong>
                  </div>
                  {currentRun.ewayBillGenerated ? (
                    <Badge variant="success">E-Way Active</Badge>
                  ) : runPayload.requiresEWayBill ? (
                    <Badge variant="danger">Required (&gt; ₹50k)</Badge>
                  ) : (
                    <Badge variant="neutral">Not Required (&lt; ₹50k)</Badge>
                  )}
                </div>

                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                  Consignment Total: <strong>{formatCurrency(runPayload.totalValue)}</strong>
                  {runPayload.requiresEWayBill && (
                    <span style={{ display: 'block', fontSize: '11px', color: '#B45309', marginTop: '2px' }}>
                      Consignment exceeds ₹50,000. Under Indian GST law, vehicle dispatch requires digital E-Way Bill.
                    </span>
                  )}
                </div>

                {currentRun.ewayBillNumber ? (
                  <div style={{ marginTop: '8px', padding: '6px 8px', backgroundColor: '#ECFDF5', borderRadius: '4px', fontSize: '11px', color: '#047857' }}>
                    E-Way Bill #: <strong>{currentRun.ewayBillNumber}</strong> (Verified by NIC Portal)
                  </div>
                ) : (
                  <div style={{ marginTop: '10px' }}>
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={isGeneratingEway}
                      onClick={handleGenerateEWayBill}
                      icon={<QrCode size={13} />}
                    >
                      {isGeneratingEway ? 'Contacting GST Portal...' : 'Generate Statutory E-Way Bill'}
                    </Button>
                  </div>
                )}
              </div>

              {/* Physical Loading Manifest Checklist */}
              <div style={{ marginBottom: '16px', fontSize: '12px' }}>
                <strong style={{ display: 'block', color: '#1E293B', marginBottom: '8px' }}>
                  Dock Loading Manifest Sign-off
                </strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#334155' }}>
                    <input type="checkbox" checked={currentRun.driverSignoff} readOnly />
                    <span>Driver Physical Seal & Crate Count Verified ({currentRun.totalCrates} crates)</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#334155' }}>
                    <input
                      type="checkbox"
                      checked={currentRun.supervisorSignoff}
                      onChange={(e) => {
                        if (e.target.checked) handleSupervisorSignoff();
                      }}
                    />
                    <span>Dock Master / Security Clearance Signature</span>
                  </label>
                </div>
              </div>

              {/* Actions & Print */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setIsGatePassModalOpen(true)}
                  icon={<Eye size={13} />}
                  style={{ flex: 1 }}
                >
                  View Gate Pass
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => window.print()}
                  icon={<Printer size={13} />}
                  style={{ flex: 1 }}
                >
                  Print Gate Pass
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: FLEET LIVE TRACKING MAP                                           */}
      {/* ========================================================================= */}
      {activeTab === 'FLEET_MAP' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
            {/* Interactive Vector Simulated Map Display */}
            <Card
              title="Pune Metro Delivery Corridors – Live GPS Telemetry"
              subtitle="Real-time geo-fencing, route speed, and stop execution tracking"
              icon={<Navigation size={18} />}
              noPadding
            >
              <div
                style={{
                  height: '460px',
                  backgroundColor: '#0F172A',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {/* Simulated Road Grid Visual Background */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    opacity: 0.15,
                    backgroundImage:
                      'radial-gradient(#38BDF8 1px, transparent 1px), radial-gradient(#38BDF8 1px, #0F172A 1px)',
                    backgroundSize: '24px 24px',
                    backgroundPosition: '0 0, 12px 12px',
                  }}
                />

                {/* Central Warehouse Pin */}
                <div
                  style={{
                    position: 'absolute',
                    left: '48%',
                    top: '46%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: '#047857',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '3px solid #6EE7B7',
                      boxShadow: '0 0 15px rgba(16, 185, 129, 0.6)',
                    }}
                  >
                    🏢
                  </div>
                  <span
                    style={{
                      marginTop: '4px',
                      fontSize: '11px',
                      color: '#ECFDF5',
                      fontWeight: 600,
                      backgroundColor: 'rgba(6, 78, 59, 0.85)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    WH-01 Pune Central Hub
                  </span>
                </div>

                {/* Van 1: Kothrud */}
                <div
                  style={{
                    position: 'absolute',
                    left: '26%',
                    top: '55%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: '#2563EB',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #93C5FD',
                      boxShadow: '0 0 12px rgba(59, 130, 246, 0.7)',
                    }}
                  >
                    🚚
                  </div>
                  <span
                    style={{
                      marginTop: '4px',
                      fontSize: '10px',
                      color: '#DBEAFE',
                      fontWeight: 600,
                      backgroundColor: 'rgba(30, 58, 138, 0.85)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    MH-12-RN-4821 (Santosh)
                  </span>
                </div>

                {/* Van 2: Hadapsar with Exception Ping */}
                <div
                  style={{
                    position: 'absolute',
                    left: '74%',
                    top: '60%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: '#DC2626',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #FCA5A5',
                      boxShadow: '0 0 14px rgba(239, 68, 68, 0.9)',
                      animation: 'pulse 1.5s infinite',
                    }}
                  >
                    ⚠️
                  </div>
                  <span
                    style={{
                      marginTop: '4px',
                      fontSize: '10px',
                      color: '#FEE2E2',
                      fontWeight: 600,
                      backgroundColor: 'rgba(153, 27, 27, 0.85)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    MH-12-Q-7712 (Traffic Delay 15m)
                  </span>
                </div>

                {/* Van 3: Hinjewadi */}
                <div
                  style={{
                    position: 'absolute',
                    left: '20%',
                    top: '22%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: '#059669',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #A7F3D0',
                      boxShadow: '0 0 10px rgba(16, 185, 129, 0.6)',
                    }}
                  >
                    🚚
                  </div>
                  <span
                    style={{
                      marginTop: '4px',
                      fontSize: '10px',
                      color: '#ECFDF5',
                      fontWeight: 600,
                      backgroundColor: 'rgba(6, 78, 59, 0.85)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    MH-12-TF-9043 (Rajesh)
                  </span>
                </div>

                {/* Map telemetry footer pill */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '16px',
                    backgroundColor: 'rgba(15, 23, 42, 0.85)',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    color: '#94A3B8',
                    display: 'flex',
                    gap: '16px',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <span>📡 GPS Polling: <strong>10s Interval</strong></span>
                  <span>🛰️ Active Satellites: <strong>12</strong></span>
                  <span>🚨 Route Alerts: <strong style={{ color: '#F87171' }}>1 Traffic Delay</strong></span>
                </div>
              </div>
            </Card>

            {/* Fleet Status List Panel */}
            <Card title="Active In-Transit Runs" subtitle="Real-time stop completion and ETAs">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {fleetVehicles.map((veh) => (
                  <div
                    key={veh.id}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      backgroundColor: veh.hasExceptionAlert ? '#FEF2F2' : '#F8FAFC',
                      border: veh.hasExceptionAlert ? '1px solid #FECACA' : '1px solid #E2E8F0',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '13px', color: '#1E293B' }}>{veh.vehicleNumber}</strong>
                      <Badge variant={veh.hasExceptionAlert ? 'danger' : 'success'}>
                        {veh.speedKmH} km/h
                      </Badge>
                    </div>

                    <div style={{ fontSize: '12px', color: '#0F172A', marginTop: '4px' }}>
                      Driver: {veh.driverName} ({veh.driverPhone})
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>
                      Corridor: {veh.corridor}
                    </div>

                    {/* Progress Bar */}
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>
                        <span>Stops: {veh.completedStops} / {veh.totalStops}</span>
                        <span>{veh.etaNextStop}</span>
                      </div>
                      <div style={{ width: '100%', height: '6px', backgroundColor: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${(veh.completedStops / veh.totalStops) * 100}%`,
                            height: '100%',
                            backgroundColor: veh.hasExceptionAlert ? '#EF4444' : '#047857',
                          }}
                        />
                      </div>
                    </div>

                    {veh.exceptionAlertNote && (
                      <div style={{ marginTop: '8px', fontSize: '11px', color: '#B91C1C', fontWeight: 500 }}>
                        ⚠️ {veh.exceptionAlertNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: PROOF OF DELIVERY (POD) ARCHIVE (BR-05, BR-12)                    */}
      {/* ========================================================================= */}
      {activeTab === 'POD_ARCHIVE' && (
        <div>
          {/* Filter Bar */}
          <Card noPadding style={{ padding: '14px 20px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: '360px' }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}
                />
                <input
                  type="text"
                  placeholder="Search POD #, Order #, Retailer Name, Driver..."
                  value={podSearch}
                  onChange={(e) => setPodSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px 8px 36px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                  }}
                />
              </div>

              <div style={{ fontSize: '12px', color: '#64748B' }}>
                Enforcing <strong>BR-05 (Auto-Delivered Sync)</strong> & <strong>BR-12 (Crate Asset Balance)</strong>
              </div>
            </div>
          </Card>

          {/* POD Records Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            {filteredPods.map((pod) => (
              <Card
                key={pod.id}
                title={pod.podNumber}
                subtitle={`Order: ${pod.orderNumber}`}
                icon={<FileCheck size={18} />}
                noPadding
              >
                <div style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '14px', color: '#1E293B' }}>{pod.retailerName}</h4>
                      <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#64748B' }}>{pod.retailerAddress}</p>
                    </div>
                    <Badge variant="success">POD Verified</Badge>
                  </div>

                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: '6px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      marginBottom: '12px',
                      fontSize: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Delivered Time:</span>
                      <strong style={{ color: '#1E293B' }}>{formatDate(pod.deliveredAt)}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Driver:</span>
                      <strong style={{ color: '#1E293B' }}>{pod.driverName}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Crates Delivered:</span>
                      <strong style={{ color: '#047857' }}>{pod.cratesDelivered} Crates</strong>
                    </div>
                    {/* BR-12 RTP Crate Tracking */}
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Empty Crates Returned (BR-12):</span>
                      <strong style={{ color: pod.unreturnedCrateVariance > 0 ? '#DC2626' : '#047857' }}>
                        {pod.emptyCratesReturned} Crates ({pod.unreturnedCrateVariance > 0 ? `-${pod.unreturnedCrateVariance} unreturned` : 'Balanced'})
                      </strong>
                    </div>
                  </div>

                  {/* Verification badges */}
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
                    {pod.hasSignature && <Badge variant="navy">Merchant Signed</Badge>}
                    {pod.hasStamp && <Badge variant="info">Store Stamp</Badge>}
                    {pod.pinVerified && <Badge variant="success">OTP Pin Verified</Badge>}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '13px' }}>
                      <span style={{ color: '#64748B' }}>Amount: </span>
                      <strong style={{ color: '#047857' }}>{formatCurrency(pod.collectedAmount)}</strong>
                    </div>

                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setSelectedPodForDetail(pod)}
                      icon={<Eye size={13} />}
                    >
                      Inspect POD Proof
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------------------------- */}
      {/* MODAL: DOCK GATE PASS VIEWER                                                  */}
      {/* ----------------------------------------------------------------------------- */}
      <Modal
        isOpen={isGatePassModalOpen}
        onClose={() => setIsGatePassModalOpen(false)}
        title={`Dock Gate Pass: ${currentRun.dockGatePassId}`}
        subtitle="Official Security Clearance & Loading Manifest"
        size="lg"
      >
        <div style={{ padding: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #CBD5E1', paddingBottom: '12px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, color: '#047857', fontSize: '16px' }}>DELIVSHOP LOGISTICS HUB (WH-01)</h3>
              <div style={{ fontSize: '12px', color: '#64748B' }}>Pune Central Distribution Terminal</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B' }}>{currentRun.runNumber}</div>
              <div style={{ fontSize: '12px', color: '#64748B' }}>Date: 14 Nov 2026 | Scheduled: {currentRun.scheduledDeparture}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px', fontSize: '13px' }}>
            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px' }}>
              <div><strong>Vehicle Reg:</strong> {currentRun.vehicleNumber}</div>
              <div><strong>Driver:</strong> {currentRun.driverName} ({currentRun.driverPhone})</div>
              <div><strong>Corridor:</strong> {currentRun.corridor}</div>
            </div>
            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px' }}>
              <div><strong>Total Crate Manifest:</strong> {currentRun.totalCrates} Plastic Crates</div>
              <div><strong>Total Payload Weight:</strong> {currentRun.totalWeightKg} kg</div>
              <div><strong>Consignment Value:</strong> {formatCurrency(currentRun.totalConsignmentValue)}</div>
            </div>
          </div>

          {currentRun.ewayBillNumber && (
            <div style={{ padding: '12px', backgroundColor: '#ECFDF5', borderRadius: '8px', border: '1px solid #A7F3D0', marginBottom: '16px' }}>
              <strong style={{ fontSize: '13px', color: '#065F46' }}>Statutory E-Way Bill Attached:</strong>
              <div style={{ fontSize: '12px', color: '#047857', marginTop: '2px' }}>
                GSTIN: 27AABCS1429B1Z4 | E-Way Bill No: <strong>{currentRun.ewayBillNumber}</strong>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: '16px', marginTop: '20px', fontSize: '12px' }}>
            <div>
              <div style={{ color: '#64748B', marginBottom: '4px' }}>Driver Acknowledgment:</div>
              <strong style={{ color: '#047857' }}>✅ Signed: {currentRun.driverName}</strong>
            </div>
            <div>
              <div style={{ color: '#64748B', marginBottom: '4px' }}>Dock Supervisor Sign-off:</div>
              <strong style={{ color: currentRun.supervisorSignoff ? '#047857' : '#D97706' }}>
                {currentRun.supervisorSignoff ? '✅ Cleared for Gate Exit' : '⏳ Awaiting Inspection Stamp'}
              </strong>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
            <Button variant="secondary" onClick={() => setIsGatePassModalOpen(false)}>
              Close
            </Button>
            <Button variant="primary" onClick={() => window.print()} icon={<Printer size={15} />}>
              Print Official Pass
            </Button>
          </div>
        </div>
      </Modal>

      {/* ----------------------------------------------------------------------------- */}
      {/* MODAL: POD DETAIL & PHOTO INSPECTION                                          */}
      {/* ----------------------------------------------------------------------------- */}
      <Modal
        isOpen={!!selectedPodForDetail}
        onClose={() => setSelectedPodForDetail(null)}
        title={`POD Digital Proof: ${selectedPodForDetail?.podNumber}`}
        subtitle="Geotagged Photo, Digital Merchant Signature & Crate Ledger (BR-12)"
        size="md"
      >
        {selectedPodForDetail && (
          <div>
            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
              <div><strong>Merchant:</strong> {selectedPodForDetail.retailerName}</div>
              <div><strong>Order Reference:</strong> {selectedPodForDetail.orderNumber}</div>
              <div><strong>Delivery Driver:</strong> {selectedPodForDetail.driverName}</div>
              <div><strong>Delivered At:</strong> {formatDate(selectedPodForDetail.deliveredAt)}</div>
            </div>

            {/* Simulated POD Proof Image */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Geotagged Dock Unloading Photo & Signature
              </div>
              <div
                style={{
                  height: '180px',
                  borderRadius: '8px',
                  backgroundColor: '#E2E8F0',
                  backgroundImage: `url(${selectedPodForDetail.photoUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: '10px',
                }}
              >
                <div
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    padding: '4px 10px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    color: '#FFFFFF',
                  }}
                >
                  GPS: 18.5204° N, 73.8567° E | Timestamp: {selectedPodForDetail.deliveredAt}
                </div>
              </div>
            </div>

            {/* Crate reconciliation balance */}
            <div
              style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: selectedPodForDetail.unreturnedCrateVariance > 0 ? '#FEF2F2' : '#F0FDF4',
                border: selectedPodForDetail.unreturnedCrateVariance > 0 ? '1px solid #FECACA' : '1px solid #BBF7D0',
                marginBottom: '16px',
                fontSize: '12px',
              }}
            >
              <strong style={{ color: selectedPodForDetail.unreturnedCrateVariance > 0 ? '#991B1B' : '#166534' }}>
                Returnable Transport Packaging (BR-12 RTP Audit)
              </strong>
              <div style={{ marginTop: '4px', color: '#334155' }}>
                Delivered: <strong>{selectedPodForDetail.cratesDelivered} crates</strong> | Returned Empty: <strong>{selectedPodForDetail.emptyCratesReturned} crates</strong>
              </div>
              {selectedPodForDetail.unreturnedCrateVariance > 0 && (
                <div style={{ color: '#DC2626', marginTop: '2px', fontWeight: 600 }}>
                  ⚠️ Retailer retained {selectedPodForDetail.unreturnedCrateVariance} crates. Added to retailer asset liability ledger.
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button variant="secondary" onClick={() => setSelectedPodForDetail(null)}>
                Close
              </Button>
              <Button variant="primary" onClick={() => window.print()} icon={<Download size={14} />}>
                Export Signed POD
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DispatchCommandHub;
