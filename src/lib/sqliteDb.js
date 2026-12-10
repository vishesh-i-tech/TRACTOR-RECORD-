import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { getUnitSuffix, STARTER_DEMO_DATASET } from '../data/catalog.js';

let dbInstance = null;

function ensureColumn(db, tableName, columnName, columnDef) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some(c => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`);
  }
}

export function getDb() {
  if (dbInstance) return dbInstance;

  const dbDir = process.cwd();
  const dbPath = path.join(dbDir, 'tractor_record.db');

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      customer_type TEXT DEFAULT 'Farmer',
      village TEXT,
      phone TEXT,
      gstin TEXT DEFAULT '',
      trust_score INTEGER DEFAULT 85,
      credit_limit REAL DEFAULT 50000,
      total_billed REAL DEFAULT 0,
      total_paid REAL DEFAULT 0,
      balance REAL DEFAULT 0,
      mandi_day TEXT DEFAULT 'Monday',
      barter_paid TEXT DEFAULT 'None',
      last_job_date TEXT,
      history_json TEXT DEFAULT '[]',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS machines (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT DEFAULT 'Tractor',
      reg_no TEXT NOT NULL,
      hp TEXT,
      meter_unit TEXT DEFAULT 'Hours',
      assigned_driver TEXT,
      current_meter REAL DEFAULT 0,
      fuel_capacity REAL DEFAULT 60,
      fuel_level REAL DEFAULT 40,
      active_implement TEXT,
      status TEXT DEFAULT 'Active',
      service_hours_left REAL DEFAULT 250,
      service_interval REAL DEFAULT 250,
      daily_hours REAL DEFAULT 0,
      hourly_burn_rate REAL DEFAULT 4.5,
      expected_burn_rate REAL DEFAULT 4.5,
      hourly_rate REAL DEFAULT 900,
      purchase_cost REAL DEFAULT 0,
      rc_expiry TEXT,
      insurance_expiry TEXT,
      puc_expiry TEXT,
      fitness_expiry TEXT,
      permit_expiry TEXT DEFAULT '2028-01-01',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS field_jobs (
      id TEXT PRIMARY KEY,
      date TEXT,
      time TEXT,
      customer TEXT,
      customer_id TEXT,
      machine TEXT,
      machine_id TEXT,
      driver TEXT,
      implement TEXT,
      billing_type TEXT,
      rate REAL,
      units REAL,
      advance_paid REAL DEFAULT 0,
      total_amount REAL,
      start_meter REAL,
      end_meter REAL,
      field_location TEXT,
      challan_no TEXT DEFAULT '',
      gps_verified INTEGER DEFAULT 1,
      gps_coords TEXT,
      has_photo_proof INTEGER DEFAULT 1,
      is_paid INTEGER DEFAULT 0,
      signature_verified INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS diesel_logs (
      id TEXT PRIMARY KEY,
      date TEXT,
      machine TEXT,
      machine_id TEXT,
      liters REAL,
      price_per_liter REAL,
      total_cost REAL,
      pump_name TEXT,
      meter_reading_at_fill REAL,
      delta_units REAL DEFAULT 0,
      actual_burn_rate REAL DEFAULT 0,
      receipt_photo TEXT,
      consumption_status TEXT,
      anomaly_alert INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS drivers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT,
      license_no TEXT DEFAULT '',
      machine_specialty TEXT DEFAULT '',
      assigned_machine TEXT,
      daily_bhatta REAL DEFAULT 400,
      overtime_rate REAL DEFAULT 75,
      shift_status TEXT DEFAULT 'Active',
      bhatta_balance REAL DEFAULT 0,
      advance_taken REAL DEFAULT 0,
      days_worked INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS driver_logs (
      id TEXT PRIMARY KEY,
      date TEXT,
      driver_id TEXT NOT NULL,
      driver_name TEXT NOT NULL,
      type TEXT NOT NULL,
      hours_worked REAL DEFAULT 0,
      amount REAL DEFAULT 0,
      note TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS maintenance_logs (
      id TEXT PRIMARY KEY,
      date TEXT,
      machine_id TEXT NOT NULL,
      machine_name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT DEFAULT '',
      parts_cost REAL DEFAULT 0,
      labor_cost REAL DEFAULT 0,
      total_cost REAL DEFAULT 0,
      meter_at_service REAL DEFAULT 0,
      reset_service_counter INTEGER DEFAULT 0,
      vendor_name TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      time_slot TEXT DEFAULT 'Full Day (08:00 - 18:00)',
      machine_id TEXT NOT NULL,
      machine_name TEXT NOT NULL,
      customer_id TEXT,
      customer_name TEXT NOT NULL,
      driver_name TEXT DEFAULT '',
      implement TEXT DEFAULT '',
      site_location TEXT DEFAULT '',
      estimated_units REAL DEFAULT 8,
      billing_type TEXT DEFAULT 'Per Hour',
      estimated_amount REAL DEFAULT 0,
      status TEXT DEFAULT 'Scheduled',
      weather_note TEXT DEFAULT 'Clear Sky',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'owner',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Safe schema evolution for pre-existing local databases
  ensureColumn(db, 'customers', 'customer_type', "TEXT DEFAULT 'Farmer'");
  ensureColumn(db, 'customers', 'gstin', "TEXT DEFAULT ''");
  ensureColumn(db, 'machines', 'category', "TEXT DEFAULT 'Tractor'");
  ensureColumn(db, 'machines', 'meter_unit', "TEXT DEFAULT 'Hours'");
  ensureColumn(db, 'machines', 'hourly_rate', 'REAL DEFAULT 900');
  ensureColumn(db, 'machines', 'purchase_cost', 'REAL DEFAULT 0');
  ensureColumn(db, 'machines', 'permit_expiry', "TEXT DEFAULT '2028-01-01'");
  ensureColumn(db, 'field_jobs', 'advance_paid', 'REAL DEFAULT 0');
  ensureColumn(db, 'field_jobs', 'challan_no', "TEXT DEFAULT ''");
  ensureColumn(db, 'diesel_logs', 'delta_units', 'REAL DEFAULT 0');
  ensureColumn(db, 'diesel_logs', 'actual_burn_rate', 'REAL DEFAULT 0');
  ensureColumn(db, 'drivers', 'license_no', "TEXT DEFAULT ''");
  ensureColumn(db, 'drivers', 'machine_specialty', "TEXT DEFAULT ''");
  ensureColumn(db, 'drivers', 'daily_bhatta', 'REAL DEFAULT 400');
  ensureColumn(db, 'drivers', 'overtime_rate', 'REAL DEFAULT 75');
  ensureColumn(db, 'drivers', 'advance_taken', 'REAL DEFAULT 0');
  ensureColumn(db, 'drivers', 'days_worked', 'INTEGER DEFAULT 0');

  dbInstance = db;
  return dbInstance;
}

// -------------------------------------------------------------
// Customers / Clients (Farmers & Construction Sites)
// -------------------------------------------------------------

export function getAllCustomers() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM customers ORDER BY created_at DESC').all();
  return rows.map(r => ({
    id: r.id,
    name: r.name,
    customerType: r.customer_type || 'Farmer',
    village: r.village,
    phone: r.phone,
    gstin: r.gstin || '',
    trustScore: r.trust_score,
    creditLimit: r.credit_limit,
    totalBilled: r.total_billed,
    totalPaid: r.total_paid,
    balance: r.balance,
    mandiDay: r.mandi_day,
    barterPaid: r.barter_paid,
    lastJobDate: r.last_job_date,
    history: r.history_json ? JSON.parse(r.history_json) : []
  }));
}

export function insertCustomer(c) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO customers (
      id, name, customer_type, village, phone, gstin, trust_score, credit_limit,
      total_billed, total_paid, balance, mandi_day, barter_paid,
      last_job_date, history_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    String(c.id),
    String(c.name),
    String(c.customerType || 'Farmer'),
    String(c.village || ''),
    String(c.phone || ''),
    String(c.gstin || ''),
    Number(c.trustScore ?? 85),
    Number(c.creditLimit || 50000),
    Number(c.totalBilled || 0),
    Number(c.totalPaid || 0),
    Number(c.balance || 0),
    String(c.mandiDay || 'Monday'),
    String(c.barterPaid || 'None'),
    String(c.lastJobDate || 'New Account'),
    JSON.stringify(c.history || [])
  );

  return c;
}

// -------------------------------------------------------------
// Machines (Tractors, JCBs, Excavators, Trucks, Rollers, Cranes)
// -------------------------------------------------------------

export function getAllMachines() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM machines ORDER BY created_at DESC').all();
  return rows.map(m => ({
    id: m.id,
    name: m.name,
    category: m.category || 'Tractor',
    regNo: m.reg_no,
    hp: m.hp,
    meterUnit: m.meter_unit || 'Hours',
    assignedDriver: m.assigned_driver,
    currentMeter: m.current_meter,
    fuelCapacity: m.fuel_capacity,
    fuelLevel: m.fuel_level,
    activeImplement: m.active_implement,
    status: m.status,
    serviceHoursLeft: m.service_hours_left,
    serviceInterval: m.service_interval,
    dailyHours: m.daily_hours,
    hourlyBurnRate: m.hourly_burn_rate,
    expectedBurnRate: m.expected_burn_rate,
    hourlyRate: m.hourly_rate || 900,
    purchaseCost: m.purchase_cost || 0,
    rcExpiry: m.rc_expiry,
    insuranceExpiry: m.insurance_expiry,
    pucExpiry: m.puc_expiry,
    fitnessExpiry: m.fitness_expiry,
    permitExpiry: m.permit_expiry || '2028-01-01'
  }));
}

export function insertMachine(m) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO machines (
      id, name, category, reg_no, hp, meter_unit, assigned_driver, current_meter,
      fuel_capacity, fuel_level, active_implement, status,
      service_hours_left, service_interval, daily_hours,
      hourly_burn_rate, expected_burn_rate, hourly_rate, purchase_cost,
      rc_expiry, insurance_expiry, puc_expiry, fitness_expiry, permit_expiry
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    String(m.id),
    String(m.name),
    String(m.category || 'Tractor'),
    String(m.regNo),
    String(m.hp || '50 HP'),
    String(m.meterUnit || 'Hours'),
    String(m.assignedDriver || 'Self / Owner Operated'),
    Number(m.currentMeter || 0),
    Number(m.fuelCapacity ?? 60),
    Number(m.fuelLevel ?? 30),
    String(m.activeImplement || 'None'),
    String(m.status || 'Active'),
    Number(m.serviceHoursLeft ?? (m.serviceInterval || 250)),
    Number(m.serviceInterval || 250),
    Number(m.dailyHours || 0),
    Number(m.hourlyBurnRate ?? 4.5),
    Number(m.expectedBurnRate ?? 4.5),
    Number(m.hourlyRate ?? 900),
    Number(m.purchaseCost || 0),
    String(m.rcExpiry || '2030-01-01'),
    String(m.insuranceExpiry || '2027-01-01'),
    String(m.pucExpiry || '2027-01-01'),
    String(m.fitnessExpiry || '2028-01-01'),
    String(m.permitExpiry || '2028-01-01')
  );

  return m;
}

export function updateMachineStatus(machineId, status) {
  const db = getDb();
  const res = db.prepare('UPDATE machines SET status = ? WHERE id = ?').run(String(status), String(machineId));
  return res.changes > 0;
}

// -------------------------------------------------------------
// Field & Construction Site Jobs
// -------------------------------------------------------------

export function getAllJobs() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM field_jobs ORDER BY created_at DESC').all();
  return rows.map(j => ({
    id: j.id,
    date: j.date,
    time: j.time,
    customer: j.customer,
    customerId: j.customer_id,
    machine: j.machine,
    machineId: j.machine_id,
    driver: j.driver,
    implement: j.implement,
    billingType: j.billing_type,
    rate: j.rate,
    units: j.units,
    advancePaid: j.advance_paid || 0,
    totalAmount: j.total_amount,
    startMeter: j.start_meter,
    endMeter: j.end_meter,
    fieldLocation: j.field_location,
    challanNo: j.challan_no || '',
    gpsVerified: Boolean(j.gps_verified),
    gpsCoords: j.gps_coords,
    hasPhotoProof: Boolean(j.has_photo_proof),
    isPaid: Boolean(j.is_paid),
    signatureVerified: Boolean(j.signature_verified)
  }));
}

export function insertJob(job) {
  const db = getDb();

  const insertJobTx = db.transaction(() => {
    const totalAmount = Number(job.totalAmount || 0);
    const advancePaid = job.isPaid ? totalAmount : Math.min(totalAmount, Number(job.advancePaid || 0));

    const stmt = db.prepare(`
      INSERT INTO field_jobs (
        id, date, time, customer, customer_id, machine, machine_id,
        driver, implement, billing_type, rate, units, advance_paid, total_amount,
        start_meter, end_meter, field_location, challan_no, gps_verified, gps_coords,
        has_photo_proof, is_paid, signature_verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      String(job.id),
      String(job.date),
      String(job.time || ''),
      String(job.customer),
      String(job.customerId || ''),
      String(job.machine),
      String(job.machineId || ''),
      String(job.driver || ''),
      String(job.implement || ''),
      String(job.billingType || 'Per Hour'),
      Number(job.rate || 0),
      Number(job.units || 0),
      advancePaid,
      totalAmount,
      Number(job.startMeter || 0),
      Number(job.endMeter || 0),
      String(job.fieldLocation || ''),
      String(job.challanNo || ''),
      job.gpsVerified ? 1 : 0,
      String(job.gpsCoords || ''),
      job.hasPhotoProof ? 1 : 0,
      job.isPaid ? 1 : 0,
      job.signatureVerified ? 1 : 0
    );

    // Update Machine meter & service countdown
    if (job.machineId) {
      const meterDiff = Math.max(0, Number(job.endMeter || 0) - Number(job.startMeter || 0));
      const addedMeter = meterDiff > 0
        ? meterDiff
        : (job.billingType === 'Per Hour' || job.billingType === 'Per KM' ? Number(job.units || 0) : 0);
      const addedWorkHours = job.billingType === 'Per Hour'
        ? Number(job.units || 0)
        : job.billingType === 'Per Shift'
        ? Number(job.units || 1) * 8
        : meterDiff;

      db.prepare(`
        UPDATE machines
        SET current_meter = MAX(current_meter, ?),
            daily_hours = daily_hours + ?,
            service_hours_left = service_hours_left - ?
        WHERE id = ?
      `).run(
        Number(job.endMeter || 0) > 0 ? Number(job.endMeter) : 0,
        addedWorkHours,
        addedMeter,
        String(job.machineId)
      );

      // Fallback increment if endMeter wasn't provided above current_meter
      if (!(Number(job.endMeter || 0) > 0) && addedMeter > 0) {
        db.prepare('UPDATE machines SET current_meter = current_meter + ? WHERE id = ?')
          .run(addedMeter, String(job.machineId));
      }
    }

    // Update Customer Khata balance & history
    const customer = db.prepare('SELECT * FROM customers WHERE id = ? OR LOWER(name) = LOWER(?)')
      .get(String(job.customerId || ''), String(job.customer || ''));
    if (customer) {
      let history = [];
      try {
        history = JSON.parse(customer.history_json || '[]');
      } catch (e) {
        history = [];
      }

      const unitLabel = getUnitSuffix(job.billingType);
      history.unshift({
        date: job.date,
        implement: `${job.implement}${job.challanNo ? ` [${job.challanNo}]` : ''}`,
        units: `${job.units} ${unitLabel}`,
        amount: totalAmount,
        status: job.isPaid ? 'Paid' : advancePaid > 0 ? `Part Paid (₹${advancePaid})` : 'Credit'
      });

      const dueAdded = Math.max(0, totalAmount - advancePaid);
      db.prepare(`
        UPDATE customers
        SET total_billed = total_billed + ?,
            total_paid = total_paid + ?,
            balance = balance + ?,
            last_job_date = ?,
            history_json = ?
        WHERE id = ?
      `).run(totalAmount, advancePaid, dueAdded, String(job.date), JSON.stringify(history), customer.id);
    }
  });

  insertJobTx();
  return job;
}

