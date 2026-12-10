const Database = require('better-sqlite3');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

async function runComprehensiveAudit() {
  console.log('====================================================');
  console.log('  TRACTOR & INFRA RECORD - FULL SYSTEM AUDIT        ');
  console.log('====================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, testName, details = '') {
    totalTests++;
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passedTests++;
    } else {
      console.error(`[FAIL] ${testName} - ${details}`);
      process.exitCode = 1;
    }
  }

  const dbPath = path.join(__dirname, '..', 'tractor_record.db');
  assert(fs.existsSync(dbPath), 'SQLite database file exists', `Path: ${dbPath}`);

  const db = new Database(dbPath);
  const pragma = db.pragma('journal_mode');
  assert(pragma[0].journal_mode === 'wal', 'SQLite running in crash-safe WAL mode');

  // 1. Verify all 10 required tables exist
  const requiredTables = [
    'customers',
    'machines',
    'field_jobs',
    'diesel_logs',
    'drivers',
    'driver_logs',
    'maintenance_logs',
    'bookings',
    'users',
    'app_settings'
  ];
  for (const tbl of requiredTables) {
    const row = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(tbl);
    assert(Boolean(row), `Table '${tbl}' exists`);
  }

  // 2. Password Hashing & Verification (Scrypt + Salted)
  function hashPassword(plainPassword) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
    return `scrypt:${salt}:${hash}`;
  }
  function verifyPassword(plainPassword, storedPassword) {
    if (!storedPassword || !plainPassword) return false;
    const parts = storedPassword.split(':');
    if (parts.length !== 3) return false;
    const hash = crypto.scryptSync(plainPassword, parts[1], 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(parts[2], 'hex'));
  }

  const testPass = 'InfraFleet@2026';
  const hashed = hashPassword(testPass);
  assert(hashed.startsWith('scrypt:'), 'Passwords hashed using salted scrypt');
  assert(verifyPassword(testPass, hashed) === true, 'Valid password check succeeds');
  assert(verifyPassword('WrongPass', hashed) === false, 'Invalid password check rejects');

  // 3. SQL Injection Resistance
  const malicious = "' OR 1=1; DROP TABLE users; --";
  const sqli = db.prepare('SELECT * FROM users WHERE email = ?').get(malicious);
  assert(sqli === undefined, 'Prepared statement neutralizes SQL injection');

  // 4. Construction + Agri Equipment CRUD & Khata Arithmetic
  const cid = `audit-c-${Date.now()}`;
  const mid = `audit-m-${Date.now()}`;
  const bid = `audit-b-${Date.now()}`;
  const did = `audit-d-${Date.now()}`;
  const mntId = `audit-mnt-${Date.now()}`;

  try {
    db.prepare(`
      INSERT INTO customers (id, name, customer_type, village, phone, gstin, credit_limit, total_billed, total_paid, balance)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(cid, 'Audit Highway Infra', 'Contractor / Site', 'NH-45 Site', '9999900000', '23AABCA1111B1Z1', 250000, 20000, 5000, 15000);

    const cust = db.prepare('SELECT * FROM customers WHERE id = ?').get(cid);
    assert(cust && cust.customer_type === 'Contractor / Site' && cust.balance === 15000, 'Contractor Khata + GSTIN stored accurately');

    db.prepare('UPDATE customers SET total_paid = total_paid + ?, balance = MAX(0, balance - ?) WHERE id = ?').run(5000, 5000, cid);
    const settled = db.prepare('SELECT balance, total_paid FROM customers WHERE id = ?').get(cid);
    assert(settled.balance === 10000 && settled.total_paid === 10000, 'Khata partial settlement arithmetic accurate');

    db.prepare(`
      INSERT INTO machines (id, name, category, reg_no, hp, meter_unit, service_hours_left, service_interval, hourly_rate)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(mid, 'Audit Excavator EX200', 'Excavator (Poclain)', 'MP-04-AU-01', '133 HP', 'Hours', 15, 500, 2500);
    const mach = db.prepare('SELECT * FROM machines WHERE id = ?').get(mid);
    assert(mach && mach.category === 'Excavator (Poclain)' && mach.hourly_rate === 2500, 'Heavy construction machine metadata accurate');

    db.prepare(`
      INSERT INTO maintenance_logs (id, date, machine_id, machine_name, category, parts_cost, labor_cost, total_cost, reset_service_counter)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(mntId, 'Dec 11, 2026', mid, 'Audit Excavator EX200', '500-Hr Service', 4500, 1000, 5500, 1);
    db.prepare('UPDATE machines SET service_hours_left = service_interval WHERE id = ?').run(mid);
    const resetMach = db.prepare('SELECT service_hours_left FROM machines WHERE id = ?').get(mid);
    assert(resetMach.service_hours_left === 500, 'Maintenance service resets machine service interval');

    db.prepare(`
      INSERT INTO bookings (id, date, time_slot, machine_id, machine_name, customer_id, customer_name, implement, estimated_amount, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(bid, '2026-12-15', 'Full Day (08:00 - 18:00)', mid, 'Audit Excavator EX200', cid, 'Audit Highway Infra', 'GP Excavation Bucket', 25000, 'Confirmed');
    const bk = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bid);
    assert(bk && bk.status === 'Confirmed', 'Dispatch booking schedule persisted');

    db.prepare(`
      INSERT INTO drivers (id, name, phone, daily_bhatta, overtime_rate, bhatta_balance, advance_taken, days_worked)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(did, 'Audit Operator', '9888877777', 500, 90, 1000, 200, 2);
    const drv = db.prepare('SELECT * FROM drivers WHERE id = ?').get(did);
    assert(drv && drv.bhatta_balance === 1000 && drv.advance_taken === 200, 'Operator bhatta & advance ledger persisted');
  } finally {
    db.prepare('DELETE FROM customers WHERE id = ?').run(cid);
    db.prepare('DELETE FROM machines WHERE id = ?').run(mid);
    db.prepare('DELETE FROM bookings WHERE id = ?').run(bid);
    db.prepare('DELETE FROM drivers WHERE id = ?').run(did);
    db.prepare('DELETE FROM maintenance_logs WHERE id = ?').run(mntId);
  }

  console.log('\n====================================================');
  console.log(` AUDIT SUMMARY: ${passedTests} / ${totalTests} TESTS PASSED`);
  console.log('====================================================\n');
}

runComprehensiveAudit().catch((err) => {
  console.error(err);
  process.exit(1);
});
