// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const API_ENDPOINTS = {
  // Auth endpoints
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  PROFILE: '/auth/profile',
  
  // Patient endpoints
  PATIENTS: '/patients',
  PATIENT_DETAILS: (id) => `/patients/${id}/details`,
  
  // Address endpoints
  ADDRESSES: '/addresses',
  PATIENT_ADDRESSES: (patientId) => `/addresses/patient/${patientId}`,
  
  // Contact endpoints
  CONTACTS: '/contacts',
  PATIENT_CONTACTS: (patientId) => `/contacts/patient/${patientId}`,
  
  // Visit endpoints
  VISITS: '/visits',
  PATIENT_VISITS: (patientId) => `/visits/patient/${patientId}`,
  
  // Medication endpoints
  MEDICATIONS: '/medications',
  PATIENT_MEDICATIONS: (patientId) => `/medications/patient/${patientId}`,
  
  // Allergy endpoints
  ALLERGIES: '/allergies',
  PATIENT_ALLERGIES: (patientId) => `/allergies/patient/${patientId}`,
  
  // Audit endpoints
  AUDIT_LOGS: '/audit',
  
  // Health check
  HEALTH: '/health',
  INFO: '/info',
};

export default API_BASE_URL;