-- ========================================================
-- Tractor & Infra Record: Supabase PostgreSQL Schema
-- Copy and run this script in your Supabase SQL Editor.
-- ========================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  role TEXT DEFAULT 'owner' CHECK (role IN ('owner', 'munshi', 'driver')),
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. CUSTOMERS & CONTRACTORS (KHATA) TABLE
CREATE TABLE IF NOT EXISTS public.customers (
  id TEXT PRIMARY KEY DEFAULT ('c-' || substr(md5(random()::text), 1, 8)),
  name TEXT NOT NULL,
  customer_type TEXT DEFAULT 'Farmer',
  village TEXT,
  phone TEXT,
  gstin TEXT DEFAULT '',
  trust_score INTEGER DEFAULT 85,
  credit_limit NUMERIC DEFAULT 50000,
  total_billed NUMERIC DEFAULT 0,
  total_paid NUMERIC DEFAULT 0,
  balance NUMERIC DEFAULT 0,
  mandi_day TEXT DEFAULT 'Monday',
  barter_paid TEXT DEFAULT 'None',
  last_job_date TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. MACHINES (AGRI & CONSTRUCTION FLEET) TABLE
CREATE TABLE IF NOT EXISTS public.machines (
  id TEXT PRIMARY KEY DEFAULT ('m-' || substr(md5(random()::text), 1, 8)),
  name TEXT NOT NULL,
  category TEXT DEFAULT 'Tractor',
  reg_no TEXT NOT NULL,
  hp TEXT,
  meter_unit TEXT DEFAULT 'Hours',
  assigned_driver TEXT,
  current_meter NUMERIC DEFAULT 0,
  fuel_capacity NUMERIC DEFAULT 60,
  fuel_level NUMERIC DEFAULT 40,
  active_implement TEXT,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Idle', 'Maintenance')),
  service_hours_left NUMERIC DEFAULT 250,
  service_interval NUMERIC DEFAULT 250,
  daily_hours NUMERIC DEFAULT 0,
  hourly_burn_rate NUMERIC DEFAULT 4.5,
  expected_burn_rate NUMERIC DEFAULT 4.5,
  hourly_rate NUMERIC DEFAULT 900,
  purchase_cost NUMERIC DEFAULT 0,
  rc_expiry TEXT,
  insurance_expiry TEXT,
  puc_expiry TEXT,
  fitness_expiry TEXT,
  permit_expiry TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. FIELD & SITE OPERATIONS TABLE
CREATE TABLE IF NOT EXISTS public.field_jobs (
  id TEXT PRIMARY KEY DEFAULT ('job-' || substr(md5(random()::text), 1, 8)),
  date TEXT NOT NULL,
  time TEXT,
  customer_name TEXT NOT NULL,
  customer_id TEXT,
  machine_name TEXT NOT NULL,
  machine_id TEXT,
  driver_name TEXT,
  implement TEXT NOT NULL,
  billing_type TEXT DEFAULT 'Per Hour',
  rate NUMERIC DEFAULT 900,
  units NUMERIC DEFAULT 1,
  advance_paid NUMERIC DEFAULT 0,
  total_amount NUMERIC NOT NULL,
  start_meter NUMERIC,
  end_meter NUMERIC,
  field_location TEXT,
  challan_no TEXT DEFAULT '',
  gps_verified BOOLEAN DEFAULT true,
  gps_coords TEXT,
  has_photo_proof BOOLEAN DEFAULT true,
  is_paid BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. DIESEL LOGS TABLE
CREATE TABLE IF NOT EXISTS public.diesel_logs (
  id TEXT PRIMARY KEY DEFAULT ('dsl-' || substr(md5(random()::text), 1, 8)),
  date TEXT NOT NULL,
  machine_name TEXT NOT NULL,
  machine_id TEXT,
  liters NUMERIC NOT NULL,
  price_per_liter NUMERIC DEFAULT 94.5,
  total_cost NUMERIC NOT NULL,
  pump_name TEXT,
  meter_reading_at_fill NUMERIC,
  delta_units NUMERIC DEFAULT 0,
  actual_burn_rate NUMERIC DEFAULT 0,
  receipt_photo BOOLEAN DEFAULT true,
  consumption_status TEXT,
  anomaly_alert BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. MAINTENANCE & SPARES LEDGER TABLE
CREATE TABLE IF NOT EXISTS public.maintenance_logs (
  id TEXT PRIMARY KEY DEFAULT ('mnt-' || substr(md5(random()::text), 1, 8)),
  date TEXT NOT NULL,
  machine_id TEXT NOT NULL,
  machine_name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  parts_cost NUMERIC DEFAULT 0,
  labor_cost NUMERIC DEFAULT 0,
  total_cost NUMERIC DEFAULT 0,
  meter_at_service NUMERIC DEFAULT 0,
  reset_service_counter BOOLEAN DEFAULT false,
  vendor_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. BOOKINGS & DISPATCH SCHEDULE TABLE
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY DEFAULT ('bk-' || substr(md5(random()::text), 1, 8)),
  date TEXT NOT NULL,
  time_slot TEXT DEFAULT 'Full Day (08:00 - 18:00)',
  machine_id TEXT NOT NULL,
  machine_name TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  driver_name TEXT,
  implement TEXT,
  site_location TEXT,
  estimated_units NUMERIC DEFAULT 8,
  billing_type TEXT DEFAULT 'Per Hour',
  estimated_amount NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Scheduled',
  weather_note TEXT DEFAULT 'Clear Sky',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. OPERATORS / DRIVERS TABLE
CREATE TABLE IF NOT EXISTS public.drivers (
  id TEXT PRIMARY KEY DEFAULT ('d-' || substr(md5(random()::text), 1, 8)),
  name TEXT NOT NULL,
  phone TEXT,
  license_no TEXT,
  machine_specialty TEXT,
  assigned_machine TEXT,
  daily_bhatta NUMERIC DEFAULT 400,
  overtime_rate NUMERIC DEFAULT 75,
  shift_status TEXT DEFAULT 'Active',
  bhatta_balance NUMERIC DEFAULT 0,
  advance_taken NUMERIC DEFAULT 0,
  days_worked INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.machines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diesel_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles access" ON public.profiles FOR ALL USING (true);
CREATE POLICY "Customers access" ON public.customers FOR ALL USING (true);
CREATE POLICY "Machines access" ON public.machines FOR ALL USING (true);
CREATE POLICY "Field jobs access" ON public.field_jobs FOR ALL USING (true);
CREATE POLICY "Diesel logs access" ON public.diesel_logs FOR ALL USING (true);
CREATE POLICY "Maintenance logs access" ON public.maintenance_logs FOR ALL USING (true);
CREATE POLICY "Bookings access" ON public.bookings FOR ALL USING (true);
CREATE POLICY "Drivers access" ON public.drivers FOR ALL USING (true);
