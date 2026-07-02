import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  full_name: string;
  role: 'user' | 'admin' | 'fleet_manager';
  phone: string | null;
  company: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Vehicle = {
  id: string;
  user_id: string;
  vehicle_number: string;
  vehicle_type: 'car' | 'truck' | 'motorcycle' | 'bus' | 'van';
  make: string;
  model: string;
  year: number | null;
  color: string | null;
  status: 'active' | 'idle' | 'offline' | 'maintenance' | 'emergency';
  current_speed: number;
  fuel_level: number;
  engine_temp: number;
  battery_level: number;
  latitude: number | null;
  longitude: number | null;
  last_updated: string;
  created_at: string;
};

export type Driver = {
  id: string;
  user_id: string;
  vehicle_id: string | null;
  name: string;
  license_number: string;
  phone: string | null;
  photo_url: string | null;
  drowsiness_score: number;
  fatigue_score: number;
  attention_score: number;
  seat_belt: boolean;
  mobile_usage: boolean;
  eye_closure: boolean;
  status: 'active' | 'off_duty' | 'driving' | 'resting';
  total_distance: number;
  trips_completed: number;
  created_at: string;
  updated_at: string;
};

export type AiPrediction = {
  id: string;
  vehicle_id: string;
  user_id: string;
  accident_probability: number;
  risk_level: 'safe' | 'low' | 'medium' | 'high' | 'critical';
  suggested_action: string | null;
  speed: number | null;
  weather_condition: string | null;
  road_condition: string | null;
  driver_fatigue: number | null;
  traffic_density: string | null;
  visibility: string | null;
  time_of_day: string | null;
  created_at: string;
};

export type AccidentHistory = {
  id: string;
  vehicle_id: string;
  user_id: string;
  driver_id: string | null;
  event_type: 'crash' | 'rollover' | 'sudden_brake' | 'airbag_deployment' | 'overspeed' | 'near_miss';
  severity: 'low' | 'medium' | 'high' | 'critical';
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  emergency_notified: boolean;
  hospital_notified: boolean;
  police_notified: boolean;
  occurred_at: string;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  vehicle_id: string | null;
  type: 'overspeed' | 'accident_risk' | 'vehicle_offline' | 'engine_failure' | 'driver_fatigue' | 'fuel_low' | 'battery_low' | 'route_deviation' | 'emergency';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  read: boolean;
  created_at: string;
};

export type Report = {
  id: string;
  user_id: string;
  title: string;
  report_type: 'daily' | 'weekly' | 'monthly' | 'accident' | 'performance' | 'driver_behaviour';
  period_start: string | null;
  period_end: string | null;
  data: Record<string, unknown>;
  status: 'generating' | 'generated' | 'failed';
  created_at: string;
};
