// ============================================================
// AirPulse Mock Data
// ============================================================

export type AQILevel = 'Good' | 'Moderate' | 'Unhealthy for Sensitive' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';

export function getAQILevel(aqi: number): AQILevel {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export function getAQIColor(aqi: number): string {
  if (aqi <= 50) return '#22c55e';
  if (aqi <= 100) return '#eab308';
  if (aqi <= 150) return '#f97316';
  if (aqi <= 200) return '#ef4444';
  if (aqi <= 300) return '#8b5cf6';
  return '#7c2d12';
}

export function getAQIColorClass(aqi: number): string {
  if (aqi <= 50) return 'text-aqi-good';
  if (aqi <= 100) return 'text-aqi-moderate';
  if (aqi <= 150) return 'text-aqi-sensitive';
  if (aqi <= 200) return 'text-aqi-unhealthy';
  if (aqi <= 300) return 'text-aqi-very-unhealthy';
  return 'text-aqi-hazardous';
}

export function getAQIBgClass(aqi: number): string {
  if (aqi <= 50) return 'bg-aqi-good';
  if (aqi <= 100) return 'bg-aqi-moderate';
  if (aqi <= 150) return 'bg-aqi-sensitive';
  if (aqi <= 200) return 'bg-aqi-unhealthy';
  if (aqi <= 300) return 'bg-aqi-very-unhealthy';
  return 'bg-aqi-hazardous';
}

export function getAQIBorderClass(aqi: number): string {
  if (aqi <= 50) return 'border-aqi-good';
  if (aqi <= 100) return 'border-aqi-moderate';
  if (aqi <= 150) return 'border-aqi-sensitive';
  if (aqi <= 200) return 'border-aqi-unhealthy';
  if (aqi <= 300) return 'border-aqi-very-unhealthy';
  return 'border-aqi-hazardous';
}

// ============================================================
// Current City Data
// ============================================================
export const currentCityData = {
  city: 'Chennai',
  state: 'Tamil Nadu',
  aqi: 167,
  status: 'Unhealthy' as AQILevel,
  timestamp: 'Saturday, 21 Feb 2026 — 10:34 AM',
  wind: '12 km/h NE',
  humidity: '68%',
  temperature: '31°C',
  healthRecommendation: 'Sensitive groups should avoid outdoor activities. General public should limit prolonged outdoor exertion.',
  pollutants: {
    pm25: { value: 67.3, unit: 'μg/m³', aqi: 167 },
    pm10: { value: 89.1, unit: 'μg/m³', aqi: 90 },
    no2: { value: 34.2, unit: 'μg/m³', aqi: 35 },
    o3: { value: 112.4, unit: 'μg/m³', aqi: 130 },
    co: { value: 0.8, unit: 'ppm', aqi: 8 },
    so2: { value: 15.3, unit: 'μg/m³', aqi: 22 },
  }
};

// ============================================================
// Stations
// ============================================================
export interface Station {
  id: string;
  name: string;
  aqi: number;
  lat: number;
  lng: number;
}

export const stations: Station[] = [
  { id: '1', name: 'T. Nagar', aqi: 167, lat: 13.0418, lng: 80.2341 },
  { id: '2', name: 'Anna Nagar', aqi: 143, lat: 13.0850, lng: 80.2101 },
  { id: '3', name: 'Guindy', aqi: 189, lat: 13.0067, lng: 80.2206 },
  { id: '4', name: 'Adyar', aqi: 134, lat: 13.0067, lng: 80.2569 },
  { id: '5', name: 'Velachery', aqi: 201, lat: 12.9815, lng: 80.2180 },
];

// ============================================================
// Hourly AQI — 24h Chennai
// ============================================================
export const hourlyAQI24h = [
  { hour: '12AM', aqi: 95 },
  { hour: '2AM', aqi: 88 },
  { hour: '4AM', aqi: 76 },
  { hour: '6AM', aqi: 120 },
  { hour: '8AM', aqi: 180 },
  { hour: '10AM', aqi: 167 },
  { hour: '12PM', aqi: 130 },
  { hour: '2PM', aqi: 118 },
  { hour: '4PM', aqi: 125 },
  { hour: '6PM', aqi: 155 },
  { hour: '8PM', aqi: 162 },
  { hour: '10PM', aqi: 145 },
];

// ============================================================
// 7-day AQI data
// ============================================================
export const weeklyAQI = [
  { date: 'Feb 15', aqi: 47, pm25: 12.1, pm10: 38.4 },
  { date: 'Feb 16', aqi: 85, pm25: 28.3, pm10: 55.2 },
  { date: 'Feb 17', aqi: 112, pm25: 41.7, pm10: 67.8 },
  { date: 'Feb 18', aqi: 201, pm25: 78.4, pm10: 98.6 },
  { date: 'Feb 19', aqi: 178, pm25: 65.2, pm10: 84.3 },
  { date: 'Feb 20', aqi: 156, pm25: 58.9, pm10: 76.1 },
  { date: 'Feb 21', aqi: 167, pm25: 67.3, pm10: 89.1 },
];

// ============================================================
// 30-day AQI data
// ============================================================
export const monthlyAQI = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const base = 80 + Math.sin(i * 0.4) * 60 + Math.random() * 40;
  return {
    date: `Feb ${String(day).padStart(2, '0')}`,
    aqi: Math.round(Math.max(30, Math.min(250, base))),
    pm25: Math.round((base * 0.4 + Math.random() * 10) * 10) / 10,
    pm10: Math.round((base * 0.55 + Math.random() * 15) * 10) / 10,
  };
});

