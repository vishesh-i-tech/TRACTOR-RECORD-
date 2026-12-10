'use client';

import React, { useState, useEffect } from 'react';
import {
  CalendarClock,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Share2,
  CloudRain,
  ArrowRightCircle
} from 'lucide-react';
import { BILLING_UNITS, IMPLEMENTS_BY_CATEGORY, ALL_IMPLEMENTS } from '../data/catalog';

const TIME_SLOTS = [
  'Full Day (08:00 - 18:00)',
  'Morning (07:00 - 13:00)',
  'Afternoon (13:00 - 19:00)',
  'Night Shift (20:00 - 06:00)'
];

export default function BookingsView({
  bookings = [],
  machines = [],
  customers = [],
  drivers = [],
  onAddBooking,
  onUpdateBookingStatus,
  onConvertToJob
}) {
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [machineId, setMachineId] = useState(machines[0]?.id || '');
  const [customerId, setCustomerId] = useState(customers[0]?.id || '');
  const [driverName, setDriverName] = useState(drivers[0]?.name || 'Self / Owner Operated');
  const [implement, setImplement] = useState(ALL_IMPLEMENTS[0]);
  const [siteLocation, setSiteLocation] = useState('');
  const [billingType, setBillingType] = useState('Per Hour');
  const [estimatedUnits, setEstimatedUnits] = useState(8);
  const [rate, setRate] = useState(1200);
  const [weatherNote, setWeatherNote] = useState('Clear Sky');

  useEffect(() => {
    if (machines.length > 0 && !machineId) {
      setMachineId(machines[0].id);
      if (machines[0].hourlyRate) setRate(machines[0].hourlyRate);
      if (machines[0].activeImplement) setImplement(machines[0].activeImplement);
    }
    if (customers.length > 0 && !customerId) {
      setCustomerId(customers[0].id);
    }
  }, [machines, customers]);

  const selectedMachine = machines.find(m => m.id === machineId) || machines[0];
  const selectedCustomer = customers.find(c => c.id === customerId) || customers[0];
  const implOptions = selectedMachine?.category
    ? (IMPLEMENTS_BY_CATEGORY[selectedMachine.category] || ALL_IMPLEMENTS)
    : ALL_IMPLEMENTS;

  // Real-time Double-Booking Conflict Detector
  const conflictBooking = bookings.find(b =>
    b.status !== 'Cancelled' &&
    b.status !== 'Completed' &&
    b.machineId === machineId &&
    b.date === date &&
    (b.timeSlot === timeSlot || b.timeSlot.startsWith('Full Day') || timeSlot.startsWith('Full Day'))
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedMachine || !selectedCustomer) return;

    const estAmount = billingType === 'Flat Rate' ? Math.round(rate) : Math.round(rate * estimatedUnits);
    if (onAddBooking) {
      onAddBooking({
        id: `bk-${Date.now()}`,
        date,
        timeSlot,
        machineId: selectedMachine.id,
        machineName: selectedMachine.name,
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.name,
        driverName,
        implement,
        siteLocation: siteLocation.trim() || selectedCustomer.village || 'Work Site',
        estimatedUnits: parseFloat(estimatedUnits) || 1,
        billingType,
        estimatedAmount: estAmount,
        status: 'Confirmed',
        weatherNote
      });
    }
    setShowForm(false);
    setSiteLocation('');
  };

  const sendWhatsAppBookingConfirmation = (b) => {
    const msg = `Booking Confirmed - FleetKhata Pro\nClient: ${b.customerName}\nEquipment: ${b.machineName}\nImplement: ${b.implement}\nDate: ${b.date} (${b.timeSlot})\nSite: ${b.siteLocation}\nOperator: ${b.driverName}\nEst. Amount: ₹${Number(b.estimatedAmount || 0).toLocaleString('en-IN')}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="page-title-bar" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="page-heading">Dispatch &amp; Booking Calendar</h2>
          <p className="page-subheading">
            Prevent double-booking during peak seasons &amp; infra shifts with WhatsApp confirmations
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="btn-primary-orange"
        >
          <Plus style={{ width: 15, height: 15 }} />
          <span>{showForm ? 'Close Form' : 'Schedule Booking'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#14171a', display: 'flex', alignItems: 'center', gap: 8 }}>
            <CalendarClock style={{ width: 18, height: 18, color: '#ea580c' }} />
            <span>New Equipment Dispatch Reservation</span>
          </div>

          {conflictBooking && (
            <div style={{ padding: '10px 12px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle style={{ width: 17, height: 17, flexShrink: 0 }} />
              <span>
                <strong>Double-Booking Alert:</strong> {conflictBooking.machineName} is already booked on {conflictBooking.date} ({conflictBooking.timeSlot}) for {conflictBooking.customerName}. Choose a different slot or machine.
              </span>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Dispatch Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }} required />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Shift / Time Slot</label>
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }}>
                {TIME_SLOTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Machine / Vehicle *</label>
              <select
                value={machineId}
                onChange={(e) => {
                  setMachineId(e.target.value);
                  const m = machines.find(x => x.id === e.target.value);
                  if (m?.hourlyRate) setRate(m.hourlyRate);
                  if (m?.activeImplement) setImplement(m.activeImplement);
                }}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }}
                required
              >
                {machines.length === 0 && <option value="">Add a machine first</option>}
                {machines.map(m => <option key={m.id} value={m.id}>{m.name} ({m.regNo})</option>)}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Client / Contractor *</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }} required>
                {customers.length === 0 && <option value="">Add a client first</option>}
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Implement / Work</label>
              <select value={implement} onChange={(e) => setImplement(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }}>
                {implOptions.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Site Location</label>
              <input type="text" placeholder="Site / Field" value={siteLocation} onChange={(e) => setSiteLocation(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }} />
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Operator</label>
              <select value={driverName} onChange={(e) => setDriverName(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }}>
                <option value="Self / Owner Operated">Self / Owner Operated</option>
                {drivers.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: 4 }}>Weather / Site Readiness</label>
              <select value={weatherNote} onChange={(e) => setWeatherNote(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cfd4ce', background: '#f8f9f7' }}>
                <option value="Clear Sky">Clear Sky</option>
                <option value="Rain Risk - Reschedule Advisory">Rain Risk - Reschedule Advisory</option>
                <option value="Site Inspection Pending">Site Inspection Pending</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 8, borderTop: '1px solid #e4e6e2' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem' }}>
              <span>Est:</span>
              <input type="number" step="0.5" value={estimatedUnits} onChange={(e) => setEstimatedUnits(e.target.value)} style={{ width: 65, padding: '5px 8px', borderRadius: 7, border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)' }} />
              <select value={billingType} onChange={(e) => setBillingType(e.target.value)} style={{ padding: '5px 8px', borderRadius: 7, border: '1px solid #cfd4ce' }}>
                {BILLING_UNITS.map(u => <option key={u.id} value={u.id}>{u.id}</option>)}
              </select>
              <span>@ ₹</span>
              <input type="number" step="50" value={rate} onChange={(e) => setRate(e.target.value)} style={{ width: 85, padding: '5px 8px', borderRadius: 7, border: '1px solid #cfd4ce', fontFamily: 'var(--font-mono)' }} />
            </div>

            <button
              type="submit"
              disabled={!selectedMachine || !selectedCustomer}
              className="btn-primary-forest"
            >
              <CheckCircle2 style={{ width: 15, height: 15 }} />
              <span>Confirm Dispatch Booking</span>
            </button>
          </div>
        </form>
      )}

      {/* Bookings Table */}
      <div className="dark-header-table-wrap">
        <div className="data-table-scroll">
          <table className="ops-table">
            <thead>
              <tr>
                <th>Date &amp; Slot</th>
                <th>Equipment &amp; Implement</th>
                <th>Client &amp; Site</th>
                <th>Est. Billing</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                    No upcoming equipment bookings scheduled. Click &quot;Schedule Booking&quot; above to reserve a slot.
                  </td>
                </tr>
              ) : (
                bookings.map(b => (
                  <tr key={b.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#14171a', fontFamily: 'var(--font-mono)' }}>{b.date}</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{b.timeSlot}</div>
                      {b.weatherNote && b.weatherNote !== 'Clear Sky' && (
                        <div style={{ fontSize: '0.68rem', color: '#d97706', display: 'inline-flex', alignItems: 'center', gap: 3, marginTop: 2 }}>
                          <CloudRain style={{ width: 11, height: 11 }} /> {b.weatherNote}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: '#14171a' }}>{b.machineName}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{b.implement} • Op: {b.driverName}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{b.customerName}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{b.siteLocation}</div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#0f3d33' }}>
                      ₹{Number(b.estimatedAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span
                        className={b.status === 'Completed' ? 'badge-soft-green' : b.status === 'Cancelled' ? 'badge-soft-rose' : 'badge-soft-orange'}
                        style={{ padding: '3px 9px', borderRadius: 999, fontSize: '0.7rem', fontWeight: 700 }}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button type="button" onClick={() => sendWhatsAppBookingConfirmation(b)} className="btn-outline-clean" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                          <Share2 style={{ width: 11, height: 11, color: '#059669' }} /> WhatsApp
                        </button>
                        {b.status !== 'Completed' && b.status !== 'Cancelled' && (
                          <>
                            <button
                              type="button"
                              onClick={() => onConvertToJob && onConvertToJob(b)}
                              className="btn-primary-forest"
                              style={{ padding: '4px 9px', fontSize: '0.7rem' }}
                            >
                              <ArrowRightCircle style={{ width: 11, height: 11 }} /> Log Job
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateBookingStatus && onUpdateBookingStatus(b.id, 'Cancelled')}
                              className="btn-outline-clean"
                              style={{ padding: '4px 8px', fontSize: '0.7rem', color: '#dc2626' }}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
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
