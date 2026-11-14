import React, { useState, useMemo } from 'react';
import {
  Wallet,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  FileCheck,
  Printer,
  UserCheck,
  ShieldAlert,
  Search,
  Lock,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  Check,
  X,
  CreditCard,
  QrCode,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDate } from '../../utils/formatters';

export interface RouteInvoiceCollection {
  id: string;
  invoiceNumber: string;
  retailerName: string;
  orderNumber: string;
  invoiceAmount: number;
  paymentMode: 'CASH' | 'UPI_QR' | 'CHEQUE';
  amountCollected: number;
  balancePending: number;
  chequeOrUpiRef?: string;
  status: 'COLLECTED' | 'SHORT' | 'DISPUTED';
}

export interface DriverShiftRun {
  id: string;
  runNumber: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  corridor: string;
  shiftStartTime: string;
  shiftEndTime: string;
  totalStops: number;
  completedStops: number;
  invoices: RouteInvoiceCollection[];
  settlementStatus: 'PENDING_CASHIER' | 'RECONCILED' | 'SETTLED_SHORTAGE' | 'LOCKED_CLOSED';
  settledAt?: string;
  cashierName?: string;
  cashierReceiptNumber?: string;
  shortageVariance?: number;
  shortageReason?: string;
}

const INITIAL_DRIVER_RUNS: DriverShiftRun[] = [
  {
    id: 'dsr-1',
    runNumber: 'RUN-PUN-0801',
    driverId: 'DRV-101',
    driverName: 'Santosh Pawar',
    driverPhone: '+91 98220 14821',
    vehicleNumber: 'MH-12-RN-4821',
    corridor: 'Kothrud - Deccan Corridor',
    shiftStartTime: '2026-11-14T05:30:00Z',
    shiftEndTime: '2026-11-14T13:45:00Z',
    totalStops: 4,
    completedStops: 4,
    settlementStatus: 'PENDING_CASHIER',
    invoices: [
      {
        id: 'inv-1',
        invoiceNumber: 'INV-8821',
        retailerName: 'Krishna Dairy & Provision',
        orderNumber: 'ORD-10492',
        invoiceAmount: 10584,
        paymentMode: 'CASH',
        amountCollected: 10584,
        balancePending: 0,
        status: 'COLLECTED',
      },
      {
        id: 'inv-2',
        invoiceNumber: 'INV-8824',
        retailerName: 'Parihar Fresh Mart',
        orderNumber: 'ORD-10495',
        invoiceAmount: 18450,
        paymentMode: 'CASH',
        amountCollected: 18450,
        balancePending: 0,
        status: 'COLLECTED',
      },
      {
        id: 'inv-3',
        invoiceNumber: 'INV-8828',
        retailerName: 'Karve Road General Store',
        orderNumber: 'ORD-10498',
        invoiceAmount: 14200,
        paymentMode: 'UPI_QR',
        amountCollected: 14200,
        balancePending: 0,
        chequeOrUpiRef: 'UPI-RAZ-994821',
        status: 'COLLECTED',
      },
      {
        id: 'inv-4',
        invoiceNumber: 'INV-8830',
        retailerName: 'Deccan Daily Milk Center',
        orderNumber: 'ORD-10502',
        invoiceAmount: 9750,
        paymentMode: 'CASH',
        amountCollected: 9750,
        balancePending: 0,
        status: 'COLLECTED',
      },
    ],
  },
  {
    id: 'dsr-2',
    runNumber: 'RUN-PUN-0798',
    driverId: 'DRV-102',
    driverName: 'Vikram Shinde',
    driverPhone: '+91 98221 77712',
    vehicleNumber: 'MH-12-Q-7712',
    corridor: 'Hadapsar - Magarpatta Corridor',
    shiftStartTime: '2026-11-14T06:00:00Z',
    shiftEndTime: '2026-11-14T14:15:00Z',
    totalStops: 5,
    completedStops: 5,
    settlementStatus: 'PENDING_CASHIER',
    invoices: [
      {
        id: 'inv-5',
        invoiceNumber: 'INV-8815',
        retailerName: 'Mahesh Supermarket',
        orderNumber: 'ORD-10462',
        invoiceAmount: 28900,
        paymentMode: 'CASH',
        amountCollected: 28400, // Short ₹500
        balancePending: 500,
        status: 'SHORT',
      },
      {
        id: 'inv-6',
        invoiceNumber: 'INV-8818',
        retailerName: 'Magarpatta Daily Mart',
        orderNumber: 'ORD-10465',
        invoiceAmount: 32500,
        paymentMode: 'CHEQUE',
        amountCollected: 32500,
        balancePending: 0,
        chequeOrUpiRef: 'HDFC-CHQ-002914',
        status: 'COLLECTED',
      },
    ],
  },
  {
    id: 'dsr-3',
    runNumber: 'RUN-PUN-0792',
    driverId: 'DRV-103',
    driverName: 'Rajesh Patil',
    driverPhone: '+91 98223 99043',
    vehicleNumber: 'MH-12-TF-9043',
    corridor: 'Hinjewadi - Wakad Corridor',
    shiftStartTime: '2026-11-13T06:00:00Z',
    shiftEndTime: '2026-11-13T14:30:00Z',
    totalStops: 6,
    completedStops: 6,
    settlementStatus: 'LOCKED_CLOSED',
    settledAt: '2026-11-13T14:45:00Z',
    cashierName: 'Kavita Deshmukh (Head Cashier)',
    cashierReceiptNumber: 'CSR-2026-11-094',
    invoices: [
      {
        id: 'inv-7',
        invoiceNumber: 'INV-8802',
        retailerName: 'Hinjewadi Tech Grocers',
        orderNumber: 'ORD-10450',
        invoiceAmount: 22100,
        paymentMode: 'CASH',
        amountCollected: 22100,
        balancePending: 0,
        status: 'COLLECTED',
      },
    ],
  },
];

