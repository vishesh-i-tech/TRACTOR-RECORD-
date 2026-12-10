'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  User,
  HardHat,
  CheckCircle2,
  AlertCircle,
  Database,
  ArrowRight,
  Globe,
  Truck,
  Tractor,
  Fuel,
  FileSpreadsheet,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const SHOWCASE_EQUIPMENT = [
  {
    name: 'Hydraulic Excavator',
    group: 'Construction',
    specs: '133-148 HP • 0.9 Cu.M Bucket',
    rate: '₹2,400/hr',
    img: '/images/fleet/excavator.jpg'
  },
  {
    name: 'Backhoe Loader (JCB)',
    group: 'Construction',
    specs: '76 HP • 4.77m Dig Depth',
    rate: '₹1,250/hr',
    img: '/images/fleet/jcb-backhoe.jpg'
  },
  {
    name: '10-Wheeler Tipper',
    group: 'Construction',
    specs: '28 Ton GVW • 16 Cu.M Box',
    rate: '₹950/trip',
    img: '/images/fleet/dump-truck.jpg'
  },
  {
    name: 'Utility 4WD Tractor',
    group: 'Agriculture',
    specs: '50 HP • Rotavator & Leveler',
    rate: '₹900/hr',
    img: '/images/fleet/tractor.jpg'
  },
  {
    name: 'Vibratory Road Roller',
    group: 'Construction',
    specs: '11 Ton Drum • Soil & Asphalt',
    rate: '₹1,600/hr',
    img: '/images/fleet/roller.jpg'
  },
  {
    name: 'Pick & Carry Crane',
    group: 'Construction',
    specs: '15 Ton Lift • 18m Boom',
    rate: '₹1,750/hr',
    img: '/images/fleet/crane-loader.jpg'
  },
  {
    name: 'Combine Harvester',
    group: 'Agriculture',
    specs: '101 HP • 14ft Cutter Bar',
    rate: '₹2,200/hr',
    img: '/images/fleet/harvester.jpg'
  },
  {
    name: 'Self-Loading Mixer',
    group: 'Construction',
    specs: '4.0 Cu.M • Weigh Batching',
    rate: '₹2,100/hr',
    img: '/images/fleet/crane-loader.jpg'
  }
];

