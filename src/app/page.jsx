'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import AuthView from '../components/AuthView';
import VoiceAssistantModal from '../components/VoiceAssistantModal';
import DriverModeView from '../components/DriverModeView';
import CustomerKhataModal from '../components/CustomerKhataModal';
import WhatsAppInvoiceModal from '../components/WhatsAppInvoiceModal';
import AddJobModal from '../components/AddJobModal';
import AddDieselModal from '../components/AddDieselModal';
import AddMachineModal from '../components/AddMachineModal';
import AddCustomerModal from '../components/AddCustomerModal';
import AddMaintenanceModal from '../components/AddMaintenanceModal';
import FleetHealthView from '../components/FleetHealthView';
import BookingsView from '../components/BookingsView';
import OperatorsView from '../components/OperatorsView';
import BankReportModal from '../components/BankReportModal';
import AuthModal from '../components/AuthModal';
import SupabaseConfigModal from '../components/SupabaseConfigModal';
import SqliteInfoModal from '../components/SqliteInfoModal';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  fetchSupabaseCustomers,
  fetchSupabaseMachines,
  fetchSupabaseJobs,
  fetchSupabaseDieselLogs,
  insertSupabaseJob,
  insertSupabaseDiesel,
  insertSupabaseMachine,
  insertSupabaseCustomer,
  fetchSqliteSnapshot,
  insertSqliteJob,
  insertSqliteDiesel,
  insertSqliteMachine,
  updateSqliteMachineStatus,
  insertSqliteCustomer,
  insertSqliteDriver,
  executeSqliteDriverAction,
  insertSqliteMaintenance,
  insertSqliteBooking,
  updateSqliteBookingStatus,
  addSqlitePayment,
  saveSqliteBusinessProfile,
  loadSqliteDemoDataset
} from '../lib/dbService';
import { getUnitSuffix } from '../data/catalog';
import {
  Truck,
  Fuel,
  Users,
  UserPlus,
  Clock,
  Plus,
  Share2,
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  CalendarClock,
  LayoutDashboard,
  Sparkles,
  Building2
} from 'lucide-react';