// -------------------------------------------------------------
// Diesel Logs & Siphon Theft Detection
// -------------------------------------------------------------

export function getAllDieselLogs() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM diesel_logs ORDER BY created_at DESC').all();
  return rows.map(d => ({
    id: d.id,
    date: d.date,
    machine: d.machine,
    machineId: d.machine_id,
    liters: d.liters,
    pricePerLiter: d.price_per_liter,
    totalCost: d.total_cost,
    pumpName: d.pump_name,
    meterReadingAtFill: d.meter_reading_at_fill,
    deltaUnits: d.delta_units || 0,
    actualBurnRate: d.actual_burn_rate || 0,
    receiptPhoto: d.receipt_photo,
    consumptionStatus: d.consumption_status,
    anomalyAlert: Boolean(d.anomaly_alert)
  }));
}

export function insertDieselLog(diesel) {
  const db = getDb();

  const insertDieselTx = db.transaction(() => {
    const stmt = db.prepare(`
      INSERT INTO diesel_logs (
        id, date, machine, machine_id, liters, price_per_liter,
        total_cost, pump_name, meter_reading_at_fill, delta_units, actual_burn_rate,
        receipt_photo, consumption_status, anomaly_alert
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      String(diesel.id),
      String(diesel.date),
      String(diesel.machine),
      String(diesel.machineId || ''),
      Number(diesel.liters || 0),
      Number(diesel.pricePerLiter || 95),
      Number(diesel.totalCost || 0),
      String(diesel.pumpName || ''),
      Number(diesel.meterReadingAtFill || 0),
      Number(diesel.deltaUnits || 0),
      Number(diesel.actualBurnRate || 0),
      String(diesel.receiptPhoto || ''),
      String(diesel.consumptionStatus || 'Normal'),
      diesel.anomalyAlert ? 1 : 0
    );

    if (diesel.machineId) {
      db.prepare(`
        UPDATE machines
        SET fuel_level = MIN(fuel_capacity, fuel_level + ?),
            hourly_burn_rate = CASE WHEN ? > 0 THEN ? ELSE hourly_burn_rate END
        WHERE id = ?
      `).run(
        Number(diesel.liters || 0),
        Number(diesel.actualBurnRate || 0),
        Number(diesel.actualBurnRate || 0),
        String(diesel.machineId)
      );
    }
  });

  insertDieselTx();
  return diesel;
}

// -------------------------------------------------------------
// Maintenance & Spare Parts Ledger
// -------------------------------------------------------------

export function getAllMaintenanceLogs() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM maintenance_logs ORDER BY created_at DESC').all();
  return rows.map(r => ({
    id: r.id,
    date: r.date,
    machineId: r.machine_id,
    machineName: r.machine_name,
    category: r.category,
    description: r.description,
    partsCost: r.parts_cost,
    laborCost: r.labor_cost,
    totalCost: r.total_cost,
    meterAtService: r.meter_at_service,
    resetServiceCounter: Boolean(r.reset_service_counter),
    vendorName: r.vendor_name
  }));
}

export function insertMaintenanceLog(log) {
  const db = getDb();
  const tx = db.transaction(() => {
    const parts = Number(log.partsCost || 0);
    const labor = Number(log.laborCost || 0);
    const total = Number(log.totalCost ?? (parts + labor));

    db.prepare(`
      INSERT INTO maintenance_logs (
        id, date, machine_id, machine_name, category, description,
        parts_cost, labor_cost, total_cost, meter_at_service, reset_service_counter, vendor_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      String(log.id),
      String(log.date),
      String(log.machineId),
      String(log.machineName),
      String(log.category),
      String(log.description || ''),
      parts,
      labor,
      total,
      Number(log.meterAtService || 0),
      log.resetServiceCounter ? 1 : 0,
      String(log.vendorName || '')
    );

    if (log.resetServiceCounter && log.machineId) {
      db.prepare('UPDATE machines SET service_hours_left = service_interval, status = ? WHERE id = ?')
        .run('Active', String(log.machineId));
    }
  });
  tx();
  return log;
}

// -------------------------------------------------------------
// Dispatch Booking Calendar & Conflict Checker
// -------------------------------------------------------------

export function getAllBookings() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM bookings ORDER BY date ASC, created_at DESC').all();
  return rows.map(b => ({
    id: b.id,
    date: b.date,
    timeSlot: b.time_slot,
    machineId: b.machine_id,
    machineName: b.machine_name,
    customerId: b.customer_id,
    customerName: b.customer_name,
    driverName: b.driver_name,
    implement: b.implement,
    siteLocation: b.site_location,
    estimatedUnits: b.estimated_units,
    billingType: b.billing_type,
    estimatedAmount: b.estimated_amount,
    status: b.status,
    weatherNote: b.weather_note
  }));
}

