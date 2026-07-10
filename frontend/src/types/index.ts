export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'PATIENT' | 'CHW' | 'PROVIDER' | 'ADMIN';
  language?: string;
  district?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface SymptomCheckResult {
  id?: string;
  possibleConditions: Array<{ name: string; probability: string; description: string }>;
  urgency: 'low' | 'medium' | 'high' | 'emergency';
  nextSteps: string[];
  disclaimer: string;
}

export interface Appointment {
  id: string;
  date: string;
  time: string;
  reason: string;
  status: string;
  patient?: { firstName: string; lastName: string; phone?: string };
  provider?: { firstName: string; lastName: string };
  facility?: { name: string; address: string };
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  times: string[];
  isActive: boolean;
  logs?: Array<{ takenAt: string; taken: boolean }>;
}

export interface HealthFacility {
  id: string;
  name: string;
  type: string;
  district: string;
  address: string;
  phone: string;
  latitude?: number;
  longitude?: number;
  services: string;
  isEmergency: boolean;
  distance?: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

export interface DiseaseReport {
  id: string;
  symptoms: string;
  location: string;
  district: string;
  description?: string;
  status: string;
  severity: string;
  createdAt: string;
  user?: { firstName: string; lastName: string; district?: string };
}

export interface MoodEntry {
  id: string;
  mood: number;
  stress?: number;
  sleep?: number;
  notes?: string;
  date: string;
}

export interface HealthTip {
  id: string;
  title: string;
  titleRw?: string;
  content: string;
  contentRw?: string;
  category: string;
}

export interface Consultation {
  id: string;
  status: string;
  scheduledAt?: string;
  patient?: { id: string; firstName: string; lastName: string };
  provider?: { id: string; firstName: string; lastName: string };
}

export interface ChatMessage {
  id: string;
  content: string;
  isAI: boolean;
  createdAt: string;
  user?: { firstName: string; lastName: string; role: string };
}

export interface DashboardData {
  overview: {
    totalUsers: number;
    totalAppointments: number;
    pendingReports: number;
    activeConsultations: number;
    avgMood: string;
    avgStress: string;
  };
  charts: {
    appointmentsByStatus: Array<{ name: string; value: number }>;
    reportsByDistrict: Array<{ name: string; value: number }>;
    usersByRole: Array<{ name: string; value: number }>;
    monthlyAppointments: Array<{ month: string; count: number }>;
  };
  recentAppointments: Appointment[];
}
