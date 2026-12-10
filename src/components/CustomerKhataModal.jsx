'use client';

import React, { useState } from 'react';
import {
  X,
  Calendar,
  Wheat,
  Share2,
  AlertTriangle,
  Building2
} from 'lucide-react';

export default function CustomerKhataModal({
  customer,
  isOpen,
  onClose,
  onOpenWhatsAppBill,
  onAddPayment
}) {
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('UPI');
  const [barterItem, setBarterItem] = useState('');
  const [barterQuintals, setBarterQuintals] = useState('');

  if (!isOpen || !customer) return null;

  const creditLimit = customer.creditLimit || 50000;
  const creditPercentage = Math.min(100, Math.round(((customer.balance || 0) / creditLimit) * 100));
  const isHighRisk = (customer.trustScore ?? 85) < 70 || creditPercentage > 85;

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    const amt = parseFloat(payAmount);
    if (!amt || amt <= 0) return;

    if (onAddPayment) {
      onAddPayment(
        customer.id,
        amt,
        payMode,
        payMode === 'Barter' ? `${barterQuintals} ${barterItem}` : null
      );
    }
    setPayAmount('');
    setBarterItem('');
    setBarterQuintals('');
    setShowAddPayment(false);
  };

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div className="app-modal-sheet" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: '#0f3d33', color: '#ffffff', fontWeight: 800, fontSize: '1.15rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="modal-sheet-title">{customer.name}</span>
                <span className={customer.trustScore >= 80 ? 'badge-soft-green' : 'badge-soft-amber'} style={{ padding: '2px 8px', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700 }}>
                  {customer.trustScore}% Trust
                </span>
                {customer.customerType === 'Contractor / Site' && (
                  <span className="badge-soft-orange" style={{ padding: '2px 8px', borderRadius: 999, fontSize: '0.66rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <Building2 style={{ width: 10, height: 10 }} /> Contractor
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                {customer.village} {customer.phone ? `• +91 ${customer.phone}` : ''} {customer.gstin ? `• GST: ${customer.gstin}` : ''}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn"><X style={{ width: 18, height: 18 }} /></button>
        </div>

        {/* 3 Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
          <div style={{ padding: 12, borderRadius: 12, background: '#f8f9f7', border: '1px solid #e4e6e2', textAlign: 'center' }}>
            <span style={{ fontSize: '0.66rem', color: '#64748b', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>Total Billed</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '1rem', color: '#14171a' }}>
              ₹{(customer.totalBilled || 0).toLocaleString('en-IN')}
            </span>
          </div>

          <div style={{ padding: 12, borderRadius: 12, background: '#ecfdf5', border: '1px solid #a7f3d0', textAlign: 'center' }}>
            <span style={{ fontSize: '0.66rem', color: '#059669', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>Received</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '1rem', color: '#059669' }}>
              ₹{(customer.totalPaid || 0).toLocaleString('en-IN')}
            </span>
          </div>

          <div style={{ padding: 12, borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca', textAlign: 'center' }}>
            <span style={{ fontSize: '0.66rem', color: '#dc2626', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>Balance Due</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '1rem', color: '#dc2626' }}>
              ₹{(customer.balance || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Credit Bar */}
        <div style={{ padding: 14, borderRadius: 12, background: '#f8f9f7', border: '1px solid #e4e6e2', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
            <span style={{ color: '#64748b' }}>Credit Limit: <strong style={{ color: '#14171a' }}>₹{creditLimit.toLocaleString('en-IN')}</strong></span>
            <span style={{ fontWeight: 700, color: isHighRisk ? '#d97706' : '#059669' }}>{creditPercentage}% Utilized</span>
          </div>
          <div style={{ width: '100%', height: 7, borderRadius: 999, background: '#e4e6e2', overflow: 'hidden' }}>
            <div style={{ width: `${creditPercentage}%`, height: '100%', borderRadius: 999, background: isHighRisk ? '#ea580c' : '#0f3d33' }} />
          </div>
          {isHighRisk && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: '#b45309' }}>
              <AlertTriangle style={{ width: 14, height: 14, color: '#ea580c', flexShrink: 0 }} />
              <span>Approaching credit limit or low trust score. Collect advance before next shift.</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#64748b', paddingTop: 6, borderTop: '1px solid #e4e6e2' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Calendar style={{ width: 13, height: 13, color: '#ea580c' }} /> Settlement: <strong style={{ color: '#14171a' }}>{customer.mandiDay}</strong>
            </span>
            {customer.barterPaid && customer.barterPaid !== 'None' && (
              <span style={{ color: '#059669', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Wheat style={{ width: 13, height: 13 }} /> Offset: {customer.barterPaid}
              </span>
            )}
          </div>
        </div>

        {/* Record Payment / Barter */}
        {showAddPayment ? (
          <form onSubmit={handlePaymentSubmit} style={{ padding: 14, borderRadius: 12, background: '#f8f9f7', border: '1px solid #0f3d33', display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0f3d33', textTransform: 'uppercase' }}>Record Payment / Offset</span>
              <button type="button" onClick={() => setShowAddPayment(false)} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.74rem', cursor: 'pointer' }}>Cancel</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <select value={payMode} onChange={(e) => setPayMode(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #cfd4ce', background: '#fff', fontSize: '0.8rem' }}>
                <option value="UPI">UPI (PhonePe / GPay)</option>
                <option value="Cash">Cash</option>
                <option value="NEFT / RTGS">Bank / RTGS / Cheque</option>
                <option value="Barter">Barter / Material / Diesel Offset</option>
              </select>
              <input type="number" placeholder="₹ Amount" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #cfd4ce', background: '#fff', fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }} required />
            </div>
            {payMode === 'Barter' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input type="text" placeholder="Item (e.g. Wheat / Site Diesel)" value={barterItem} onChange={(e) => setBarterItem(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #cfd4ce', background: '#fff', fontSize: '0.8rem' }} />
                <input type="text" placeholder="Qty (e.g. 4 Quintals / 100L)" value={barterQuintals} onChange={(e) => setBarterQuintals(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #cfd4ce', background: '#fff', fontSize: '0.8rem' }} />
              </div>
            )}
            <button type="submit" className="btn-primary-forest" style={{ width: '100%' }}>Confirm &amp; Update Khata</button>
          </form>
        ) : (
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            <button type="button" onClick={() => setShowAddPayment(true)} className="btn-outline-clean" style={{ flex: 1 }}>
              + Record Payment / Offset
            </button>
            <button type="button" onClick={() => onOpenWhatsAppBill(customer)} className="btn-primary-orange" style={{ flex: 1 }}>
              <Share2 style={{ width: 15, height: 15 }} />
              <span>WhatsApp QR Bill</span>
            </button>
          </div>
        )}

        {/* Transaction History */}
        <div>
          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#14171a', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>
            Ledger Entries
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
            {(!customer.history || customer.history.length === 0) ? (
              <div style={{ padding: 16, textAlign: 'center', fontSize: '0.78rem', color: '#64748b', background: '#f8f9f7', borderRadius: 10 }}>
                No ledger entries recorded yet.
              </div>
            ) : (
              customer.history.map((h, i) => (
                <div key={i} style={{ padding: '9px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2', display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#14171a' }}>{h.implement}</div>
                    <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{h.date} • {h.units}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: h.amount < 0 ? '#059669' : '#14171a' }}>
                      {h.amount < 0 ? `- ₹${Math.abs(h.amount).toLocaleString('en-IN')}` : `+ ₹${h.amount.toLocaleString('en-IN')}`}
                    </div>
                    <span style={{ fontSize: '0.68rem', color: String(h.status).includes('Paid') ? '#059669' : '#d97706', fontWeight: 600 }}>
                      {h.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
