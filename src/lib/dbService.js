import { getSupabaseClient } from './supabaseClient';

// -------------------------------------------------------------
// Supabase Cloud Service Methods (with graceful fallback)
// -------------------------------------------------------------

export async function fetchSupabaseCustomers(fallbackData = []) {
  const client = getSupabaseClient();
  if (!client) return fallbackData;

  try {
    const { data, error } = await client.from('customers').select('*').order('name');
    if (error || !data || data.length === 0) return fallbackData;

    return data.map(item => ({
      id: item.id,
      name: item.name,
      customerType: item.customer_type || 'Farmer',
      village: item.village || '',
      phone: item.phone || '',
      gstin: item.gstin || '',
      trustScore: item.trust_score ?? 80,
      creditLimit: parseFloat(item.credit_limit || 50000),
      totalBilled: parseFloat(item.total_billed || 0),
      totalPaid: parseFloat(item.total_paid || 0),
      balance: parseFloat(item.balance || 0),
      mandiDay: item.mandi_day || 'Monday',
      barterPaid: item.barter_paid || 'None',
      lastJobDate: item.last_job_date || 'Today',
    }));
  } catch (err) {
    console.warn('Supabase customers query fallback:', err);
    return fallbackData;
  }
}

export async function fetchSupabaseMachines(fallbackData = []) {
  const client = getSupabaseClient();
  if (!client) return fallbackData;

  try {
    const { data, error } = await client.from('machines').select('*').order('name');
    if (error || !data || data.length === 0) return fallbackData;

    return data.map(item => ({
      id: item.id,
      name: item.name,
      category: item.category || 'Tractor',
      regNo: item.reg_no,
      hp: item.hp || '50 HP',
      meterUnit: item.meter_unit || 'Hours',
      assignedDriver: item.assigned_driver || 'Unassigned',
      currentMeter: parseFloat(item.current_meter || 0),
      fuelCapacity: parseFloat(item.fuel_capacity || 60),
      fuelLevel: parseFloat(item.fuel_level || 30),
      activeImplement: item.active_implement || 'None',
      status: item.status || 'Active',
      serviceHoursLeft: parseFloat(item.service_hours_left || 100),
      serviceInterval: parseFloat(item.service_interval || 250),
      dailyHours: parseFloat(item.daily_hours || 0),
      hourlyBurnRate: parseFloat(item.hourly_burn_rate || 4.5),
      expectedBurnRate: parseFloat(item.expected_burn_rate || 4.5),
      hourlyRate: parseFloat(item.hourly_rate || 900),
      purchaseCost: parseFloat(item.purchase_cost || 0),
      rcExpiry: item.rc_expiry || '2029-08-14',
      insuranceExpiry: item.insurance_expiry || '2026-11-18',
      pucExpiry: item.puc_expiry || '2027-02-10',
      fitnessExpiry: item.fitness_expiry || '2028-05-12',
      permitExpiry: item.permit_expiry || '2028-05-12',
    }));
  } catch (err) {
    console.warn('Supabase machines query fallback:', err);
    return fallbackData;
  }
}

export async function fetchSupabaseJobs(fallbackData = []) {
  const client = getSupabaseClient();
  if (!client) return fallbackData;

  try {
    const { data, error } = await client.from('field_jobs').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return fallbackData;

    return data.map(item => ({
      id: item.id,
      date: item.date,
      time: item.time,
      customer: item.customer_name,
      customerId: item.customer_id,
      machine: item.machine_name,
      machineId: item.machine_id,
      driver: item.driver_name,
      implement: item.implement,
      billingType: item.billing_type,
      rate: parseFloat(item.rate || 900),
      units: parseFloat(item.units || 1),
      advancePaid: parseFloat(item.advance_paid || 0),
      totalAmount: parseFloat(item.total_amount || 0),
      startMeter: parseFloat(item.start_meter || 0),
      endMeter: parseFloat(item.end_meter || 0),
      fieldLocation: item.field_location,
      challanNo: item.challan_no || '',
      gpsVerified: item.gps_verified ?? true,
      gpsCoords: item.gps_coords || '22.7533° N, 78.3582° E',
      hasPhotoProof: item.has_photo_proof ?? true,
      isPaid: item.is_paid ?? false,
    }));
  } catch (err) {
    console.warn('Supabase field_jobs query fallback:', err);
    return fallbackData;
  }
}

