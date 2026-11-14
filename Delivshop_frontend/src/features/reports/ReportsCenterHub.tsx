import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Calendar,
  Download,
  Filter,
  DollarSign,
  Truck,
  Box,
  Layers,
  Award,
  AlertOctagon,
  Fuel,
  Clock,
  Printer,
  ChevronDown,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Users,
  Building,
  Target,
  FileSpreadsheet,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { formatCurrency, formatDateOnly } from '../../utils/formatters';

export const ReportsCenterHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sales' | 'operations' | 'pnl'>('sales');
  const [timeframe, setTimeframe] = useState<'today' | '7d' | 'mtd' | 'qtd' | 'ytd'>('mtd');

  // Category breakdown
  const categorySales = [
    { name: 'Dairy & Milk Products', revenue: 980000, volume: '41,500 L', share: 44.5, growth: '+14.2%' },
    { name: 'Bakery & Grains', revenue: 495000, volume: '14,200 Loaves', share: 22.5, growth: '+8.7%' },
    { name: 'Beverages & Syrups', revenue: 385000, volume: '6,100 Cases', share: 17.5, growth: '+19.1%' },
    { name: 'FMCG & Provisions', revenue: 215000, volume: '3,800 Packs', share: 9.8, growth: '+5.4%' },
    { name: 'Packaging & Ancillary', revenue: 125000, volume: '1,200 Crates', share: 5.7, growth: '+2.1%' },
  ];

  // Corridor performance
  const corridorPerformance = [
    { corridor: 'East Corridor (Indiranagar / Whitefield)', revenue: 840000, orders: 412, dropDensity: '4.8 drops/hr', otd: '98.5%' },
    { corridor: 'South Corridor (Koramangala / Jayanagar)', revenue: 695000, orders: 345, dropDensity: '4.2 drops/hr', otd: '99.1%' },
    { corridor: 'North Corridor (Peenya / Malleshwaram)', revenue: 425000, orders: 210, dropDensity: '3.6 drops/hr', otd: '96.8%' },
    { corridor: 'Central Business District (MG Road)', revenue: 240000, orders: 118, dropDensity: '3.1 drops/hr', otd: '95.4%' },
  ];

  // Driver Scorecard
  const driverScorecard = [
    { name: 'Sanjay Rawat', runs: 26, stops: 312, otdRate: '99.4%', cashAccuracy: '100%', rating: 4.9, crateReturnRate: '98.2%' },
    { name: 'Anand Kumar', runs: 24, stops: 288, otdRate: '98.6%', cashAccuracy: '99.8%', rating: 4.8, crateReturnRate: '97.5%' },
    { name: 'Deepak V', runs: 25, stops: 295, otdRate: '97.9%', cashAccuracy: '100%', rating: 4.7, crateReturnRate: '96.4%' },
    { name: 'Mahesh Gowda', runs: 22, stops: 260, otdRate: '96.8%', cashAccuracy: '99.5%', rating: 4.6, crateReturnRate: '95.8%' },
  ];

  // Dead stock SKUs (>45 days without sale)
  const deadStockItems = [
    { sku: 'SKU-DRK-099', name: 'Almond Energy Malt 500ml', stockQty: 180, lockedCapital: 19800, daysDormant: 58, warehouse: 'WH-01 Central' },
    { sku: 'SKU-FMC-042', name: 'Premium Sesame Oil 1L Jar', stockQty: 65, lockedCapital: 16250, daysDormant: 62, warehouse: 'WH-02 North' },
    { sku: 'SKU-BKR-012', name: 'Multigrain Gluten-Free Rusk 250g', stockQty: 110, lockedCapital: 9900, daysDormant: 49, warehouse: 'WH-01 Central' },
  ];

  // P&L Statement Rows
  const pnlData = {
    grossRevenue: 2200000,
    deliveryCharges: 45000,
    totalIncome: 2245000,
    cogs: 1475000,
    grossProfit: 770000,
    grossMarginPercent: '34.3%',
    expenses: [
      { name: 'Logistics Fleet Diesel & Fuel', amount: 84000 },
      { name: 'Fleet Vehicle Maintenance & Wear', amount: 32000 },
      { name: 'Cold Storage Depot Electricity & Power', amount: 48000 },
      { name: 'Depot Warehouse Rent & Handling', amount: 75000 },
      { name: 'Driver & Warehouse Staff Wages', amount: 165000 },
      { name: 'Returnable Packaging / Crate Amortization', amount: 18000 },
      { name: 'Software, ERP & Cloud Operations', amount: 12000 },
    ],
    totalOpex: 434000,
    ebitda: 336000,
    ebitdaMargin: '15.0%',
    taxProvision: 55000,
    netProfit: 281000,
    netProfitMargin: '12.5%',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748B', marginBottom: '4px' }}>
            <span>Executive Suite</span>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Reports & BI Analytics Center</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BarChart3 style={{ color: '#6366F1' }} size={28} />
            Reports & BI Analytics Center
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: '4px 0 0' }}>
            Consolidated business intelligence: category sales velocity, corridor density, fleet scorecards, inventory turnover & P&L statements.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Timeframe Selector */}
          <div style={{ display: 'flex', background: '#F1F5F9', borderRadius: '8px', padding: '3px' }}>
            {[
              { id: 'today', label: 'Today' },
              { id: '7d', label: '7D' },
              { id: 'mtd', label: 'MTD' },
              { id: 'qtd', label: 'QTD' },
              { id: 'ytd', label: 'YTD' },
            ].map((tf) => (
              <button
                key={tf.id}
                onClick={() => setTimeframe(tf.id as any)}
                style={{
                  padding: '5px 12px',
                  borderRadius: '6px',
                  fontSize: '12.5px',
                  fontWeight: timeframe === tf.id ? 600 : 500,
                  border: 'none',
                  background: timeframe === tf.id ? '#FFFFFF' : 'transparent',
                  color: timeframe === tf.id ? '#0F172A' : '#64748B',
                  boxShadow: timeframe === tf.id ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                  cursor: 'pointer',
                }}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            icon={<FileSpreadsheet size={15} />}
            onClick={() => alert(`Exporting analytics dataset for timeframe: ${timeframe.toUpperCase()}`)}
          >
            Export BI Dataset
          </Button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #E2E8F0', paddingBottom: '2px' }}>
        {[
          { id: 'sales', label: 'Sales & Revenue BI', icon: <TrendingUp size={16} /> },
          { id: 'operations', label: 'Operations & Fleet Velocity', icon: <Truck size={16} /> },
          { id: 'pnl', label: 'Profit & Loss (P&L) Statement', icon: <DollarSign size={16} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '10px 18px',
              borderRadius: '8px 8px 0 0',
              fontSize: '13.5px',
              fontWeight: activeTab === tab.id ? 600 : 500,
              color: activeTab === tab.id ? '#6366F1' : '#64748B',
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
          </button>
        ))}
      </div>

      {/* ============================================================= */}
      {/* TAB 1: SALES & REVENUE BI */}
      {/* ============================================================= */}
      {activeTab === 'sales' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Top High-Level Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Gross Revenue</span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>{formatCurrency(pnlData.grossRevenue)}</div>
              <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>↑ 14.8% vs previous period</div>
            </div>

            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Total Dispatched B2B Orders</span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#2563EB', marginTop: '6px' }}>1,085 Orders</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Avg order value: {formatCurrency(2027)}</div>
            </div>

            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Customer LTV Average</span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#0D9488', marginTop: '6px' }}>{formatCurrency(248000)}</div>
              <div style={{ fontSize: '11.5px', color: '#0D9488', marginTop: '4px' }}>94.2% 30-day retention</div>
            </div>

            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Fulfillment SLA</span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#16A34A', marginTop: '6px' }}>98.9%</div>
              <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>On-time & in-full delivery</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
            {/* Category Performance Breakdown */}
            <Card title="Revenue Velocity by Category" subtitle="Market share and period-over-period growth">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '10px' }}>
                {categorySales.map((cat, idx) => (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>{cat.name}</span>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, color: '#0F172A' }}>{formatCurrency(cat.revenue)}</span>
                        <span style={{ fontSize: '11.5px', color: '#16A34A', fontWeight: 600 }}>{cat.growth}</span>
                      </div>
                    </div>
                    {/* Visual bar */}
                    <div style={{ width: '100%', height: '7px', background: '#F1F5F9', borderRadius: '4px', marginTop: '6px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${cat.share}%`,
                          height: '100%',
                          background: idx === 0 ? '#6366F1' : idx === 1 ? '#0D9488' : idx === 2 ? '#2563EB' : idx === 3 ? '#F59E0B' : '#64748B',
                          borderRadius: '4px',
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#64748B', marginTop: '3px' }}>
                      <span>Dispatched: {cat.volume}</span>
                      <span>{cat.share}% total revenue</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Geographic Delivery Corridor Performance */}
            <Card title="Geographic Corridor Drop Density" subtitle="Fulfillment efficiency by delivery corridor">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' }}>
                {corridorPerformance.map((corridor, idx) => (
                  <div key={idx} style={{ padding: '12px 14px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, color: '#0F172A', fontSize: '13.5px' }}>{corridor.corridor}</span>
                      <span style={{ fontWeight: 700, color: '#0F172A', fontSize: '14px' }}>{formatCurrency(corridor.revenue)}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '8px', fontSize: '12px' }}>
                      <div>
                        <span style={{ color: '#64748B' }}>Total Orders:</span>
                        <div style={{ fontWeight: 600, color: '#0F172A' }}>{corridor.orders} drops</div>
                      </div>
                      <div>
                        <span style={{ color: '#64748B' }}>Drop Density:</span>
                        <div style={{ fontWeight: 600, color: '#2563EB' }}>{corridor.dropDensity}</div>
                      </div>
                      <div>
                        <span style={{ color: '#64748B' }}>On-Time Rate:</span>
                        <div style={{ fontWeight: 600, color: '#16A34A' }}>{corridor.otd}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* TAB 2: OPERATIONS & INVENTORY VELOCITY */}
      {/* ============================================================= */}
      {activeTab === 'operations' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Warehouse Velocity KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Warehouse Throughput</span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', marginTop: '6px' }}>148 Pallets / Day</div>
              <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>Inward dock verification SLA 28 min</div>
            </div>

            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Stock Turn Ratio</span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#2563EB', marginTop: '6px' }}>18.2x / Year</div>
              <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Days of Inventory (DOI): 4.2 days</div>
            </div>

            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Fleet Fuel Efficiency</span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#0D9488', marginTop: '6px' }}>11.8 km/L</div>
              <div style={{ fontSize: '11.5px', color: '#0D9488', marginTop: '4px' }}>Fleet operating cost: ₹7.4 / km</div>
            </div>

            <div style={{ background: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Crate Shrinkage (BR-12)</span>
              <div style={{ fontSize: '24px', fontWeight: 700, color: '#D97706', marginTop: '6px' }}>0.48%</div>
              <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>99.52% empty return compliance</div>
            </div>
          </div>

          {/* Driver Operations Scorecard */}
          <Card title="Driver Operations & Route Settlement Scorecard (BR-11)" subtitle="Delivery timeliness, cash settlement accuracy and empty crate return efficiency">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11.5px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '10px 14px' }}>Driver Name</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Completed Runs</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Total Drops</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>On-Time Rate</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Cash Handover Accuracy (BR-11)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Crate Return Compliance (BR-12)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Customer Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {driverScorecard.map((driver, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 14px', fontWeight: 600, color: '#0F172A' }}>{driver.name}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>{driver.runs}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>{driver.stops}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', color: '#16A34A', fontWeight: 600 }}>{driver.otdRate}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: '4px', background: '#F0FDF4', color: '#166534', fontWeight: 600 }}>
                          {driver.cashAccuracy} Verified
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: 600, color: '#0D9488' }}>{driver.crateReturnRate}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 700, color: '#F59E0B' }}>★ {driver.rating}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Slow-Moving & Dead Stock SKU Analysis */}
          <Card title="Dead Stock & Slow-Moving SKUs (45+ Days Dormant)" subtitle="Capital trapped in stagnant stock lines">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '11.5px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '10px 14px' }}>SKU Code</th>
                    <th style={{ padding: '10px 14px' }}>Product Description</th>
                    <th style={{ padding: '10px 14px' }}>Warehouse Facility</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Dormancy</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Stock Qty</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Trapped Capital</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Recommendation</th>
                  </tr>
                </thead>
                <tbody>
                  {deadStockItems.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 14px', fontFamily: 'monospace', fontWeight: 600, color: '#0F172A' }}>{item.sku}</td>
                      <td style={{ padding: '12px 14px', fontWeight: 500, color: '#1E293B' }}>{item.name}</td>
                      <td style={{ padding: '12px 14px', color: '#64748B' }}>{item.warehouse}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        <span style={{ fontSize: '11.5px', padding: '2px 8px', borderRadius: '4px', background: '#FEE2E2', color: '#991B1B', fontWeight: 600 }}>
                          {item.daysDormant} days
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: 600 }}>{item.stockQty}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 700, color: '#DC2626' }}>{formatCurrency(item.lockedCapital)}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                        <button
                          onClick={() => alert(`Initiating promotional discount / bundle campaign for ${item.name}`)}
                          style={{ fontSize: '11.5px', color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                        >
                          Clearance Promotion
                        </button>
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
      {/* TAB 3: PROFIT & LOSS (P&L) STATEMENT */}
      {/* ============================================================= */}
      {activeTab === 'pnl' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <Card
            title="Consolidated Profit & Loss (P&L) Statement"
            subtitle={`Financial performance summary for timeframe: ${timeframe.toUpperCase()}`}
            action={
              <div style={{ display: 'flex', gap: '8px' }}>
                <Button size="sm" variant="outline" icon={<Printer size={13} />} onClick={() => window.print()}>Print P&L</Button>
                <Button size="sm" variant="primary" icon={<Download size={13} />} onClick={() => alert('Exporting P&L statement to Excel.')}>Export Excel</Button>
              </div>
            }
          >
            <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Revenue Section */}
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: '2px solid #0F172A', paddingBottom: '6px' }}>
                  1. Operating Revenue & Income
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', fontSize: '13.5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#334155' }}>Gross Sales of Goods (B2B Merchant Dispatches)</span>
                    <span style={{ fontWeight: 600, color: '#0F172A' }}>{formatCurrency(pnlData.grossRevenue)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#334155' }}>Delivery & Logistics Fulfillment Surcharges</span>
                    <span style={{ fontWeight: 600, color: '#0F172A' }}>{formatCurrency(pnlData.deliveryCharges)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #CBD5E1', paddingTop: '6px', fontWeight: 700 }}>
                    <span>Total Operating Revenue</span>
                    <span style={{ color: '#16A34A' }}>{formatCurrency(pnlData.totalIncome)}</span>
                  </div>
                </div>
              </div>

              {/* COGS Section */}
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: '2px solid #0F172A', paddingBottom: '6px' }}>
                  2. Cost of Goods Sold (COGS)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', fontSize: '13.5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#334155' }}>Direct Procurement Purchases & Inward Goods (GRN Signed)</span>
                    <span style={{ fontWeight: 600, color: '#DC2626' }}>-{formatCurrency(pnlData.cogs)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #CBD5E1', paddingTop: '6px', fontWeight: 700, background: '#F8FAFC', padding: '8px', borderRadius: '4px' }}>
                    <span>GROSS PROFIT MARGIN</span>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: '#0F172A', fontSize: '15px' }}>{formatCurrency(pnlData.grossProfit)}</span>
                      <span style={{ fontSize: '12px', color: '#059669', marginLeft: '6px' }}>({pnlData.grossMarginPercent})</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* OPEX Section */}
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: '2px solid #0F172A', paddingBottom: '6px' }}>
                  3. Logistics, Fleet & Warehouse Operating Overheads (OPEX)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', fontSize: '13.5px' }}>
                  {pnlData.expenses.map((exp, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#334155' }}>{exp.name}</span>
                      <span style={{ color: '#64748B' }}>-{formatCurrency(exp.amount)}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #CBD5E1', paddingTop: '6px', fontWeight: 700 }}>
                    <span>Total Operating Expenses</span>
                    <span style={{ color: '#DC2626' }}>-{formatCurrency(pnlData.totalOpex)}</span>
                  </div>
                </div>
              </div>

              {/* EBITDA & Net Profit */}
              <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
                      Operating EBITDA
                    </div>
                    <div style={{ fontSize: '12px', color: '#15803D' }}>Earnings before interest, taxes & depreciation</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#166534' }}>{formatCurrency(pnlData.ebitda)}</div>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#15803D' }}>{pnlData.ebitdaMargin} Margin</span>
                  </div>
                </div>

                <div style={{ borderTop: '1px dashed #86EFAC', margin: '12px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                      NET OPERATING PROFIT (PAT)
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>After tax provision ({formatCurrency(pnlData.taxProvision)})</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A' }}>{formatCurrency(pnlData.netProfit)}</div>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#16A34A' }}>{pnlData.netProfitMargin} Net Margin</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
