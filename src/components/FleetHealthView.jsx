'use client';

import React, { useState } from 'react';
import {
  Wrench,
  Fuel,
  Clock,
  Plus,
  Truck,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getMachineImage, MACHINE_CATEGORIES } from '../data/catalog';

function getDocStatus(dateStr) {
  if (!dateStr) return { label: 'N/A', tone: 'muted' };
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return { label: dateStr, tone: 'muted' };
  const diffDays = Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: `Expired (${Math.abs(diffDays)}d)`, tone: 'red' };
  if (diffDays <= 30) return { label: `${diffDays}d left`, tone: 'amber' };
  return { label: `Valid · ${dateStr.slice(0, 7)}`, tone: 'green' };
}

export default function FleetHealthView({
  machines = [],
  jobs = [],
  dieselLogs = [],
  maintenanceLogs = [],
  onOpenAddMachine,
  onOpenAddMaintenance,
  onOpenAddDiesel,
  onChangeMachineStatus
}) {
  const { language } = useLanguage();
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filterTabs = ['All', 'Construction', 'Agriculture', ...MACHINE_CATEGORIES.map(c => c.id)];

  const filteredMachines = machines.filter((m) => {
    if (categoryFilter === 'All') return true;
    const meta = MACHINE_CATEGORIES.find(c => c.id === m.category);
    if (categoryFilter === 'Construction') return meta ? meta.group === 'Construction' : false;
    if (categoryFilter === 'Agriculture') return meta ? meta.group === 'Agriculture' : true;
    return m.category === categoryFilter;
  });

  const overdueCount = machines.filter(m => (m.serviceHoursLeft ?? 100) <= 20).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div className="page-title-bar" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="page-heading">
            {language === 'hi' ? 'फ्लीट कैटलॉग, दस्तावेज़ वॉल्ट व मरम्मत' : 'Fleet Catalog, Document Vault & Spares'}
          </h2>
          <p className="page-subheading">
            {language === 'hi'
              ? 'ट्रैक्टर, जेसीबी, एक्सकेवेटर, टिपर व क्रेन का मीटर, सर्विस, आरसी-बीमा और मुनाफा'
              : 'Monitor construction & farm equipment specs, service intervals, compliance papers, and unit P&L'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {overdueCount > 0 && (
            <span className="badge-soft-amber" style={{ padding: '7px 12px', borderRadius: 999, fontSize: '0.74rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <AlertTriangle style={{ width: 14, height: 14 }} />
              {overdueCount} Service Due
            </span>
          )}
          <button type="button" onClick={() => onOpenAddMaintenance('')} className="btn-outline-clean">
            <Wrench style={{ width: 15, height: 15, color: '#ea580c' }} />
            <span>{language === 'hi' ? 'मरम्मत दर्ज करें' : 'Log Spares / Service'}</span>
          </button>
          <button type="button" onClick={onOpenAddMachine} className="btn-primary-orange">
            <Plus style={{ width: 15, height: 15 }} />
            <span>{language === 'hi' ? 'नई मशीन जोड़ें' : 'Add Equipment'}</span>
          </button>
        </div>
      </div>

      {/* Category Filter Strip (Ref 1 MegaEquip style) */}
      <div className="category-filter-strip" style={{ marginBottom: 0 }}>
        {filterTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setCategoryFilter(tab)}
            className={`category-pill-btn ${categoryFilter === tab ? 'active' : ''}`}
          >
            {tab === 'All' ? `All Fleet (${machines.length})` : tab}
          </button>
        ))}
      </div>

      {/* Equipment Catalog Grid */}
      {filteredMachines.length === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <Truck style={{ width: 42, height: 42, margin: '0 auto 10px', color: '#94a3b8' }} />
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#14171a' }}>
            {machines.length === 0 ? 'No Equipment Registered Yet' : `No Machines in "${categoryFilter}"`}
          </div>
          <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 4, marginBottom: 14 }}>
            Add Tractors, JCB Backhoes, Excavators, Dump Trucks, Cranes, or Road Rollers to track operations.
          </p>
          <button type="button" onClick={onOpenAddMachine} className="btn-primary-orange">
            <Plus style={{ width: 15, height: 15 }} /> Add First Equipment
          </button>
        </div>
      ) : (
        <div className="fleet-catalog-grid">
          {filteredMachines.map((machine) => {
            const isOverdue = (machine.serviceHoursLeft ?? 100) <= 0;
            const isUrgent = !isOverdue && (machine.serviceHoursLeft ?? 100) <= 25;
            const interval = machine.serviceInterval || 250;
            const servicePct = Math.min(100, Math.max(0, Math.round(((interval - (machine.serviceHoursLeft ?? interval)) / interval) * 100)));
            const fuelPct = machine.fuelCapacity > 0 ? Math.min(100, Math.round((machine.fuelLevel / machine.fuelCapacity) * 100)) : 0;

            const machineJobsRev = jobs.filter(j => (j.machineId ? j.machineId === machine.id : j.machine === machine.name)).reduce((s, j) => s + (j.totalAmount || 0), 0);
            const machineFuelCost = dieselLogs.filter(d => (d.machineId ? d.machineId === machine.id : d.machine === machine.name)).reduce((s, d) => s + (d.totalCost || 0), 0);
            const machineMaintCost = maintenanceLogs.filter(m => (m.machineId ? m.machineId === machine.id : m.machineName === machine.name)).reduce((s, m) => s + (m.totalCost || 0), 0);
            const unitProfit = machineJobsRev - machineFuelCost - machineMaintCost;

            const ins = getDocStatus(machine.insuranceExpiry);
            const rc = getDocStatus(machine.rcExpiry);
            const puc = getDocStatus(machine.pucExpiry);
            const fit = getDocStatus(machine.fitnessExpiry || machine.permitExpiry);
            const imgSrc = getMachineImage(`${machine.category || ''} ${machine.name}`);

            const toneColor = (t) => t === 'red' ? '#dc2626' : t === 'amber' ? '#d97706' : t === 'green' ? '#059669' : '#64748b';

            return (
              <div key={machine.id} className="equip-catalog-card">
                {/* Studio Pedestal Thumbnail */}
                <div className="equip-image-pedestal">
                  <img src={imgSrc} alt={machine.name} />
                  <span
                    style={{
                      position: 'absolute',
                      top: 10,
                      left: 10,
                      padding: '3px 9px',
                      borderRadius: 999,
                      fontSize: '0.66rem',
                      fontWeight: 700,
                      background: '#14171a',
                      color: '#ffffff'
                    }}
                  >
                    {machine.category || 'Machinery'}
                  </span>
                  <select
                    value={machine.status || 'Active'}
                    onChange={(e) => onChangeMachineStatus && onChangeMachineStatus(machine.id, e.target.value)}
                    style={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      padding: '3px 8px',
                      borderRadius: 999,
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      border: '1px solid #cfd4ce',
                      background: machine.status === 'Active' ? '#ecfdf5' : machine.status === 'Maintenance' ? '#fef2f2' : '#fffbeb',
                      color: machine.status === 'Active' ? '#059669' : machine.status === 'Maintenance' ? '#dc2626' : '#b45309',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Active">In Field</option>
                    <option value="Idle">Standby</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>

                {/* Title & Reg Specs */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', color: '#14171a', lineHeight: 1.2 }}>
                      {machine.name}
                    </h3>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 800, color: '#0f3d33', whiteSpace: 'nowrap' }}>
                      ₹{(machine.hourlyRate || 900).toLocaleString('en-IN')}/{machine.meterUnit === 'KM' ? 'trip' : 'hr'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'var(--font-mono)', marginTop: 3 }}>
                    {machine.regNo} • {machine.hp} • Op: {machine.assignedDriver}
                  </div>
                </div>

                {/* Meter & Fuel Strip */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2' }}>
                  <div>
                    <div style={{ fontSize: '0.68rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock style={{ width: 11, height: 11, color: '#0f3d33' }} />
                      <span>{machine.meterUnit === 'KM' ? 'Odometer' : 'Hour-Meter'}</span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: 800, color: '#14171a' }}>
                      {Number(machine.currentMeter || 0).toLocaleString('en-IN')} <span style={{ fontSize: '0.68rem', color: '#64748b' }}>{machine.meterUnit === 'KM' ? 'km' : 'hrs'}</span>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.68rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Fuel style={{ width: 11, height: 11, color: '#ea580c' }} />
                      <span>Fuel Tank ({fuelPct}%)</span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: 800, color: '#14171a' }}>
                      {machine.fuelLevel}/{machine.fuelCapacity} <span style={{ fontSize: '0.68rem', color: '#64748b' }}>L</span>
                    </div>
                  </div>
                </div>

                {/* Service Countdown */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: 4 }}>
                    <span style={{ color: '#64748b' }}>Service Due ({interval} {machine.meterUnit === 'KM' ? 'km' : 'hr'})</span>
                    <strong style={{ fontFamily: 'var(--font-mono)', color: isOverdue ? '#dc2626' : isUrgent ? '#d97706' : '#059669' }}>
                      {isOverdue ? `${Math.abs(machine.serviceHoursLeft)} Overdue` : `${machine.serviceHoursLeft} left`}
                    </strong>
                  </div>
                  <div style={{ width: '100%', height: 6, borderRadius: 999, background: '#e4e6e2', overflow: 'hidden' }}>
                    <div style={{ width: `${servicePct}%`, height: '100%', background: isOverdue ? '#dc2626' : isUrgent ? '#d97706' : '#0f3d33' }} />
                  </div>
                </div>

                {/* Document Vault */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: '0.7rem' }}>
                  <div style={{ padding: '5px 8px', borderRadius: 7, background: '#f8f9f7', border: '1px solid #e4e6e2', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Ins:</span>
                    <strong style={{ color: toneColor(ins.tone), fontFamily: 'var(--font-mono)' }}>{ins.label}</strong>
                  </div>
                  <div style={{ padding: '5px 8px', borderRadius: 7, background: '#f8f9f7', border: '1px solid #e4e6e2', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>RC:</span>
                    <strong style={{ color: toneColor(rc.tone), fontFamily: 'var(--font-mono)' }}>{rc.label}</strong>
                  </div>
                  <div style={{ padding: '5px 8px', borderRadius: 7, background: '#f8f9f7', border: '1px solid #e4e6e2', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>PUC:</span>
                    <strong style={{ color: toneColor(puc.tone), fontFamily: 'var(--font-mono)' }}>{puc.label}</strong>
                  </div>
                  <div style={{ padding: '5px 8px', borderRadius: 7, background: '#f8f9f7', border: '1px solid #e4e6e2', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Fit/Pmt:</span>
                    <strong style={{ color: toneColor(fit.tone), fontFamily: 'var(--font-mono)' }}>{fit.label}</strong>
                  </div>
                </div>

                {/* Asset Net Profit + Quick Actions */}
                <div style={{ paddingTop: 10, borderTop: '1px solid #e4e6e2', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: '0.66rem', color: '#64748b' }}>Unit Net Margin</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', fontWeight: 800, color: unitProfit >= 0 ? '#059669' : '#dc2626' }}>
                      ₹{unitProfit.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" onClick={() => onOpenAddDiesel && onOpenAddDiesel()} className="btn-outline-clean" style={{ padding: '5px 10px', fontSize: '0.72rem' }}>
                      <Fuel style={{ width: 12, height: 12, color: '#d97706' }} /> Fuel
                    </button>
                    <button type="button" onClick={() => onOpenAddMaintenance(machine.id)} className="btn-outline-clean" style={{ padding: '5px 10px', fontSize: '0.72rem' }}>
                      <Wrench style={{ width: 12, height: 12, color: '#ea580c' }} /> Service
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Spare Parts & Maintenance Ledger Table */}
      <div className="dark-header-table-wrap">
        <div style={{ padding: '14px 18px', borderBottom: '1px solid #e4e6e2', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', color: '#14171a' }}>
              Spare Parts, Repairs &amp; Service Ledger
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
              All maintenance expenditures automatically reconcile in Bank P&amp;L reports
            </div>
          </div>
          <button type="button" onClick={() => onOpenAddMaintenance('')} className="btn-primary-forest" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
            + Log Service
          </button>
        </div>
        <div className="data-table-scroll">
          <table className="ops-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Equipment</th>
                <th>Category &amp; Parts</th>
                <th>Vendor</th>
                <th>Meter</th>
                <th>Total Cost</th>
              </tr>
            </thead>
            <tbody>
              {maintenanceLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                    No maintenance or spare part bills logged yet.
                  </td>
                </tr>
              ) : (
                maintenanceLogs.map(log => (
                  <tr key={log.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{log.date}</td>
                    <td style={{ fontWeight: 700, color: '#14171a' }}>{log.machineName}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{log.category}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{log.description}</div>
                    </td>
                    <td>{log.vendorName || '-'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{log.meterAtService}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#dc2626' }}>
                      ₹{Number(log.totalCost || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