export async function fetchSupabaseDieselLogs(fallbackData = []) {
  const client = getSupabaseClient();
  if (!client) return fallbackData;

  try {
    const { data, error } = await client.from('diesel_logs').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return fallbackData;

    return data.map(item => ({
      id: item.id,
      date: item.date,
      machine: item.machine_name,
      machineId: item.machine_id,
      liters: parseFloat(item.liters || 0),
      pricePerLiter: parseFloat(item.price_per_liter || 94.5),
      totalCost: parseFloat(item.total_cost || 0),
      pumpName: item.pump_name,
      meterReadingAtFill: parseFloat(item.meter_reading_at_fill || 0),
      receiptPhoto: item.receipt_photo ?? true,
      consumptionStatus: item.consumption_status,
      anomalyAlert: item.anomaly_alert ?? false,
    }));
  } catch (err) {
    console.warn('Supabase diesel_logs query fallback:', err);
    return fallbackData;
  }
}

export async function insertSupabaseJob(job) {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const { error } = await client.from('field_jobs').insert([{
      id: job.id,
      date: job.date,
      time: job.time,
      customer_name: job.customer,
      customer_id: job.customerId,
      machine_name: job.machine,
      machine_id: job.machineId,
      driver_name: job.driver,
      implement: job.implement,
      billing_type: job.billingType,
      rate: job.rate,
      units: job.units,
      total_amount: job.totalAmount,
      start_meter: job.startMeter,
      end_meter: job.endMeter,
      field_location: job.fieldLocation,
      gps_verified: job.gpsVerified,
      gps_coords: job.gpsCoords,
      has_photo_proof: job.hasPhotoProof,
      is_paid: job.isPaid,
    }]);
    return !error;
  } catch {
    return false;
  }
}

export async function insertSupabaseDiesel(diesel) {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const { error } = await client.from('diesel_logs').insert([{
      id: diesel.id,
      date: diesel.date,
      machine_name: diesel.machine,
      machine_id: diesel.machineId,
      liters: diesel.liters,
      price_per_liter: diesel.pricePerLiter,
      total_cost: diesel.totalCost,
      pump_name: diesel.pumpName,
      meter_reading_at_fill: diesel.meterReadingAtFill,
      receipt_photo: Boolean(diesel.receiptPhoto),
      consumption_status: diesel.consumptionStatus,
      anomaly_alert: diesel.anomalyAlert,
    }]);
    return !error;
  } catch {
    return false;
  }
}

export async function insertSupabaseMachine(machine) {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const { error } = await client.from('machines').insert([{
      id: machine.id,
      name: machine.name,
      reg_no: machine.regNo,
      hp: machine.hp,
      assigned_driver: machine.assignedDriver,
      current_meter: machine.currentMeter,
      fuel_capacity: machine.fuelCapacity,
      fuel_level: machine.fuelLevel,
      active_implement: machine.activeImplement,
      status: machine.status || 'Active',
      service_hours_left: machine.serviceHoursLeft,
      service_interval: machine.serviceInterval || 250,
      daily_hours: machine.dailyHours || 0,
      hourly_burn_rate: machine.hourlyBurnRate || 4.5,
      expected_burn_rate: machine.expectedBurnRate || 4.5,
      rc_expiry: machine.rcExpiry,
      insurance_expiry: machine.insuranceExpiry,
      puc_expiry: machine.pucExpiry,
      fitness_expiry: machine.fitnessExpiry,
    }]);
    return !error;
  } catch {
    return false;
  }
}

export async function insertSupabaseCustomer(customer) {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    const { error } = await client.from('customers').insert([{
      id: customer.id,
      name: customer.name,
      village: customer.village || '',
      phone: customer.phone || '',
      trust_score: customer.trustScore ?? 80,
      credit_limit: customer.creditLimit || 50000,
      total_billed: customer.totalBilled || 0,
      total_paid: customer.totalPaid || 0,
      balance: customer.balance || 0,
      mandi_day: customer.mandiDay || 'Monday',
      barter_paid: customer.barterPaid || 'None',
      last_job_date: customer.lastJobDate || 'Today',
    }]);
    return !error;
  } catch {
    return false;
  }
}