export default function AuthView({ onOpenSupabaseConfig }) {
  const { signIn, signUp, demoLogin, isSupabaseLive } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [tab, setTab] = useState('login');
  const [showcaseFilter, setShowcaseFilter] = useState('All');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('owner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isAlreadyExisting, setIsAlreadyExisting] = useState(false);
  const [isNotFound, setIsNotFound] = useState(false);

  const visibleShowcase = SHOWCASE_EQUIPMENT.filter(
    (item) => showcaseFilter === 'All' || item.group === showcaseFilter
  ).slice(0, 4);

  const switchToLogin = () => {
    setTab('login');
    setError('');
    setSuccessMsg('');
    setIsAlreadyExisting(false);
    setIsNotFound(false);
  };

  const switchToSignup = () => {
    setTab('signup');
    setError('');
    setSuccessMsg('');
    setIsAlreadyExisting(false);
    setIsNotFound(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsAlreadyExisting(false);
    setIsNotFound(false);
    setLoading(true);

    try {
      if (tab === 'login') {
        await signIn(email, password);
        setSuccessMsg(language === 'hi' ? 'सफलतापूर्वक प्रवेश!' : 'Signed in! Opening workspace...');
      } else {
        if (!fullName.trim()) {
          setError(language === 'hi' ? 'कृपया अपना नाम दर्ज करें' : 'Please enter your full name');
          setLoading(false);
          return;
        }
        await signUp(email, password, fullName, role);
        setSuccessMsg(language === 'hi' ? 'खाता सफलतापूर्वक पंजीकृत!' : 'Account registered! Opening workspace...');
      }
    } catch (err) {
      const msg = err.message || (language === 'hi' ? 'प्रमाणीकरण त्रुटि' : 'Authentication error.');
      setError(msg);
      if (err.alreadyExists || err.code === 'already_exists' || msg.toLowerCase().includes('already exist')) {
        setIsAlreadyExisting(true);
      }
      if (err.notFound || err.code === 'user_not_found' || msg.toLowerCase().includes('not found')) {
        setIsNotFound(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-portal-shell">
      {/* Top Industrial Header Bar */}
      <header className="auth-topbar">
        <div className="auth-brand-lockup">
          <div className="auth-brand-mark">
            <Truck style={{ width: 20, height: 20 }} />
          </div>
          <div>
            <div className="auth-brand-name">{t('appName', 'Tractor & Infra Record')}</div>
            <div className="auth-brand-sub">
              {language === 'hi'
                ? 'ट्रैक्टर, जेसीबी, एक्सकेवेटर, टिपर और क्रेन फ्लीट प्रबंधन'
                : 'Heavy Construction & Rural Machinery Fleet + Khata OS'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={onOpenSupabaseConfig}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 999,
              background: '#1c2024',
              border: '1px solid #2d333b',
              color: isSupabaseLive ? '#34d399' : '#d1d5db',
              fontSize: '0.74rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Database style={{ width: 13, height: 13 }} />
            <span>{isSupabaseLive ? 'Supabase Live' : 'SQLite Offline Engine'}</span>
          </button>

          <div style={{ display: 'inline-flex', alignItems: 'center', background: '#1c2024', border: '1px solid #2d333b', borderRadius: 999, padding: 3, gap: 2 }}>
            <Globe style={{ width: 13, height: 13, color: '#9ca3af', marginLeft: 6 }} />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              style={{
                padding: '3px 9px',
                borderRadius: 999,
                border: 'none',
                background: language === 'en' ? '#ea580c' : 'transparent',
                color: language === 'en' ? '#ffffff' : '#9ca3af',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              style={{
                padding: '3px 9px',
                borderRadius: 999,
                border: 'none',
                background: language === 'hi' ? '#ea580c' : 'transparent',
                color: language === 'hi' ? '#ffffff' : '#9ca3af',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              हिंदी
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="auth-main-grid">
        {/* Left Column: BuildCore Hero + MegaEquip Fleet Showcase */}
        <div>
          <section className="auth-hero-banner">
            <img src="/images/fleet/hero-site.jpg" alt="Construction and farm machinery fleet" className="auth-hero-img" />
            <div className="auth-hero-scrim" />
            <div className="auth-hero-content">
              <div className="auth-eyebrow">
                <span className="auth-eyebrow-line" />
                <span>
                  {language === 'hi'
                    ? 'इंफ्रा, अर्थमूविंग और कृषि फ्लीट कंट्रोल'
                    : 'HEAVY EARTHMOVING & FARM FLEET CONTROL'}
                </span>
              </div>
              <h1 className="auth-hero-headline">
                {language === 'hi' ? (
                  <>
                    हर मशीन का हिसाब, <span>एक प्लेटफ़ॉर्म पर</span>
                  </>
                ) : (
                  <>
                    BUILT FOR <span>HEAVY IRON</span> &amp; CLEAN KHATA
                  </>
                )}
              </h1>
              <p className="auth-hero-copy">
                {language === 'hi'
                  ? 'जेसीबी, पोकलेन एक्सकेवेटर, टिपर डंपर, ट्रैक्टर, रोड रोलर और क्रेन के घंटे-मीटर, बुकिंग, डीजल चोरी जांच और व्हाट्सएप QR बिलिंग का पूरा समाधान।'
                  : 'Track Excavators, JCBs, Tippers, Tractors, Rollers & Cranes with hour/KM meters, double-booking prevention, fuel siphon alerts, operator bhatta, and instant UPI QR invoices.'}
              </p>
            </div>
          </section>

          {/* BuildCore Orange KPI Strip */}
          <div className="orange-stats-strip">
            <div className="orange-stat-cell">
              <Truck style={{ width: 22, height: 22, opacity: 0.9, flexShrink: 0 }} />
              <div>
                <div className="orange-stat-num">8+</div>
                <div className="orange-stat-lbl">{language === 'hi' ? 'मशीन श्रेणियाँ' : 'Machine Classes'}</div>
              </div>
            </div>
            <div className="orange-stat-cell">
              <Clock style={{ width: 22, height: 22, opacity: 0.9, flexShrink: 0 }} />
              <div>
                <div className="orange-stat-num">9 Units</div>
                <div className="orange-stat-lbl">{language === 'hi' ? 'बिलिंग मेट्रिक्स' : 'Hr / Trip / Cu.M / Acre'}</div>
              </div>
            </div>
            <div className="orange-stat-cell">
              <Fuel style={{ width: 22, height: 22, opacity: 0.9, flexShrink: 0 }} />
              <div>
                <div className="orange-stat-num">Anti-Theft</div>
                <div className="orange-stat-lbl">{language === 'hi' ? 'डीजल बर्न ऑडिट' : 'Fuel Burn Audit'}</div>
              </div>
            </div>
            <div className="orange-stat-cell">
              <ShieldCheck style={{ width: 22, height: 22, opacity: 0.9, flexShrink: 0 }} />
              <div>
                <div className="orange-stat-num">100%</div>
                <div className="orange-stat-lbl">{language === 'hi' ? 'ऑफ़लाइन SQLite' : 'Offline Ready DB'}</div>
              </div>
            </div>
          </div>

          {/* MegaEquip Equipment Showcase Grid */}
          <section className="auth-catalog-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', color: '#14171a' }}>
                  {language === 'hi' ? 'समर्थित मशीनरी और उपकरण' : 'Supported Machinery & Attachments'}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  {language === 'hi'
                    ? 'निर्माण और कृषि फ्लीट के लिए प्री-कॉन्फ़िगर्ड स्पेसिफिकेशन'
                    : 'Pre-calibrated benchmarks for construction sites & custom hiring centers'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                {['All', 'Construction', 'Agriculture'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setShowcaseFilter(cat)}
                    className={`category-pill-btn ${showcaseFilter === cat ? 'active' : ''}`}
                    style={{ padding: '5px 11px', fontSize: '0.72rem' }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="auth-catalog-grid">
              {visibleShowcase.map((eq) => (
                <div key={eq.name} className="mini-equip-card">
                  <div className="mini-equip-thumb">
                    <img src={eq.img} alt={eq.name} />
                  </div>
                  <div style={{ padding: '10px 11px' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#14171a', lineHeight: 1.25 }}>
                      {eq.name}
                    </div>
                    <div style={{ fontSize: '0.67rem', color: '#64748b', marginTop: 2 }}>
                      {eq.specs}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 6, borderTop: '1px solid #f1f2ef', fontSize: '0.72rem' }}>
                      <span style={{ color: '#64748b' }}>{eq.group}</span>
                      <strong style={{ color: '#0f3d33', fontFamily: 'var(--font-mono)' }}>{eq.rate}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Clean Sign In / Sign Up Panel */}
        <section className="auth-form-panel">
          <div style={{ marginBottom: 16 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: '#14171a' }}>
              {tab === 'login'
                ? (language === 'hi' ? 'फ्लीट खाते में प्रवेश करें' : 'Sign in to Fleet Control')
                : (language === 'hi' ? 'नया फ्लीट खाता बनाएं' : 'Create Operator / Owner Account')}
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
              {language === 'hi'
                ? 'भूमिका-आधारित सुरक्षित लॉगिन (मालिक, मुंशी, ऑपरेटर)'
                : 'Role-gated workspace for owners, accountants, and machine operators'}
            </p>
          </div>

          <div className="auth-tab-bar">
            <button
              type="button"
              onClick={switchToLogin}
              className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`}
            >
              {language === 'hi' ? 'साइन इन' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={switchToSignup}
              className={`auth-tab-btn ${tab === 'signup' ? 'active' : ''}`}
            >
              {language === 'hi' ? 'साइन अप' : 'Sign Up'}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-input-form">
            {tab === 'signup' && (
              <>
                <div className="auth-field-group">
                  <label className="auth-field-label">
                    <User style={{ width: 14, height: 14, color: '#ea580c' }} />
                    <span>{language === 'hi' ? 'पूरा नाम' : 'Full Name'}</span>
                  </label>
                  <div className="auth-input-box">
                    <input
                      type="text"
                      required
                      placeholder={language === 'hi' ? 'पूरा नाम दर्ज करें' : 'Enter full name'}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="auth-input-field"
                    />
                  </div>
                </div>

                <div className="auth-field-group">
                  <label className="auth-field-label">
                    <HardHat style={{ width: 14, height: 14, color: '#ea580c' }} />
                    <span>{language === 'hi' ? 'भूमिका चुनें' : 'Select Role'}</span>
                  </label>
                  <div className="auth-role-select-grid">
                    <button
                      type="button"
                      onClick={() => setRole('owner')}
                      className={`auth-role-pill-btn ${role === 'owner' ? 'active' : ''}`}
                    >
                      <ShieldCheck style={{ width: 14, height: 14 }} />
                      <span>{language === 'hi' ? 'मालिक' : 'Owner'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('munshi')}
                      className={`auth-role-pill-btn ${role === 'munshi' ? 'active' : ''}`}
                    >
                      <FileSpreadsheet style={{ width: 14, height: 14 }} />
                      <span>{language === 'hi' ? 'मुंशी' : 'Munshi'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('driver')}
                      className={`auth-role-pill-btn ${role === 'driver' ? 'active' : ''}`}
                    >
                      <Tractor style={{ width: 14, height: 14 }} />
                      <span>{language === 'hi' ? 'ऑपरेटर' : 'Operator'}</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="auth-field-group">
              <label className="auth-field-label">
                <Mail style={{ width: 14, height: 14, color: '#ea580c' }} />
                <span>{language === 'hi' ? 'ईमेल या मोबाइल नंबर' : 'Email or Mobile Number'}</span>
              </label>
              <div className="auth-input-box">
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder={language === 'hi' ? 'मोबाइल नंबर या ईमेल' : '9876543210 or name@company.com'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="auth-input-field"
                />
              </div>
            </div>

            <div className="auth-field-group">
              <label className="auth-field-label">
                <Lock style={{ width: 14, height: 14, color: '#ea580c' }} />
                <span>{language === 'hi' ? 'पासवर्ड या पिन' : 'Password or PIN'}</span>
              </label>
              <div className="auth-input-box">
                <input
                  type="password"
                  required
                  autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="auth-input-field"
                />
              </div>
            </div>

            {error && (
              <div className="auth-alert-box error" style={{ flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AlertCircle style={{ width: 16, height: 16, flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
                {isAlreadyExisting && (
                  <button type="button" onClick={switchToLogin} className="auth-inline-action-btn">
                    {language === 'hi' ? 'साइन इन पर जाएं →' : 'Switch to Sign In →'}
                  </button>
                )}
                {isNotFound && (
                  <button type="button" onClick={switchToSignup} className="auth-inline-action-btn">
                    {language === 'hi' ? 'नया खाता बनाएं →' : 'Create New Account →'}
                  </button>
                )}
              </div>
            )}

            {successMsg && (
              <div className="auth-alert-box success" style={{ alignItems: 'center' }}>
                <CheckCircle2 style={{ width: 16, height: 16, flexShrink: 0 }} />
                <span>{successMsg}</span>
              </div>
            )}

            <button type="submit" disabled={loading} className="auth-submit-btn">
              {loading ? (
                <span>{language === 'hi' ? 'प्रतीक्षा करें...' : 'Authenticating...'}</span>
              ) : (
                <>
                  <span>
                    {tab === 'login'
                      ? (language === 'hi' ? 'साइन इन करें' : 'Sign In to Dashboard')
                      : (language === 'hi' ? 'खाता बनाएं' : 'Create Account & Enter')}
                  </span>
                  <ArrowRight style={{ width: 16, height: 16 }} />
                </>
              )}
            </button>

            <div className="auth-switch-prompt">
              {tab === 'signup' ? (
                <>
                  <span>{language === 'hi' ? 'पहले से खाता है?' : 'Already registered?'}</span>{' '}
                  <button type="button" onClick={switchToLogin} className="auth-switch-link-btn">
                    {language === 'hi' ? 'साइन इन' : 'Sign In'}
                  </button>
                </>
              ) : (
                <>
                  <span>{language === 'hi' ? 'नया खाता बनाना है?' : 'New fleet owner?'}</span>{' '}
                  <button type="button" onClick={switchToSignup} className="auth-switch-link-btn">
                    {language === 'hi' ? 'साइन अप' : 'Sign Up'}
                  </button>
                </>
              )}
            </div>
          </form>

          {/* 1-Click Role Demo Profiles */}
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #e4e6e2' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
              {language === 'hi' ? 'तुरंत 1-क्लिक डेमो प्रवेश' : 'Instant 1-Click Role Access'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <button
                type="button"
                onClick={() => demoLogin('owner')}
                style={{
                  padding: '10px 6px',
                  borderRadius: 10,
                  border: '1px solid #cfd4ce',
                  background: '#fafaf8',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0f3d33' }}>Owner</div>
                <div style={{ fontSize: '0.66rem', color: '#64748b', marginTop: 2 }}>Surinder T.</div>
              </button>

              <button
                type="button"
                onClick={() => demoLogin('munshi')}
                style={{
                  padding: '10px 6px',
                  borderRadius: 10,
                  border: '1px solid #cfd4ce',
                  background: '#fafaf8',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#ea580c' }}>Munshi</div>
                <div style={{ fontSize: '0.66rem', color: '#64748b', marginTop: 2 }}>Radhe S.</div>
              </button>

              <button
                type="button"
                onClick={() => demoLogin('driver')}
                style={{
                  padding: '10px 6px',
                  borderRadius: 10,
                  border: '1px solid #cfd4ce',
                  background: '#fafaf8',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#14171a' }}>Operator</div>
                <div style={{ fontSize: '0.66rem', color: '#64748b', marginTop: 2 }}>Ramvilas Y.</div>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
