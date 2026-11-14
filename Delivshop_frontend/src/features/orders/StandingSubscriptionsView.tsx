import React, { useState, useMemo } from 'react';
import {
  CalendarClock,
  Plus,
  Search,
  SlidersHorizontal,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  PauseCircle,
  PlayCircle,
  Edit3,
  Calendar,
  Layers,
  Milk,
  Boxes,
  ArrowRight,
  TrendingUp,
  History,
  Check,
  X,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDate } from '../../utils/formatters';

export interface StandingSubscription {
  id: string;
  subCode: string;
  retailerId: string;
  retailerName: string;
  retailerArea: string;
  corridor: string;
  productSku: string;
  productName: string;
  category: string;
  dailyPackages: number;
  dailyCrates: number;
  unitPrice: number;
  dailyEstValue: number;
  frequency: 'EVERYDAY' | 'MON_TO_SAT' | 'ALTERNATE_DAYS';
  status: 'ACTIVE' | 'PAUSED';
  cutoffTime: string; // e.g. "20:00"
  tomorrowAdjustment: number; // Delta (+/- crates) for tomorrow's run
  adjustmentReason?: string;
  lastGeneratedAt: string;
  nextRunDate: string;
}

export interface IndentAdjustmentLog {
  id: string;
  subCode: string;
  retailerName: string;
  productName: string;
  originalCrates: number;
  adjustedCrates: number;
  adjustedBy: string;
  reason: string;
  timestamp: string;
}

const INITIAL_SUBSCRIPTIONS: StandingSubscription[] = [
  {
    id: 'sub-1',
    subCode: 'SUB-IND-401',
    retailerId: 'RET-001',
    retailerName: 'Krishna Dairy & Provision',
    retailerArea: 'Kothrud',
    corridor: 'Kothrud - Deccan Corridor',
    productSku: 'SKU-MILK-500',
    productName: 'Fresh Cow Milk 500ml Pouch',
    category: 'Dairy & Beverages',
    dailyPackages: 480,
    dailyCrates: 20,
    unitPrice: 28,
    dailyEstValue: 13440,
    frequency: 'EVERYDAY',
    status: 'ACTIVE',
    cutoffTime: '20:00',
    tomorrowAdjustment: 5, // Ticked up +5 crates for upcoming local festival
    adjustmentReason: 'Ganesh Festival Morning Pooja Demand',
    lastGeneratedAt: '2026-11-14T00:01:00Z',
    nextRunDate: '2026-11-15',
  },
  {
    id: 'sub-2',
    subCode: 'SUB-IND-402',
    retailerId: 'RET-001',
    retailerName: 'Krishna Dairy & Provision',
    retailerArea: 'Kothrud',
    corridor: 'Kothrud - Deccan Corridor',
    productSku: 'SKU-CURD-400',
    productName: 'Artisan Probiotic Curd 400g Tub',
    category: 'Dairy Fresh',
    dailyPackages: 80,
    dailyCrates: 5,
    unitPrice: 42,
    dailyEstValue: 3360,
    frequency: 'EVERYDAY',
    status: 'ACTIVE',
    cutoffTime: '20:00',
    tomorrowAdjustment: 0,
    lastGeneratedAt: '2026-11-14T00:01:00Z',
    nextRunDate: '2026-11-15',
  },
  {
    id: 'sub-3',
    subCode: 'SUB-IND-403',
    retailerId: 'RET-003',
    retailerName: 'Shree Ganesh Mart',
    retailerArea: 'Hinjewadi',
    corridor: 'Hinjewadi - Wakad Corridor',
    productSku: 'SKU-TONED-1000',
    productName: 'Standardized Toned Milk 1L',
    category: 'Dairy & Beverages',
    dailyPackages: 180,
    dailyCrates: 15,
    unitPrice: 54,
    dailyEstValue: 9720,
    frequency: 'MON_TO_SAT',
    status: 'ACTIVE',
    cutoffTime: '20:00',
    tomorrowAdjustment: -3,
    adjustmentReason: 'Sunday IT Park low office footfall',
    lastGeneratedAt: '2026-11-14T00:01:00Z',
    nextRunDate: '2026-11-15',
  },
  {
    id: 'sub-4',
    subCode: 'SUB-IND-404',
    retailerId: 'RET-004',
    retailerName: 'Aundh Fresh Organics',
    retailerArea: 'Aundh',
    corridor: 'Aundh - Baner Corridor',
    productSku: 'SKU-PANEER-200',
    productName: 'Fresh Malai Paneer 200g Block',
    category: 'Dairy Fresh',
    dailyPackages: 100,
    dailyCrates: 5,
    unitPrice: 88,
    dailyEstValue: 8800,
    frequency: 'EVERYDAY',
    status: 'PAUSED',
    cutoffTime: '20:00',
    tomorrowAdjustment: 0,
    adjustmentReason: 'Store renovation under progress',
    lastGeneratedAt: '2026-11-13T00:01:00Z',
    nextRunDate: '2026-11-15',
  },
  {
    id: 'sub-5',
    subCode: 'SUB-IND-405',
    retailerId: 'RET-002',
    retailerName: 'Mahesh Supermarket',
    retailerArea: 'Hadapsar',
    corridor: 'Hadapsar - Magarpatta Corridor',
    productSku: 'SKU-MILK-500',
    productName: 'Fresh Cow Milk 500ml Pouch',
    category: 'Dairy & Beverages',
    dailyPackages: 720,
    dailyCrates: 30,
    unitPrice: 28,
    dailyEstValue: 20160,
    frequency: 'EVERYDAY',
    status: 'ACTIVE',
    cutoffTime: '20:00',
    tomorrowAdjustment: 0,
    lastGeneratedAt: '2026-11-14T00:01:00Z',
    nextRunDate: '2026-11-15',
  },
];