// ============================================================
// 7-day prediction
// ============================================================
export interface DayPrediction {
  day: string;
  date: string;
  aqi: number;
  minAqi: number;
  maxAqi: number;
  weather: 'sunny' | 'cloudy' | 'rainy';
}

export const predictions: DayPrediction[] = [
  { day: 'Sat', date: 'Feb 22', aqi: 162, minAqi: 145, maxAqi: 178, weather: 'sunny' },
  { day: 'Sun', date: 'Feb 23', aqi: 175, minAqi: 155, maxAqi: 192, weather: 'cloudy' },
  { day: 'Mon', date: 'Feb 24', aqi: 198, minAqi: 172, maxAqi: 215, weather: 'cloudy' },
  { day: 'Tue', date: 'Feb 25', aqi: 143, minAqi: 120, maxAqi: 165, weather: 'rainy' },
  { day: 'Wed', date: 'Feb 26', aqi: 112, minAqi: 95, maxAqi: 132, weather: 'rainy' },
  { day: 'Thu', date: 'Feb 27', aqi: 89, minAqi: 72, maxAqi: 108, weather: 'sunny' },
  { day: 'Fri', date: 'Feb 28', aqi: 78, minAqi: 58, maxAqi: 98, weather: 'sunny' },
];

// Historical + predicted combined for chart (last 14 + next 7)
export const predictionChartData = [
  // Historical (last 14 days)
  { date: 'Feb 7', historical: 134, predicted: null, lower: null, upper: null },
  { date: 'Feb 8', historical: 98, predicted: null, lower: null, upper: null },
  { date: 'Feb 9', historical: 112, predicted: null, lower: null, upper: null },
  { date: 'Feb 10', historical: 145, predicted: null, lower: null, upper: null },
  { date: 'Feb 11', historical: 167, predicted: null, lower: null, upper: null },
  { date: 'Feb 12', historical: 189, predicted: null, lower: null, upper: null },
  { date: 'Feb 13', historical: 201, predicted: null, lower: null, upper: null },
  { date: 'Feb 14', historical: 178, predicted: null, lower: null, upper: null },
  { date: 'Feb 15', historical: 47, predicted: null, lower: null, upper: null },
  { date: 'Feb 16', historical: 85, predicted: null, lower: null, upper: null },
  { date: 'Feb 17', historical: 112, predicted: null, lower: null, upper: null },
  { date: 'Feb 18', historical: 201, predicted: null, lower: null, upper: null },
  { date: 'Feb 19', historical: 178, predicted: null, lower: null, upper: null },
  { date: 'Feb 20', historical: 156, predicted: null, lower: null, upper: null },
  { date: 'Feb 21 (Today)', historical: 167, predicted: 167, lower: 155, upper: 178 },
  // Predicted
  { date: 'Feb 22', historical: null, predicted: 162, lower: 145, upper: 178 },
  { date: 'Feb 23', historical: null, predicted: 175, lower: 155, upper: 192 },
  { date: 'Feb 24', historical: null, predicted: 198, lower: 172, upper: 215 },
  { date: 'Feb 25', historical: null, predicted: 143, lower: 120, upper: 165 },
  { date: 'Feb 26', historical: null, predicted: 112, lower: 95, upper: 132 },
  { date: 'Feb 27', historical: null, predicted: 89, lower: 72, upper: 108 },
  { date: 'Feb 28', historical: null, predicted: 78, lower: 58, upper: 98 },
];

