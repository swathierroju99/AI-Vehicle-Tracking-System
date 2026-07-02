/*
# AI-Powered Smart Vehicle Tracking and Accident Prevention System Schema

## Overview
Full schema for a vehicle tracking and accident prevention system with:
- User profiles and authentication integration
- Vehicle management with real-time telemetry
- Driver profiles with monitoring data
- GPS/location history
- Accident history and emergency events
- AI predictions and risk assessments
- Notifications and alerts
- Reports

## Tables

1. `profiles` - Extended user profiles linked to auth.users
2. `vehicles` - Fleet vehicles with telemetry data
3. `drivers` - Driver profiles with monitoring scores
4. `gps_data` - Real-time GPS and telemetry records
5. `accident_history` - Historical accident/emergency events
6. `ai_predictions` - AI risk prediction results
7. `notifications` - Alert and notification log
8. `reports` - Generated report metadata

## Security
- RLS enabled on all tables
- Multi-user with owner-scoped policies
- Authenticated users only
*/

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'fleet_manager')),
  phone text,
  company text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_number text NOT NULL,
  vehicle_type text NOT NULL DEFAULT 'car' CHECK (vehicle_type IN ('car', 'truck', 'motorcycle', 'bus', 'van')),
  make text NOT NULL DEFAULT '',
  model text NOT NULL DEFAULT '',
  year integer,
  color text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'idle', 'offline', 'maintenance', 'emergency')),
  current_speed numeric(5,2) DEFAULT 0,
  fuel_level numeric(5,2) DEFAULT 100,
  engine_temp numeric(6,2) DEFAULT 90,
  battery_level numeric(5,2) DEFAULT 100,
  latitude numeric(10,7),
  longitude numeric(10,7),
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_vehicles" ON vehicles;
CREATE POLICY "select_own_vehicles" ON vehicles FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_vehicles" ON vehicles;
CREATE POLICY "insert_own_vehicles" ON vehicles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_vehicles" ON vehicles;
CREATE POLICY "update_own_vehicles" ON vehicles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_vehicles" ON vehicles;
CREATE POLICY "delete_own_vehicles" ON vehicles FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Drivers table
CREATE TABLE IF NOT EXISTS drivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE SET NULL,
  name text NOT NULL,
  license_number text NOT NULL,
  phone text,
  photo_url text,
  drowsiness_score numeric(4,2) DEFAULT 0,
  fatigue_score numeric(4,2) DEFAULT 0,
  attention_score numeric(4,2) DEFAULT 100,
  seat_belt boolean DEFAULT true,
  mobile_usage boolean DEFAULT false,
  eye_closure boolean DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'off_duty', 'driving', 'resting')),
  total_distance numeric(10,2) DEFAULT 0,
  trips_completed integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_drivers" ON drivers;
CREATE POLICY "select_own_drivers" ON drivers FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_drivers" ON drivers;
CREATE POLICY "insert_own_drivers" ON drivers FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_drivers" ON drivers;
CREATE POLICY "update_own_drivers" ON drivers FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_drivers" ON drivers;
CREATE POLICY "delete_own_drivers" ON drivers FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- GPS data / telemetry history
CREATE TABLE IF NOT EXISTS gps_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  latitude numeric(10,7) NOT NULL,
  longitude numeric(10,7) NOT NULL,
  speed numeric(5,2) DEFAULT 0,
  heading numeric(5,2) DEFAULT 0,
  altitude numeric(8,2),
  recorded_at timestamptz DEFAULT now()
);

ALTER TABLE gps_data ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_gps" ON gps_data;
CREATE POLICY "select_own_gps" ON gps_data FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_gps" ON gps_data;
CREATE POLICY "insert_own_gps" ON gps_data FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_gps" ON gps_data;
CREATE POLICY "update_own_gps" ON gps_data FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_gps" ON gps_data;
CREATE POLICY "delete_own_gps" ON gps_data FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- AI Predictions table
CREATE TABLE IF NOT EXISTS ai_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  accident_probability numeric(5,2) NOT NULL DEFAULT 0,
  risk_level text NOT NULL DEFAULT 'safe' CHECK (risk_level IN ('safe', 'low', 'medium', 'high', 'critical')),
  suggested_action text,
  speed numeric(5,2),
  weather_condition text,
  road_condition text,
  driver_fatigue numeric(4,2),
  traffic_density text,
  visibility text,
  time_of_day text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ai_predictions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_predictions" ON ai_predictions;
CREATE POLICY "select_own_predictions" ON ai_predictions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_predictions" ON ai_predictions;
CREATE POLICY "insert_own_predictions" ON ai_predictions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_predictions" ON ai_predictions;
CREATE POLICY "update_own_predictions" ON ai_predictions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_predictions" ON ai_predictions;
CREATE POLICY "delete_own_predictions" ON ai_predictions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Accident history
CREATE TABLE IF NOT EXISTS accident_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  driver_id uuid REFERENCES drivers(id) ON DELETE SET NULL,
  event_type text NOT NULL CHECK (event_type IN ('crash', 'rollover', 'sudden_brake', 'airbag_deployment', 'overspeed', 'near_miss')),
  severity text NOT NULL DEFAULT 'low' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  latitude numeric(10,7),
  longitude numeric(10,7),
  description text,
  emergency_notified boolean DEFAULT false,
  hospital_notified boolean DEFAULT false,
  police_notified boolean DEFAULT false,
  occurred_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE accident_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_accidents" ON accident_history;
CREATE POLICY "select_own_accidents" ON accident_history FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_accidents" ON accident_history;
CREATE POLICY "insert_own_accidents" ON accident_history FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_accidents" ON accident_history;
CREATE POLICY "update_own_accidents" ON accident_history FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_accidents" ON accident_history;
CREATE POLICY "delete_own_accidents" ON accident_history FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('overspeed', 'accident_risk', 'vehicle_offline', 'engine_failure', 'driver_fatigue', 'fuel_low', 'battery_low', 'route_deviation', 'emergency')),
  title text NOT NULL,
  message text NOT NULL,
  severity text NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'error', 'critical')),
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Reports
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  report_type text NOT NULL CHECK (report_type IN ('daily', 'weekly', 'monthly', 'accident', 'performance', 'driver_behaviour')),
  period_start date,
  period_end date,
  data jsonb DEFAULT '{}',
  status text DEFAULT 'generated' CHECK (status IN ('generating', 'generated', 'failed')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_reports" ON reports;
CREATE POLICY "select_own_reports" ON reports FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_reports" ON reports;
CREATE POLICY "insert_own_reports" ON reports FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_reports" ON reports;
CREATE POLICY "update_own_reports" ON reports FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_reports" ON reports;
CREATE POLICY "delete_own_reports" ON reports FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_vehicles_user_id ON vehicles(user_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);
CREATE INDEX IF NOT EXISTS idx_drivers_user_id ON drivers(user_id);
CREATE INDEX IF NOT EXISTS idx_gps_data_vehicle_id ON gps_data(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_gps_data_recorded_at ON gps_data(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_predictions_vehicle_id ON ai_predictions(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_accident_history_vehicle_id ON accident_history(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
