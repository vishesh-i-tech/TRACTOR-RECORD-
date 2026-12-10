'use client';

import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  CalendarClock,
  Truck,
  Users,
  Fuel,
  HardHat,
  Landmark,
  Database,
  Settings,
  Plus,
  X
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpenMobile,
  onCloseMobile,
  onOpenAddJob,
  onOpenBankReport,
  onOpenSqliteInfo,
  onOpenSettings,
  counts = {}
}) {
  const { language, t } = useLanguage();

  const navigate = (tab) => {
    setActiveTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpenMobile ? 'open' : ''}`}
        onClick={onCloseMobile}
      />

      <aside className={`workspace-sidebar ${isOpenMobile ? 'open' : ''}`}>
        <div>
          {/* Brand Lockup */}
          <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="sidebar-brand-icon">
                <Truck style={{ width: 18, height: 18 }} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', color: '#14171a', lineHeight: 1.15 }}>
                  {language === 'hi' ? 'फ्लीटखाता प्रो' : 'FleetKhata'}
                </div>
                <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 600 }}>
                  Agri + Infra Fleet OS
                </div>
              </div>
            </div>

            {isOpenMobile && (
              <button onClick={onCloseMobile} className="sheet-close-btn" style={{ width: 28, height: 28 }}>
                <X style={{ width: 14, height: 14 }} />
              </button>
            )}
          </div>

          {/* Primary Orange CTA */}
          <div style={{ padding: '14px 4px 4px 4px' }}>
            <button
              type="button"
              onClick={() => {
                onOpenAddJob();
                if (onCloseMobile) onCloseMobile();
              }}
              className="btn-primary-orange"
              style={{ width: '100%', padding: '10px 14px' }}
            >
              <Plus style={{ width: 16, height: 16 }} />
              <span>{t('recordJob', 'Record Operation')}</span>
            </button>
          </div>

          {/* Operations Group */}
          <div className="sidebar-section-label">
            {language === 'hi' ? 'परिचालन' : 'Operations'}
          </div>
          <nav>
            <button
              type="button"
              onClick={() => navigate('overview')}
              className={`sidebar-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <LayoutDashboard style={{ width: 16, height: 16 }} />
                <span>{t('dashboard', 'Dashboard')}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('jobs')}
              className={`sidebar-nav-btn ${activeTab === 'jobs' ? 'active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <ClipboardList style={{ width: 16, height: 16 }} />
                <span>{t('dispatch', 'Dispatch & Jobs')}</span>
              </span>
              {counts.jobs > 0 && <span className="sidebar-badge">{counts.jobs}</span>}
            </button>

            <button
              type="button"
              onClick={() => navigate('bookings')}
              className={`sidebar-nav-btn ${activeTab === 'bookings' ? 'active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <CalendarClock style={{ width: 16, height: 16 }} />
                <span>{t('bookings', 'Bookings')}</span>
              </span>
              {counts.bookings > 0 && <span className="sidebar-badge">{counts.bookings}</span>}
            </button>

            <button
              type="button"
              onClick={() => navigate('fleet')}
              className={`sidebar-nav-btn ${activeTab === 'fleet' ? 'active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Truck style={{ width: 16, height: 16 }} />
                <span>{t('fleet', 'Fleet & Spares')}</span>
              </span>
              {counts.machines > 0 && <span className="sidebar-badge">{counts.machines}</span>}
            </button>
          </nav>

          {/* Accounts & Team Group */}
          <div className="sidebar-section-label">
            {language === 'hi' ? 'खाता व टीम' : 'Accounts & Team'}
          </div>
          <nav>
            <button
              type="button"
              onClick={() => navigate('khata')}
              className={`sidebar-nav-btn ${activeTab === 'khata' ? 'active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Users style={{ width: 16, height: 16 }} />
                <span>{t('khata', 'Clients & Khata')}</span>
              </span>
              {counts.customers > 0 && <span className="sidebar-badge">{counts.customers}</span>}
            </button>

            <button
              type="button"
              onClick={() => navigate('diesel')}
              className={`sidebar-nav-btn ${activeTab === 'diesel' ? 'active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Fuel style={{ width: 16, height: 16 }} />
                <span>{t('diesel', 'Fuel Audit')}</span>
              </span>
              {counts.fuelAlerts > 0 && (
                <span className="sidebar-badge" style={{ background: '#fee2e2', color: '#dc2626' }}>
                  {counts.fuelAlerts}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('operators')}
              className={`sidebar-nav-btn ${activeTab === 'operators' ? 'active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <HardHat style={{ width: 16, height: 16 }} />
                <span>{t('operators', 'Operators & Bhatta')}</span>
              </span>
              {counts.drivers > 0 && <span className="sidebar-badge">{counts.drivers}</span>}
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenBankReport();
                if (onCloseMobile) onCloseMobile();
              }}
              className="sidebar-nav-btn"
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Landmark style={{ width: 16, height: 16 }} />
                <span>{t('reports', 'P&L & Bank Reports')}</span>
              </span>
            </button>
          </nav>
        </div>

        {/* System Footer Links */}
        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 10 }}>
          <button
            type="button"
            onClick={() => {
              onOpenSqliteInfo();
              if (onCloseMobile) onCloseMobile();
            }}
            className="sidebar-nav-btn"
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Database style={{ width: 15, height: 15 }} />
              <span>{language === 'hi' ? 'डेटाबेस स्थिति' : 'Database Engine'}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              if (onCloseMobile) onCloseMobile();
            }}
            className="sidebar-nav-btn"
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Settings style={{ width: 15, height: 15 }} />
              <span>{t('settings', 'Settings & Roles')}</span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