// ============================================================
// Alerts
// ============================================================
export interface Alert {
  id: string;
  pollutant: string;
  condition: 'greater' | 'less' | 'equal';
  threshold: number;
  unit: string;
  city: string;
  channels: ('browser' | 'email' | 'whatsapp')[];
  frequency: 'once' | 'hourly' | 'every6h';
  active: boolean;
  lastTriggered: string;
  timesTriggeredToday: number;
  borderColor: string;
}

export const alertsData: Alert[] = [
  {
    id: '1',
    pollutant: 'AQI',
    condition: 'greater',
    threshold: 150,
    unit: 'AQI',
    city: 'Chennai',
    channels: ['browser', 'email'],
    frequency: 'every6h',
    active: true,
    lastTriggered: '2 hours ago',
    timesTriggeredToday: 2,
    borderColor: '#ef4444',
  },
  {
    id: '2',
    pollutant: 'PM2.5',
    condition: 'greater',
    threshold: 60,
    unit: 'μg/m³',
    city: 'Chennai',
    channels: ['email', 'whatsapp'],
    frequency: 'once',
    active: true,
    lastTriggered: 'Yesterday 6:45 PM',
    timesTriggeredToday: 0,
    borderColor: '#f59e0b',
  },
  {
    id: '3',
    pollutant: 'AQI',
    condition: 'greater',
    threshold: 100,
    unit: 'AQI',
    city: 'Mumbai',
    channels: ['browser'],
    frequency: 'hourly',
    active: false,
    lastTriggered: '3 days ago',
    timesTriggeredToday: 0,
    borderColor: '#eab308',
  },
];

// ============================================================
// Active alerts on dashboard
// ============================================================
export const activeAlerts = [
  {
    id: 'a1',
    level: 'error' as const,
    color: '#ef4444',
    message: 'PM2.5 exceeded 60 μg/m³ threshold',
    time: '2 hrs ago',
  },
  {
    id: 'a2',
    level: 'warning' as const,
    color: '#f97316',
    message: 'AQI crossed 150',
    time: 'Yesterday 6PM',
  },
  {
    id: 'a3',
    level: 'info' as const,
    color: '#eab308',
    message: 'Ozone moderate level detected',
    time: 'Today 9AM',
  },
];

// ============================================================
// Notification history
// ============================================================
export const notificationHistory = [
  { id: 'n1', time: 'Feb 21, 10:30 AM', city: 'Chennai', pollutant: 'AQI', value: 167, threshold: 150, channel: 'Browser', status: 'Delivered' as const },
  { id: 'n2', time: 'Feb 21, 04:30 AM', city: 'Chennai', pollutant: 'PM2.5', value: 67.3, threshold: 60, channel: 'Email', status: 'Delivered' as const },
  { id: 'n3', time: 'Feb 20, 06:15 PM', city: 'Chennai', pollutant: 'AQI', value: 156, threshold: 150, channel: 'Browser', status: 'Delivered' as const },
  { id: 'n4', time: 'Feb 20, 12:00 PM', city: 'Chennai', pollutant: 'AQI', value: 152, threshold: 150, channel: 'Email', status: 'Failed' as const },
  { id: 'n5', time: 'Feb 19, 08:00 AM', city: 'Chennai', pollutant: 'PM2.5', value: 65.2, threshold: 60, channel: 'WhatsApp', status: 'Delivered' as const },
  { id: 'n6', time: 'Feb 19, 02:00 AM', city: 'Mumbai', pollutant: 'AQI', value: 103, threshold: 100, channel: 'Browser', status: 'Pending' as const },
  { id: 'n7', time: 'Feb 18, 06:00 PM', city: 'Chennai', pollutant: 'AQI', value: 201, threshold: 150, channel: 'Email', status: 'Delivered' as const },
  { id: 'n8', time: 'Feb 18, 12:00 PM', city: 'Chennai', pollutant: 'AQI', value: 189, threshold: 150, channel: 'Browser', status: 'Delivered' as const },
];

// ============================================================
// Notifications for bell
// ============================================================
export const notifications = [
  { id: 'nb1', title: 'AQI Alert: Chennai', message: 'AQI has risen to 167 — Unhealthy levels', time: '2 min ago', read: false },
  { id: 'nb2', title: 'PM2.5 Threshold Exceeded', message: 'PM2.5 at 67.3 μg/m³ in T. Nagar', time: '1 hr ago', read: false },
  { id: 'nb3', title: 'Daily Summary Ready', message: 'Your air quality report for Feb 20 is ready', time: '8 hrs ago', read: false },
];

