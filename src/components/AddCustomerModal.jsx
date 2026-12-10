'use client';

import React, { useState } from 'react';
import {
  X,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Phone,
  MapPin,
  ShieldCheck,
  CreditCard,
  Calendar,
  Building2,
  Tractor
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function AddCustomerModal({ isOpen, onClose, onSaveCustomer }) {
  const { language } = useLanguage();

  const [customerType, setCustomerType] = useState('Farmer');
  const [name, setName] = useState('');
  const [village, setVillage] = useState('');
  const [phone, setPhone] = useState('');
  const [gstin, setGstin] = useState('');
  const [creditLimit, setCreditLimit] = useState(75000);
  const [openingBalance, setOpeningBalance] = useState(0);
  const [mandiDay, setMandiDay] = useState('Monday');
  const [trustScore, setTrustScore] = useState(85);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError(language === 'hi' ? 'कृपया ग्राहक या कंपनी का नाम दर्ज करें' : 'Please enter client or company name');
      return;
    }
    if (!village.trim()) {
      setError(language === 'hi' ? 'कृपया गाँव या प्रोजेक्ट साइट दर्ज करें' : 'Please enter village or project site location');
      return;
    }

    const openBal = parseFloat(openingBalance) || 0;
    const newCustomer = {
      id: `c-${Date.now()}`,
      name: name.trim(),
      customerType,
      village: village.trim(),
      phone: phone.trim() || '',
      gstin: gstin.trim().toUpperCase(),
      trustScore: parseInt(trustScore, 10) || 85,
      creditLimit: parseFloat(creditLimit) || 50000,
      totalBilled: openBal,
      totalPaid: 0,
      balance: openBal,
      mandiDay: mandiDay || 'Monday',
      barterPaid: 'None',
      lastJobDate: 'New Account',
      history: openBal > 0 ? [
        {
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          implement: 'Opening Khata Balance',
          units: '-',
          amount: openBal,
          status: 'Credit'
        }
      ] : []
    };

    onSaveCustomer(newCustomer);
    setSuccessMsg(language === 'hi' ? 'खाता सफलतापूर्वक बनाया गया!' : 'Client Khata registered!');

    setTimeout(() => {
      setSuccessMsg('');
      setName('');
      setVillage('');
      setPhone('');
      setGstin('');
      setOpeningBalance(0);
      onClose();
    }, 450);
  };

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div
        className="app-modal-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 540 }}
      >
        <div className="modal-sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: '#e8f2ef', color: '#0f3d33', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <UserPlus style={{ width: 22, height: 22 }} />
            </div>
            <div>
              <div className="modal-sheet-title">
                {language === 'hi' ? 'नया ग्राहक / कॉन्ट्रैक्टर खाता जोड़ें' : 'Add Client / Contractor Site'}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {language === 'hi' ? 'किसान या निर्माण ठेकेदार के लिए उधार सीमा व खाता बनाएं' : 'Create digital khata for a farmer, builder, or infrastructure project'}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn">
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>

        {/* Client Type Switcher */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
          <button
            type="button"
            onClick={() => { setCustomerType('Farmer'); setCreditLimit(60000); }}
            className={`auth-role-pill-btn ${customerType === 'Farmer' ? 'active' : ''}`}
            style={{ padding: '10px' }}
          >
            <Tractor style={{ width: 15, height: 15 }} />
            <span>{language === 'hi' ? 'किसान (कृषि)' : 'Farmer / Agri Client'}</span>
          </button>
          <button
            type="button"
            onClick={() => { setCustomerType('Contractor / Site'); setCreditLimit(250000); }}
            className={`auth-role-pill-btn ${customerType === 'Contractor / Site' ? 'active' : ''}`}
            style={{ padding: '10px' }}
          >
            <Building2 style={{ width: 15, height: 15 }} />
            <span>{language === 'hi' ? 'ठेकेदार / निर्माण साइट' : 'Contractor / Infra Site'}</span>
          </button>
        </div>

        {error && (
          <div style={{ marginBottom: 12, padding: '10px 12px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle style={{ width: 16, height: 16 }} /> <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div style={{ marginBottom: 12, padding: '10px 12px', borderRadius: 10, background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 style={{ width: 16, height: 16 }} /> <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
              {customerType === 'Farmer'
                ? (language === 'hi' ? 'किसान का पूरा नाम *' : 'Farmer Full Name *')
                : (language === 'hi' ? 'ठेकेदार / कंपनी का नाम *' : 'Contractor / Company Name *')}
            </label>
            <input
              type="text"
              placeholder={customerType === 'Farmer' ? 'e.g. Ramesh Patel' : 'e.g. Shree Infra Builders'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.85rem', outline: 'none' }}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                <MapPin style={{ width: 12, height: 12, display: 'inline', marginRight: 4 }} />
                {customerType === 'Farmer' ? 'Village / Tehsil *' : 'Site / Project Location *'}
              </label>
              <input
                type="text"
                placeholder={customerType === 'Farmer' ? 'Pipariya Kalan' : 'NH-45 Bypass Package-II'}
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.85rem', outline: 'none' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                <Phone style={{ width: 12, height: 12, display: 'inline', marginRight: 4 }} />
                WhatsApp Mobile
              </label>
              <input
                type="tel"
                placeholder="9826144102"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>
          </div>

          {customerType === 'Contractor / Site' && (
            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                GSTIN / Site Work Order (Optional)
              </label>
              <input
                type="text"
                placeholder="23AABCS1429B1Z5"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.85rem', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', outline: 'none' }}
              />
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                <CreditCard style={{ width: 12, height: 12, display: 'inline', marginRight: 4 }} />
                Credit Limit (₹)
              </label>
              <input
                type="number"
                step="5000"
                value={creditLimit}
                onChange={(e) => setCreditLimit(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                Opening Balance (₹)
              </label>
              <input
                type="number"
                step="500"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                <Calendar style={{ width: 12, height: 12, display: 'inline', marginRight: 4 }} />
                Settlement / Mandi Day
              </label>
              <select
                value={mandiDay}
                onChange={(e) => setMandiDay(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.85rem' }}
              >
                <option value="Monday">Monday (Mandi / Weekly)</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday (Site Bill Cycle)</option>
                <option value="Saturday">Saturday</option>
                <option value="Monthly 5th">Monthly Billing (5th)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>
                <ShieldCheck style={{ width: 12, height: 12, display: 'inline', marginRight: 4 }} />
                Initial Trust Score (%)
              </label>
              <input
                type="number"
                min="30"
                max="100"
                value={trustScore}
                onChange={(e) => setTrustScore(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#f8f9f7', border: '1px solid #cfd4ce', fontSize: '0.85rem' }}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary-forest" style={{ width: '100%', padding: '12px', marginTop: 6 }}>
            <CheckCircle2 style={{ width: 17, height: 17 }} />
            <span>{language === 'hi' ? 'ग्राहक खाता सहेजें' : 'Save & Register Client Khata'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
