'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle,
  PlusCircle,
  UserPlus,
  Truck,
  MapPin,
  Settings,
  Plus,
  AlertTriangle
} from 'lucide-react';
import { saveSqliteRates, fetchSqliteRates } from '../lib/dbService';
import { BILLING_UNITS, IMPLEMENTS_BY_CATEGORY, ALL_IMPLEMENTS, getUnitSuffix } from '../data/catalog';

export default function AddJobModal({
  isOpen,
  onClose,
  machines = [],
  customers = [],
  drivers = [],
  prefillData = null,
  onSaveJob,
  onAddCustomer,
  onAddMachine,
  onAddDriver
}) {
  const [defaultRates, setDefaultRates] = useState({
    'Per Hour': 1100,
    'Per Acre': 1400,
    'Per Bigha': 950,
    'Per Trip': 850,
    'Per Cu.M / Brass': 420,
    'Per Ton': 320,
    'Per KM': 48,
    'Per Shift': 8500,
    'Flat Rate': 3500
  });

  const [isRateSettingsOpen, setIsRateSettingsOpen] = useState(false);
  const [tempDefaultRates, setTempDefaultRates] = useState({ ...defaultRates });

  const [customerId, setCustomerId] = useState(customers[0]?.id || '');
  const [machineId, setMachineId] = useState(machines[0]?.id || '');
  const [driverName, setDriverName] = useState(drivers[0]?.name || 'Self / Owner Operated');
  const [implement, setImplement] = useState('Rotavator (Shaktiman 7ft)');
  const [billingType, setBillingType] = useState('Per Hour');
  const [rate, setRate] = useState(1100);
  const [units, setUnits] = useState(4.0);
  const [advancePaid, setAdvancePaid] = useState(0);
  const [isPaidFull, setIsPaidFull] = useState(false);
  const [startMeter, setStartMeter] = useState(0);
  const [endMeter, setEndMeter] = useState(4.0);
  const [fieldLocation, setFieldLocation] = useState('');
  const [challanNo, setChallanNo] = useState('');
  const [gpsCoords, setGpsCoords] = useState('22.7533° N, 78.3582° E');
  const [gpsLoading, setGpsLoading] = useState(false);

  // Quick Add states
  const [isAddingNewCustomer, setIsAddingNewCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerVillage, setNewCustomerVillage] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerType, setNewCustomerType] = useState('Farmer');
  const [quickAddError, setQuickAddError] = useState('');

  const [isAddingNewMachine, setIsAddingNewMachine] = useState(false);
  const [newMachineName, setNewMachineName] = useState('');
  const [newMachineRegNo, setNewMachineRegNo] = useState('');
  const [newMachineCat, setNewMachineCat] = useState('Backhoe Loader (JCB)');
  const [newMachineMeter, setNewMachineMeter] = useState(0);
  const [machineError, setMachineError] = useState('');

  const [isAddingNewDriver, setIsAddingNewDriver] = useState(false);
  const [newDriverName, setNewDriverName] = useState('');
  const [newDriverPhone, setNewDriverPhone] = useState('');
  const [driverError, setDriverError] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('tr_standard_rates');
      if (saved) {
        const parsed = JSON.parse(saved);
        setDefaultRates(prev => ({ ...prev, ...parsed }));
        setTempDefaultRates(prev => ({ ...prev, ...parsed }));
      } else {
        fetchSqliteRates().then((res) => {
          if (res) {
            setDefaultRates(prev => ({ ...prev, ...res }));
            setTempDefaultRates(prev => ({ ...prev, ...res }));
          }
        });
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (machines.length > 0 && (!machineId || !machines.some(m => m.id === machineId))) {
      const first = machines[0];
      setMachineId(first.id);
      const cur = parseFloat(first.currentMeter) || 0;
      setStartMeter(cur);
      setEndMeter(parseFloat((cur + units).toFixed(1)));
      if (first.activeImplement) setImplement(first.activeImplement);
      if (first.hourlyRate) setRate(first.hourlyRate);
      if (first.assignedDriver) setDriverName(first.assignedDriver);
    }
    if (customers.length > 0 && (!customerId || !customers.some(c => c.id === customerId))) {
      setCustomerId(customers[0].id);
    }
  }, [machines, customers]);

  useEffect(() => {
    if (prefillData && isOpen) {
      if (prefillData.customerId) setCustomerId(prefillData.customerId);
      if (prefillData.machineId) {
        setMachineId(prefillData.machineId);
        const found = machines.find(m => m.id === prefillData.machineId);
        if (found) {
          const cur = parseFloat(found.currentMeter) || 0;
          setStartMeter(cur);
          setEndMeter(parseFloat((cur + (prefillData.units || 4)).toFixed(1)));
        }
      }
      if (prefillData.implement) setImplement(prefillData.implement);
      if (prefillData.billingType) setBillingType(prefillData.billingType);
      if (prefillData.units) setUnits(prefillData.units);
      if (prefillData.rate) setRate(prefillData.rate);
      if (prefillData.fieldLocation) setFieldLocation(prefillData.fieldLocation);
      if (prefillData.driver) setDriverName(prefillData.driver);
    }
  }, [prefillData, isOpen]);

  if (!isOpen) return null;

  const selectedCustomer = customers.find(c => c.id === customerId) || customers[0] || {
    id: 'c-temp',
    name: 'Walk-in Client',
    village: '',
    balance: 0,
    creditLimit: 50000,
    trustScore: 85
  };
  const selectedMachine = machines.find(m => m.id === machineId) || machines[0];
  const categoryImplements = selectedMachine?.category
    ? (IMPLEMENTS_BY_CATEGORY[selectedMachine.category] || ALL_IMPLEMENTS)
    : ALL_IMPLEMENTS;

  const totalAmount = billingType === 'Flat Rate' ? Math.round(rate) : Math.round(rate * units);
  const netDueAfterJob = isPaidFull ? 0 : Math.max(0, totalAmount - (parseFloat(advancePaid) || 0));
  const projectedBalance = (selectedCustomer.balance || 0) + netDueAfterJob;
  const exceedsCreditLimit = selectedCustomer.creditLimit > 0 && projectedBalance > selectedCustomer.creditLimit;
  const isLowTrust = (selectedCustomer.trustScore ?? 100) < 70;
  const unitSuffix = getUnitSuffix(billingType);

  const captureLiveGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lon = pos.coords.longitude.toFixed(4);
        setGpsCoords(`${lat}° N, ${lon}° E (Live GPS)`);
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
      },
      { timeout: 5000 }
    );
  };

  const handleMachineChange = (newId) => {
    if (newId === '__add_new_machine__') {
      setIsAddingNewMachine(true);
      return;
    }
    setMachineId(newId);
    const found = machines.find(m => m.id === newId);
    if (found) {
      const cur = parseFloat(found.currentMeter) || 0;
      setStartMeter(cur);
      setEndMeter(parseFloat((cur + units).toFixed(1)));
      if (found.activeImplement) setImplement(found.activeImplement);
      if (found.assignedDriver) setDriverName(found.assignedDriver);
      if (billingType === 'Per Hour' && found.hourlyRate) setRate(found.hourlyRate);
    }
  };

  const handleUnitChange = (val) => {
    const u = parseFloat(val) || 0;
    setUnits(u);
    if (billingType === 'Per Hour' || billingType === 'Per KM') {
      setEndMeter(parseFloat((startMeter + u).toFixed(1)));
    }
  };

  const handleBillingTypeChange = (type) => {
    setBillingType(type);
    if (type === 'Per Hour' && selectedMachine?.hourlyRate) {
      setRate(selectedMachine.hourlyRate);
    } else {
      const foundUnit = BILLING_UNITS.find(b => b.id === type);
      setRate(defaultRates[type] || foundUnit?.defaultRate || 1000);
    }
  };

  const handleSaveDefaultRates = () => {
    setDefaultRates(tempDefaultRates);
    setRate(tempDefaultRates[billingType] || rate);
    try {
      localStorage.setItem('tr_standard_rates', JSON.stringify(tempDefaultRates));
      saveSqliteRates(tempDefaultRates);
    } catch (e) {}
    setIsRateSettingsOpen(false);
  };

  const handleQuickAddCustomer = (e) => {
    if (e) e.preventDefault();
    setQuickAddError('');
    if (!newCustomerName.trim()) {
      setQuickAddError('Please enter client or site name');
      return false;
    }
    const created = {
      id: `c-${Date.now()}`,
      name: newCustomerName.trim(),
      customerType: newCustomerType,
      village: newCustomerVillage.trim() || 'Site',
      phone: newCustomerPhone.trim() || '',
      gstin: '',
      trustScore: 85,
      creditLimit: newCustomerType === 'Contractor / Site' ? 250000 : 60000,
      totalBilled: 0,
      totalPaid: 0,
      balance: 0,
      mandiDay: 'Monday',
      barterPaid: 'None',
      lastJobDate: 'Today',
      history: []
    };
    if (onAddCustomer) onAddCustomer(created);
    setCustomerId(created.id);
    setIsAddingNewCustomer(false);
    setNewCustomerName('');
    setNewCustomerVillage('');
    setNewCustomerPhone('');
    return created;
  };

  const handleQuickAddMachine = (e) => {
    if (e) e.preventDefault();
    setMachineError('');
    if (!newMachineName.trim()) {
      setMachineError('Please enter machine / vehicle name');
      return false;
    }
    const isTruck = newMachineCat === 'Dump Truck / Tipper';
    const createdM = {
      id: `m-${Date.now()}`,
      name: newMachineName.trim(),
      category: newMachineCat,
      regNo: (newMachineRegNo.trim() || 'MP-04-NEW').toUpperCase(),
      hp: isTruck ? '250 HP' : newMachineCat === 'Excavator (Poclain)' ? '133 HP' : '76 HP',
      meterUnit: isTruck ? 'KM' : 'Hours',
      assignedDriver: driverName || 'Self / Owner Operated',
      currentMeter: parseFloat(newMachineMeter) || 0,
      fuelCapacity: isTruck ? 280 : 120,
      fuelLevel: 60,
      activeImplement: implement || 'None',
      status: 'Active',
      serviceHoursLeft: isTruck ? 10000 : 500,
      serviceInterval: isTruck ? 10000 : 500,
      dailyHours: 0,
      hourlyBurnRate: isTruck ? 3.2 : 6.8,
      expectedBurnRate: isTruck ? 3.2 : 6.8,
      hourlyRate: rate || 1200,
      rcExpiry: '2031-01-01',
      insuranceExpiry: '2027-01-01',
      pucExpiry: '2027-01-01',
      fitnessExpiry: '2028-01-01',
      permitExpiry: '2028-01-01'
    };
    if (onAddMachine) onAddMachine(createdM);
    setMachineId(createdM.id);
    setStartMeter(createdM.currentMeter);
    setEndMeter(createdM.currentMeter + units);
    setIsAddingNewMachine(false);
    setNewMachineName('');
    setNewMachineRegNo('');
    setNewMachineMeter(0);
    return createdM;
  };

  const handleQuickAddDriver = (e) => {
    if (e) e.preventDefault();
    setDriverError('');
    if (!newDriverName.trim()) {
      setDriverError('Please enter operator name');
      return false;
    }
    const createdD = {
      id: `drv-${Date.now()}`,
      name: newDriverName.trim(),
      phone: newDriverPhone.trim() || '',
      assignedMachine: selectedMachine?.name || 'Unassigned',
      dailyBhatta: 450,
      overtimeRate: 80,
      shiftStatus: 'Active',
      bhattaBalance: 0,
      advanceTaken: 0,
      daysWorked: 0
    };
    if (onAddDriver) onAddDriver(createdD);
    setDriverName(createdD.name);
    setIsAddingNewDriver(false);
    setNewDriverName('');
    setNewDriverPhone('');
    return createdD;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let effectiveCustomer = selectedCustomer;
    if (isAddingNewCustomer && newCustomerName.trim()) {
      const c = handleQuickAddCustomer();
      if (c) effectiveCustomer = c;
    }
    let effectiveMachine = selectedMachine;
    if (isAddingNewMachine && newMachineName.trim()) {
      const m = handleQuickAddMachine();
      if (m) effectiveMachine = m;
    }

    if (onSaveJob) {
      onSaveJob({
        id: `job-${Date.now()}`,
        bookingId: prefillData?.bookingId || null,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        customer: effectiveCustomer?.name || 'Client',
        customerId: effectiveCustomer?.id || 'c-temp',
        machine: effectiveMachine?.name || 'Machinery',
        machineId: effectiveMachine?.id || 'm-temp',
        driver: driverName || 'Self / Owner Operated',
        implement,
        billingType,
        rate: parseFloat(rate) || 0,
        units: parseFloat(units) || 0,
        advancePaid: isPaidFull ? totalAmount : (parseFloat(advancePaid) || 0),
        totalAmount,
        startMeter: parseFloat(startMeter) || 0,
        endMeter: parseFloat(endMeter) || 0,
        fieldLocation: fieldLocation.trim() || effectiveCustomer?.village || 'Work Site',
        challanNo: challanNo.trim(),
        gpsVerified: true,
        gpsCoords,
        hasPhotoProof: true,
        isPaid: isPaidFull,
        signatureVerified: true
      });
    }
    onClose();
  };

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div className="app-modal-sheet" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: '#fff3ec', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PlusCircle style={{ width: 22, height: 22 }} />
            </div>
            <div>
              <div className="modal-sheet-title">Record Site / Field Operation</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Multi-unit billing for tractors, JCBs, excavators & tippers</div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn">
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>

        {/* Summary Amount Strip */}
        <div style={{ background: '#14171a', color: '#ffffff', borderRadius: 14, padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Invoice Total ({billingType === 'Flat Rate' ? 'Fixed' : `${units} ${unitSuffix} × ₹${rate}`})
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, fontFamily: 'var(--font-mono)', lineHeight: 1.15 }}>
              ₹{totalAmount.toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Net Added to Khata</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: netDueAfterJob === 0 ? '#34d399' : '#fb923c' }}>
              ₹{netDueAfterJob.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Credit Limit Warning */}
        {(exceedsCreditLimit || isLowTrust) && customers.length > 0 && (
          <div style={{ marginBottom: 14, padding: '10px 12px', borderRadius: 10, background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', fontSize: '0.76rem', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <AlertTriangle style={{ width: 16, height: 16, color: '#d97706', flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Credit Risk Guard:</strong> {selectedCustomer.name}&apos;s projected balance (₹{projectedBalance.toLocaleString('en-IN')})
              {exceedsCreditLimit ? ` exceeds credit limit of ₹${selectedCustomer.creditLimit.toLocaleString('en-IN')}.` : ` has low trust score (${selectedCustomer.trustScore}%).`} Consider taking an advance below.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155' }}>Client / Contractor *</label>
                <button
                  type="button"
                  onClick={() => setIsAddingNewCustomer(!isAddingNewCustomer)}
                  style={{ background: '#e8f2ef', border: 'none', color: '#0f3d33', borderRadius: 6, padding: '2px 7px', fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  {isAddingNewCustomer ? 'Cancel' : '+ Add Client'}
                </button>
              </div>
              <select
                value={customerId}
                onChange={(e) => e.target.value === '__add_new__' ? setIsAddingNewCustomer(true) : setCustomerId(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
              >
                {customers.length === 0 && <option value="">Walk-in Client</option>}
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.village})</option>
                ))}
                <option value="__add_new__">+ Add New Client / Site...</option>
              </select>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155' }}>Machine / Equipment *</label>
                <button
                  type="button"
                  onClick={() => setIsAddingNewMachine(!isAddingNewMachine)}
                  style={{ background: '#fff3ec', border: 'none', color: '#ea580c', borderRadius: 6, padding: '2px 7px', fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  {isAddingNewMachine ? 'Cancel' : '+ Add Machine'}
                </button>
              </div>
              <select
                value={machineId}
                onChange={(e) => handleMachineChange(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.82rem' }}
              >
                {machines.length === 0 && <option value="">No Fleet Saved</option>}
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.regNo})</option>
                ))}
                <option value="__add_new_machine__">+ Register New Equipment...</option>
              </select>
            </div>
          </div>

          {isAddingNewCustomer && (
            <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px dashed #0f3d33' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0f3d33', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                <UserPlus style={{ width: 13, height: 13 }} /> Quick Register Client / Site
              </div>
              {quickAddError && <div style={{ fontSize: '0.7rem', color: '#dc2626', marginBottom: 4 }}>{quickAddError}</div>}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <input type="text" placeholder="Client / Company Name" value={newCustomerName} onChange={(e) => setNewCustomerName(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#fff' }} />
                <select value={newCustomerType} onChange={(e) => setNewCustomerType(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#fff' }}>
                  <option value="Farmer">Farmer</option>
                  <option value="Contractor / Site">Contractor / Site</option>
                </select>
                <input type="text" placeholder="Village or Site" value={newCustomerVillage} onChange={(e) => setNewCustomerVillage(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#fff' }} />
                <input type="tel" placeholder="Mobile" value={newCustomerPhone} onChange={(e) => setNewCustomerPhone(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#fff' }} />
              </div>
              <button type="button" onClick={handleQuickAddCustomer} className="btn-primary-forest" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                Save & Select Client
              </button>
            </div>
          )}

          {isAddingNewMachine && (
            <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px dashed #ea580c' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#ea580c', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                <Truck style={{ width: 13, height: 13 }} /> Quick Register Equipment
              </div>
              {machineError && <div style={{ fontSize: '0.7rem', color: '#dc2626', marginBottom: 4 }}>{machineError}</div>}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                <input type="text" placeholder="Model Name (e.g. JCB 3DX)" value={newMachineName} onChange={(e) => setNewMachineName(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#fff' }} />
                <input type="text" placeholder="Reg No" value={newMachineRegNo} onChange={(e) => setNewMachineRegNo(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#fff' }} />
                <select value={newMachineCat} onChange={(e) => setNewMachineCat(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#fff' }}>
                  <option value="Tractor">Tractor</option>
                  <option value="Backhoe Loader (JCB)">Backhoe Loader (JCB)</option>
                  <option value="Excavator (Poclain)">Excavator (Poclain)</option>
                  <option value="Dump Truck / Tipper">Dump Truck / Tipper</option>
                  <option value="Road Roller / Grader">Road Roller / Grader</option>
                  <option value="Crane / Loader">Crane / Loader</option>
                  <option value="Harvester">Harvester</option>
                </select>
                <input type="number" step="0.1" placeholder="Meter" value={newMachineMeter} onChange={(e) => setNewMachineMeter(e.target.value)} style={{ padding: '7px 9px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#fff' }} />
              </div>
              <button type="button" onClick={handleQuickAddMachine} className="btn-primary-orange" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                Save & Select Equipment
              </button>
            </div>
          )}

          {/* Implement, Billing Metric, Units & Rate */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 0.8fr 0.9fr', gap: 8 }}>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Implement / Work *</label>
              <select
                value={implement}
                onChange={(e) => setImplement(e.target.value)}
                style={{ width: '100%', padding: '9px 8px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.78rem' }}
              >
                {categoryImplements.map(imp => (
                  <option key={imp} value={imp}>{imp}</option>
                ))}
                {!categoryImplements.includes(implement) && <option value={implement}>{implement}</option>}
                <option value="Custom Attachment">Custom Attachment</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Billing Metric</label>
              <select
                value={billingType}
                onChange={(e) => handleBillingTypeChange(e.target.value)}
                style={{ width: '100%', padding: '9px 8px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.78rem' }}
              >
                {BILLING_UNITS.map(u => (
                  <option key={u.id} value={u.id}>{u.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>
                Qty ({unitSuffix})
              </label>
              <input
                type="number"
                step="0.1"
                disabled={billingType === 'Flat Rate'}
                value={units}
                onChange={(e) => handleUnitChange(e.target.value)}
                style={{ width: '100%', padding: '9px 8px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '0.84rem', fontWeight: 700 }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569' }}>Rate (₹)</label>
                <button type="button" onClick={() => setIsRateSettingsOpen(true)} style={{ background: 'none', border: 'none', color: '#0f3d33', fontSize: '0.66rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                  <Settings style={{ width: 10, height: 10 }} /> Card
                </button>
              </div>
              <input
                type="number"
                step="10"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value) || 0)}
                style={{ width: '100%', padding: '9px 8px', borderRadius: 9, background: '#fff', border: '1.5px solid #0f3d33', fontFamily: 'var(--font-mono)', fontSize: '0.84rem', fontWeight: 800 }}
                required
              />
            </div>
          </div>

          {/* Operator, Site & Challan */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 0.8fr', gap: 8 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569' }}>Operator</label>
                <button type="button" onClick={() => setIsAddingNewDriver(!isAddingNewDriver)} style={{ background: 'none', border: 'none', color: '#ea580c', fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer' }}>
                  + New
                </button>
              </div>
              <select
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                style={{ width: '100%', padding: '9px 8px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem' }}
              >
                <option value="Self / Owner Operated">Self / Owner Operated</option>
                {drivers.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Site / Khasra / Chainage</label>
              <input
                type="text"
                placeholder="e.g. NH-45 Km 14 or Plot #42"
                value={fieldLocation}
                onChange={(e) => setFieldLocation(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Challan / Slip #</label>
              <input
                type="text"
                placeholder="CH-4095"
                value={challanNo}
                onChange={(e) => setChallanNo(e.target.value)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}
              />
            </div>
          </div>

          {isAddingNewDriver && (
            <div style={{ padding: 8, borderRadius: 8, background: '#f8f9f7', border: '1px dashed #0f3d33', display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
              <input type="text" placeholder="Operator Name" value={newDriverName} onChange={(e) => setNewDriverName(e.target.value)} style={{ padding: '7px', borderRadius: 7, border: '1px solid #cfd4ce', fontSize: '0.78rem' }} />
              <input type="tel" placeholder="Phone" value={newDriverPhone} onChange={(e) => setNewDriverPhone(e.target.value)} style={{ padding: '7px', borderRadius: 7, border: '1px solid #cfd4ce', fontSize: '0.78rem' }} />
              <button type="button" onClick={handleQuickAddDriver} className="btn-primary-forest" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>Save</button>
              {driverError && <span style={{ color: '#dc2626', fontSize: '0.7rem' }}>{driverError}</span>}
            </div>
          )}

          {/* Meter Readings & Advance Settlement */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Start Meter</label>
              <input
                type="number"
                step="0.1"
                value={startMeter}
                onChange={(e) => {
                  const sm = parseFloat(e.target.value) || 0;
                  setStartMeter(sm);
                  setEndMeter(parseFloat((sm + units).toFixed(1)));
                }}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Stop Meter</label>
              <input
                type="number"
                step="0.1"
                value={endMeter}
                onChange={(e) => {
                  const em = parseFloat(e.target.value) || 0;
                  setEndMeter(em);
                  if ((billingType === 'Per Hour' || billingType === 'Per KM') && em >= startMeter) {
                    setUnits(parseFloat((em - startMeter).toFixed(1)));
                  }
                }}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Advance Paid (₹)</label>
              <input
                type="number"
                disabled={isPaidFull}
                value={isPaidFull ? totalAmount : advancePaid}
                onChange={(e) => setAdvancePaid(parseFloat(e.target.value) || 0)}
                style={{ width: '100%', padding: '9px 10px', borderRadius: 9, background: '#f8f9f7', border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, padding: '8px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2', fontSize: '0.75rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontWeight: 600, color: '#0f3d33' }}>
              <input type="checkbox" checked={isPaidFull} onChange={(e) => setIsPaidFull(e.target.checked)} style={{ accentColor: '#0f3d33' }} />
              <span>Paid in Full (Cash / UPI)</span>
            </label>

            <button
              type="button"
              onClick={captureLiveGps}
              style={{ background: '#ffffff', border: '1px solid #cfd4ce', borderRadius: 999, padding: '4px 10px', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, color: '#059669' }}
            >
              <MapPin style={{ width: 12, height: 12 }} />
              <span>{gpsLoading ? 'Locking GPS...' : gpsCoords}</span>
            </button>
          </div>

          <button type="submit" className="btn-primary-orange" style={{ width: '100%', padding: '12px' }}>
            <CheckCircle style={{ width: 17, height: 17 }} />
            <span>Confirm &amp; Record Operation</span>
          </button>
        </form>
      </div>

      {/* Rate Card Popup */}
      {isRateSettingsOpen && (
        <div className="app-modal-overlay" style={{ zIndex: 1100 }} onClick={() => setIsRateSettingsOpen(false)}>
          <div className="app-modal-sheet" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-sheet-header">
              <div className="modal-sheet-title">Standard Rate Card (₹)</div>
              <button onClick={() => setIsRateSettingsOpen(false)} className="sheet-close-btn"><X style={{ width: 16, height: 16 }} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 360, overflowY: 'auto' }}>
              {Object.keys(tempDefaultRates).map((unitKey) => (
                <div key={unitKey} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{unitKey}</span>
                  <input
                    type="number"
                    value={tempDefaultRates[unitKey] || 0}
                    onChange={(e) => setTempDefaultRates({ ...tempDefaultRates, [unitKey]: parseFloat(e.target.value) || 0 })}
                    style={{ width: 95, padding: '6px 8px', borderRadius: 7, border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)', fontWeight: 700, textAlign: 'right' }}
                  />
                </div>
              ))}
            </div>
            <button type="button" onClick={handleSaveDefaultRates} className="btn-primary-forest" style={{ width: '100%', marginTop: 14, padding: '10px' }}>
              Save Rate Card
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
