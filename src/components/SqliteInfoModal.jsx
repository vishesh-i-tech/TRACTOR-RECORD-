'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Database,
  CheckCircle2,
  HardDrive,
  RefreshCw,
  Users,
  Truck,
  Fuel,
  Layers,
  CloudUpload
} from 'lucide-react';
import { fetchSqliteStats } from '../lib/dbService';

export default function SqliteInfoModal({
  isOpen,
  onClose,
  onOpenSupabaseConfig,
  onRefreshData
}) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshNote, setRefreshNote] = useState('');

  const loadStats = async () => {
    setLoading(true);
    const data = await fetchSqliteStats();
    if (data) setStats(data);
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) loadStats();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleManualRefresh = async () => {
    await loadStats();
    if (onRefreshData) onRefreshData();
    setRefreshNote('SQLite snapshot synchronized!');
    setTimeout(() => setRefreshNote(''), 2000);
  };

  return (
    <div className="app-modal-overlay" onClick={onClose}>
      <div className="app-modal-sheet" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: '#e8f2ef', color: '#0f3d33', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Database style={{ width: 22, height: 22 }} />
            </div>
            <div>
              <div className="modal-sheet-title">Local SQLite Engine (WAL)</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Embedded offline-first persistence (`tractor_record.db`)</div>
            </div>
          </div>
          <button onClick={onClose} className="sheet-close-btn"><X style={{ width: 18, height: 18 }} /></button>
        </div>

        <div style={{ padding: 12, borderRadius: 12, background: '#ecfdf5', border: '1px solid #a7f3d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 style={{ width: 20, height: 20, color: '#059669' }} />
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#065f46' }}>WAL Mode Active</div>
              <div style={{ fontSize: '0.7rem', color: '#047857' }}>Zero-latency atomic transactions</div>
            </div>
          </div>
          <button type="button" onClick={handleManualRefresh} disabled={loading} className="btn-outline-clean" style={{ padding: '5px 10px', fontSize: '0.72rem' }}>
            <RefreshCw style={{ width: 12, height: 12 }} /> Sync
          </button>
        </div>

        {refreshNote && (
          <div style={{ marginBottom: 10, padding: 6, borderRadius: 8, background: '#dcfce7', color: '#15803d', fontSize: '0.74rem', fontWeight: 700, textAlign: 'center' }}>
            {refreshNote}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
          <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2', textAlign: 'center' }}>
            <Users style={{ width: 16, height: 16, color: '#0f3d33', margin: '0 auto 3px' }} />
            <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{stats ? stats.customersCount : '...'}</div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Clients</div>
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2', textAlign: 'center' }}>
            <Truck style={{ width: 16, height: 16, color: '#ea580c', margin: '0 auto 3px' }} />
            <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{stats ? stats.machinesCount : '...'}</div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Equipment</div>
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2', textAlign: 'center' }}>
            <Layers style={{ width: 16, height: 16, color: '#059669', margin: '0 auto 3px' }} />
            <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{stats ? stats.jobsCount : '...'}</div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Operations</div>
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2', textAlign: 'center' }}>
            <Fuel style={{ width: 16, height: 16, color: '#d97706', margin: '0 auto 3px' }} />
            <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{stats ? stats.dieselCount : '...'}</div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Diesel Logs</div>
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2', textAlign: 'center' }}>
            <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{stats ? stats.bookingsCount : '...'}</div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Bookings</div>
          </div>
          <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2', textAlign: 'center' }}>
            <HardDrive style={{ width: 16, height: 16, color: '#14171a', margin: '0 auto 3px' }} />
            <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{stats ? `${stats.fileSizeKb} KB` : '...'}</div>
            <div style={{ fontSize: '0.68rem', color: '#64748b' }}>DB Size</div>
          </div>
        </div>

        <div style={{ padding: 10, borderRadius: 10, background: '#f8f9f7', border: '1px solid #e4e6e2', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', wordBreak: 'break-all', marginBottom: 14 }}>
          {stats?.path || 'tractor_record.db'}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.76rem', color: '#64748b' }}>Optional PostgreSQL Cloud Sync</span>
          <button
            type="button"
            onClick={() => { onClose(); if (onOpenSupabaseConfig) onOpenSupabaseConfig(); }}
            className="btn-primary-forest"
            style={{ padding: '7px 12px', fontSize: '0.75rem' }}
          >
            <CloudUpload style={{ width: 14, height: 14 }} /> Configure Supabase
          </button>
        </div>
      </div>
    </div>
  );
}
