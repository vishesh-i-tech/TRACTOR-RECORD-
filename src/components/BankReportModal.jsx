'use client';

import React from 'react';
import { X, Printer, Download, Landmark, TrendingUp } from 'lucide-react';

export default function BankReportModal({
  isOpen,
  onClose,
  machines = [],
  customers = [],
  jobs = [],
  dieselLogs = [],
  drivers = [],
  maintenanceLogs = [],
  businessProfile = { name: 'FleetKhata Agri & Infra', upiId: 'fleetkhata@upi' }
}) {
  if (!isOpen) return null;

  const totalRevenue = customers.reduce((sum, c) => sum + (c.totalBilled || 0), 0);
  const totalReceived = customers.reduce((sum, c) => sum + (c.totalPaid || 0), 0);
  const totalOutstanding = customers.reduce((sum, c) => sum + (c.balance || 0), 0);

  const totalDieselExpense = dieselLogs.reduce((sum, d) => sum + (d.totalCost || 0), 0);
  const driverSalaries = drivers.reduce((sum, d) => sum + (d.bhattaBalance || 0), 0);
  const maintenanceExpenses = maintenanceLogs.reduce((sum, m) => sum + (m.totalCost || 0), 0);

  const totalExpenses = totalDieselExpense + driverSalaries + maintenanceExpenses;
  const netOperatingProfit = totalRevenue - totalExpenses;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['FleetKhata Financial & Bank P&L Report', businessProfile?.name || 'FleetKhata'],
      ['Generated Date', new Date().toISOString().split('T')[0]],
      [],
      ['SUMMARY METRIC', 'AMOUNT (INR)'],
      ['Gross Revenue Billed', totalRevenue],
      ['Collected Revenue', totalReceived],
      ['Outstanding Receivables', totalOutstanding],
      ['Diesel & Fuel Expense', totalDieselExpense],
      ['Operator Bhatta & Salaries', driverSalaries],
      ['Maintenance & Spares', maintenanceExpenses],
      ['Net Operating Profit', netOperatingProfit],
      [],
      ['EQUIPMENT BREAKDOWN', 'REG NO', 'METER', 'REVENUE', 'FUEL COST', 'SPARES COST', 'NET UNIT PROFIT']
    ];

    machines.forEach((m) => {
      const rev = jobs.filter(j => (j.machineId ? j.machineId === m.id : j.machine === m.name)).reduce((s, j) => s + (j.totalAmount || 0), 0);
      const fuel = dieselLogs.filter(d => (d.machineId ? d.machineId === m.id : d.machine === m.name)).reduce((s, d) => s + (d.totalCost || 0), 0);
      const maint = maintenanceLogs.filter(x => (x.machineId ? x.machineId === m.id : x.machineName === m.name)).reduce((s, x) => s + (x.totalCost || 0), 0);
      rows.push([m.name, m.regNo, `${m.currentMeter || 0} ${m.meterUnit || 'hrs'}`, rev, fuel, maint, rev - fuel - maint]);
    });

    const csvContent = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fleet-pnl-statement-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div className="app-modal-sheet" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-sheet-header no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: '#e8f2ef', color: '#0f3d33', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Landmark style={{ width: 22, height: 22 }} />
            </div>
            <div>
              <div className="modal-sheet-title">Bank P&amp;L &amp; Machinery ROI Statement</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Certified operating statement for machinery loans, KCC &amp; infra tenders</div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn"><X style={{ width: 18, height: 18 }} /></button>
        </div>

        <div style={{ padding: 18, borderRadius: 14, background: '#f8f9f7', border: '1px solid #e4e6e2', display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16 }}>
          <div style={{ textAlign: 'center', borderBottom: '1px solid #e4e6e2', paddingBottom: 10 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 800, color: '#14171a', textTransform: 'uppercase' }}>
              {businessProfile?.name || 'FleetKhata Agri & Infra Fleet'}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
              Seasonal &amp; Project Operating Profit &amp; Loss Summary
            </div>
            <span style={{ fontSize: '0.68rem', color: '#0f3d33', fontFamily: 'var(--font-mono)', marginTop: 4, display: 'inline-block' }}>
              Statement Date: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 10, background: '#ecfdf5', border: '1px solid #a7f3d0', display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#065f46', display: 'flex', alignItems: 'center', gap: 4 }}>
                <TrendingUp style={{ width: 14, height: 14 }} /> Gross Revenue
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Total Billed:</span>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>₹{totalRevenue.toLocaleString('en-IN')}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Collected:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#059669' }}>₹{totalReceived.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Receivable:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#d97706' }}>₹{totalOutstanding.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div style={{ padding: 12, borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#991b1b' }}>Operating Costs</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Diesel &amp; Fuel:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>₹{totalDieselExpense.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Operator Bhatta:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>₹{driverSalaries.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Service / Spares:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>₹{maintenanceExpenses.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div style={{ padding: 14, borderRadius: 10, background: '#14171a', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '0.68rem', color: '#9ca3af', textTransform: 'uppercase', display: 'block' }}>Net Operating Profit</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.45rem', fontWeight: 800, color: netOperatingProfit >= 0 ? '#34d399' : '#f87171' }}>
                ₹{netOperatingProfit.toLocaleString('en-IN')}
              </span>
            </div>
            <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: '0.72rem', fontWeight: 700, background: netOperatingProfit > 0 ? '#0f3d33' : '#374151' }}>
              {netOperatingProfit > 0 ? 'Profitable Operations' : netOperatingProfit < 0 ? 'Operating Deficit' : 'Balanced'}
            </span>
          </div>

          {/* Machine-wise Break-Even & P&L */}
          <div>
            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
              Equipment-Wise P&amp;L &amp; Break-Even Summary
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {machines.length === 0 ? (
                <div style={{ padding: 12, textAlign: 'center', fontSize: '0.75rem', color: '#64748b', background: '#fff', borderRadius: 8 }}>
                  No equipment registered yet.
                </div>
              ) : (
                machines.map((m) => {
                  const rev = jobs.filter(j => (j.machineId ? j.machineId === m.id : j.machine === m.name)).reduce((s, j) => s + (j.totalAmount || 0), 0);
                  const fuel = dieselLogs.filter(d => (d.machineId ? d.machineId === m.id : d.machine === m.name)).reduce((s, d) => s + (d.totalCost || 0), 0);
                  const maint = maintenanceLogs.filter(x => (x.machineId ? x.machineId === m.id : x.machineName === m.name)).reduce((s, x) => s + (x.totalCost || 0), 0);
                  const net = rev - fuel - maint;
                  const roiPct = m.purchaseCost > 0 ? Math.min(100, Math.max(0, Math.round((net / m.purchaseCost) * 100))) : null;

                  return (
                    <div key={m.id} style={{ padding: '8px 10px', borderRadius: 8, background: '#ffffff', border: '1px solid #e4e6e2', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', gap: 8 }}>
                      <div>
                        <strong style={{ color: '#14171a' }}>{m.name}</strong>
                        <div style={{ fontSize: '0.68rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>
                          Rev ₹{rev.toLocaleString('en-IN')} • Fuel ₹{fuel.toLocaleString('en-IN')} • Spares ₹{maint.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                        <strong style={{ color: net >= 0 ? '#059669' : '#dc2626' }}>
                          {net >= 0 ? '+' : ''}₹{net.toLocaleString('en-IN')}
                        </strong>
                        {roiPct !== null && (
                          <div style={{ fontSize: '0.65rem', color: '#64748b' }}>ROI: {roiPct}%</div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: 10 }}>
          <button type="button" onClick={handlePrint} className="btn-primary-forest" style={{ flex: 1, padding: '11px' }}>
            <Printer style={{ width: 15, height: 15 }} />
            <span>Print / Save PDF</span>
          </button>
          <button type="button" onClick={handleDownloadCsv} className="btn-outline-clean" style={{ flex: 1, padding: '11px' }}>
            <Download style={{ width: 15, height: 15 }} />
            <span>Export CSV Ledger</span>
          </button>
        </div>
      </div>
    </div>
  );
}