export default function Home() {
  const { user, isSupabaseLive } = useAuth();
  const { language, t } = useLanguage();
  const [currentRole, setRole] = useState('owner');
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [machines, setMachines] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [driverLogs, setDriverLogs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [dieselLogs, setDieselLogs] = useState([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [businessProfile, setBusinessProfile] = useState({ name: 'FleetKhata Agri & Infra', upiId: 'fleetkhata@upi' });

  const [searchQuery, setSearchQuery] = useState('');
  const [khataFilter, setKhataFilter] = useState('All');

  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isAddJobOpen, setIsAddJobOpen] = useState(false);
  const [jobPrefill, setJobPrefill] = useState(null);
  const [isAddDieselOpen, setIsAddDieselOpen] = useState(false);
  const [isAddMachineOpen, setIsAddMachineOpen] = useState(false);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isAddMaintOpen, setIsAddMaintOpen] = useState(false);
  const [maintMachineId, setMaintMachineId] = useState('');
  const [isBankReportOpen, setIsBankReportOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSupabaseConfigOpen, setIsSupabaseConfigOpen] = useState(false);
  const [isSqliteInfoOpen, setIsSqliteInfoOpen] = useState(false);

  const [selectedCustomerForKhata, setSelectedCustomerForKhata] = useState(null);
  const [selectedCustomerForBill, setSelectedCustomerForBill] = useState(null);
  const [selectedJobForBill, setSelectedJobForBill] = useState(null);

  const applySnapshot = (snap) => {
    if (!snap || !snap.success) return;
    if (snap.customers !== undefined) setCustomers(snap.customers);
    if (snap.machines !== undefined) setMachines(snap.machines);
    if (snap.jobs !== undefined) setJobs(snap.jobs);
    if (snap.dieselLogs !== undefined) setDieselLogs(snap.dieselLogs);
    if (snap.drivers !== undefined) setDrivers(snap.drivers);
    if (snap.driverLogs !== undefined) setDriverLogs(snap.driverLogs);
    if (snap.maintenanceLogs !== undefined) setMaintenanceLogs(snap.maintenanceLogs);
    if (snap.bookings !== undefined) setBookings(snap.bookings);
    if (snap.businessProfile) setBusinessProfile(snap.businessProfile);
  };

  const refreshFromSqlite = async () => {
    try {
      const snap = await fetchSqliteSnapshot();
      applySnapshot(snap);
    } catch (err) {
      console.warn('SQLite load error:', err);
    }
  };

  useEffect(() => {
    refreshFromSqlite();
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadSupabaseData = async () => {
      if (isSupabaseLive) {
        try {
          const [remoteCust, remoteMach, remoteJobs, remoteDiesel] = await Promise.all([
            fetchSupabaseCustomers([]),
            fetchSupabaseMachines([]),
            fetchSupabaseJobs([]),
            fetchSupabaseDieselLogs([]),
          ]);
          if (isMounted) {
            if (remoteCust.length > 0) setCustomers(remoteCust);
            if (remoteMach.length > 0) setMachines(remoteMach);
            if (remoteJobs.length > 0) setJobs(remoteJobs);
            if (remoteDiesel.length > 0) setDieselLogs(remoteDiesel);
          }
        } catch (err) {
          console.warn('Supabase sync warning:', err);
        }
      }
    };
    loadSupabaseData();
    return () => { isMounted = false; };
  }, [isSupabaseLive]);

  useEffect(() => {
    if (user?.role) {
      setRole(user.role);
    }
  }, [user?.role]);

  const handleLoadDemoData = async () => {
    const snap = await loadSqliteDemoDataset();
    applySnapshot(snap);
  };

  // Financial & Operational KPIs
  const totalBilled = customers.reduce((sum, c) => sum + (c.totalBilled || 0), 0);
  const totalCollected = customers.reduce((sum, c) => sum + (c.totalPaid || 0), 0);
  const totalOutstanding = customers.reduce((sum, c) => sum + (c.balance || 0), 0);
  const totalDieselExpense = dieselLogs.reduce((sum, d) => sum + (d.totalCost || 0), 0);
  const totalMaintExpense = maintenanceLogs.reduce((sum, m) => sum + (m.totalCost || 0), 0);
  const totalDriverBhatta = drivers.reduce((sum, d) => sum + (d.bhattaBalance || 0), 0);
  const totalExpenses = totalDieselExpense + totalMaintExpense + totalDriverBhatta;
  const netProfit = totalBilled - totalExpenses;

  const totalHoursToday = machines.reduce((sum, m) => sum + (m.dailyHours || 0), 0);
  const activeMachineCount = machines.filter(m => m.status === 'Active').length;
  const fuelAlertCount = dieselLogs.filter(d => d.anomalyAlert).length;
  const serviceDueCount = machines.filter(m => (m.serviceHoursLeft ?? 100) <= 25).length;
  const upcomingBookingsCount = bookings.filter(b => b.status !== 'Cancelled' && b.status !== 'Completed').length;

  // CRUD Handlers
  const handleSaveJob = (newJob) => {
    insertSqliteJob(newJob);
    insertSupabaseJob(newJob);

    setJobs(prev => [newJob, ...prev]);

    if (newJob.bookingId) {
      updateSqliteBookingStatus(newJob.bookingId, 'Completed');
      setBookings(prev => prev.map(b => b.id === newJob.bookingId ? { ...b, status: 'Completed' } : b));
    }

    const totalAmt = Number(newJob.totalAmount || 0);
    const advPaid = newJob.isPaid ? totalAmt : Math.min(totalAmt, Number(newJob.advancePaid || 0));
    const dueAdded = Math.max(0, totalAmt - advPaid);
    const unitLabel = getUnitSuffix(newJob.billingType);

    setCustomers(prev => prev.map(c => {
      if (c.id === newJob.customerId || c.name.toLowerCase() === newJob.customer.toLowerCase()) {
        return {
          ...c,
          totalBilled: (c.totalBilled || 0) + totalAmt,
          totalPaid: (c.totalPaid || 0) + advPaid,
          balance: (c.balance || 0) + dueAdded,
          lastJobDate: newJob.date,
          history: [
            {
              date: newJob.date,
              implement: `${newJob.implement}${newJob.challanNo ? ` [${newJob.challanNo}]` : ''}`,
              units: `${newJob.units} ${unitLabel}`,
              amount: totalAmt,
              status: newJob.isPaid ? 'Paid' : advPaid > 0 ? `Part Paid (₹${advPaid})` : 'Credit'
            },
            ...(c.history || [])
          ]
        };
      }
      return c;
    }));

    setMachines(prev => prev.map(m => {
      if (m.id === newJob.machineId || m.name.toLowerCase() === newJob.machine.toLowerCase()) {
        const meterDiff = Math.max(0, Number(newJob.endMeter || 0) - Number(newJob.startMeter || 0));
        const addedMeter = meterDiff > 0
          ? meterDiff
          : (newJob.billingType === 'Per Hour' || newJob.billingType === 'Per KM' ? Number(newJob.units || 0) : 0);
        const addedHrs = newJob.billingType === 'Per Hour' ? Number(newJob.units || 0) : newJob.billingType === 'Per Shift' ? Number(newJob.units || 1) * 8 : meterDiff;
        const nextMeter = Number(newJob.endMeter || 0) > Number(m.currentMeter || 0)
          ? Number(newJob.endMeter)
          : (m.currentMeter || 0) + addedMeter;

        return {
          ...m,
          currentMeter: nextMeter,
          dailyHours: (m.dailyHours || 0) + addedHrs,
          serviceHoursLeft: (m.serviceHoursLeft ?? 250) - addedMeter
        };
      }
      return m;
    }));
  };

  const handleSaveDiesel = (newDiesel) => {
    insertSqliteDiesel(newDiesel);
    insertSupabaseDiesel(newDiesel);
    setDieselLogs(prev => [newDiesel, ...prev]);

    if (newDiesel.machineId) {
      setMachines(prev => prev.map(m => {
        if (m.id === newDiesel.machineId) {
          return {
            ...m,
            fuelLevel: Math.min(m.fuelCapacity || 100, (m.fuelLevel || 0) + newDiesel.liters),
            hourlyBurnRate: newDiesel.actualBurnRate || m.hourlyBurnRate
          };
        }
        return m;
      }));
    }
  };

  const handleSaveMaintenance = (newLog) => {
    insertSqliteMaintenance(newLog);
    setMaintenanceLogs(prev => [newLog, ...prev]);
    if (newLog.resetServiceCounter && newLog.machineId) {
      setMachines(prev => prev.map(m =>
        m.id === newLog.machineId
          ? { ...m, serviceHoursLeft: m.serviceInterval || 250, status: 'Active' }
          : m
      ));
    }
  };

  const handleSaveBooking = (newBooking) => {
    insertSqliteBooking(newBooking);
    setBookings(prev => [newBooking, ...prev]);
  };

  const handleUpdateBookingStatus = (bookingId, status) => {
    updateSqliteBookingStatus(bookingId, status);
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status } : b));
  };

  const handleAddPayment = (customerId, amount, mode, barterDetail) => {
    addSqlitePayment(customerId, amount, mode, barterDetail);
    setCustomers(prev => prev.map(c => {
      if (c.id === customerId) {
        const updated = {
          ...c,
          totalPaid: (c.totalPaid || 0) + amount,
          balance: Math.max(0, (c.balance || 0) - amount),
          barterPaid: barterDetail || c.barterPaid,
          history: [
            {
              date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              implement: `Payment (${mode}) ${barterDetail ? `[${barterDetail}]` : ''}`,
              units: '-',
              amount: -amount,
              status: 'Paid'
            },
            ...(c.history || [])
          ]
        };
        if (selectedCustomerForKhata?.id === customerId) {
          setSelectedCustomerForKhata(updated);
        }
        return updated;
      }
      return c;
    }));
  };

  const handleSaveMachine = (newMachine) => {
    insertSqliteMachine(newMachine);
    insertSupabaseMachine(newMachine);
    setMachines(prev => [newMachine, ...prev]);
  };

  const handleChangeMachineStatus = (machineId, status) => {
    updateSqliteMachineStatus(machineId, status);
    setMachines(prev => prev.map(m => m.id === machineId ? { ...m, status } : m));
  };

  const handleSaveCustomer = (newCustomer) => {
    insertSqliteCustomer(newCustomer);
    insertSupabaseCustomer(newCustomer);
    setCustomers(prev => [newCustomer, ...prev]);
  };

  const handleSaveDriver = async (newDriver) => {
    const saved = await insertSqliteDriver(newDriver);
    setDrivers(prev => [saved || newDriver, ...prev]);
  };

  const handleDriverAction = async (payload) => {
    const res = await executeSqliteDriverAction(payload);
    if (res?.success) {
      if (res.drivers) setDrivers(res.drivers);
      if (res.driverLogs) setDriverLogs(res.driverLogs);
    }
  };

  const handleSaveBusinessProfile = async (profile) => {
    setBusinessProfile(profile);
    await saveSqliteBusinessProfile(profile);
  };

  const openWhatsAppModal = (customer, job = null) => {
    setSelectedCustomerForBill(customer);
    setSelectedJobForBill(job);
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.village || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.phone || '').includes(searchQuery);
    if (!matchesSearch) return false;
    if (khataFilter === 'All') return true;
    return (c.customerType || 'Farmer') === khataFilter;
  });

  const filteredJobs = jobs.filter(j =>
    j.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    j.machine.toLowerCase().includes(searchQuery.toLowerCase()) ||
    j.implement.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (j.challanNo || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Auth Gate
  if (!user) {
    return (
      <>
        <AuthView onOpenSupabaseConfig={() => setIsSupabaseConfigOpen(true)} />
        <SupabaseConfigModal isOpen={isSupabaseConfigOpen} onClose={() => setIsSupabaseConfigOpen(false)} />
      </>
    );
  }

  // Donut Ring Math (Ref 3 Bankio Expenditure Breakdown)
  const expTotal = Math.max(1, totalDieselExpense + totalMaintExpense + totalDriverBhatta);
  const dieselPct = Math.round((totalDieselExpense / expTotal) * 100);
  const maintPct = Math.round((totalMaintExpense / expTotal) * 100);
  const bhattaPct = Math.max(0, 100 - dieselPct - maintPct);
  const circumference = 2 * Math.PI * 52;
  const dieselDash = (dieselPct / 100) * circumference;
  const maintDash = (maintPct / 100) * circumference;

  // Bar Chart Data (Ref 3 Bankio Monthly/Equipment Revenue)
  const chartBars = machines.length > 0
    ? machines.slice(0, 6).map(m => ({
        label: m.name.split(' ').slice(0, 2).join(' '),
        value: jobs.filter(j => (j.machineId ? j.machineId === m.id : j.machine === m.name)).reduce((s, j) => s + (j.totalAmount || 0), 0)
      }))
    : [
        { label: 'JCB 3DX', value: 0 },
        { label: 'Excavator', value: 0 },
        { label: 'Tipper', value: 0 },
        { label: 'Tractor', value: 0 }
      ];
  const maxBarValue = Math.max(1000, ...chartBars.map(b => b.value));

  return (
    <div className="workspace-shell">
      {currentRole !== 'driver' && (
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          onOpenAddJob={() => { setJobPrefill(null); setIsAddJobOpen(true); }}
          onOpenBankReport={() => setIsBankReportOpen(true)}
          onOpenSqliteInfo={() => setIsSqliteInfoOpen(true)}
          onOpenSettings={() => setIsAuthModalOpen(true)}
          counts={{
            jobs: jobs.length,
            bookings: upcomingBookingsCount,
            machines: machines.length,
            customers: customers.length,
            fuelAlerts: fuelAlertCount,
            drivers: drivers.length
          }}
        />
      )}

      <div className="workspace-main-col">
        <Navbar
          currentRole={currentRole}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onToggleMobileMenu={() => setIsMobileMenuOpen(true)}
          openVoiceModal={() => setIsVoiceOpen(true)}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onOpenSqliteInfo={() => setIsSqliteInfoOpen(true)}
          totalAlerts={fuelAlertCount + serviceDueCount}
        />

        <main className="workspace-content">
          {currentRole === 'driver' ? (
            <DriverModeView
              machines={machines}
              onSaveDriverJob={handleSaveJob}
              currentDriver={drivers[0]}
              userName={user?.name}
            />
          ) : (
            <>
              {/* TAB: OVERVIEW (BANKIO + BUILDCORE) */}
              {activeTab === 'overview' && (
                <div>
                  <div className="page-title-bar">
                    <div>
                      <h1 className="page-heading">
                        {language === 'hi' ? 'फ्लीट और वित्तीय सारांश' : 'Financial & Fleet Insights'}
                      </h1>
                      <p className="page-subheading">
                        {businessProfile?.name || 'FleetKhata Agri & Infra'} • Real-time dispatch, khata &amp; cost audit
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" onClick={() => setIsAddCustomerOpen(true)} className="btn-outline-clean">
                        <UserPlus style={{ width: 15, height: 15 }} /> + Client
                      </button>
                      <button type="button" onClick={() => setIsAddMachineOpen(true)} className="btn-outline-clean">
                        <Truck style={{ width: 15, height: 15 }} /> + Equipment
                      </button>
                      <button type="button" onClick={() => setIsAddDieselOpen(true)} className="btn-outline-clean">
                        <Fuel style={{ width: 15, height: 15, color: '#ea580c' }} /> + Fuel Slip
                      </button>
                      <button type="button" onClick={() => { setJobPrefill(null); setIsAddJobOpen(true); }} className="btn-primary-orange">
                        <Plus style={{ width: 15, height: 15 }} /> {t('recordJob', 'Record Job')}
                      </button>
                    </div>
                  </div>

                  {/* Empty Onboarding Banner with 1-Click Sample Fleet Loader */}
                  {machines.length === 0 && customers.length === 0 && (
                    <div className="surface-card" style={{ marginBottom: 18, borderLeft: '4px solid #ea580c', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                      <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.98rem', color: '#14171a' }}>
                          Welcome to {businessProfile?.name} — Start Adding Equipment or Load Sample Fleet
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>
                          Register your Tractors, JCBs, Excavators, and Tippers manually, or load a ready Construction + Agri sample dataset to test every workflow immediately.
                        </div>
                      </div>
                      <button type="button" onClick={handleLoadDemoData} className="btn-primary-orange">
                        <Sparkles style={{ width: 15, height: 15 }} /> Load Sample Fleet &amp; Khata
                      </button>
                    </div>
                  )}

                  {/* 4 Financial KPI Cards (Ref 3 Bankio Top Row) */}
                  <div className="kpi-grid-4">
                    <div className="kpi-card kpi-card-forest">
                      <div className="kpi-card-label">
                        <span>{t('receivables', 'Outstanding Receivables')}</span>
                        <ArrowUpRight style={{ width: 16, height: 16, opacity: 0.85 }} />
                      </div>
                      <div className="kpi-card-value">₹{totalOutstanding.toLocaleString('en-IN')}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', opacity: 0.88 }}>
                        <span>{customers.length} Clients / Sites</span>
                        <button type="button" onClick={() => setActiveTab('khata')} style={{ background: 'rgba(255,255,255,0.16)', border: 'none', color: '#fff', padding: '3px 9px', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer' }}>
                          Open Khata →
                        </button>
                      </div>
                    </div>

                    <div className="kpi-card">
                      <div className="kpi-card-label">
                        <span>Gross Revenue Billed</span>
                        <span className="badge-soft-green" style={{ padding: '2px 7px', borderRadius: 999, fontSize: '0.66rem', fontWeight: 700 }}>
                          {jobs.length} Jobs
                        </span>
                      </div>
                      <div className="kpi-card-value">₹{totalBilled.toLocaleString('en-IN')}</div>
                      <div style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 600 }}>
                        Collected: ₹{totalCollected.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <div className="kpi-card">
                      <div className="kpi-card-label">
                        <span>Operating Expenses</span>
                        <ArrowDownRight style={{ width: 15, height: 15, color: '#dc2626' }} />
                      </div>
                      <div className="kpi-card-value">₹{totalExpenses.toLocaleString('en-IN')}</div>
                      <div style={{ fontSize: '0.71rem', color: '#64748b' }}>
                        Fuel ₹{totalDieselExpense.toLocaleString('en-IN')} • Spares ₹{totalMaintExpense.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <div className="kpi-card">
                      <div className="kpi-card-label">
                        <span>Net Operating Margin</span>
                        <button type="button" onClick={() => setIsBankReportOpen(true)} style={{ background: 'none', border: 'none', color: '#ea580c', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}>
                          P&amp;L →
                        </button>
                      </div>
                      <div className="kpi-card-value" style={{ color: netProfit >= 0 ? '#059669' : '#dc2626' }}>
                        ₹{netProfit.toLocaleString('en-IN')}
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#64748b' }}>
                        Includes ₹{totalDriverBhatta.toLocaleString('en-IN')} operator bhatta
                      </div>
                    </div>
                  </div>

                  {/* Orange Fleet Readiness Strip (Ref 2 BuildCore) */}
                  <div className="orange-stats-strip" style={{ marginBottom: 18 }}>
                    <div className="orange-stat-cell" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('fleet')}>
                      <Truck style={{ width: 22, height: 22, flexShrink: 0 }} />
                      <div>
                        <div className="orange-stat-num">{activeMachineCount} / {machines.length}</div>
                        <div className="orange-stat-lbl">Active Equipment</div>
                      </div>
                    </div>
                    <div className="orange-stat-cell" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('jobs')}>
                      <Clock style={{ width: 22, height: 22, flexShrink: 0 }} />
                      <div>
                        <div className="orange-stat-num">{totalHoursToday.toFixed(1)}h</div>
                        <div className="orange-stat-lbl">Logged Shift Hours</div>
                      </div>
                    </div>
                    <div className="orange-stat-cell" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('bookings')}>
                      <CalendarClock style={{ width: 22, height: 22, flexShrink: 0 }} />
                      <div>
                        <div className="orange-stat-num">{upcomingBookingsCount}</div>
                        <div className="orange-stat-lbl">Scheduled Dispatches</div>
                      </div>
                    </div>
                    <div className="orange-stat-cell" style={{ cursor: 'pointer' }} onClick={() => setActiveTab(fuelAlertCount > 0 ? 'diesel' : 'fleet')}>
                      <AlertTriangle style={{ width: 22, height: 22, flexShrink: 0 }} />
                      <div>
                        <div className="orange-stat-num">{fuelAlertCount + serviceDueCount}</div>
                        <div className="orange-stat-lbl">Fuel / Service Alerts</div>
                      </div>
                    </div>
                  </div>

                  {/* 2-Column Analytics (Ref 3 Bankio Donut + Bar Chart) */}
                  <div className="analytics-grid-2">
                    {/* Expenditure Category Ring */}
                    <div className="surface-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem' }}>
                          Expenditure Breakdown
                        </div>
                        <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Live Costs</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
                        <div style={{ position: 'relative', width: 140, height: 140 }}>
                          <svg width="140" height="140" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
                            <circle cx="70" cy="70" r="52" fill="none" stroke="#eceee9" strokeWidth="13" />
                            {totalExpenses > 0 && (
                              <>
                                <circle
                                  cx="70" cy="70" r="52" fill="none"
                                  stroke="#0f3d33" strokeWidth="13"
                                  strokeDasharray={`${dieselDash} ${circumference}`}
                                  strokeLinecap="round"
                                />
                                <circle
                                  cx="70" cy="70" r="52" fill="none"
                                  stroke="#ea580c" strokeWidth="13"
                                  strokeDasharray={`${maintDash} ${circumference}`}
                                  strokeDashoffset={-dieselDash}
                                  strokeLinecap="round"
                                />
                              </>
                            )}
                          </svg>
                          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                            <span style={{ fontSize: '0.64rem', color: '#64748b', fontWeight: 600 }}>Total Cost</span>
                            <strong style={{ fontSize: '0.95rem', fontFamily: 'var(--font-mono)', color: '#14171a' }}>
                              ₹{totalExpenses.toLocaleString('en-IN')}
                            </strong>
                          </div>
                        </div>

                        <div style={{ flex: 1, minWidth: 160, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.76rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#0f3d33' }} />
                              Diesel &amp; Fuel
                            </span>
                            <strong style={{ fontFamily: 'var(--font-mono)' }}>₹{totalDieselExpense.toLocaleString('en-IN')} ({totalExpenses > 0 ? dieselPct : 0}%)</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#ea580c' }} />
                              Spares &amp; Repairs
                            </span>
                            <strong style={{ fontFamily: 'var(--font-mono)' }}>₹{totalMaintExpense.toLocaleString('en-IN')} ({totalExpenses > 0 ? maintPct : 0}%)</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#94a3b8' }} />
                              Operator Bhatta
                            </span>
                            <strong style={{ fontFamily: 'var(--font-mono)' }}>₹{totalDriverBhatta.toLocaleString('en-IN')} ({totalExpenses > 0 ? bhattaPct : 0}%)</strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Revenue by Equipment Bar Chart */}
                    <div className="surface-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem' }}>
                          Equipment Revenue Distribution
                        </div>
                        <button type="button" onClick={() => setIsBankReportOpen(true)} className="btn-outline-clean" style={{ padding: '4px 10px', fontSize: '0.72rem' }}>
                          Full P&amp;L
                        </button>
                      </div>

                      <div style={{ height: 150, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', gap: 12, paddingTop: 14, borderBottom: '1px solid #e4e6e2' }}>
                        {chartBars.map((bar, idx) => {
                          const heightPct = Math.max(8, Math.round((bar.value / maxBarValue) * 100));
                          return (
                            <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 6 }}>
                              <span style={{ fontSize: '0.66rem', fontFamily: 'var(--font-mono)', color: '#64748b' }}>
                                {bar.value > 0 ? `₹${Math.round(bar.value / 1000)}k` : '₹0'}
                              </span>
                              <div
                                style={{
                                  width: '56%',
                                  maxWidth: 40,
                                  height: `${heightPct}%`,
                                  borderRadius: '10px 10px 4px 4px',
                                  background: idx % 2 === 0 ? '#0f3d33' : '#ea580c',
                                  transition: 'height 0.25s ease'
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-around', paddingTop: 8 }}>
                        {chartBars.map((bar, idx) => (
                          <span key={idx} style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569', flex: 1, textAlign: 'center' }}>
                            {bar.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Dark Header Recent Operations Table (Ref 3 Bankio) */}
                  <div className="dark-header-table-wrap">
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid #e4e6e2', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.98rem' }}>
                          Recent Dispatch &amp; Site Operations
                        </div>
                        <div style={{ fontSize: '0.73rem', color: '#64748b' }}>
                          Verified meter logs, multi-metric billing, and instant WhatsApp QR receipts
                        </div>
                      </div>
                      <button type="button" onClick={() => setActiveTab('jobs')} className="btn-outline-clean" style={{ fontSize: '0.74rem', padding: '5px 11px' }}>
                        View All ({jobs.length}) →
                      </button>
                    </div>
                    <div className="data-table-scroll">
                      <table className="ops-table">
                        <thead>
                          <tr>
                            <th>Date &amp; Challan</th>
                            <th>Client / Site</th>
                            <th>Equipment &amp; Implement</th>
                            <th>Meter &amp; Usage</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredJobs.length === 0 ? (
                            <tr>
                              <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                                No operations logged yet. Click &quot;Record Job&quot; to log your first shift.
                              </td>
                            </tr>
                          ) : (
                            filteredJobs.slice(0, 6).map((job) => {
                              const customerObj = customers.find(c => c.id === job.customerId || c.name.toLowerCase() === job.customer.toLowerCase()) || {
                                name: job.customer,
                                village: job.fieldLocation || 'Site',
                                phone: '',
                                balance: job.totalAmount,
                                mandiDay: 'Monday'
                              };
                              return (
                                <tr key={job.id}>
                                  <td>
                                    <div style={{ fontWeight: 700, color: '#14171a' }}>{job.date}</div>
                                    <div style={{ fontSize: '0.68rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>
                                      {job.time} {job.challanNo ? `• #${job.challanNo}` : ''}
                                    </div>
                                  </td>
                                  <td>
                                    <div style={{ fontWeight: 700, color: '#14171a' }}>{job.customer}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{job.fieldLocation}</div>
                                  </td>
                                  <td>
                                    <div style={{ fontWeight: 700 }}>{job.machine}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{job.implement}</div>
                                  </td>
                                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem' }}>
                                    <div>{job.units} {getUnitSuffix(job.billingType)}</div>
                                    <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{job.startMeter} → {job.endMeter}</div>
                                  </td>
                                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#0f3d33' }}>
                                    ₹{Number(job.totalAmount || 0).toLocaleString('en-IN')}
                                  </td>
                                  <td>
                                    <span className={job.isPaid ? 'badge-soft-green' : 'badge-soft-amber'} style={{ padding: '2px 8px', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700 }}>
                                      {job.isPaid ? 'Paid' : 'On Khata'}
                                    </span>
                                  </td>
                                  <td>
                                    <button
                                      type="button"
                                      onClick={() => openWhatsAppModal(customerObj, job)}
                                      className="btn-outline-clean"
                                      style={{ padding: '4px 9px', fontSize: '0.7rem' }}
                                    >
                                      <Share2 style={{ width: 11, height: 11, color: '#059669' }} /> Bill
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: CLIENTS & KHATA */}
              {activeTab === 'khata' && (
                <div>
                  <div className="page-title-bar">
                    <div>
                      <h2 className="page-heading">Client &amp; Contractor Khata Ledgers</h2>
                      <p className="page-subheading">
                        Track credit limits, trust ratings, barter/material offsets, and instant WhatsApp QR invoices
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" onClick={() => setIsAddCustomerOpen(true)} className="btn-primary-forest">
                        <UserPlus style={{ width: 15, height: 15 }} /> + Add Client / Site
                      </button>
                      <button type="button" onClick={() => { setJobPrefill(null); setIsAddJobOpen(true); }} className="btn-primary-orange">
                        + Record Job
                      </button>
                    </div>
                  </div>

                  <div className="category-filter-strip">
                    {['All', 'Farmer', 'Contractor / Site'].map(tFilter => (
                      <button
                        key={tFilter}
                        type="button"
                        onClick={() => setKhataFilter(tFilter)}
                        className={`category-pill-btn ${khataFilter === tFilter ? 'active' : ''}`}
                      >
                        {tFilter}
                      </button>
                    ))}
                  </div>

                  <div className="dark-header-table-wrap">
                    <div className="data-table-scroll">
                      <table className="ops-table">
                        <thead>
                          <tr>
                            <th>Client / Contractor</th>
                            <th>Location &amp; Cycle</th>
                            <th>Trust &amp; Limit</th>
                            <th>Billed / Paid</th>
                            <th>Balance Due</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredCustomers.length === 0 ? (
                            <tr>
                              <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                                No clients found. Click &quot;+ Add Client / Site&quot; to register a farmer or contractor.
                              </td>
                            </tr>
                          ) : (
                            filteredCustomers.map(c => {
                              const creditPct = c.creditLimit > 0 ? Math.min(100, Math.round((c.balance / c.creditLimit) * 100)) : 0;
                              const isRisk = c.trustScore < 70 || creditPct > 85;
                              return (
                                <tr key={c.id}>
                                  <td>
                                    <div style={{ fontWeight: 800, color: '#14171a', display: 'flex', alignItems: 'center', gap: 6 }}>
                                      <span>{c.name}</span>
                                      {c.customerType === 'Contractor / Site' && (
                                        <Building2 style={{ width: 13, height: 13, color: '#ea580c' }} />
                                      )}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                      {c.phone ? `+91 ${c.phone}` : 'No mobile'} {c.gstin ? `• ${c.gstin}` : ''}
                                    </div>
                                  </td>
                                  <td>
                                    <div style={{ fontWeight: 600 }}>{c.village}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Cycle: {c.mandiDay}</div>
                                  </td>
                                  <td>
                                    <span className={c.trustScore >= 80 ? 'badge-soft-green' : 'badge-soft-amber'} style={{ padding: '2px 7px', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700 }}>
                                      {c.trustScore}% Trust
                                    </span>
                                    <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: 3 }}>
                                      {creditPct}% of ₹{(c.creditLimit || 50000).toLocaleString('en-IN')}
                                    </div>
                                  </td>
                                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem' }}>
                                    <div>Billed: ₹{(c.totalBilled || 0).toLocaleString('en-IN')}</div>
                                    <div style={{ color: '#059669' }}>Paid: ₹{(c.totalPaid || 0).toLocaleString('en-IN')}</div>
                                  </td>
                                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '0.94rem', color: isRisk ? '#dc2626' : '#14171a' }}>
                                    ₹{(c.balance || 0).toLocaleString('en-IN')}
                                  </td>
                                  <td>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                      <button type="button" onClick={() => setSelectedCustomerForKhata(c)} className="btn-outline-clean" style={{ padding: '5px 10px', fontSize: '0.72rem' }}>
                                        Ledger
                                      </button>
                                      <button type="button" onClick={() => openWhatsAppModal(c)} className="btn-primary-forest" style={{ padding: '5px 10px', fontSize: '0.72rem' }}>
                                        <Share2 style={{ width: 12, height: 12 }} /> Bill
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: DISPATCH & JOBS */}
              {activeTab === 'jobs' && (
                <div>
                  <div className="page-title-bar">
                    <div>
                      <h2 className="page-heading">All Site &amp; Field Operations</h2>
                      <p className="page-subheading">Complete log of meter readings, GPS geotags, challan numbers &amp; invoices</p>
                    </div>
                    <button type="button" onClick={() => { setJobPrefill(null); setIsAddJobOpen(true); }} className="btn-primary-orange">
                      <Plus style={{ width: 15, height: 15 }} /> Record Operation
                    </button>
                  </div>

                  <div className="dark-header-table-wrap">
                    <div className="data-table-scroll">
                      <table className="ops-table">
                        <thead>
                          <tr>
                            <th>Date / Challan</th>
                            <th>Client &amp; Site</th>
                            <th>Machine &amp; Operator</th>
                            <th>Implement &amp; Metric</th>
                            <th>Meter</th>
                            <th>Amount</th>
                            <th>Invoice</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredJobs.length === 0 ? (
                            <tr><td colSpan={7} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>No operations recorded yet.</td></tr>
                          ) : (
                            filteredJobs.map(job => {
                              const customerObj = customers.find(c => c.id === job.customerId || c.name.toLowerCase() === job.customer.toLowerCase()) || {
                                name: job.customer,
                                village: job.fieldLocation || 'Site',
                                phone: '',
                                balance: job.totalAmount,
                                mandiDay: 'Monday'
                              };
                              return (
                                <tr key={job.id}>
                                  <td>
                                    <div style={{ fontWeight: 700 }}>{job.date}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>
                                      {job.time} {job.challanNo ? `• #${job.challanNo}` : ''}
                                    </div>
                                  </td>
                                  <td>
                                    <div style={{ fontWeight: 700, color: '#14171a' }}>{job.customer}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#059669', display: 'flex', alignItems: 'center', gap: 3 }}>
                                      <CheckCircle2 style={{ width: 11, height: 11 }} /> {job.fieldLocation}
                                    </div>
                                  </td>
                                  <td>
                                    <div style={{ fontWeight: 700 }}>{job.machine}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Op: {job.driver}</div>
                                  </td>
                                  <td>
                                    <div>{job.implement}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>
                                      {job.units} {getUnitSuffix(job.billingType)} @ ₹{job.rate}
                                    </div>
                                  </td>
                                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}>
                                    {job.startMeter} → {job.endMeter}
                                  </td>
                                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#0f3d33' }}>
                                    ₹{Number(job.totalAmount || 0).toLocaleString('en-IN')}
                                  </td>
                                  <td>
                                    <button type="button" onClick={() => openWhatsAppModal(customerObj, job)} className="btn-outline-clean" style={{ padding: '4px 9px', fontSize: '0.7rem' }}>
                                      <Share2 style={{ width: 11, height: 11, color: '#059669' }} /> WhatsApp
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: BOOKINGS CALENDAR */}
              {activeTab === 'bookings' && (
                <BookingsView
                  bookings={bookings}
                  machines={machines}
                  customers={customers}
                  drivers={drivers}
                  onAddBooking={handleSaveBooking}
                  onUpdateBookingStatus={handleUpdateBookingStatus}
                  onConvertToJob={(booking) => {
                    setJobPrefill({
                      bookingId: booking.id,
                      customerId: booking.customerId,
                      machineId: booking.machineId,
                      implement: booking.implement,
                      billingType: booking.billingType,
                      units: booking.estimatedUnits,
                      rate: booking.estimatedUnits > 0 ? Math.round(booking.estimatedAmount / booking.estimatedUnits) : 1100,
                      fieldLocation: booking.siteLocation,
                      driver: booking.driverName
                    });
                    setIsAddJobOpen(true);
                  }}
                />
              )}

              {/* TAB: FLEET & SPARES */}
              {activeTab === 'fleet' && (
                <FleetHealthView
                  machines={machines}
                  jobs={jobs}
                  dieselLogs={dieselLogs}
                  maintenanceLogs={maintenanceLogs}
                  onOpenAddMachine={() => setIsAddMachineOpen(true)}
                  onOpenAddMaintenance={(mId) => { setMaintMachineId(mId || ''); setIsAddMaintOpen(true); }}
                  onOpenAddDiesel={() => setIsAddDieselOpen(true)}
                  onChangeMachineStatus={handleChangeMachineStatus}
                />
              )}

              {/* TAB: DIESEL AUDIT */}
              {activeTab === 'diesel' && (
                <div>
                  <div className="page-title-bar">
                    <div>
                      <h2 className="page-heading">Diesel Audit &amp; Siphon Theft Detector</h2>
                      <p className="page-subheading">
                        Verified pump slips, tank overflow detection &amp; L/hr or km/L variance alerts
                      </p>
                    </div>
                    <button type="button" onClick={() => setIsAddDieselOpen(true)} className="btn-primary-orange">
                      <Fuel style={{ width: 15, height: 15 }} /> + Log Fuel Slip
                    </button>
                  </div>

                  <div className="dark-header-table-wrap">
                    <div className="data-table-scroll">
                      <table className="ops-table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Equipment</th>
                            <th>Pump / Bowser</th>
                            <th>Qty &amp; Meter</th>
                            <th>Audit Status</th>
                            <th>Cost</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dieselLogs.length === 0 ? (
                            <tr><td colSpan={6} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>No diesel slips logged yet.</td></tr>
                          ) : (
                            dieselLogs.map(log => (
                              <tr key={log.id}>
                                <td>{log.date}</td>
                                <td style={{ fontWeight: 700, color: '#14171a' }}>{log.machine}</td>
                                <td>{log.pumpName || 'Diesel Bunk'}</td>
                                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem' }}>
                                  <strong>{log.liters} L</strong> @ ₹{log.pricePerLiter} • Meter: {log.meterReadingAtFill}
                                </td>
                                <td>
                                  <span className={log.anomalyAlert ? 'badge-soft-rose' : 'badge-soft-green'} style={{ padding: '2px 8px', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700 }}>
                                    {log.anomalyAlert ? 'Theft / Anomaly Alert' : 'Normal Burn'}
                                  </span>
                                  <div style={{ fontSize: '0.7rem', color: log.anomalyAlert ? '#dc2626' : '#059669', marginTop: 2 }}>
                                    {log.consumptionStatus}
                                  </div>
                                </td>
                                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 800 }}>
                                  ₹{Number(log.totalCost || 0).toLocaleString('en-IN')}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: OPERATORS & BHATTA */}
              {activeTab === 'operators' && (
                <OperatorsView
                  drivers={drivers}
                  driverLogs={driverLogs}
                  machines={machines}
                  onAddDriver={handleSaveDriver}
                  onDriverAction={handleDriverAction}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav (only <= 1024px) */}
      {currentRole !== 'driver' && (
        <nav className="mobile-bottom-dock">
          <button type="button" onClick={() => setActiveTab('overview')} className={`bottom-nav-item ${activeTab === 'overview' ? 'active' : ''}`}>
            <LayoutDashboard style={{ width: 19, height: 19 }} />
            <span>Home</span>
          </button>
          <button type="button" onClick={() => setActiveTab('khata')} className={`bottom-nav-item ${activeTab === 'khata' ? 'active' : ''}`}>
            <Users style={{ width: 19, height: 19 }} />
            <span>Khata</span>
          </button>
          <button type="button" onClick={() => { setJobPrefill(null); setIsAddJobOpen(true); }} className="floating-center-add-btn" title="Record Operation">
            <Plus style={{ width: 22, height: 22 }} />
          </button>
          <button type="button" onClick={() => setActiveTab('fleet')} className={`bottom-nav-item ${activeTab === 'fleet' ? 'active' : ''}`}>
            <Truck style={{ width: 19, height: 19 }} />
            <span>Fleet</span>
          </button>
          <button type="button" onClick={() => setIsBankReportOpen(true)} className="bottom-nav-item">
            <Landmark style={{ width: 19, height: 19 }} />
            <span>Reports</span>
          </button>
        </nav>
      )}

      {/* Modals */}
      <VoiceAssistantModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        customers={customers}
        machines={machines}
        jobs={jobs}
        dieselLogs={dieselLogs}
        maintenanceLogs={maintenanceLogs}
        bookings={bookings}
        onOpenPrefilledJob={(prefill) => {
          setIsVoiceOpen(false);
          setJobPrefill(prefill);
          setIsAddJobOpen(true);
        }}
      />

      <CustomerKhataModal
        customer={selectedCustomerForKhata}
        isOpen={!!selectedCustomerForKhata}
        onClose={() => setSelectedCustomerForKhata(null)}
        onOpenWhatsAppBill={(c) => {
          setSelectedCustomerForKhata(null);
          openWhatsAppModal(c);
        }}
        onAddPayment={handleAddPayment}
      />

      <WhatsAppInvoiceModal
        customer={selectedCustomerForBill}
        job={selectedJobForBill}
        isOpen={!!selectedCustomerForBill}
        businessProfile={businessProfile}
        onClose={() => {
          setSelectedCustomerForBill(null);
          setSelectedJobForBill(null);
        }}
      />

      <AddJobModal
        isOpen={isAddJobOpen}
        onClose={() => { setIsAddJobOpen(false); setJobPrefill(null); }}
        machines={machines}
        customers={customers}
        drivers={drivers}
        prefillData={jobPrefill}
        onSaveJob={handleSaveJob}
        onAddCustomer={handleSaveCustomer}
        onAddMachine={handleSaveMachine}
        onAddDriver={handleSaveDriver}
      />

      <AddCustomerModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        onSaveCustomer={handleSaveCustomer}
      />

      <AddDieselModal
        isOpen={isAddDieselOpen}
        onClose={() => setIsAddDieselOpen(false)}
        machines={machines}
        dieselLogs={dieselLogs}
        onSaveDiesel={handleSaveDiesel}
      />

      <AddMachineModal
        isOpen={isAddMachineOpen}
        onClose={() => setIsAddMachineOpen(false)}
        onSaveMachine={handleSaveMachine}
        machines={machines}
        drivers={drivers}
        onAddDriver={handleSaveDriver}
      />

      <AddMaintenanceModal
        isOpen={isAddMaintOpen}
        onClose={() => setIsAddMaintOpen(false)}
        machines={machines}
        preselectedMachineId={maintMachineId}
        onSaveMaintenance={handleSaveMaintenance}
      />

      <BankReportModal
        isOpen={isBankReportOpen}
        onClose={() => setIsBankReportOpen(false)}
        machines={machines}
        customers={customers}
        jobs={jobs}
        dieselLogs={dieselLogs}
        drivers={drivers}
        maintenanceLogs={maintenanceLogs}
        businessProfile={businessProfile}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onOpenConfig={() => setIsSupabaseConfigOpen(true)}
        currentRole={currentRole}
        setRole={setRole}
        businessProfile={businessProfile}
        onSaveBusinessProfile={handleSaveBusinessProfile}
        onLoadDemoData={handleLoadDemoData}
      />

      <SupabaseConfigModal
        isOpen={isSupabaseConfigOpen}
        onClose={() => setIsSupabaseConfigOpen(false)}
      />

      <SqliteInfoModal
        isOpen={isSqliteInfoOpen}
        onClose={() => setIsSqliteInfoOpen(false)}
        onOpenSupabaseConfig={() => setIsSupabaseConfigOpen(true)}
        onRefreshData={refreshFromSqlite}
      />
    </div>
  );
}
