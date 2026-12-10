'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Database,
  LogOut,
  Settings,
  Check,
  Globe,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function AuthModal({
  isOpen,
  onClose,
  onOpenConfig,
  currentRole,
  setRole,
  businessProfile,
  onSaveBusinessProfile,
  onLoadDemoData
}) {
  const { user, signOut, updateUserRole, isSupabaseLive } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [successMsg, setSuccessMsg] = useState('');
  const [bizName, setBizName] = useState(businessProfile?.name || 'FleetKhata Agri & Infra');
  const [upiId, setUpiId] = useState(businessProfile?.upiId || 'fleetkhata@upi');

  useEffect(() => {
    if (businessProfile) {
      setBizName(businessProfile.name || 'FleetKhata Agri & Infra');
      setUpiId(businessProfile.upiId || 'fleetkhata@upi');
    }
  }, [businessProfile, isOpen]);

  if (!isOpen || !user) return null;

  const effectiveRole = currentRole || user?.role || 'owner';

  const handleRoleSwitch = (targetRole) => {
    if (setRole) setRole(targetRole);
    if (updateUserRole) updateUserRole(targetRole);
    setSuccessMsg(language === 'hi' ? 'भूमिका अपडेट हो गई!' : `Switched to ${targetRole.toUpperCase()} view!`);
    setTimeout(() => {
      setSuccessMsg('');
      onClose();
    }, 350);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (onSaveBusinessProfile) {
      onSaveBusinessProfile({ name: bizName.trim(), upiId: upiId.trim() });
    }
    setSuccessMsg('Business profile & UPI ID saved!');
    setTimeout(() => setSuccessMsg(''), 1800);
  };

  const roleProfiles = [
    { id: 'owner', title: language === 'hi' ? 'मालिक (Owner)' : 'Owner / Admin', desc: 'Full P&L, Client Khata, Fleet, Spares & Reports' },
    { id: 'munshi', title: language === 'hi' ? 'मुंशी (Accountant)' : 'Accountant (Munshi)', desc: 'Daily Dispatch, Fuel Slips, Bookings & Billing' },
    { id: 'driver', title: language === 'hi' ? 'ऑपरेटर (Driver)' : 'Machine Operator', desc: 'Anti-Tamper Meter & GPS Shift Mode (Financials Hidden)' }
  ];

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div className="app-modal-sheet" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: '#14171a', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Settings style={{ width: 20, height: 20 }} />
            </div>
            <div>
              <div className="modal-sheet-title">{language === 'hi' ? 'सेटिंग्स और भूमिका' : 'Workspace Settings & Role'}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                {user.name} ({user.email})
              </div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn"><X style={{ width: 18, height: 18 }} /></button>
        </div>

        {successMsg && (
          <div style={{ marginBottom: 12, padding: '8px 12px', borderRadius: 9, background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#059669', fontSize: '0.78rem', fontWeight: 700 }}>
            {successMsg}
          </div>
        )}

        {/* Role Switcher */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: 8 }}>
            Switch Active Role View
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {roleProfiles.map((p) => {
              const active = effectiveRole === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleRoleSwitch(p.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: active ? '2px solid #0f3d33' : '1px solid #e4e6e2',
                    background: active ? '#e8f2ef' : '#ffffff',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#14171a' }}>{p.title}</div>
                    <div style={{ fontSize: '0.71rem', color: '#64748b' }}>{p.desc}</div>
                  </div>
                  {active && <Check style={{ width: 16, height: 16, color: '#0f3d33' }} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Business Profile & UPI */}
        <form onSubmit={handleSaveProfile} style={{ padding: 12, borderRadius: 12, background: '#f8f9f7', border: '1px solid #e4e6e2', marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
            Invoice Branding &amp; UPI QR
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <input type="text" placeholder="Company / CHC Name" value={bizName} onChange={(e) => setBizName(e.target.value)} style={{ padding: '8px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', background: '#fff' }} />
            <input type="text" placeholder="UPI ID (e.g. name@okicici)" value={upiId} onChange={(e) => setUpiId(e.target.value)} style={{ padding: '8px', borderRadius: 8, border: '1px solid #cfd4ce', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', background: '#fff' }} />
          </div>
          <button type="submit" className="btn-primary-forest" style={{ padding: '7px 12px', fontSize: '0.76rem' }}>
            Save Business Profile
          </button>
        </form>

        {/* Preferences & Sample Loader */}
        <div style={{ padding: 12, borderRadius: 12, background: '#f8f9f7', border: '1px solid #e4e6e2', marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Globe style={{ width: 14, height: 14, color: '#0f3d33' }} /> App Language
            </span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button type="button" onClick={() => setLanguage('en')} className={`amount-chip-btn ${language === 'en' ? 'active' : ''}`} style={{ padding: '4px 10px', fontSize: '0.72rem' }}>English</button>
              <button type="button" onClick={() => setLanguage('hi')} className={`amount-chip-btn ${language === 'hi' ? 'active' : ''}`} style={{ padding: '4px 10px', fontSize: '0.72rem' }}>हिंदी</button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e4e6e2', paddingTop: 8 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Database style={{ width: 14, height: 14, color: isSupabaseLive ? '#059669' : '#64748b' }} />
              {isSupabaseLive ? 'Supabase Cloud Active' : 'Local SQLite Active'}
            </span>
            <button type="button" onClick={() => { onClose(); onOpenConfig(); }} className="btn-outline-clean" style={{ padding: '4px 10px', fontSize: '0.72rem' }}>
              Configure Cloud
            </button>
          </div>

          {onLoadDemoData && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e4e6e2', paddingTop: 8 }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles style={{ width: 14, height: 14, color: '#ea580c' }} />
                Sample Construction &amp; Agri Fleet
              </span>
              <button
                type="button"
                onClick={async () => {
                  await onLoadDemoData();
                  setSuccessMsg('Loaded sample JCB, Excavator, Tipper, Tractor & Khata records!');
                }}
                className="btn-primary-orange"
                style={{ padding: '4px 10px', fontSize: '0.72rem' }}
              >
                Load Sample Data
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={() => { signOut(); onClose(); }}
            className="btn-outline-clean"
            style={{ flex: 1, color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2' }}
          >
            <LogOut style={{ width: 15, height: 15 }} /> Sign Out
          </button>
          <button type="button" onClick={onClose} className="btn-primary-forest" style={{ flex: 1 }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