export const DriverSettlementTerminal: React.FC = () => {
  const [runs, setRuns] = useState<DriverShiftRun[]>(INITIAL_DRIVER_RUNS);
  const [selectedRunId, setSelectedRunId] = useState<string>('dsr-1');
  const [searchQuery, setSearchQuery] = useState('');

  // Cashier Physical Denomination Counter state
  const [denominations, setDenominations] = useState<{ [key: number]: number }>({
    500: 77, // 77 x 500 = 38,500
    200: 1,  // 1 x 200 = 200
    100: 0,  // 0 x 100 = 0
    50: 1,   // 1 x 50 = 50
    20: 1,   // 1 x 20 = 20
    10: 1,   // 1 x 10 = 14 (38,784 total)
    1: 4,
  });

  const [cashierSignoffPin, setCashierSignoffPin] = useState('8821');
  const [cashierNameInput, setCashierNameInput] = useState('Kavita Deshmukh (Head Cashier)');
  const [shortageReasonInput, setShortageReasonInput] = useState('');
  const [selectedReceiptRun, setSelectedReceiptRun] = useState<DriverShiftRun | null>(null);

  // Active run
  const activeRun = useMemo(() => {
    return runs.find((r) => r.id === selectedRunId) || runs[0];
  }, [runs, selectedRunId]);

  // Invoice calculations
  const invoiceMetrics = useMemo(() => {
    let totalInvoiced = 0;
    let expectedCash = 0;
    let expectedUpi = 0;
    let expectedCheque = 0;

    activeRun.invoices.forEach((inv) => {
      totalInvoiced += inv.invoiceAmount;
      if (inv.paymentMode === 'CASH') {
        expectedCash += inv.amountCollected;
      } else if (inv.paymentMode === 'UPI_QR') {
        expectedUpi += inv.amountCollected;
      } else if (inv.paymentMode === 'CHEQUE') {
        expectedCheque += inv.amountCollected;
      }
    });

    return {
      totalInvoiced,
      expectedCash,
      expectedUpi,
      expectedCheque,
      totalExpectedCollections: expectedCash + expectedUpi + expectedCheque,
    };
  }, [activeRun]);

  // Actual Physical Cash Counted
  const actualCashCounted = useMemo(() => {
    let sum = 0;
    Object.entries(denominations).forEach(([denom, count]) => {
      sum += Number(denom) * (Number(count) || 0);
    });
    return sum;
  }, [denominations]);

  // Variance: actual physical cash minus expected route cash
  const cashVariance = useMemo(() => {
    return actualCashCounted - invoiceMetrics.expectedCash;
  }, [actualCashCounted, invoiceMetrics.expectedCash]);

  const hasShortage = cashVariance < 0;
  const hasSurplus = cashVariance > 0;
  const isCashBalanced = cashVariance === 0;

  // Handle denomination change
  const handleDenomChange = (denom: number, count: number) => {
    setDenominations((prev) => ({
      ...prev,
      [denom]: Math.max(0, count || 0),
    }));
  };

  // Authorize & Close Delivery Run (BR-11)
  const handleAuthorizeSettlement = () => {
    if (hasShortage && !shortageReasonInput.trim()) {
      alert('Shortage recorded. Mandatory requirement: log shortage explanation & payroll deduction reason (BR-11).');
      return;
    }

    const receiptNum = `CSR-2026-11-${Math.floor(100 + Math.random() * 900)}`;

    setRuns((prev) =>
      prev.map((r) => {
        if (r.id === activeRun.id) {
          return {
            ...r,
            settlementStatus: 'LOCKED_CLOSED',
            settledAt: new Date().toISOString(),
            cashierName: cashierNameInput,
            cashierReceiptNumber: receiptNum,
            shortageVariance: cashVariance,
            shortageReason: hasShortage ? shortageReasonInput : undefined,
          };
        }
        return r;
      })
    );

    // Open receipt modal
    const updated = {
      ...activeRun,
      settlementStatus: 'LOCKED_CLOSED' as const,
      settledAt: new Date().toISOString(),
      cashierName: cashierNameInput,
      cashierReceiptNumber: receiptNum,
      shortageVariance: cashVariance,
      shortageReason: hasShortage ? shortageReasonInput : undefined,
    };
    setSelectedReceiptRun(updated);
  };

  return (
    <div className="driver-settlement-terminal" style={{ padding: '24px 32px' }}>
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
            <Wallet size={22} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#1F2937' }}>
              Cashier Reconciliation & Driver Settlement Desk
            </h1>
            <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#64748B' }}>
              End-of-shift driver cash handover desk: route cash vs customer invoices reconciliation (BR-11)
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Badge variant="navy" icon={<Lock size={12} />}>
            Enforcing BR-11: No Run Closed Without Cashier Sign-off
          </Badge>
        </div>
      </div>

      {/* Main Grid: Left Runs Selector, Right Cashier Handover Desk */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2.2fr', gap: '20px' }}>
        {/* Left Column: Driver Shift Runs Queue */}
        <Card
          title="End-of-Shift Drivers"
          subtitle="Drivers queued for cashier handover"
          icon={<UserCheck size={18} />}
          noPadding
        >
          <div style={{ padding: '12px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={14}
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}
              />
              <input
                type="text"
                placeholder="Search Driver Name, Run #..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 8px 6px 30px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  fontSize: '12px',
                }}
              />
            </div>
          </div>

          <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '580px', overflowY: 'auto' }}>
            {runs.map((run) => {
              const isSelected = run.id === selectedRunId;
              const isClosed = run.settlementStatus === 'LOCKED_CLOSED';

              return (
                <div
                  key={run.id}
                  onClick={() => setSelectedRunId(run.id)}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    border: isSelected ? '2px solid #047857' : '1px solid #E2E8F0',
                    backgroundColor: isSelected ? '#F0FDF4' : '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <strong style={{ fontSize: '14px', color: '#1E293B' }}>{run.driverName}</strong>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>{run.vehicleNumber}</div>
                    </div>
                    <Badge variant={isClosed ? 'success' : 'warning'}>
                      {isClosed ? 'Run Closed (Settled)' : 'Pending Handover'}
                    </Badge>
                  </div>

                  <div style={{ marginTop: '8px', fontSize: '12px', color: '#334155' }}>
                    <div>Corridor: <strong>{run.corridor}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '11px', color: '#64748B' }}>
                      <span>Run: {run.runNumber}</span>
                      <span>Stops: {run.completedStops}/{run.totalStops}</span>
                    </div>
                  </div>

                  {run.cashierReceiptNumber && (
                    <div style={{ marginTop: '6px', fontSize: '11px', color: '#047857', fontWeight: 600 }}>
                      Receipt: {run.cashierReceiptNumber}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Right Column: Complete Cashier Reconciliation Terminal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Active Run Header Banner */}
          <Card noPadding style={{ padding: '16px 20px', borderLeft: '4px solid #047857' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748B', fontWeight: 600 }}>
                  Active Shift Settlement Target
                </span>
                <h3 style={{ margin: '2px 0 0 0', fontSize: '18px', color: '#1E293B' }}>
                  {activeRun.driverName} ({activeRun.runNumber})
                </h3>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                  Corridor: {activeRun.corridor} | Vehicle: {activeRun.vehicleNumber}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: '#64748B' }}>Total Invoiced Route Sales</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#047857' }}>
                  {formatCurrency(invoiceMetrics.totalInvoiced)}
                </div>
              </div>
            </div>
          </Card>

          {/* Section 1: Customer Invoice Breakdown */}
          <Card title="Customer Invoices & Route Collection Breakdown" subtitle="Invoices collected during this run">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #CBD5E1', color: '#475569', textAlign: 'left' }}>
                    <th style={{ padding: '8px' }}>Invoice #</th>
                    <th style={{ padding: '8px' }}>Retailer Name</th>
                    <th style={{ padding: '8px' }}>Billed Amount</th>
                    <th style={{ padding: '8px' }}>Payment Mode</th>
                    <th style={{ padding: '8px' }}>Amount Handed</th>
                    <th style={{ padding: '8px' }}>Ref / Cheque #</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRun.invoices.map((inv) => (
                    <tr key={inv.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '8px', fontWeight: 600, color: '#1E293B' }}>{inv.invoiceNumber}</td>
                      <td style={{ padding: '8px', color: '#0F172A' }}>{inv.retailerName}</td>
                      <td style={{ padding: '8px' }}>{formatCurrency(inv.invoiceAmount)}</td>
                      <td style={{ padding: '8px' }}>
                        <span
                          style={{
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor: inv.paymentMode === 'CASH' ? '#FEF3C7' : '#E0E7FF',
                            color: inv.paymentMode === 'CASH' ? '#92400E' : '#3730A3',
                          }}
                        >
                          {inv.paymentMode}
                        </span>
                      </td>
                      <td style={{ padding: '8px', fontWeight: 600, color: '#047857' }}>
                        {formatCurrency(inv.amountCollected)}
                      </td>
                      <td style={{ padding: '8px', color: '#64748B' }}>{inv.chequeOrUpiRef || 'N/A (Cash)'}</td>
                      <td style={{ padding: '8px', textAlign: 'right' }}>
                        <Badge variant={inv.status === 'COLLECTED' ? 'success' : 'danger'}>
                          {inv.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', gap: '24px', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #E2E8F0', fontSize: '13px' }}>
              <div>
                <span style={{ color: '#64748B' }}>Expected Route Cash: </span>
                <strong style={{ color: '#1E293B' }}>{formatCurrency(invoiceMetrics.expectedCash)}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Verified UPI Collections: </span>
                <strong style={{ color: '#2563EB' }}>{formatCurrency(invoiceMetrics.expectedUpi)}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Cheques Handed: </span>
                <strong style={{ color: '#7C3AED' }}>{formatCurrency(invoiceMetrics.expectedCheque)}</strong>
              </div>
            </div>
          </Card>

          {/* Section 2: Physical Cash Denomination Counter */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
            <Card
              title="Physical Cash Denomination Counter"
              subtitle="Depot safe cashier physical count"
              icon={<IndianRupee size={18} />}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[500, 200, 100, 50, 20, 10, 1].map((denom) => (
                  <div
                    key={denom}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 10px',
                      borderRadius: '6px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                    }}
                  >
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                      ₹{denom === 1 ? 'Coins' : denom}:
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <input
                        type="number"
                        min="0"
                        disabled={activeRun.settlementStatus === 'LOCKED_CLOSED'}
                        value={denominations[denom] || 0}
                        onChange={(e) => handleDenomChange(denom, parseInt(e.target.value) || 0)}
                        style={{
                          width: '60px',
                          padding: '4px 6px',
                          borderRadius: '4px',
                          border: '1px solid #94A3B8',
                          fontSize: '12px',
                          textAlign: 'center',
                        }}
                      />
                      <span style={{ fontSize: '12px', color: '#64748B', width: '60px', textAlign: 'right' }}>
                        = ₹{denom * (denominations[denom] || 0)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: '16px',
                  paddingTop: '12px',
                  borderTop: '2px solid #E2E8F0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>Total Counted Physical Cash:</span>
                <span style={{ fontSize: '18px', fontWeight: 700, color: '#047857' }}>
                  {formatCurrency(actualCashCounted)}
                </span>
              </div>
            </Card>

            {/* Section 3: Reconciliation Audit & Cashier Sign-off */}
            <Card
              title="Reconciliation Audit & Sign-off"
              subtitle="Enforces BR-11 Cashier Lock"
              icon={<ShieldAlert size={18} />}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Expected Route Cash:</span>
                  <strong>{formatCurrency(invoiceMetrics.expectedCash)}</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Counted Cash Handover:</span>
                  <strong>{formatCurrency(actualCashCounted)}</strong>
                </div>

                {/* Variance Banner */}
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    backgroundColor: isCashBalanced ? '#ECFDF5' : hasShortage ? '#FEF2F2' : '#FEF3C7',
                    border: isCashBalanced ? '1px solid #A7F3D0' : hasShortage ? '1px solid #FECACA' : '1px solid #FDE68A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isCashBalanced ? (
                      <CheckCircle2 size={16} style={{ color: '#047857' }} />
                    ) : (
                      <AlertTriangle size={16} style={{ color: hasShortage ? '#DC2626' : '#D97706' }} />
                    )}
                    <span style={{ fontWeight: 600, fontSize: '12px', color: isCashBalanced ? '#065F46' : hasShortage ? '#991B1B' : '#92400E' }}>
                      {isCashBalanced ? 'Cash Perfectly Balanced' : hasShortage ? 'Shortage Detected (BR-11)' : 'Excess Cash Surplus'}
                    </span>
                  </div>
                  <strong style={{ fontSize: '14px', color: isCashBalanced ? '#047857' : hasShortage ? '#DC2626' : '#D97706' }}>
                    {cashVariance >= 0 ? `+${formatCurrency(cashVariance)}` : formatCurrency(cashVariance)}
                  </strong>
                </div>

                {hasShortage && (
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#991B1B', marginBottom: '4px' }}>
                      Shortage Explanation & Payroll Action Log *
                    </label>
                    <textarea
                      rows={2}
                      value={shortageReasonInput}
                      onChange={(e) => setShortageReasonInput(e.target.value)}
                      placeholder="e.g. ₹500 store owner promised online transfer tomorrow / deduct from shift incentive"
                      style={{
                        width: '100%',
                        padding: '6px 8px',
                        borderRadius: '6px',
                        border: '1px solid #FCA5A5',
                        fontSize: '12px',
                      }}
                    />
                  </div>
                )}

                {/* Cashier Sign-off PIN */}
                <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '10px' }}>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                    Depot Cashier Name & Terminal PIN
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={cashierNameInput}
                      onChange={(e) => setCashierNameInput(e.target.value)}
                      style={{
                        flex: 2,
                        padding: '6px 8px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        fontSize: '12px',
                      }}
                    />
                    <input
                      type="password"
                      value={cashierSignoffPin}
                      onChange={(e) => setCashierSignoffPin(e.target.value)}
                      placeholder="PIN"
                      style={{
                        flex: 1,
                        padding: '6px 8px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        fontSize: '12px',
                        textAlign: 'center',
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginTop: '8px' }}>
                  {activeRun.settlementStatus === 'LOCKED_CLOSED' ? (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <Button
                        variant="secondary"
                        onClick={() => setSelectedReceiptRun(activeRun)}
                        icon={<Receipt size={14} />}
                        style={{ flex: 1 }}
                      >
                        View Official Receipt
                      </Button>
                      <Button
                        variant="primary"
                        onClick={() => window.print()}
                        icon={<Printer size={14} />}
                        style={{ flex: 1 }}
                      >
                        Print Receipt
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      disabled={hasShortage && !shortageReasonInput.trim()}
                      onClick={handleAuthorizeSettlement}
                      icon={<CheckCircle2 size={16} />}
                      style={{ width: '100%' }}
                    >
                      Authorize & Close Run (BR-11)
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------------------------- */}
      {/* MODAL: OFFICIAL CASHIER SETTLEMENT RECEIPT                                     */}
      {/* ----------------------------------------------------------------------------- */}
      <Modal
        isOpen={!!selectedReceiptRun}
        onClose={() => setSelectedReceiptRun(null)}
        title="Official Depot Cashier Settlement Receipt"
        subtitle="Permanent Audit Trail (BR-07, BR-11)"
        size="md"
      >
        {selectedReceiptRun && (
          <div style={{ padding: '8px' }}>
            <div style={{ textAlign: 'center', borderBottom: '2px solid #CBD5E1', paddingBottom: '12px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, color: '#047857', fontSize: '18px' }}>DELIVSHOP ENTERPRISE CASH SAFE</h3>
              <div style={{ fontSize: '12px', color: '#64748B' }}>Depot Facility: Pune Central Hub (WH-01)</div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', marginTop: '6px' }}>
                RECEIPT #{selectedReceiptRun.cashierReceiptNumber}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Driver Name:</span>
                <strong>{selectedReceiptRun.driverName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Run / Vehicle:</span>
                <strong>{selectedReceiptRun.runNumber} ({selectedReceiptRun.vehicleNumber})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Corridor:</span>
                <span>{selectedReceiptRun.corridor}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Settlement Timestamp:</span>
                <span>{formatDate(selectedReceiptRun.settledAt || '')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: '8px' }}>
                <span style={{ color: '#64748B' }}>Physical Cash Deposited:</span>
                <strong style={{ color: '#047857' }}>
                  {formatCurrency(selectedReceiptRun.invoices.filter((i) => i.paymentMode === 'CASH').reduce((sum, i) => sum + i.amountCollected, 0))}
                </strong>
              </div>

              {selectedReceiptRun.shortageVariance !== undefined && selectedReceiptRun.shortageVariance !== 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#DC2626' }}>
                  <span>Shortage Variance:</span>
                  <strong>{formatCurrency(selectedReceiptRun.shortageVariance)}</strong>
                </div>
              )}
            </div>

            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '12px' }}>
              <div><strong>Authorized Cashier:</strong> {selectedReceiptRun.cashierName}</div>
              <div style={{ color: '#047857', marginTop: '4px' }}>
                ✅ Delivery run state is now permanently <strong>LOCKED_CLOSED</strong>. Accounts ledger posted.
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button variant="secondary" onClick={() => setSelectedReceiptRun(null)}>
                Close
              </Button>
              <Button variant="primary" onClick={() => window.print()} icon={<Printer size={15} />}>
                Print Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DriverSettlementTerminal;
