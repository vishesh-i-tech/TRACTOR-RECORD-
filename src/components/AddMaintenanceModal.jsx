'use client';

import React, { useState, useEffect } from 'react';
import { X, Wrench, CheckCircle2 } from 'lucide-react';

const MAINTENANCE_CATEGORIES = [
  '250/500-Hr Engine Oil & Filter Service',
  'Hydraulic Hose / Seal / Pump Repair',
  'Tyre / Crawler Track Replacement',
  'Bucket Teeth / Cutting Blade / Tine',
  'Electrical / Alternator / Battery',
  'Insurance / Fitness / Permit Renewal'
];

export default function AddMaintenanceModal({ isOpen, onClose, machines = [], preselectedMachineId = '', onSaveMaintenance }) {
  const [machineId, setMachineId] = useState(preselectedMachineId || machines[0]?.id || '');
  const [category, setCategory] = useState(MAINTENANCE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [partsCost, setPartsCost] = useState(2500);
  const [laborCost, setLaborCost] = useState(500);
  const [meterAtService, setMeterAtService] = useState(0);
  const [vendorName, setVendorName] = useState('');
  const [resetServiceCounter, setResetServiceCounter] = useState(true);

  useEffect(() => {
    const targetId = preselectedMachineId || machines[0]?.id || '';
    setMachineId(targetId);
    const found = machines.find(m => m.id === targetId);
    if (found) setMeterAtService(found.currentMeter || 0);
  }, [preselectedMachineId, machines, isOpen]);

  if (!isOpen) return null;

  const selectedMachine = machines.find(m => m.id === machineId) || machines[0];
  const totalCost = (parseFloat(partsCost) || 0) + (parseFloat(laborCost) || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedMachine) return;
    if (onSaveMaintenance) {
      onSaveMaintenance({
        id: `mnt-${Date.now()}`,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        machineId: selectedMachine.id,
        machineName: selectedMachine.name,
        category,
        description: description.trim() || category,
        partsCost: parseFloat(partsCost) || 0,
        laborCost: parseFloat(laborCost) || 0,
        totalCost,
        meterAtService: parseFloat(meterAtService) || 0,
        resetServiceCounter,
        vendorName: vendorName.trim() || 'Local Workshop'
      });
    }
    setDescription('');
    onClose();
  };

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div className="app-modal-sheet" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: '#fff3ec', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Wrench style={{ width: 20, height: 20 }} />
            </div>
            <div>
              <div className="modal-sheet-title">Log Service &amp; Spare Parts</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Updates fleet expenses and resets service interval</div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn"><X style={{ width: 18, height: 18 }} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>Equipment *</label>
            <select
              value={machineId}
              onChange={(e) => {
                setMachineId(e.target.value);
                const m = machines.find(x => x.id === e.target.value);
                if (m) setMeterAtService(m.currentMeter || 0);
              }}
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
            >
              {machines.map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.regNo})</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>Service / Repair Type *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
            >
              {MAINTENANCE_CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>Spares / Work Description</label>
            <input
              type="text"
              placeholder="e.g. Hydraulic hose + 15W40 oil + filter"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Parts Cost (₹)</label>
              <input type="number" value={partsCost} onChange={(e) => setPartsCost(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Labor Cost (₹)</label>
              <input type="number" value={laborCost} onChange={(e) => setLaborCost(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Meter Reading</label>
              <input type="number" step="0.1" value={meterAtService} onChange={(e) => setMeterAtService(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)' }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>Workshop / Spares Vendor</label>
            <input
              type="text"
              placeholder="e.g. Sharma Earthmovers Spares"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', fontWeight: 600, color: '#0f3d33', cursor: 'pointer', padding: '8px 10px', borderRadius: 9, background: '#e8f2ef' }}>
            <input type="checkbox" checked={resetServiceCounter} onChange={(e) => setResetServiceCounter(e.target.checked)} style={{ accentColor: '#0f3d33' }} />
            <span>Reset service interval countdown to full ({selectedMachine?.serviceInterval || 250} {selectedMachine?.meterUnit || 'hrs'})</span>
          </label>

          <button type="submit" className="btn-primary-forest" style={{ width: '100%', padding: '12px' }}>
            <CheckCircle2 style={{ width: 17, height: 17 }} />
            <span>Save Maintenance Log (₹{totalCost.toLocaleString('en-IN')})</span>
          </button>
        </form>
      </div>
    </div>
  );
}