// ============================================================
// User Profile
// ============================================================
export const userProfile = {
  name: 'Dhanush Kumar',
  email: 'dhanush@example.com',
  initials: 'DK',
  memberSince: 'January 2026',
  plan: 'Free Plan',
  totalAlerts: 3,
  citiesMonitored: 2,
  reportsDownloaded: 7,
  status: 'Active',
  preferences: {
    emailNotifications: true,
    browserNotifications: true,
    whatsappAlerts: false,
    dailySummary: true,
    weeklyReport: false,
    aqiUnit: 'us' as 'us' | 'india' | 'both',
    defaultCity: 'Chennai, Tamil Nadu',
  },
  cities: [
    { name: 'Chennai, Tamil Nadu', primary: true },
    { name: 'Mumbai, Maharashtra', primary: false },
  ],
};

// ============================================================
// Cities list for search
// ============================================================
export const cities = [
  { name: 'Chennai', state: 'Tamil Nadu', aqi: 167 },
  { name: 'Mumbai', state: 'Maharashtra', aqi: 134 },
  { name: 'Delhi', state: 'Delhi', aqi: 225 },
  { name: 'Bangalore', state: 'Karnataka', aqi: 78 },
  { name: 'Hyderabad', state: 'Telangana', aqi: 92 },
  { name: 'Kolkata', state: 'West Bengal', aqi: 185 },
  { name: 'Pune', state: 'Maharashtra', aqi: 103 },
  { name: 'Ahmedabad', state: 'Gujarat', aqi: 156 },
  { name: 'Jaipur', state: 'Rajasthan', aqi: 198 },
  { name: 'Lucknow', state: 'Uttar Pradesh', aqi: 212 },
];

// ============================================================
// History table data (15 rows)
// ============================================================
export const historyTableData = [
  { date: 'Feb 21', aqi: 167, pm25: 67.3, pm10: 89.1, no2: 34.2, o3: 112.4, co: 0.8, so2: 15.3 },
  { date: 'Feb 20', aqi: 156, pm25: 58.9, pm10: 76.1, no2: 28.7, o3: 98.2, co: 0.6, so2: 12.1 },
  { date: 'Feb 19', aqi: 178, pm25: 65.2, pm10: 84.3, no2: 31.4, o3: 108.7, co: 0.7, so2: 14.5 },
  { date: 'Feb 18', aqi: 201, pm25: 78.4, pm10: 98.6, no2: 42.1, o3: 127.3, co: 1.1, so2: 19.8 },
  { date: 'Feb 17', aqi: 112, pm25: 41.7, pm10: 67.8, no2: 22.8, o3: 88.4, co: 0.5, so2: 10.2 },
  { date: 'Feb 16', aqi: 85, pm25: 28.3, pm10: 55.2, no2: 18.4, o3: 74.6, co: 0.4, so2: 8.7 },
  { date: 'Feb 15', aqi: 47, pm25: 12.1, pm10: 38.4, no2: 10.2, o3: 52.1, co: 0.2, so2: 4.3 },
  { date: 'Feb 14', aqi: 134, pm25: 52.6, pm10: 74.2, no2: 26.8, o3: 94.3, co: 0.6, so2: 12.8 },
  { date: 'Feb 13', aqi: 167, pm25: 64.8, pm10: 88.7, no2: 33.4, o3: 111.2, co: 0.8, so2: 15.1 },
  { date: 'Feb 12', aqi: 189, pm25: 72.3, pm10: 93.4, no2: 38.9, o3: 119.7, co: 0.9, so2: 17.4 },
  { date: 'Feb 11', aqi: 145, pm25: 55.1, pm10: 77.8, no2: 29.3, o3: 99.8, co: 0.7, so2: 13.2 },
  { date: 'Feb 10', aqi: 98, pm25: 34.2, pm10: 62.1, no2: 20.7, o3: 81.4, co: 0.4, so2: 9.6 },
  { date: 'Feb 09', aqi: 123, pm25: 46.7, pm10: 71.3, no2: 24.8, o3: 91.6, co: 0.5, so2: 11.4 },
  { date: 'Feb 08', aqi: 76, pm25: 22.4, pm10: 48.7, no2: 15.3, o3: 64.2, co: 0.3, so2: 6.8 },
  { date: 'Feb 07', aqi: 134, pm25: 51.8, pm10: 73.6, no2: 27.1, o3: 93.7, co: 0.6, so2: 12.5 },
];
