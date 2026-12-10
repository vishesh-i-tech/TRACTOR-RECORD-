'use client';

import React, { useState } from 'react';
import {
  HardHat,
  Plus,
  CheckCircle2,
  Clock,
  Wallet
} from 'lucide-react';

export default function OperatorsView({
  drivers = [],
  driverLogs = [],
  machines = [],
  onAddDriver,
  onDriverAction
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [specialty, setSpecialty] = useState('JCB / Excavator Operator');
  const [assignedMachine, setAssignedMachine] = useState(machines[0]?.name || 'Unassigned');
  const [dailyBhatta, setDailyBhatta] = useState(500);
  const [overtimeRate, setOvertimeRate] = useState(90);

  const [actionModal, setActionModal] = useState(null); // { driver, type }
  const [actionAmount, setActionAmount] = useState(500);
  const [actionHours, setActionHours] = useState(2);
  const [actionNote, setActionNote] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (onAddDriver) {
      onAddDriver({
        id: `drv-${Date.now()}`,
        name: name.trim(),
        phone: phone.trim(),
        licenseNo: licenseNo.trim().toUpperCase(),
        machineSpecialty: specialty,
        assignedMachine,
        dailyBhatta: parseFloat(dailyBhatta) || 400,
        overtimeRate: parseFloat(overtimeRate) || 75,
        shiftStatus: 'Active',
        bhattaBalance: 0,
        advanceTaken: 0,
        daysWorked: 0
      });
    }
    setName('');
    setPhone('');
    setLicenseNo('');
    setShowAdd(false);
  };

  const submitDriverAction = (e) => {
    e.preventDefault();
    if (!actionModal || !onDriverAction) return;
    onDriverAction({
      driverId: actionModal.driver.id,
      type: actionModal.type,
      hoursWorked: parseFloat(actionHours) || 0,
      amount: parseFloat(actionAmount) || 0,
      note: actionNote.trim()
    });
    setActionModal(null);
    setActionNote('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="page-title-bar" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="page-heading">Operators, Attendance &amp; Bhatta Ledger</h2>
          <p className="page-subheading">
            Track JCB/Excavator/Tipper/Tractor operators, daily allowance (bhatta), advances &amp; payouts
          </p>
        </div>
        <button type="button" onClick={() => setShowAdd(!showAdd)} className="btn-primary-orange">
          <Plus style={{ width: 15, height: 15 }} />
          <span>{showAdd ? 'Close' : 'Register Operator'}</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#14171a' }}>New Operator / Driver Profile</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
            <input type="text" placeholder="Operator Name *" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }} required />
            <input type="tel" placeholder="Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }} />
            <input type="text" placeholder="License No (HMV/LMV)" value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7', textTransform: 'uppercase' }} />
            <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }}>
              <option value="JCB / Excavator Operator">JCB / Excavator Operator</option>
              <option value="Heavy Tipper & Crane Driver">Heavy Tipper &amp; Crane Driver</option>
              <option value="Tractor & Harvester Operator">Tractor &amp; Harvester Operator</option>
              <option value="Road Roller & Grader Operator">Road Roller &amp; Grader Operator</option>
            </select>
            <select value={assignedMachine} onChange={(e) => setAssignedMachine(e.target.value)} style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }}>
              <option value="Unassigned">Unassigned</option>
              {machines.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
            </select>
            <input type="number" placeholder="Daily Bhatta (₹)" value={dailyBhatta} onChange={(e) => setDailyBhatta(e.target.value)} style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }} />
            <input type="number" placeholder="OT / Hr (₹)" value={overtimeRate} onChange={(e) => setOvertimeRate(e.target.value)} style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }} />
          </div>
          <div>
            <button type="submit" className="btn-primary-forest">Save Operator</button>
          </div>
        </form>
      )}

      {/* Operators Grid */}
      {drivers.length === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
          <HardHat style={{ width: 40, height: 40, margin: '0 auto 10px', color: '#94a3b8' }} />
          <div style={{ fontWeight: 700, color: '#14171a' }}>No Operators Registered Yet</div>
          <p style={{ fontSize: '0.78rem', marginTop: 4 }}>Register your JCB, Excavator, Truck, and Tractor operators to track daily bhatta and advances.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 14 }}>
          {drivers.map(d => {
            const netPayable = (d.bhattaBalance || 0) - (d.advanceTaken || 0);
            return (
              <div key={d.id} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', color: '#14171a' }}>{d.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{d.machineSpecialty || 'Operator'} • {d.phone || 'No Phone'}</div>
                    {d.licenseNo && <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: '#475569' }}>DL: {d.licenseNo}</div>}
                  </div>
                  <span className="badge-soft-green" style={{ padding: '3px 8px', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700 }}>
                    {d.shiftStatus || 'Active'}
                  </span>
                </div>

                <div style={{ fontSize: '0.74rem', color: '#334155', background: '#f8f9f7', padding: '7px 10px', borderRadius: 8, border: '1px solid #e4e6e2' }}>
                  Machine: <strong>{d.assignedMachine || 'Unassigned'}</strong> • Bhatta: ₹{d.dailyBhatta || 400}/day
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, textAlign: 'center' }}>
                  <div style={{ padding: 8, borderRadius: 8, background: '#f8f9f7' }}>
                    <div style={{ fontSize: '0.66rem', color: '#64748b' }}>Days</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800 }}>{d.daysWorked || 0}</div>
                  </div>
                  <div style={{ padding: 8, borderRadius: 8, background: '#ecfdf5' }}>
                    <div style={{ fontSize: '0.66rem', color: '#059669' }}>Earned</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#059669' }}>₹{(d.bhattaBalance || 0).toLocaleString('en-IN')}</div>
                  </div>
                  <div style={{ padding: 8, borderRadius: 8, background: '#fef2f2' }}>
                    <div style={{ fontSize: '0.66rem', color: '#dc2626' }}>Advance</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#dc2626' }}>₹{(d.advanceTaken || 0).toLocaleString('en-IN')}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid #e4e6e2' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 700 }}>
                    Net Payable: <strong style={{ fontFamily: 'var(--font-mono)', color: '#0f3d33' }}>₹{netPayable.toLocaleString('en-IN')}</strong>
                  </span>
                  <div style={{ display: 'flex', gap: 5 }}>
                    <button
                      type="button"
                      onClick={() => onDriverAction({ driverId: d.id, type: 'Attendance + Bhatta', amount: d.dailyBhatta || 400, note: 'Daily shift attendance' })}
                      className="btn-primary-forest"
                      style={{ padding: '4px 8px', fontSize: '0.7rem' }}
                    >
                      <CheckCircle2 style={{ width: 11, height: 11 }} /> Present
                    </button>
                    <button
                      type="button"
                      onClick={() => { setActionModal({ driver: d, type: 'Overtime' }); setActionAmount((d.overtimeRate || 75) * 2); setActionHours(2); }}
                      className="btn-outline-clean"
                      style={{ padding: '4px 8px', fontSize: '0.7rem' }}
                    >
                      <Clock style={{ width: 11, height: 11 }} /> OT
                    </button>
                    <button
                      type="button"
                      onClick={() => { setActionModal({ driver: d, type: 'Advance Given' }); setActionAmount(500); }}
                      className="btn-outline-clean"
                      style={{ padding: '4px 8px', fontSize: '0.7rem' }}
                    >
                      <Wallet style={{ width: 11, height: 11 }} /> Adv
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Driver Activity Ledger */}
      <div className="dark-header-table-wrap">
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #e4e6e2', fontWeight: 800, fontSize: '0.9rem' }}>
          Attendance, Bhatta &amp; Advance History
        </div>
        <div className="data-table-scroll">
          <table className="ops-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Operator</th>
                <th>Entry Type</th>
                <th>Note</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {driverLogs.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 24, color: '#64748b' }}>No attendance or advance logs recorded yet.</td></tr>
              ) : (
                driverLogs.map(l => (
                  <tr key={l.id}>
                    <td>{l.date}</td>
                    <td style={{ fontWeight: 700 }}>{l.driverName}</td>
                    <td>{l.type}{l.hoursWorked > 0 ? ` (${l.hoursWorked}h)` : ''}</td>
                    <td>{l.note || '-'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: l.type === 'Advance Given' ? '#dc2626' : '#059669' }}>
                      ₹{Number(l.amount || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Modal for OT / Advance / Settlement */}
      {actionModal && (
        <div className="app-modal-overlay" onClick={() => setActionModal(null)}>
          <div className="app-modal-sheet" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-sheet-header">
              <div className="modal-sheet-title">{actionModal.type} — {actionModal.driver.name}</div>
            </div>
            <form onSubmit={submitDriverAction} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {actionModal.type === 'Overtime' && (
                <div>
                  <label style={{ fontSize: '0.74rem', fontWeight: 600 }}>Overtime Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    value={actionHours}
                    onChange={(e) => {
                      const hrs = parseFloat(e.target.value) || 0;
                      setActionHours(hrs);
                      setActionAmount(Math.round(hrs * (actionModal.driver.overtimeRate || 75)));
                    }}
                    style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #cfd4ce' }}
                  />
                </div>
              )}
              <div>
                <label style={{ fontSize: '0.74rem', fontWeight: 600 }}>Amount (₹)</label>
                <input type="number" value={actionAmount} onChange={(e) => setActionAmount(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)' }} required />
              </div>
              <div>
                <label style={{ fontSize: '0.74rem', fontWeight: 600 }}>Note</label>
                <input type="text" placeholder="Site / reason" value={actionNote} onChange={(e) => setActionNote(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #cfd4ce' }} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setActionModal(null)} className="btn-outline-clean" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn-primary-forest" style={{ flex: 1 }}>Confirm</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
