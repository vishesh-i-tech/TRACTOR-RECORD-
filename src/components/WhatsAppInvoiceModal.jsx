'use client';

import React, { useState, useEffect } from 'react';
import { X, Share2, Copy, Check, QrCode, Send } from 'lucide-react';
import QRCode from 'qrcode';
import { getUnitSuffix } from '../data/catalog';

export default function WhatsAppInvoiceModal({
  customer,
  job,
  isOpen,
  onClose,
  businessProfile = { name: 'FleetKhata Agri & Infra', upiId: 'fleetkhata@upi' }
}) {
  const [copied, setCopied] = useState(false);
  const [includeReminder, setIncludeReminder] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const upiId = businessProfile?.upiId || 'fleetkhata@upi';
  const bizName = businessProfile?.name || 'FleetKhata Agri & Infra';
  const balanceDue = customer ? (customer.balance || 0) : 0;
  const currentBillAmount = job ? (job.totalAmount || 0) : balanceDue;
  const payAmt = balanceDue > 0 ? balanceDue : currentBillAmount;
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(bizName)}&am=${payAmt}&cu=INR`;

  useEffect(() => {
    if (!isOpen || !customer) return;
    QRCode.toDataURL(upiUri, { width: 160, margin: 1, color: { dark: '#14171a', light: '#ffffff' } })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [isOpen, customer, upiUri]);

  if (!isOpen || !customer) return null;

  const latestWorkRow = customer.history?.find(h => (h.amount || 0) > 0);
  const implementName = job
    ? job.implement
    : (latestWorkRow ? latestWorkRow.implement : 'Khata Ledger Account Statement');
  const unitsText = job
    ? `${job.units} ${getUnitSuffix(job.billingType)}`
    : `${customer.history?.length || 0} Ledger Entries`;
  const dateStr = job ? job.date : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const formattedBillText = `*${bizName.toUpperCase()} - DIGITAL INVOICE*
---------------------------------------
*Client:* ${customer.name}
*Site / Village:* ${customer.village}
${customer.gstin ? `*GSTIN:* ${customer.gstin}\n` : ''}*Date:* ${dateStr}
${job?.challanNo ? `*Challan / Slip:* ${job.challanNo}\n` : ''}
*${job ? 'Work Details:' : 'Account Summary:'}*
- Machine / Ref: ${job?.machine || 'Fleet Account'}
- Work / Implement: ${implementName}
- ${job ? `Measured Units: ${unitsText}\n- Bill Amount: ₹${currentBillAmount.toLocaleString('en-IN')}` : `Total Billed: ₹${(customer.totalBilled || 0).toLocaleString('en-IN')}\n- Total Received: ₹${(customer.totalPaid || 0).toLocaleString('en-IN')}`}
---------------------------------------
*Total Outstanding Due:* ₹${balanceDue.toLocaleString('en-IN')}

${includeReminder ? `*Payment Reminder:* Settlement due per ${customer.mandiDay} cycle.` : ''}

*Pay via UPI:* ${upiUri}

Thank you for your business!`;

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedBillText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppSend = () => {
    const cleanPhone = (customer.phone || '').replace(/\D/g, '');
    const encodedText = encodeURIComponent(formattedBillText);
    const waUrl = cleanPhone ? `https://wa.me/91${cleanPhone}?text=${encodedText}` : `https://wa.me/?text=${encodedText}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div className="app-modal-sheet" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Share2 style={{ width: 20, height: 20 }} />
            </div>
            <div>
              <div className="modal-sheet-title">WhatsApp Digital Invoice</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Verified work bill with scannable UPI QR code</div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn"><X style={{ width: 18, height: 18 }} /></button>
        </div>

        <div style={{ padding: 16, borderRadius: 14, background: '#f8f9f7', border: '1px dashed #cfd4ce', display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed #cfd4ce', paddingBottom: 10 }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#14171a' }}>{bizName}</div>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Certified Electronic Khata Receipt</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block' }}>{dateStr}</span>
              <span className="badge-soft-green" style={{ padding: '2px 8px', borderRadius: 999, fontSize: '0.65rem', fontWeight: 700 }}>Verified</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Client:</span>
              <strong style={{ color: '#14171a' }}>{customer.name}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Site / Village:</span>
              <span>{customer.village}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Work / Implement:</span>
              <strong style={{ color: '#0f3d33' }}>{implementName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Measured Output:</span>
              <span style={{ fontWeight: 600 }}>{unitsText}</span>
            </div>
          </div>

          <div style={{ padding: 12, borderRadius: 10, background: '#ffffff', border: '1px solid #e4e6e2', display: 'flex', flexDirection: 'column', gap: 5 }}>
            {job ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                <span style={{ color: '#64748b' }}>Current Job Amount:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>₹{currentBillAmount.toLocaleString('en-IN')}</span>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                  <span style={{ color: '#64748b' }}>Total Billed:</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>₹{(customer.totalBilled || 0).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                  <span style={{ color: '#64748b' }}>Total Paid:</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#059669' }}>- ₹{(customer.totalPaid || 0).toLocaleString('en-IN')}</span>
                </div>
              </>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.02rem', fontWeight: 800, borderTop: '1px solid #e4e6e2', paddingTop: 6 }}>
              <span>Total Balance Due:</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: '#0f3d33' }}>₹{balanceDue.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Real Scannable UPI QR Code */}
          <div style={{ padding: 12, borderRadius: 12, background: '#ffffff', border: '1px solid #e4e6e2', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0f3d33', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 5 }}>
                <QrCode style={{ width: 14, height: 14 }} /> Scan to Pay via UPI
              </span>
              <p style={{ fontSize: '0.68rem', color: '#64748b', marginTop: 2 }}>
                UPI ID: <strong style={{ fontFamily: 'var(--font-mono)', color: '#14171a' }}>{upiId}</strong>
              </p>
              <p style={{ fontSize: '0.66rem', color: '#64748b' }}>
                PhonePe, GPay, Paytm, BHIM supported
              </p>
            </div>
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="UPI Payment QR Code" style={{ width: 82, height: 82, borderRadius: 8, border: '1px solid #e4e6e2' }} />
            ) : (
              <div style={{ width: 82, height: 82, borderRadius: 8, background: '#f4f5f3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>QR</div>
            )}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.74rem', color: '#64748b', cursor: 'pointer' }}>
            <input type="checkbox" checked={includeReminder} onChange={(e) => setIncludeReminder(e.target.checked)} style={{ accentColor: '#0f3d33' }} />
            <span>Include Payment Cycle Reminder (<strong>{customer.mandiDay}</strong>)</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" onClick={handleCopy} className="btn-outline-clean" style={{ flex: 1, padding: '11px' }}>
            {copied ? <Check style={{ width: 15, height: 15, color: '#059669' }} /> : <Copy style={{ width: 15, height: 15 }} />}
            <span>{copied ? 'Copied!' : 'Copy Invoice'}</span>
          </button>

          <button type="button" onClick={handleWhatsAppSend} className="btn-primary-forest" style={{ flex: 1, padding: '11px' }}>
            <Send style={{ width: 15, height: 15 }} />
            <span>Send on WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}