// -------------------------------------------------------------
// SQLite Client Service Methods (Next.js API route /api/db)
// -------------------------------------------------------------

async function postDbAction(action, data = {}) {
  const res = await fetch('/api/db', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, data })
  });
  return res.json();
}

export async function fetchSqliteSnapshot() {
  try {
    const res = await fetch('/api/db?type=all');
    if (!res.ok) throw new Error('Failed to fetch from SQLite');
    const json = await res.json();
    if (json.success) return json;
  } catch (err) {
    console.warn('SQLite fetchSqliteSnapshot fallback:', err);
  }
  return null;
}

export async function fetchSqliteStats() {
  try {
    const res = await fetch('/api/db?type=stats');
    const json = await res.json();
    if (json.success) return json.stats;
  } catch (err) {
    console.warn('SQLite fetchSqliteStats error:', err);
  }
  return null;
}

export async function insertSqliteCustomer(customer) {
  try {
    return await postDbAction('insert_customer', customer);
  } catch (err) {
    console.warn('SQLite insert customer error:', err);
    return null;
  }
}

export async function insertSqliteMachine(machine) {
  try {
    return await postDbAction('insert_machine', machine);
  } catch (err) {
    console.warn('SQLite insert machine error:', err);
    return null;
  }
}

export async function updateSqliteMachineStatus(machineId, status) {
  try {
    return await postDbAction('update_machine_status', { machineId, status });
  } catch (err) {
    console.warn('SQLite update machine status error:', err);
    return null;
  }
}

export async function insertSqliteJob(job) {
  try {
    return await postDbAction('insert_job', job);
  } catch (err) {
    console.warn('SQLite insert job error:', err);
    return null;
  }
}

export async function insertSqliteDiesel(diesel) {
  try {
    return await postDbAction('insert_diesel', diesel);
  } catch (err) {
    console.warn('SQLite insert diesel error:', err);
    return null;
  }
}

export async function insertSqliteMaintenance(log) {
  try {
    return await postDbAction('insert_maintenance', log);
  } catch (err) {
    console.warn('SQLite insert maintenance error:', err);
    return null;
  }
}

export async function insertSqliteBooking(booking) {
  try {
    return await postDbAction('insert_booking', booking);
  } catch (err) {
    console.warn('SQLite insert booking error:', err);
    return null;
  }
}

export async function updateSqliteBookingStatus(bookingId, status) {
  try {
    return await postDbAction('update_booking_status', { bookingId, status });
  } catch (err) {
    console.warn('SQLite update booking status error:', err);
    return null;
  }
}

export async function addSqlitePayment(customerId, amount, mode, barterDetail) {
  try {
    return await postDbAction('add_payment', { customerId, amount, mode, barterDetail });
  } catch (err) {
    console.warn('SQLite add payment error:', err);
    return null;
  }
}

export async function insertSqliteDriver(driver) {
  try {
    const json = await postDbAction('insert_driver', driver);
    return json?.data || driver;
  } catch (err) {
    console.warn('SQLite insert driver error:', err);
    return driver;
  }
}

export async function executeSqliteDriverAction(payload) {
  try {
    return await postDbAction('driver_action', payload);
  } catch (err) {
    console.warn('SQLite driver action error:', err);
    return null;
  }
}

export async function fetchSqliteRates() {
  try {
    const res = await fetch('/api/db?type=rates');
    const json = await res.json();
    if (json.success && json.rates) return json.rates;
  } catch (err) {
    console.warn('fetchSqliteRates error:', err);
  }
  return null;
}

export async function saveSqliteRates(rates) {
  try {
    return await postDbAction('save_rates', rates);
  } catch (err) {
    console.warn('saveSqliteRates error:', err);
    return null;
  }
}

export async function saveSqliteBusinessProfile(profile) {
  try {
    return await postDbAction('save_business_profile', profile);
  } catch (err) {
    console.warn('saveSqliteBusinessProfile error:', err);
    return null;
  }
}

export async function loadSqliteDemoDataset() {
  try {
    return await postDbAction('load_demo_data', {});
  } catch (err) {
    console.warn('loadSqliteDemoDataset error:', err);
    return null;
  }
}
