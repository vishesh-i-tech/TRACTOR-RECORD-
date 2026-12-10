'use client';

import React from 'react';
import {
  Menu,
  Search,
  Mic,
  Settings,
  LogOut,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar({
  currentRole,
  searchQuery,
  setSearchQuery,
  onToggleMobileMenu,
  openVoiceModal,
  onOpenAuth,
  onOpenSqliteInfo,
  totalAlerts = 0
}) {
  const { user, isSupabaseLive, signOut } = useAuth();
  const { language, setLanguage } = useLanguage();

  const effectiveRole = currentRole || user?.role || 'owner';

  return (
    <header className="workspace-topbar">
      {/* Left: Mobile Drawer Trigger + Greeting */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="mobile-menu-trigger"
          aria-label="Open navigation menu"
        >
          <Menu style={{ width: 18, height: 18, color: '#14171a' }} />
        </button>

        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', fontWeight: 800, color: '#14171a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {language === 'hi' ? `नमस्ते, ${user?.name || 'उपयोगकर्ता'}` : `Welcome, ${user?.name || 'User'}`}
            </span>
            <span
              className="badge-soft-blue"
              style={{ fontSize: '0.66rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, textTransform: 'uppercase' }}
            >
              {effectiveRole === 'driver' ? 'Operator' : effectiveRole}
            </span>
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
            {language === 'hi'
              ? 'निर्माण और कृषि फ्लीट संचालन और खाता बही'
              : 'Track machinery dispatch, fuel integrity & client khata'}
          </div>
        </div>
      </div>

      {/* Right: Search + Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {effectiveRole !== 'driver' && (
          <div className="workspace-search-box">
            <Search style={{ width: 14, height: 14, color: '#64748b', flexShrink: 0 }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'hi' ? 'ग्राहक, मशीन, चालान खोजें...' : 'Search client, site, machine...'}
              aria-label="Search workspace"
            />
          </div>
        )}

        {/* Language Toggle */}
        <div style={{ display: 'flex', background: '#f4f5f3', padding: 2, borderRadius: 999, border: '1px solid #e4e6e2' }}>
          <button
            type="button"
            onClick={() => setLanguage('en')}
            style={{
              padding: '4px 8px',
              borderRadius: 999,
              border: 'none',
              fontSize: '0.68rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: language === 'en' ? '#0f3d33' : 'transparent',
              color: language === 'en' ? '#ffffff' : '#64748b'
            }}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage('hi')}
            style={{
              padding: '4px 8px',
              borderRadius: 999,
              border: 'none',
              fontSize: '0.68rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: language === 'hi' ? '#0f3d33' : 'transparent',
              color: language === 'hi' ? '#ffffff' : '#64748b'
            }}
          >
            HI
          </button>
        </div>

        {/* Voice AI & OCR */}
        {effectiveRole !== 'driver' && (
          <button
            type="button"
            onClick={openVoiceModal}
            className="icon-btn-circle"
            title={language === 'hi' ? 'आवाज सहायक व पर्ची स्कैन' : 'Voice Assistant & Slip OCR'}
          >
            <Mic style={{ width: 16, height: 16 }} />
            {totalAlerts > 0 && <span className="notification-dot" />}
          </button>
        )}

        {/* Database Inspector */}
        <button
          type="button"
          onClick={onOpenSqliteInfo}
          className="icon-btn-circle"
          title={isSupabaseLive ? 'Supabase Cloud Live' : 'SQLite Engine Inspector'}
          style={{ color: isSupabaseLive ? '#059669' : '#0f3d33' }}
        >
          <Database style={{ width: 15, height: 15 }} />
        </button>

        {/* Settings & Role Switcher */}
        <button
          type="button"
          onClick={onOpenAuth}
          className="icon-btn-circle"
          title={language === 'hi' ? 'सेटिंग्स व भूमिका बदलें' : 'Settings & Switch Role'}
        >
          <Settings style={{ width: 15, height: 15 }} />
        </button>

        {/* Sign Out */}
        <button
          type="button"
          onClick={signOut}
          className="icon-btn-circle"
          style={{ background: '#fef2f2', borderColor: '#fecaca', color: '#dc2626' }}
          title={language === 'hi' ? 'लॉग आउट' : 'Sign Out'}
        >
          <LogOut style={{ width: 15, height: 15 }} />
        </button>
      </div>
    </header>
  );
}