const INITIAL_LOGS: IndentAdjustmentLog[] = [
  {
    id: 'log-1',
    subCode: 'SUB-IND-401',
    retailerName: 'Krishna Dairy & Provision',
    productName: 'Fresh Cow Milk 500ml Pouch',
    originalCrates: 20,
    adjustedCrates: 25,
    adjustedBy: 'Amit Joshi (Sales Executive)',
    reason: 'Ganesh Festival Morning Pooja Demand',
    timestamp: '2026-11-14T11:20:00Z',
  },
  {
    id: 'log-2',
    subCode: 'SUB-IND-403',
    retailerName: 'Shree Ganesh Mart',
    productName: 'Standardized Toned Milk 1L',
    originalCrates: 15,
    adjustedCrates: 12,
    adjustedBy: 'Sunil Rao (Store Rep)',
    reason: 'Sunday IT Park low office footfall',
    timestamp: '2026-11-14T10:05:00Z',
  },
];

export const StandingSubscriptionsView: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<StandingSubscription[]>(INITIAL_SUBSCRIPTIONS);
  const [logs, setLogs] = useState<IndentAdjustmentLog[]>(INITIAL_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCorridor, setFilterCorridor] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'PAUSED'>('ALL');

  // Modal State
  const [isNewSubModalOpen, setIsNewSubModalOpen] = useState(false);
  const [adjustingSub, setAdjustingSub] = useState<StandingSubscription | null>(null);
  const [newAdjustmentValue, setNewAdjustmentValue] = useState<number>(0);
  const [adjustmentReasonText, setAdjustmentReasonText] = useState('');
  const [isSimulatingCron, setIsSimulatingCron] = useState(false);
  const [cronNotification, setCronNotification] = useState<string | null>(null);

  // Filtered Subscriptions
  const filteredSubs = useMemo(() => {
    return subscriptions.filter((sub) => {
      if (filterStatus !== 'ALL' && sub.status !== filterStatus) return false;
      if (filterCorridor !== 'ALL' && sub.corridor !== filterCorridor) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          sub.subCode.toLowerCase().includes(q) ||
          sub.retailerName.toLowerCase().includes(q) ||
          sub.productName.toLowerCase().includes(q) ||
          sub.retailerArea.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [subscriptions, filterStatus, filterCorridor, searchQuery]);

  // Aggregate metrics
  const totals = useMemo(() => {
    const active = subscriptions.filter((s) => s.status === 'ACTIVE');
    const totalDailyCrates = active.reduce((sum, s) => sum + s.dailyCrates + s.tomorrowAdjustment, 0);
    const totalDailyValue = active.reduce(
      (sum, s) => sum + (s.dailyCrates + s.tomorrowAdjustment) * (s.dailyEstValue / (s.dailyCrates || 1)),
      0
    );
    const adjustedCount = active.filter((s) => s.tomorrowAdjustment !== 0).length;

    return {
      activeCount: active.length,
      pausedCount: subscriptions.length - active.length,
      totalDailyCrates,
      totalDailyValue,
      adjustedCount,
    };
  }, [subscriptions]);

  // Inline Tweak Handlers
  const handleQuickAdjustDelta = (subId: string, delta: number) => {
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== subId) return sub;
        const newAdj = sub.tomorrowAdjustment + delta;
        // Don't let total crates drop below 0
        if (sub.dailyCrates + newAdj < 0) return sub;
        return {
          ...sub,
          tomorrowAdjustment: newAdj,
          adjustmentReason: newAdj !== 0 ? 'Quick counter adjustment' : undefined,
        };
      })
    );
  };

  const handleToggleStatus = (subId: string) => {
    setSubscriptions((prev) =>
      prev.map((sub) =>
        sub.id === subId ? { ...sub, status: sub.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' } : sub
      )
    );
  };

  // Open Full Adjustment Modal
  const openAdjustmentModal = (sub: StandingSubscription) => {
    setAdjustingSub(sub);
    setNewAdjustmentValue(sub.tomorrowAdjustment);
    setAdjustmentReasonText(sub.adjustmentReason || '');
  };

  const handleSaveAdjustment = () => {
    if (!adjustingSub) return;

    setSubscriptions((prev) =>
      prev.map((s) =>
        s.id === adjustingSub.id
          ? {
              ...s,
              tomorrowAdjustment: newAdjustmentValue,
              adjustmentReason: adjustmentReasonText.trim() || undefined,
            }
          : s
      )
    );

    // Append to audit log
    const newLog: IndentAdjustmentLog = {
      id: `log-${Date.now()}`,
      subCode: adjustingSub.subCode,
      retailerName: adjustingSub.retailerName,
      productName: adjustingSub.productName,
      originalCrates: adjustingSub.dailyCrates,
      adjustedCrates: adjustingSub.dailyCrates + newAdjustmentValue,
      adjustedBy: 'Dispatcher / Store Rep',
      reason: adjustmentReasonText.trim() || 'Pre-cutoff daily quota modification',
      timestamp: new Date().toISOString(),
    };

    setLogs((prev) => [newLog, ...prev]);
    setAdjustingSub(null);
  };

  // Trigger Simulated Midnight Cron Run
  const handleTriggerMidnightCron = () => {
    setIsSimulatingCron(true);
    setCronNotification(null);

    setTimeout(() => {
      setIsSimulatingCron(false);
      setCronNotification(
        `✅ Midnight Cron executed successfully! Spawned 4 confirmed delivery orders for ${totals.totalDailyCrates} total crates for 2026-11-15 run with atomic stock reservation.`
      );
    }, 1200);
  };

  // New Subscription Form State
  const [newSubMerchant, setNewSubMerchant] = useState('Krishna Dairy & Provision');
  const [newSubProduct, setNewSubProduct] = useState('Fresh Cow Milk 500ml Pouch');
  const [newSubCrates, setNewSubCrates] = useState(10);
  const [newSubFrequency, setNewSubFrequency] = useState<'EVERYDAY' | 'MON_TO_SAT' | 'ALTERNATE_DAYS'>('EVERYDAY');

  const handleCreateSubscription = (e: React.FormEvent) => {
    e.preventDefault();
    const newSub: StandingSubscription = {
      id: `sub-${Date.now()}`,
      subCode: `SUB-IND-${Math.floor(400 + Math.random() * 500)}`,
      retailerId: 'RET-001',
      retailerName: newSubMerchant,
      retailerArea: 'Kothrud',
      corridor: 'Kothrud - Deccan Corridor',
      productSku: 'SKU-GEN-01',
      productName: newSubProduct,
      category: 'Dairy',
      dailyPackages: newSubCrates * 24,
      dailyCrates: Number(newSubCrates),
      unitPrice: 28,
      dailyEstValue: newSubCrates * 24 * 28,
      frequency: newSubFrequency,
      status: 'ACTIVE',
      cutoffTime: '20:00',
      tomorrowAdjustment: 0,
      lastGeneratedAt: new Date().toISOString(),
      nextRunDate: '2026-11-15',
    };

    setSubscriptions((prev) => [newSub, ...prev]);
    setIsNewSubModalOpen(false);
  };

  return (
    <div className="standing-subscriptions-view" style={{ padding: '24px 32px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: '#D1FAE5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#047857',
            }}
          >
            <CalendarClock size={22} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#1F2937' }}>
              Standing Orders & Daily Merchant Indents
            </h1>
            <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#64748B' }}>
              Recurring staples (milk, curd, bread): midnight cron auto-generation & pre-cutoff adjustment interface
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button
            variant="secondary"
            onClick={handleTriggerMidnightCron}
            disabled={isSimulatingCron}
            icon={<Sparkles size={16} />}
          >
            {isSimulatingCron ? 'Simulating 00:01 AM Cron...' : 'Simulate Midnight Cron'}
          </Button>

          <Button
            variant="primary"
            onClick={() => setIsNewSubModalOpen(true)}
            icon={<Plus size={16} />}
          >
            + New Standing Indent
          </Button>
        </div>
      </div>

      {/* Cron Notification banner if triggered */}
      {cronNotification && (
        <div
          style={{
            padding: '12px 18px',
            borderRadius: '8px',
            backgroundColor: '#ECFDF5',
            border: '1px solid #10B981',
            color: '#065F46',
            fontSize: '13px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
          }}
        >
          <span>{cronNotification}</span>
          <button
            onClick={() => setCronNotification(null)}
            style={{ background: 'none', border: 'none', color: '#065F46', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Metric Cards Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <Card noPadding style={{ padding: '16px 20px', borderLeft: '4px solid #047857' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>
            Active Daily Indents
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#1F2937' }}>{totals.activeCount}</span>
            <Badge variant="success">{totals.pausedCount} Paused</Badge>
          </div>
        </Card>

        <Card noPadding style={{ padding: '16px 20px', borderLeft: '4px solid #2563EB' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>
            Projected Crates for Tomorrow
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#2563EB' }}>
              📦 {totals.totalDailyCrates} Crates
            </span>
            <span style={{ fontSize: '12px', color: '#64748B' }}>Next Run: 00:01 AM</span>
          </div>
        </Card>

        <Card noPadding style={{ padding: '16px 20px', borderLeft: '4px solid #D97706' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>
            Pre-Cutoff Adjustments
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#D97706' }}>
              {totals.adjustedCount} Merchant Tweaks
            </span>
            <span style={{ fontSize: '12px', color: '#D97706', fontWeight: 600 }}>Cutoff 20:00 IST</span>
          </div>
        </Card>

        <Card noPadding style={{ padding: '16px 20px', borderLeft: '4px solid #059669' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>
            Est. Daily Run Revenue
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontSize: '22px', fontWeight: 700, color: '#047857' }}>
              {formatCurrency(totals.totalDailyValue)}
            </span>
            <span style={{ fontSize: '12px', color: '#64748B' }}>Gross Val</span>
          </div>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card noPadding style={{ padding: '14px 20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '280px' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '360px' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}
              />
              <input
                type="text"
                placeholder="Search Indent #, Merchant, Product..."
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

            <select
              value={filterCorridor}
              onChange={(e) => setFilterCorridor(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
                color: '#334155',
                backgroundColor: '#FFFFFF',
              }}
            >
              <option value="ALL">All Route Corridors</option>
              <option value="Kothrud - Deccan Corridor">Kothrud - Deccan</option>
              <option value="Hadapsar - Magarpatta Corridor">Hadapsar - Magarpatta</option>
              <option value="Hinjewadi - Wakad Corridor">Hinjewadi - Wakad</option>
              <option value="Aundh - Baner Corridor">Aundh - Baner</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
                color: '#334155',
                backgroundColor: '#FFFFFF',
              }}
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Recurring</option>
              <option value="PAUSED">Temporarily Paused</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748B' }}>
            <Clock size={14} style={{ color: '#D97706' }} />
            <span>Daily Modification Cutoff: <strong>8:00 PM Tonight</strong></span>
          </div>
        </div>
      </Card>

      {/* Subscriptions Ledger Table */}
      <Card noPadding style={{ marginBottom: '24px' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Indent Code</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Merchant & Corridor</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Product & Category</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Baseline Quota</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Tomorrow's Adjustment</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Final Quota</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status & Frequency</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubs.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '36px', textAlign: 'center', color: '#94A3B8' }}>
                    No standing indents found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredSubs.map((sub) => {
                  const finalCrates = sub.dailyCrates + sub.tomorrowAdjustment;
                  const hasAdjustment = sub.tomorrowAdjustment !== 0;

                  return (
                    <tr key={sub.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{sub.subCode}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>Next: {sub.nextRunDate}</div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600, color: '#0F172A' }}>{sub.retailerName}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{sub.corridor}</div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{sub.productName}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>{sub.productSku}</div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{sub.dailyCrates} crates</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>({sub.dailyPackages} units)</div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            title="Decrease 1 Crate"
                            onClick={() => handleQuickAdjustDelta(sub.id, -1)}
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '4px',
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#F8FAFC',
                              cursor: 'pointer',
                              fontWeight: 700,
                              lineHeight: 1,
                            }}
                          >
                            -
                          </button>

                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 700,
                              backgroundColor: hasAdjustment
                                ? sub.tomorrowAdjustment > 0
                                  ? '#D1FAE5'
                                  : '#FEE2E2'
                                : '#F1F5F9',
                              color: hasAdjustment
                                ? sub.tomorrowAdjustment > 0
                                  ? '#047857'
                                  : '#DC2626'
                                : '#64748B',
                            }}
                          >
                            {sub.tomorrowAdjustment > 0 ? `+${sub.tomorrowAdjustment}` : sub.tomorrowAdjustment}
                          </span>

                          <button
                            title="Increase 1 Crate"
                            onClick={() => handleQuickAdjustDelta(sub.id, 1)}
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '4px',
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#F8FAFC',
                              cursor: 'pointer',
                              fontWeight: 700,
                              lineHeight: 1,
                            }}
                          >
                            +
                          </button>
                        </div>
                        {sub.adjustmentReason && (
                          <div style={{ fontSize: '11px', color: '#64748B', fontStyle: 'italic', marginTop: '2px' }}>
                            "{sub.adjustmentReason}"
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 700, color: '#047857', fontSize: '14px' }}>
                          📦 {finalCrates} Crates
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>
                          Est. Val: {formatCurrency((finalCrates / sub.dailyCrates) * sub.dailyEstValue)}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                          <Badge variant={sub.status === 'ACTIVE' ? 'success' : 'neutral'}>
                            {sub.status}
                          </Badge>
                          <span style={{ fontSize: '11px', color: '#64748B' }}>
                            {sub.frequency === 'EVERYDAY' ? 'Daily (7 days)' : 'Mon - Sat'}
                          </span>
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                          <button
                            title="Adjust Details & Reason"
                            onClick={() => openAdjustmentModal(sub)}
                            style={{
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#FFFFFF',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: '#334155',
                            }}
                          >
                            <Edit3 size={14} />
                          </button>

                          <button
                            title={sub.status === 'ACTIVE' ? 'Pause Indent' : 'Resume Indent'}
                            onClick={() => handleToggleStatus(sub.id)}
                            style={{
                              border: '1px solid #CBD5E1',
                              backgroundColor: '#FFFFFF',
                              padding: '6px 8px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: sub.status === 'ACTIVE' ? '#D97706' : '#047857',
                            }}
                          >
                            {sub.status === 'ACTIVE' ? <PauseCircle size={14} /> : <PlayCircle size={14} />}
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

      {/* Adjustment Audit Log Section */}
      <Card title="Pre-Cutoff Indent Adjustment History" subtitle="Audit log of merchant and sales rep daily indent modifications">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
                <th style={{ padding: '8px 12px' }}>Timestamp</th>
                <th style={{ padding: '8px 12px' }}>Merchant</th>
                <th style={{ padding: '8px 12px' }}>Product</th>
                <th style={{ padding: '8px 12px' }}>Baseline</th>
                <th style={{ padding: '8px 12px' }}>Modified To</th>
                <th style={{ padding: '8px 12px' }}>Modified By</th>
                <th style={{ padding: '8px 12px' }}>Reason</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: '8px 12px', color: '#64748B' }}>{formatDate(log.timestamp)}</td>
                  <td style={{ padding: '8px 12px', fontWeight: 600, color: '#1E293B' }}>{log.retailerName}</td>
                  <td style={{ padding: '8px 12px', color: '#334155' }}>{log.productName}</td>
                  <td style={{ padding: '8px 12px' }}>{log.originalCrates} crates</td>
                  <td style={{ padding: '8px 12px', fontWeight: 600, color: '#047857' }}>{log.adjustedCrates} crates</td>
                  <td style={{ padding: '8px 12px', color: '#64748B' }}>{log.adjustedBy}</td>
                  <td style={{ padding: '8px 12px', color: '#475569' }}>{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ----------------------------------------------------------------------------- */}
      {/* MODAL: ADJUST INDENT MODAL                                                    */}
      {/* ----------------------------------------------------------------------------- */}
      <Modal
        isOpen={!!adjustingSub}
        onClose={() => setAdjustingSub(null)}
        title={`Adjust Daily Indent: ${adjustingSub?.subCode}`}
        subtitle="Tweak quantity for tomorrow's 00:01 AM automated generation"
        size="md"
      >
        {adjustingSub && (
          <div>
            <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
              <div><strong>Merchant:</strong> {adjustingSub.retailerName}</div>
              <div><strong>Product:</strong> {adjustingSub.productName}</div>
              <div><strong>Baseline Quota:</strong> {adjustingSub.dailyCrates} Crates</div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Crate Delta (+ / -) for Tomorrow
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="number"
                  value={newAdjustmentValue}
                  onChange={(e) => setNewAdjustmentValue(parseInt(e.target.value) || 0)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    width: '120px',
                  }}
                />
                <span style={{ fontSize: '13px', color: '#64748B' }}>
                  Resulting quota: <strong>{adjustingSub.dailyCrates + newAdjustmentValue} crates</strong>
                </span>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Adjustment Reason / Note *
              </label>
              <textarea
                rows={3}
                value={adjustmentReasonText}
                onChange={(e) => setAdjustmentReasonText(e.target.value)}
                placeholder="e.g. Festival demand surge, weekend expected lull, special bulk order..."
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button variant="secondary" onClick={() => setAdjustingSub(null)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSaveAdjustment} icon={<CheckCircle2 size={15} />}>
                Save Adjustment
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ----------------------------------------------------------------------------- */}
      {/* MODAL: CREATE STANDING INDENT                                                 */}
      {/* ----------------------------------------------------------------------------- */}
      <Modal
        isOpen={isNewSubModalOpen}
        onClose={() => setIsNewSubModalOpen(false)}
        title="Register New Standing Indent"
        subtitle="Setup recurring scheduled daily supply for retail merchant"
        size="md"
      >
        <form onSubmit={handleCreateSubscription}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              Retail Merchant *
            </label>
            <input
              required
              value={newSubMerchant}
              onChange={(e) => setNewSubMerchant(e.target.value)}
              placeholder="e.g. Krishna Dairy & Provision"
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              Product SKU & Description *
            </label>
            <input
              required
              value={newSubProduct}
              onChange={(e) => setNewSubProduct(e.target.value)}
              placeholder="e.g. Fresh Cow Milk 500ml Pouch"
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '13px',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Daily Crate Quota *
              </label>
              <input
                type="number"
                min="1"
                required
                value={newSubCrates}
                onChange={(e) => setNewSubCrates(parseInt(e.target.value) || 1)}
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
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Delivery Frequency *
              </label>
              <select
                value={newSubFrequency}
                onChange={(e) => setNewSubFrequency(e.target.value as any)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px',
                }}
              >
                <option value="EVERYDAY">Everyday (7 Days)</option>
                <option value="MON_TO_SAT">Monday to Saturday</option>
                <option value="ALTERNATE_DAYS">Alternate Days</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <Button variant="secondary" onClick={() => setIsNewSubModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" icon={<CheckCircle2 size={15} />}>
              Activate Standing Indent
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StandingSubscriptionsView;
