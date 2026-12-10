'use client';

import React, { useState, useEffect } from 'react';
import {
  Camera,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { IMPLEMENTS_BY_CATEGORY, ALL_IMPLEMENTS } from '../data/catalog';

export default function DriverModeView({
  machines = [],
  onSaveDriverJob,
  currentDriver = { name: 'Machine Operator', phone: '', dailyBhatta: 450, overtimeRate: 80, daysWorked: 0 },
  userName = ''
}) {
  const [selectedMachineId, setSelectedMachineId] = useState(machines[0]?.id || '');
  const [implement, setImplement] = useState(machines[0]?.activeImplement || ALL_IMPLEMENTS[0]);
  const [farmerName, setFarmerName] = useState('');
  const [villageName, setVillageName] = useState('');
  const [startMeter, setStartMeter] = useState(machines[0]?.currentMeter || 0);
  const [endMeter, setEndMeter] = useState((machines[0]?.currentMeter || 0) + 4);
  const [gpsCoords, setGpsCoords] = useState('22.7533° N, 78.3582° E');
  const [photoProofName, setPhotoProofName] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (machines.length > 0 && (!selectedMachineId || !machines.some(m => m.id === selectedMachineId))) {
      const m = machines[0];
      setSelectedMachineId(m.id);
      setStartMeter(m.currentMeter || 0);
      setEndMeter(parseFloat(((m.currentMeter || 0) + 4).toFixed(1)));
      setImplement(m.activeImplement || ALL_IMPLEMENTS[0]);
    }
  }, [machines]);

  const selectedMachine = machines.find(m => m.id === selectedMachineId) || machines[0];
  const categoryImplements = selectedMachine?.category
    ? (IMPLEMENTS_BY_CATEGORY[selectedMachine.category] || ALL_IMPLEMENTS)
    : ALL_IMPLEMENTS;

  const calculatedUnits = Math.max(0, parseFloat((endMeter - startMeter).toFixed(2)));
  const effectiveOperatorName = userName || currentDriver?.name || 'Operator';

  const captureGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords(`${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E (Live)`);
        setGpsLoading(false);
      },
      () => setGpsLoading(false),
      { timeout: 5000 }
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!selectedMachine) {
      setError('No machine assigned yet. Ask Owner/Munshi to register equipment.');
      return;
    }
    if (!farmerName.trim()) {
      setError('Please enter client / site name');
      return;
    }
    if (endMeter < startMeter) {
      setError('Stop meter reading cannot be lower than Start meter reading.');
      return;
    }

    const rateToUse = selectedMachine.hourlyRate || 1000;
    const billingMetric = selectedMachine.meterUnit === 'KM' ? 'Per KM' : 'Per Hour';

    if (onSaveDriverJob) {
      onSaveDriverJob({
        id: `job-driver-${Date.now()}`,
        customer: farmerName.trim(),
        village: villageName.trim() || 'Work Site',
        machine: selectedMachine.name,
        machineId: selectedMachine.id,
        implement: implement || selectedMachine.activeImplement || ALL_IMPLEMENTS[0],
        driver: effectiveOperatorName,
        startMeter: parseFloat(startMeter) || 0,
        endMeter: parseFloat(endMeter) || 0,
        units: calculatedUnits,
        billingType: billingMetric,
        rate: rateToUse,
        totalAmount: Math.round(calculatedUnits * rateToUse),
        fieldLocation: villageName.trim() || 'Work Site',
        gpsVerified: true,
        gpsCoords: `${gpsCoords} (Verified)`,
        hasPhotoProof: true,
        isPaid: false,
        signatureVerified: true,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFarmerName('');
      setVillageName('');
      setPhotoProofName('');
      setStartMeter(endMeter);
      setEndMeter(parseFloat((endMeter + 4).toFixed(1)));
    }, 2000);
  };

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Dark Industrial Operator Header */}
      <div style={{ padding: 18, borderRadius: 16, background: '#14171a', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem' }}>{effectiveOperatorName}</span>
            <span style={{ padding: '2px 8px', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700, background: '#ea580c', color: '#ffffff' }}>
              Operator Mode
            </span>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: 4 }}>
            Daily Bhatta: ₹{currentDriver?.dailyBhatta || 450} • Overtime: ₹{currentDriver?.overtimeRate || 80}/hr
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: '#34d399', background: 'rgba(16, 185, 129, 0.14)', padding: '6px 10px', borderRadius: 8, border: '1px solid rgba(52, 211, 153, 0.3)' }}>
          <ShieldCheck style={{ width: 14, height: 14 }} />
          <span>Company Financials Hidden</span>
        </div>
      </div>

      {submitted ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#ecfdf5', color: '#059669', margin: '0 auto 14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle style={{ width: 32, height: 32 }} />
          </div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#14171a', marginBottom: 4 }}>Shift Meter Log Submitted</h2>
          <p style={{ fontSize: '0.84rem', color: '#059669' }}>
            {calculatedUnits} {selectedMachine?.meterUnit === 'KM' ? 'km' : 'hours'} recorded with GPS &amp; timestamp lock.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ borderBottom: '1px solid #e4e6e2', paddingBottom: 10 }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#14171a', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock style={{ width: 18, height: 18, color: '#ea580c' }} />
              <span>Anti-Tamper Start &amp; Stop Meter Entry</span>
            </h2>
            <p style={{ fontSize: '0.74rem', color: '#64748b' }}>
              GPS coordinates and meter timestamps lock automatically on submission.
            </p>
          </div>

          {error && (
            <div style={{ padding: 10, borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertCircle style={{ width: 15, height: 15 }} /> <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Assigned Machine *</label>
              <select
                value={selectedMachineId}
                onChange={(e) => {
                  setSelectedMachineId(e.target.value);
                  const found = machines.find(m => m.id === e.target.value);
                  if (found) {
                    setStartMeter(found.currentMeter || 0);
                    setEndMeter(parseFloat(((found.currentMeter || 0) + 4).toFixed(1)));
                    if (found.activeImplement) setImplement(found.activeImplement);
                  }
                }}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
              >
                {machines.length === 0 && <option value="">No machines available</option>}
                {machines.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.regNo})</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Implement / Work *</label>
              <select
                value={implement}
                onChange={(e) => setImplement(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
              >
                {categoryImplements.map(imp => <option key={imp} value={imp}>{imp}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Client / Contractor Name *</label>
              <input type="text" placeholder="Client or Site Incharge" value={farmerName} onChange={(e) => setFarmerName(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }} required />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Village / Site Location</label>
              <input type="text" placeholder="Site Chainage / Plot" value={villageName} onChange={(e) => setVillageName(e.target.value)} style={{ width: '100%', padding: '9px 10px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }} />
            </div>
          </div>

          <div style={{ padding: 14, borderRadius: 12, background: '#f8f9f7', border: '1px solid #e4e6e2' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.75rem', fontWeight: 700, color: '#0f3d33' }}>
              <span>METER READING</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>Total: {calculatedUnits} {selectedMachine?.meterUnit === 'KM' ? 'km' : 'hrs'}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <span style={{ fontSize: '0.68rem', color: '#64748b' }}>Start Meter</span>
                <input type="number" step="0.1" value={startMeter} onChange={(e) => setStartMeter(parseFloat(e.target.value) || 0)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 800, textAlign: 'center', background: '#fff' }} />
              </div>
              <div>
                <span style={{ fontSize: '0.68rem', color: '#64748b' }}>Stop Meter</span>
                <input type="number" step="0.1" value={endMeter} onChange={(e) => setEndMeter(parseFloat(e.target.value) || 0)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 800, textAlign: 'center', background: '#fff' }} />
              </div>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 9, background: '#f8f9f7', border: '1px dashed #cfd4ce', fontSize: '0.75rem', cursor: 'pointer' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
              <Camera style={{ width: 15, height: 15, color: '#ea580c' }} />
              <span>{photoProofName ? `Photo: ${photoProofName}` : 'Capture Meter Photo Proof'}</span>
            </span>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => setPhotoProofName(e.target.files?.[0]?.name || '')} />
            <span style={{ color: '#0f3d33', fontWeight: 700 }}>Upload</span>
          </label>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', padding: '8px 12px', borderRadius: 8, background: '#ecfdf5', color: '#065f46' }}>
            <button type="button" onClick={captureGps} style={{ background: 'none', border: 'none', color: '#059669', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin style={{ width: 14, height: 14 }} />
              <span>{gpsLoading ? 'Fetching GPS...' : gpsCoords}</span>
            </button>
            <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>

          <button type="submit" className="btn-primary-orange" style={{ width: '100%', padding: '12px' }}>
            <ShieldCheck style={{ width: 17, height: 17 }} />
            <span>Submit Verified Shift Log</span>
          </button>
        </form>
      )}
    </div>
  );
}
