'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Fuel,
  AlertTriangle,
  CheckCircle2,
  Camera
} from 'lucide-react';

export default function AddDieselModal({
  isOpen,
  onClose,
  machines = [],
  dieselLogs = [],
  onSaveDiesel
}) {
  const [machineId, setMachineId] = useState(machines[0]?.id || '');
  const [liters, setLiters] = useState(40);
  const [ratePerLiter, setRatePerLiter] = useState(94.5);
  const [pumpName, setPumpName] = useState('');
  const [meterReading, setMeterReading] = useState(machines[0]?.currentMeter || 0);
  const [workSinceLastFill, setWorkSinceLastFill] = useState(9.0);
  const [slipFileName, setSlipFileName] = useState('');

  useEffect(() => {
    if (machines.length > 0 && (!machineId || !machines.some(m => m.id === machineId))) {
      setMachineId(machines[0].id);
      setMeterReading(machines[0].currentMeter || 0);
    }
  }, [machines]);

  if (!isOpen) return null;

  const selectedMachine = machines.find(m => m.id === machineId) || machines[0] || {
    id: 'm1',
    name: 'Fleet Unit',
    meterUnit: 'Hours',
    expectedBurnRate: 4.5,
    fuelCapacity: 60,
    currentMeter: 0
  };

  const isKmUnit = selectedMachine.meterUnit === 'KM';
  const benchmark = selectedMachine.expectedBurnRate || (isKmUnit ? 3.2 : 4.5);

  const handleMachineSwitch = (id) => {
    setMachineId(id);
    const m = machines.find(x => x.id === id);
    if (m) {
      setMeterReading(m.currentMeter || 0);
      const lastFill = dieselLogs.find(d => d.machineId === m.id);
      if (lastFill && m.currentMeter > lastFill.meterReadingAtFill) {
        setWorkSinceLastFill(parseFloat((m.currentMeter - lastFill.meterReadingAtFill).toFixed(1)));
      } else {
        setWorkSinceLastFill(m.dailyHours > 0 ? m.dailyHours : (m.meterUnit === 'KM' ? 120 : 8));
      }
    }
  };

  const totalCost = Math.round(liters * ratePerLiter);
  const effectiveDelta = Math.max(0.1, parseFloat(workSinceLastFill) || 0);
  const actualRate = isKmUnit
    ? parseFloat((effectiveDelta / Math.max(0.1, liters)).toFixed(2))
    : parseFloat((liters / effectiveDelta).toFixed(2));

  const tankOverflow = selectedMachine.fuelCapacity > 0 && liters > selectedMachine.fuelCapacity * 1.05;
  const burnAnomaly = isKmUnit
    ? actualRate < benchmark * 0.72
    : actualRate > benchmark * 1.25;
  const isAnomaly = burnAnomaly || tankOverflow;

  const unitLabel = isKmUnit ? 'km/L' : 'L/hr';
  const deltaLabel = isKmUnit ? 'KM Run Since Last Fill' : 'Hours Worked Since Last Fill';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSaveDiesel) {
      let statusText = `Normal (${actualRate} ${unitLabel} vs ${benchmark} ${unitLabel})`;
      if (tankOverflow) {
        statusText = `Tank Overflow Alert (${liters}L exceeds ${selectedMachine.fuelCapacity}L tank)`;
      } else if (burnAnomaly) {
        statusText = `Anomaly (${actualRate} ${unitLabel} vs ${benchmark} ${unitLabel} benchmark) - Siphon/Leak Alert`;
      }

      onSaveDiesel({
        id: `dsl-${Date.now()}`,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        machine: selectedMachine.name,
        machineId: selectedMachine.id,
        liters: parseFloat(liters),
        pricePerLiter: parseFloat(ratePerLiter),
        totalCost,
        pumpName: pumpName.trim() || 'Highway Diesel Pump',
        meterReadingAtFill: parseFloat(meterReading) || 0,
        deltaUnits: effectiveDelta,
        actualBurnRate: actualRate,
        receiptPhoto: slipFileName || 'pump-slip-verified.jpg',
        consumptionStatus: statusText,
        anomalyAlert: isAnomaly
      });
    }
    onClose();
  };

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div className="app-modal-sheet" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: '#fffbeb', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Fuel style={{ width: 22, height: 22 }} />
            </div>
            <div>
              <div className="modal-sheet-title">Log Diesel Slip &amp; Burn Audit</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Compares actual {unitLabel} against equipment benchmark</div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn"><X style={{ width: 18, height: 18 }} /></button>
        </div>

        <div style={{ background: '#14171a', color: '#ffffff', borderRadius: 14, padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase' }}>Fuel Expense</div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#fb923c' }}>
              ₹{totalCost.toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.78rem' }}>
            <div style={{ color: '#9ca3af' }}>Measured Rate</div>
            <div style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: isAnomaly ? '#f87171' : '#34d399' }}>
              {actualRate} {unitLabel}
            </div>
            <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Benchmark: {benchmark} {unitLabel}</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>Select Equipment *</label>
            <select
              value={machineId}
              onChange={(e) => handleMachineSwitch(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
            >
              {machines.length === 0 ? (
                <option value="m1">Fleet Equipment (Benchmark: 4.5 L/hr)</option>
              ) : (
                machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (Benchmark: {m.expectedBurnRate || 4.5} {m.meterUnit === 'KM' ? 'km/L' : 'L/hr'})
                  </option>
                ))
              )}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Liters Filled</label>
              <input
                type="number"
                step="0.5"
                value={liters}
                onChange={(e) => setLiters(parseFloat(e.target.value) || 0)}
                style={{ width: '100%', padding: '9px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Rate / L (₹)</label>
              <input
                type="number"
                step="0.1"
                value={ratePerLiter}
                onChange={(e) => setRatePerLiter(parseFloat(e.target.value) || 0)}
                style={{ width: '100%', padding: '9px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Meter at Fill</label>
              <input
                type="number"
                step="0.1"
                value={meterReading}
                onChange={(e) => setMeterReading(parseFloat(e.target.value) || 0)}
                style={{ width: '100%', padding: '9px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>{deltaLabel}</label>
              <input
                type="number"
                step="0.1"
                value={workSinceLastFill}
                onChange={(e) => setWorkSinceLastFill(parseFloat(e.target.value) || 0)}
                style={{ width: '100%', padding: '9px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Pump / Bowser Name</label>
              <input
                type="text"
                placeholder="IOCL Highway Bulk Bunk"
                value={pumpName}
                onChange={(e) => setPumpName(e.target.value)}
                style={{ width: '100%', padding: '9px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
              />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px dashed #cfd4ce', fontSize: '0.75rem', cursor: 'pointer' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#334155', fontWeight: 600 }}>
              <Camera style={{ width: 15, height: 15, color: '#ea580c' }} />
              <span>{slipFileName ? `Slip Attached: ${slipFileName}` : 'Attach Pump Meter / Receipt Photo'}</span>
            </span>
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => setSlipFileName(e.target.files?.[0]?.name || '')}
            />
            <span style={{ color: '#0f3d33', fontWeight: 700 }}>Browse</span>
          </label>

          {isAnomaly ? (
            <div style={{ padding: 11, borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.75rem', color: '#991b1b' }}>
              <AlertTriangle style={{ width: 16, height: 16, color: '#dc2626', flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Fuel Siphon / Leakage Alert!</strong>{' '}
                {tankOverflow
                  ? `Fill of ${liters}L exceeds machine tank capacity (${selectedMachine.fuelCapacity}L).`
                  : `Calculated ${actualRate} ${unitLabel} deviates sharply from ${benchmark} ${unitLabel} benchmark.`}
              </div>
            </div>
          ) : (
            <div style={{ padding: 10, borderRadius: 10, background: '#ecfdf5', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#065f46' }}>
              <CheckCircle2 style={{ width: 15, height: 15, color: '#059669' }} />
              <span>Normal consumption ({actualRate} {unitLabel} matches standard load).</span>
            </div>
          )}

          <button type="submit" className="btn-primary-orange" style={{ width: '100%', padding: '12px' }}>
            <Fuel style={{ width: 16, height: 16 }} />
            <span>Save Audited Diesel Record</span>
          </button>
        </form>
      </div>
    </div>
  );
}
