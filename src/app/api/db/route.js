import { NextResponse } from 'next/server';
import {
  getAllCustomers,
  getAllMachines,
  getAllJobs,
  getAllDieselLogs,
  getAllDrivers,
  getAllDriverLogs,
  getAllMaintenanceLogs,
  getAllBookings,
  insertCustomer,
  insertMachine,
  updateMachineStatus,
  insertJob,
  insertDieselLog,
  insertMaintenanceLog,
  insertBooking,
  updateBookingStatus,
  insertDriver,
  recordDriverAction,
  addPayment,
  loadStarterDemoData,
  getDbStats,
  registerUser,
  authenticateUser,
  getAppSetting,
  setAppSetting
} from '../../../lib/sqliteDb';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';

    if (type === 'rates') {
      return NextResponse.json({ success: true, rates: getAppSetting('default_rates', null) });
    }
    if (type === 'business_profile') {
      return NextResponse.json({ success: true, profile: getAppSetting('business_profile', null) });
    }
    if (type === 'stats') {
      return NextResponse.json({ success: true, stats: getDbStats() });
    }
    if (type === 'customers') {
      return NextResponse.json({ success: true, customers: getAllCustomers() });
    }
    if (type === 'machines') {
      return NextResponse.json({ success: true, machines: getAllMachines() });
    }
    if (type === 'jobs') {
      return NextResponse.json({ success: true, jobs: getAllJobs() });
    }
    if (type === 'diesel') {
      return NextResponse.json({ success: true, dieselLogs: getAllDieselLogs() });
    }
    if (type === 'maintenance') {
      return NextResponse.json({ success: true, maintenanceLogs: getAllMaintenanceLogs() });
    }
    if (type === 'bookings') {
      return NextResponse.json({ success: true, bookings: getAllBookings() });
    }

    const [
      customers,
      machines,
      jobs,
      dieselLogs,
      drivers,
      driverLogs,
      maintenanceLogs,
      bookings,
      stats,
      rates,
      businessProfile
    ] = [
      getAllCustomers(),
      getAllMachines(),
      getAllJobs(),
      getAllDieselLogs(),
      getAllDrivers(),
      getAllDriverLogs(),
      getAllMaintenanceLogs(),
      getAllBookings(),
      getDbStats(),
      getAppSetting('default_rates', null),
      getAppSetting('business_profile', null)
    ];

    return NextResponse.json({
      success: true,
      database: 'SQLite',
      stats,
      customers,
      machines,
      jobs,
      dieselLogs,
      drivers,
      driverLogs,
      maintenanceLogs,
      bookings,
      rates,
      businessProfile
    });
  } catch (err) {
    console.error('SQLite GET Error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'SQLite query failed' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, data } = body;

    if (action === 'auth_signup') {
      const res = registerUser(data);
      if (res.error) {
        return NextResponse.json({
          success: false,
          error: res.message,
          code: res.error,
          alreadyExists: res.error === 'already_exists'
        }, { status: 400 });
      }
      return NextResponse.json({ success: true, user: res.user });
    }

    if (action === 'auth_signin') {
      const { email, password } = data;
      const res = authenticateUser(email, password);
      if (res.error) {
        return NextResponse.json({
          success: false,
          error: res.message,
          code: res.error,
          notFound: res.error === 'user_not_found',
          invalidCredentials: res.error === 'invalid_credentials'
        }, { status: 400 });
      }
      return NextResponse.json({ success: true, user: res.user });
    }

    if (action === 'insert_customer') {
      return NextResponse.json({ success: true, data: insertCustomer(data) });
    }

    if (action === 'insert_machine') {
      return NextResponse.json({ success: true, data: insertMachine(data) });
    }

    if (action === 'update_machine_status') {
      const ok = updateMachineStatus(data.machineId, data.status);
      return NextResponse.json({ success: ok });
    }

    if (action === 'insert_job') {
      return NextResponse.json({ success: true, data: insertJob(data) });
    }

    if (action === 'insert_diesel') {
      return NextResponse.json({ success: true, data: insertDieselLog(data) });
    }

    if (action === 'insert_maintenance') {
      return NextResponse.json({ success: true, data: insertMaintenanceLog(data) });
    }

    if (action === 'insert_booking') {
      return NextResponse.json({ success: true, data: insertBooking(data) });
    }

    if (action === 'update_booking_status') {
      const ok = updateBookingStatus(data.bookingId, data.status);
      return NextResponse.json({ success: ok });
    }

    if (action === 'insert_driver') {
      return NextResponse.json({ success: true, data: insertDriver(data) });
    }

    if (action === 'driver_action') {
      const result = recordDriverAction(data);
      return NextResponse.json({ success: Boolean(result), ...result });
    }

    if (action === 'add_payment') {
      const { customerId, amount, mode, barterDetail } = data;
      const ok = addPayment(customerId, amount, mode, barterDetail);
      return NextResponse.json({ success: ok });
    }

    if (action === 'save_rates') {
      return NextResponse.json({ success: true, data: setAppSetting('default_rates', data) });
    }

    if (action === 'save_business_profile') {
      return NextResponse.json({ success: true, data: setAppSetting('business_profile', data) });
    }

    if (action === 'load_demo_data') {
      loadStarterDemoData();
      return NextResponse.json({
        success: true,
        customers: getAllCustomers(),
        machines: getAllMachines(),
        jobs: getAllJobs(),
        dieselLogs: getAllDieselLogs(),
        drivers: getAllDrivers(),
        driverLogs: getAllDriverLogs(),
        maintenanceLogs: getAllMaintenanceLogs(),
        bookings: getAllBookings(),
        stats: getDbStats()
      });
    }

    return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    console.error('SQLite POST Error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'SQLite mutation failed' },
      { status: 500 }
    );
  }
}