export function insertBooking(b) {
  const db = getDb();
  db.prepare(`
    INSERT INTO bookings (
      id, date, time_slot, machine_id, machine_name, customer_id, customer_name,
      driver_name, implement, site_location, estimated_units, billing_type,
      estimated_amount, status, weather_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(b.id),
    String(b.date),
    String(b.timeSlot || 'Full Day (08:00 - 18:00)'),
    String(b.machineId),
    String(b.machineName),
    String(b.customerId || ''),
    String(b.customerName),
    String(b.driverName || 'Self / Owner Operated'),
    String(b.implement || ''),
    String(b.siteLocation || ''),
    Number(b.estimatedUnits || 8),
    String(b.billingType || 'Per Hour'),
    Number(b.estimatedAmount || 0),
    String(b.status || 'Scheduled'),
    String(b.weatherNote || 'Clear Sky')
  );
  return b;
}

export function updateBookingStatus(bookingId, status) {
  const db = getDb();
  const res = db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(String(status), String(bookingId));
  return res.changes > 0;
}

// -------------------------------------------------------------
// Payments & Khata Settlement
// -------------------------------------------------------------

export function addPayment(customerId, amount, mode, barterDetail) {
  const db = getDb();
  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(customerId);
  if (!customer) return false;

  let history = [];
  try {
    history = JSON.parse(customer.history_json || '[]');
  } catch (e) {
    history = [];
  }

  history.unshift({
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    implement: `Payment (${mode}) ${barterDetail ? `[${barterDetail}]` : ''}`,
    units: '-',
    amount: -Number(amount),
    status: 'Paid'
  });

  db.prepare(`
    UPDATE customers
    SET total_paid = total_paid + ?,
        balance = MAX(0, balance - ?),
        barter_paid = COALESCE(?, barter_paid),
        history_json = ?
    WHERE id = ?
  `).run(
    Number(amount),
    Number(amount),
    barterDetail ? String(barterDetail) : null,
    JSON.stringify(history),
    String(customerId)
  );

  return true;
}

// -------------------------------------------------------------
// Drivers / Operators, Attendance, Bhatta & Advances
// -------------------------------------------------------------

export function getAllDrivers() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM drivers ORDER BY created_at DESC').all();
  return rows.map(d => ({
    id: d.id,
    name: d.name,
    phone: d.phone,
    licenseNo: d.license_no || '',
    machineSpecialty: d.machine_specialty || '',
    assignedMachine: d.assigned_machine,
    dailyBhatta: d.daily_bhatta ?? 400,
    overtimeRate: d.overtime_rate ?? 75,
    shiftStatus: d.shift_status || 'Active',
    bhattaBalance: d.bhatta_balance || 0,
    advanceTaken: d.advance_taken || 0,
    daysWorked: d.days_worked || 0
  }));
}

export function getAllDriverLogs() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM driver_logs ORDER BY created_at DESC').all();
  return rows.map(l => ({
    id: l.id,
    date: l.date,
    driverId: l.driver_id,
    driverName: l.driver_name,
    type: l.type,
    hoursWorked: l.hours_worked,
    amount: l.amount,
    note: l.note
  }));
}

export function insertDriver(d) {
  const db = getDb();
  const id = d.id || `drv-${Date.now()}`;
  const stmt = db.prepare(`
    INSERT INTO drivers (
      id, name, phone, license_no, machine_specialty, assigned_machine,
      daily_bhatta, overtime_rate, shift_status, bhatta_balance, advance_taken, days_worked
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    String(id),
    String(d.name || 'Operator'),
    String(d.phone || ''),
    String(d.licenseNo || ''),
    String(d.machineSpecialty || 'Multi-Machine Operator'),
    String(d.assignedMachine || 'Unassigned'),
    Number(d.dailyBhatta ?? 400),
    Number(d.overtimeRate ?? 75),
    String(d.shiftStatus || 'Active'),
    Number(d.bhattaBalance || 0),
    Number(d.advanceTaken || 0),
    Number(d.daysWorked || 0)
  );
  return {
    id,
    name: d.name,
    phone: d.phone || '',
    licenseNo: d.licenseNo || '',
    machineSpecialty: d.machineSpecialty || 'Multi-Machine Operator',
    assignedMachine: d.assignedMachine || 'Unassigned',
    dailyBhatta: Number(d.dailyBhatta ?? 400),
    overtimeRate: Number(d.overtimeRate ?? 75),
    shiftStatus: d.shiftStatus || 'Active',
    bhattaBalance: Number(d.bhattaBalance || 0),
    advanceTaken: Number(d.advanceTaken || 0),
    daysWorked: Number(d.daysWorked || 0)
  };
}

export function recordDriverAction({ driverId, type, hoursWorked = 0, amount = 0, note = '' }) {
  const db = getDb();
  const driver = db.prepare('SELECT * FROM drivers WHERE id = ?').get(String(driverId));
  if (!driver) return null;

  const tx = db.transaction(() => {
    const logId = `dlog-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const numAmt = Number(amount || 0);
    const numHours = Number(hoursWorked || 0);

    db.prepare(`
      INSERT INTO driver_logs (id, date, driver_id, driver_name, type, hours_worked, amount, note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(logId, dateStr, driver.id, driver.name, String(type), numHours, numAmt, String(note || ''));

    if (type === 'Attendance + Bhatta') {
      const creditAmt = numAmt > 0 ? numAmt : Number(driver.daily_bhatta || 400);
      db.prepare(`
        UPDATE drivers
        SET days_worked = days_worked + 1,
            bhatta_balance = bhatta_balance + ?,
            shift_status = 'On Site'
        WHERE id = ?
      `).run(creditAmt, driver.id);
    } else if (type === 'Overtime') {
      const otAmt = numAmt > 0 ? numAmt : Math.round(numHours * Number(driver.overtime_rate || 75));
      db.prepare('UPDATE drivers SET bhatta_balance = bhatta_balance + ? WHERE id = ?').run(otAmt, driver.id);
    } else if (type === 'Advance Given') {
      db.prepare('UPDATE drivers SET advance_taken = advance_taken + ? WHERE id = ?').run(numAmt, driver.id);
    } else if (type === 'Settlement / Payout') {
      db.prepare('UPDATE drivers SET bhatta_balance = MAX(0, bhatta_balance - ?), advance_taken = 0 WHERE id = ?')
        .run(numAmt, driver.id);
    }
  });

  tx();
  return {
    drivers: getAllDrivers(),
    driverLogs: getAllDriverLogs()
  };
}

// -------------------------------------------------------------
// Optional Sample Dataset Loader / Reset (for Demos & Evaluation)
// -------------------------------------------------------------

export function loadStarterDemoData() {
  const db = getDb();
  const tx = db.transaction(() => {
    for (const c of STARTER_DEMO_DATASET.customers) {
      const exists = db.prepare('SELECT id FROM customers WHERE id = ?').get(c.id);
      if (!exists) insertCustomer(c);
    }
    for (const d of STARTER_DEMO_DATASET.drivers) {
      const exists = db.prepare('SELECT id FROM drivers WHERE id = ?').get(d.id);
      if (!exists) insertDriver(d);
    }
    for (const m of STARTER_DEMO_DATASET.machines) {
      const exists = db.prepare('SELECT id FROM machines WHERE id = ?').get(m.id);
      if (!exists) insertMachine(m);
    }
    for (const j of STARTER_DEMO_DATASET.jobs) {
      const exists = db.prepare('SELECT id FROM field_jobs WHERE id = ?').get(j.id);
      if (!exists) {
        db.prepare(`
          INSERT INTO field_jobs (
            id, date, time, customer, customer_id, machine, machine_id,
            driver, implement, billing_type, rate, units, advance_paid, total_amount,
            start_meter, end_meter, field_location, challan_no, gps_verified, gps_coords,
            has_photo_proof, is_paid, signature_verified
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          j.id, j.date, j.time, j.customer, j.customerId, j.machine, j.machineId,
          j.driver, j.implement, j.billingType, j.rate, j.units, j.advancePaid || 0, j.totalAmount,
          j.startMeter, j.endMeter, j.fieldLocation, j.challanNo || '',
          j.gpsVerified ? 1 : 0, j.gpsCoords, j.hasPhotoProof ? 1 : 0, j.isPaid ? 1 : 0, j.signatureVerified ? 1 : 0
        );
      }
    }
    for (const l of STARTER_DEMO_DATASET.dieselLogs) {
      const exists = db.prepare('SELECT id FROM diesel_logs WHERE id = ?').get(l.id);
      if (!exists) {
        db.prepare(`
          INSERT INTO diesel_logs (
            id, date, machine, machine_id, liters, price_per_liter,
            total_cost, pump_name, meter_reading_at_fill, delta_units, actual_burn_rate,
            receipt_photo, consumption_status, anomaly_alert
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          l.id, l.date, l.machine, l.machineId, l.liters, l.pricePerLiter,
          l.totalCost, l.pumpName, l.meterReadingAtFill, l.deltaUnits || 0, l.actualBurnRate || 0,
          l.receiptPhoto, l.consumptionStatus, l.anomalyAlert ? 1 : 0
        );
      }
    }
    for (const mnt of STARTER_DEMO_DATASET.maintenanceLogs) {
      const exists = db.prepare('SELECT id FROM maintenance_logs WHERE id = ?').get(mnt.id);
      if (!exists) {
        db.prepare(`
          INSERT INTO maintenance_logs (
            id, date, machine_id, machine_name, category, description,
            parts_cost, labor_cost, total_cost, meter_at_service, reset_service_counter, vendor_name
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          mnt.id, mnt.date, mnt.machineId, mnt.machineName, mnt.category, mnt.description,
          mnt.partsCost, mnt.laborCost, mnt.totalCost, mnt.meterAtService, mnt.resetServiceCounter ? 1 : 0, mnt.vendorName
        );
      }
    }
    for (const b of STARTER_DEMO_DATASET.bookings) {
      const exists = db.prepare('SELECT id FROM bookings WHERE id = ?').get(b.id);
      if (!exists) insertBooking(b);
    }
  });
  tx();
  return true;
}

// -------------------------------------------------------------
// Settings & Stats
// -------------------------------------------------------------

export function getAppSetting(key, defaultValue = null) {
  const db = getDb();
  const row = db.prepare('SELECT value_json FROM app_settings WHERE key = ?').get(key);
  if (!row) return defaultValue;
  try {
    return JSON.parse(row.value_json);
  } catch (e) {
    return defaultValue;
  }
}

export function setAppSetting(key, value) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO app_settings (key, value_json, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = CURRENT_TIMESTAMP
  `);
  stmt.run(key, JSON.stringify(value));
  return value;
}

export function getDbStats() {
  const db = getDb();
  const dbPath = path.join(process.cwd(), 'tractor_record.db');
  let fileSizeKb = 0;
  try {
    const stats = fs.statSync(dbPath);
    fileSizeKb = Math.round(stats.size / 1024);
  } catch (e) {
    fileSizeKb = 0;
  }

  return {
    engine: 'SQLite (better-sqlite3)',
    filename: 'tractor_record.db',
    path: dbPath,
    fileSizeKb,
    customersCount: db.prepare('SELECT COUNT(*) as count FROM customers').get().count,
    machinesCount: db.prepare('SELECT COUNT(*) as count FROM machines').get().count,
    jobsCount: db.prepare('SELECT COUNT(*) as count FROM field_jobs').get().count,
    dieselCount: db.prepare('SELECT COUNT(*) as count FROM diesel_logs').get().count,
    driversCount: db.prepare('SELECT COUNT(*) as count FROM drivers').get().count,
    maintenanceCount: db.prepare('SELECT COUNT(*) as count FROM maintenance_logs').get().count,
    bookingsCount: db.prepare('SELECT COUNT(*) as count FROM bookings').get().count,
    usersCount: db.prepare('SELECT COUNT(*) as count FROM users').get().count,
    status: 'Active (WAL Mode)'
  };
}

// -------------------------------------------------------------
// Authentication Helpers
// -------------------------------------------------------------

export function findUserByEmail(email) {
  const db = getDb();
  if (!email) return null;
  const row = db.prepare('SELECT * FROM users WHERE LOWER(TRIM(email)) = LOWER(TRIM(?))').get(email);
  return row || null;
}

export function hashPassword(plainPassword) {
  if (!plainPassword) return '';
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(plainPassword, storedPassword) {
  if (!storedPassword || !plainPassword) return false;
  if (!storedPassword.startsWith('scrypt:')) {
    return storedPassword === plainPassword;
  }
  try {
    const parts = storedPassword.split(':');
    if (parts.length !== 3) return false;
    const salt = parts[1];
    const originalHash = parts[2];
    const hash = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
  } catch (err) {
    return false;
  }
}

export function registerUser({ email, password, name, role = 'owner' }) {
  const db = getDb();
  const cleanEmail = String(email || '').trim().toLowerCase().slice(0, 120);
  if (!cleanEmail) {
    return { error: 'invalid_email', message: 'Email or Mobile is required.' };
  }
  if (!password || String(password).length < 4) {
    return { error: 'weak_password', message: 'Password must be at least 4 characters long.' };
  }

  const existing = findUserByEmail(cleanEmail);
  if (existing) {
    return {
      error: 'already_exists',
      message: 'An account with this email/mobile already exists. Please Sign In.'
    };
  }

  const id = `usr-${Date.now()}`;
  const userName = String(name || cleanEmail.split('@')[0] || 'User').trim().slice(0, 100);
  const hashedPassword = hashPassword(String(password));

  db.prepare(`
    INSERT INTO users (id, email, password, name, role)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, cleanEmail, hashedPassword, userName, String(role).slice(0, 30));

  return {
    success: true,
    user: {
      id,
      email: cleanEmail,
      name: userName,
      role: String(role),
      avatar: userName.substring(0, 2).toUpperCase()
    }
  };
}

export function authenticateUser(email, password) {
  const db = getDb();
  const cleanEmail = String(email || '').trim().toLowerCase().slice(0, 120);
  const user = findUserByEmail(cleanEmail);
  if (!user) {
    return {
      error: 'user_not_found',
      message: 'No account found with this email or mobile. Please Sign Up.'
    };
  }

  const isMatch = verifyPassword(String(password || ''), user.password);
  if (!isMatch) {
    return {
      error: 'invalid_credentials',
      message: 'Incorrect password or PIN. Please try again.'
    };
  }

  if (!user.password.startsWith('scrypt:')) {
    try {
      db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashPassword(String(password)), user.id);
    } catch (e) {
      console.warn('Password hash upgrade warning:', e);
    }
  }

  return {
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: (user.name || 'U').substring(0, 2).toUpperCase()
    }
  };
}
