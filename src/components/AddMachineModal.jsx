'use client';

import React, { useState } from 'react';
import {
  X,
  Truck,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileText,
  UserCheck,
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { MACHINE_CATEGORIES, IMPLEMENTS_BY_CATEGORY } from '../data/catalog';

export default function AddMachineModal({ isOpen, onClose, onSaveMachine, machines = [], drivers = [], onAddDriver }) {
  const { language } = useLanguage();

  const [category, setCategory] = useState('Backhoe Loader (JCB)');
  const [name, setName] = useState('');
  const [regNo, setRegNo] = useState('');
  const [hp, setHp] = useState('76 HP');
  const [meterUnit, setMeterUnit] = useState('Hours');
  const [currentMeter, setCurrentMeter] = useState(0);
  const [fuelCapacity, setFuelCapacity] = useState(120);
  const [fuelLevel, setFuelLevel] = useState(60);
  const [activeImplement, setActiveImplement] = useState('Backhoe Trenching Bucket');
  const [assignedDriver, setAssignedDriver] = useState(drivers[0]?.name || 'Self / Owner Operated');
  const [serviceInterval, setServiceInterval] = useState(500);
  const [serviceHoursLeft, setServiceHoursLeft] = useState(500);
  const [hourlyBurnRate, setHourlyBurnRate] = useState(6.8);
  const [hourlyRate, setHourlyRate] = useState(1250);
  const [purchaseCost, setPurchaseCost] = useState(3200000);
  const [insuranceExpiry, setInsuranceExpiry] = useState('2027-11-20');
  const [rcExpiry, setRcExpiry] = useState('2032-05-15');
  const [pucExpiry, setPucExpiry] = useState('2027-04-10');
  const [fitnessExpiry, setFitnessExpiry] = useState('2028-08-30');
  const [permitExpiry, setPermitExpiry] = useState('2028-08-30');

  const [isAddingDriver, setIsAddingDriver] = useState(false);
  const [newDriverName, setNewDriverName] = useState('');
  const [newDriverPhone, setNewDriverPhone] = useState('');
  const [driverError, setDriverError] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const activeCategoryObj = MACHINE_CATEGORIES.find(c => c.id === category) || MACHINE_CATEGORIES[0];
  const categoryImplements = IMPLEMENTS_BY_CATEGORY[category] || IMPLEMENTS_BY_CATEGORY['Tractor'];

  const handleSelectCategory = (catId) => {
    const meta = MACHINE_CATEGORIES.find(c => c.id === catId);
    if (!meta) return;
    setCategory(catId);
    setHp(meta.defaultHp);
    setMeterUnit(meta.meterUnit);
    setFuelCapacity(meta.defaultFuelCap);
    setFuelLevel(Math.round(meta.defaultFuelCap * 0.6));
    setHourlyBurnRate(meta.defaultBurnRate);
    setHourlyRate(meta.defaultHourlyRate);
    setServiceInterval(meta.defaultServiceInterval);
    setServiceHoursLeft(meta.defaultServiceInterval);
    const impls = IMPLEMENTS_BY_CATEGORY[catId] || [];
    if (impls.length > 0) setActiveImplement(impls[0]);
  };

  const applyPreset = (preset) => {
    setName(preset.name);
    setHp(preset.hp);
    setFuelCapacity(preset.fuelCapacity);
    setFuelLevel(Math.round(preset.fuelCapacity * 0.65));
    setHourlyBurnRate(preset.burnRate);
    setHourlyRate(preset.hourlyRate);
    setActiveImplement(preset.defaultImplement);
  };

  const handleQuickAddDriver = (e) => {
    if (e) e.preventDefault();
    setDriverError('');
    if (!newDriverName.trim()) {
      setDriverError(language === 'hi' ? 'कृपया ऑपरेटर का नाम दर्ज करें' : 'Please enter operator name');
      return;
    }

    const created = {
      id: `drv-${Date.now()}`,
      name: newDriverName.trim(),
      phone: newDriverPhone.trim() || '',
      machineSpecialty: category,
      assignedMachine: name.trim() || 'Unassigned',
      dailyBhatta: category === 'Tractor' ? 350 : 500,
      overtimeRate: category === 'Tractor' ? 65 : 90,
      shiftStatus: 'Active',
      bhattaBalance: 0,
      advanceTaken: 0,
      daysWorked: 0
    };

    if (onAddDriver) onAddDriver(created);
    setAssignedDriver(created.name);
    setIsAddingDriver(false);
    setNewDriverName('');
    setNewDriverPhone('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError(language === 'hi' ? 'कृपया मशीन का नाम दर्ज करें' : 'Please enter machine model / name');
      return;
    }
    if (!regNo.trim()) {
      setError(language === 'hi' ? 'कृपया वाहन पंजीकरण नंबर दर्ज करें' : 'Please enter registration / chassis number');
      return;
    }
    const normalizedReg = regNo.trim().toUpperCase();
    if (machines.some(m => (m.regNo || '').toUpperCase() === normalizedReg)) {
      setError(language === 'hi' ? `पंजीकरण नंबर ${normalizedReg} पहले से मौजूद है` : `Equipment with Reg No ${normalizedReg} is already registered.`);
      return;
    }

    setLoading(true);
    const newMachine = {
      id: `m-${Date.now()}`,
      name: name.trim(),
      category,
      regNo: regNo.trim().toUpperCase(),
      hp: hp.trim(),
      meterUnit,
      assignedDriver: assignedDriver || 'Self / Owner Operated',
      currentMeter: parseFloat(currentMeter) || 0,
      fuelCapacity: parseFloat(fuelCapacity) || 0,
      fuelLevel: parseFloat(fuelLevel) || 0,
      activeImplement: activeImplement || 'None',
      status: 'Active',
      serviceHoursLeft: parseFloat(serviceHoursLeft) || 250,
      serviceInterval: parseFloat(serviceInterval) || 250,
      dailyHours: 0,
      hourlyBurnRate: parseFloat(hourlyBurnRate) || 0,
      expectedBurnRate: parseFloat(hourlyBurnRate) || 0,
      hourlyRate: parseFloat(hourlyRate) || 900,
      purchaseCost: parseFloat(purchaseCost) || 0,
      rcExpiry,
      insuranceExpiry,
      pucExpiry,
      fitnessExpiry,
      permitExpiry
    };

    onSaveMachine(newMachine);
    setSuccessMsg(language === 'hi' ? 'मशीन फ्लीट में जोड़ी गई!' : 'Machinery registered to fleet!');

    setTimeout(() => {
      setLoading(false);
      setSuccessMsg('');
      setName('');
      setRegNo('');
      onClose();
    }, 450);
  };

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div
        className="app-modal-sheet"
        style={{ maxWidth: 640 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: '#fff3ec', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Truck style={{ width: 22, height: 22 }} />
            </div>
            <div>
              <div className="modal-sheet-title">
                {language === 'hi' ? 'नई मशीनरी / वाहन दर्ज करें' : 'Register Heavy Equipment or Vehicle'}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {language === 'hi' ? 'ट्रैक्टर, जेसीबी, एक्सकेवेटर, टिपर, रोलर, क्रेन या हार्वेस्टर' : 'Tractor, JCB Backhoe, Excavator, Tipper Truck, Roller, Crane or Harvester'}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn">
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>

        {/* 8 Machinery Categories */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
            {language === 'hi' ? 'मशीन श्रेणी चुनें' : '1. Equipment Class'}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {MACHINE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`category-pill-btn ${category === cat.id ? 'active' : ''}`}
                style={{ padding: '5px 11px', fontSize: '0.74rem' }}
              >
                {language === 'hi' ? cat.labelHi : cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Popular Model Presets */}
        <div style={{ marginBottom: 14, padding: 10, borderRadius: 12, background: '#f8f9f7', border: '1px solid #e4e6e2' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0f3d33', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
            <Sparkles style={{ width: 13, height: 13, color: '#ea580c' }} />
            <span>{language === 'hi' ? 'मॉडल प्रीसेट से ऑटो-फिल करें:' : 'Quick-Fill Popular Models:'}</span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {activeCategoryObj.presets.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => applyPreset(p)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 8,
                  border: name === p.name ? '1.5px solid #0f3d33' : '1px solid #cfd4ce',
                  background: name === p.name ? '#e8f2ef' : '#ffffff',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: '#14171a',
                  cursor: 'pointer'
                }}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                {language === 'hi' ? 'मशीन / मॉडल का नाम *' : 'Machine / Model Name *'}
              </label>
              <input
                type="text"
                placeholder="e.g. JCB 3DX Super / Tata Prima"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', padding: '9px 11px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.84rem', outline: 'none' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                {language === 'hi' ? 'पंजीकरण / आरसी नंबर *' : 'Reg. No / Asset Code *'}
              </label>
              <input
                type="text"
                placeholder="MP-04-JK-9912"
                value={regNo}
                onChange={(e) => setRegNo(e.target.value)}
                style={{ width: '100%', padding: '9px 11px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.84rem', textTransform: 'uppercase', outline: 'none' }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Engine / Class</label>
              <input
                type="text"
                value={hp}
                onChange={(e) => setHp(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Meter Type</label>
              <select
                value={meterUnit}
                onChange={(e) => setMeterUnit(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem' }}
              >
                <option value="Hours">Hours (Hr-Meter)</option>
                <option value="KM">KM (Odometer)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>
                Current ({meterUnit})
              </label>
              <input
                type="number"
                step="0.1"
                value={currentMeter}
                onChange={(e) => setCurrentMeter(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>
                Rate (₹/{meterUnit === 'KM' ? 'Trip' : 'Hr'})
              </label>
              <input
                type="number"
                step="50"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Tank Cap (L)</label>
              <input
                type="number"
                value={fuelCapacity}
                onChange={(e) => setFuelCapacity(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>
                Benchmark ({activeCategoryObj.fuelUnit})
              </label>
              <input
                type="number"
                step="0.1"
                value={hourlyBurnRate}
                onChange={(e) => setHourlyBurnRate(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>
                Service Interval
              </label>
              <input
                type="number"
                value={serviceInterval}
                onChange={(e) => {
                  setServiceInterval(e.target.value);
                  setServiceHoursLeft(e.target.value);
                }}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>
                Asset Value (₹)
              </label>
              <input
                type="number"
                step="50000"
                value={purchaseCost}
                onChange={(e) => setPurchaseCost(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>Default Implement / Attachment</label>
              <select
                value={activeImplement}
                onChange={(e) => setActiveImplement(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
              >
                {categoryImplements.map((imp) => (
                  <option key={imp} value={imp}>{imp}</option>
                ))}
                <option value="Custom Attachment">Custom Attachment</option>
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155' }}>Assigned Operator</label>
                <button
                  type="button"
                  onClick={() => setIsAddingDriver(!isAddingDriver)}
                  style={{ background: '#e8f2ef', border: 'none', color: '#0f3d33', borderRadius: 6, padding: '2px 7px', fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  {isAddingDriver ? 'Cancel' : '+ Add Operator'}
                </button>
              </div>
              <select
                value={assignedDriver}
                onChange={(e) => setAssignedDriver(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
              >
                <option value="Self / Owner Operated">Self / Owner Operated</option>
                {drivers.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {isAddingDriver && (
            <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px dashed #0f3d33' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0f3d33', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                <UserCheck style={{ width: 13, height: 13 }} /> Quick Register Operator
              </div>
              {driverError && <div style={{ fontSize: '0.7rem', color: '#dc2626', marginBottom: 5 }}>{driverError}</div>}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
                <input
                  type="text"
                  placeholder="Operator Name"
                  value={newDriverName}
                  onChange={(e) => setNewDriverName(e.target.value)}
                  style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#ffffff' }}
                />
                <input
                  type="tel"
                  placeholder="Mobile"
                  value={newDriverPhone}
                  onChange={(e) => setNewDriverPhone(e.target.value)}
                  style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#ffffff' }}
                />
                <button type="button" onClick={handleQuickAddDriver} className="btn-primary-forest" style={{ padding: '7px 12px', fontSize: '0.75rem' }}>
                  Save
                </button>
              </div>
            </div>
          )}

          {/* Document Vault Expiries */}
          <div style={{ padding: 12, borderRadius: 12, background: '#f8f9f7', border: '1px solid #e4e6e2' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
              <FileText style={{ width: 13, height: 13, color: '#ea580c' }} />
              <span>Compliance Document Vault Expiries</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              <div>
                <label style={{ fontSize: '0.68rem', color: '#64748b', display: 'block', marginBottom: 2 }}>Insurance</label>
                <input type="date" value={insuranceExpiry} onChange={(e) => setInsuranceExpiry(e.target.value)} style={{ width: '100%', padding: '6px', borderRadius: 7, border: '1px solid #cfd4ce', fontSize: '0.74rem' }} />
              </div>
              <div>
                <label style={{ fontSize: '0.68rem', color: '#64748b', display: 'block', marginBottom: 2 }}>RC Valid Upto</label>
                <input type="date" value={rcExpiry} onChange={(e) => setRcExpiry(e.target.value)} style={{ width: '100%', padding: '6px', borderRadius: 7, border: '1px solid #cfd4ce', fontSize: '0.74rem' }} />
              </div>
              <div>
                <label style={{ fontSize: '0.68rem', color: '#64748b', display: 'block', marginBottom: 2 }}>PUC Expiry</label>
                <input type="date" value={pucExpiry} onChange={(e) => setPucExpiry(e.target.value)} style={{ width: '100%', padding: '6px', borderRadius: 7, border: '1px solid #cfd4ce', fontSize: '0.74rem' }} />
              </div>
              <div>
                <label style={{ fontSize: '0.68rem', color: '#64748b', display: 'block', marginBottom: 2 }}>Fitness / Permit</label>
                <input type="date" value={fitnessExpiry} onChange={(e) => { setFitnessExpiry(e.target.value); setPermitExpiry(e.target.value); }} style={{ width: '100%', padding: '6px', borderRadius: 7, border: '1px solid #cfd4ce', fontSize: '0.74rem' }} />
              </div>
            </div>
          </div>

          {error && (
            <div style={{ padding: 10, borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', fontSize: '0.78rem', color: '#dc2626', display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertCircle style={{ width: 15, height: 15 }} /> <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div style={{ padding: 10, borderRadius: 10, background: '#ecfdf5', border: '1px solid #a7f3d0', fontSize: '0.78rem', color: '#059669', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 style={{ width: 15, height: 15 }} /> <span>{successMsg}</span>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary-orange" style={{ width: '100%', padding: '12px' }}>
            <Plus style={{ width: 16, height: 16 }} />
            <span>{loading ? 'Saving...' : (language === 'hi' ? 'मशीन फ्लीट में जोड़ें' : 'Add Equipment to Fleet')}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
