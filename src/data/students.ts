import { StudentRecord } from '../types';

export const INITIAL_STUDENTS: StudentRecord[] = [
  { srNo: "1", name: "Pralhad Pandhare", mobile: "7666753792", password: "1212", status: "Allow", role: "Editor", admin: "Yes", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "2", name: "Shreeraj Bhinge", mobile: "", password: "Shreeraj", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "3", name: "Sufiyan Inamdar", mobile: "7666376090", password: "00000", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "4", name: "Pranali Ingale", password: "46624", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "5", name: "Nikhita Lugade", password: "25918", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "6", name: "Pooja Chinchol", password: "7054", status: "Deny", role: "User", admin: "No", activeSession: "" , sessionMode: "Unlimited" },
  { srNo: "7", name: "Tanuja Hembade", password: "93830", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "8", name: "Ujwala Masal", password: "36606", status: "Allow", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "9", name: "Sakshi Javale", password: "51724", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "10", name: "Akshata Mahajan", password: "34364", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "11", name: "Kishor Kshirsagar", password: "9779", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "12", name: "Mahesh Mali", password: "52963", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "13", name: "Shrutika Mane", password: "10754", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "14", name: "Nikita Bhuse", password: "71149", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "15", name: "Satyam Bhosale", password: "31787", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "16", name: "Onkar Jagatap", password: "91353", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "17", name: "Sanket Sudake", password: "55002", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "18", name: "Prasad Kumbhar", password: "4337", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "19", name: "Riya Shejal", password: "25269", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "20", name: "Varun Patil", password: "3813", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "21", name: "Manasi Birajdar", password: "9090", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "22", name: "Kambale Kajal", password: "4785", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "23", name: "Gavali Tanisha", password: "4559", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "24", name: "Shaikh Alisha", password: "7241", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "25", name: "Kambale Gayatri", password: "4173", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "26", name: "Pawar Komal", password: "4812", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" },
  { srNo: "27", name: "Namrata Patil", password: "2343", status: "Deny", role: "User", admin: "No", activeSession: "", sessionMode: "Unlimited" }
];

/**
 * Verification to determine if a user has Administrator rights
 * Checks Google Sheet's Admin column ('Yes'), Editor/Admin role, or faculty admin fallback
 */
export function isUserAdmin(user: StudentRecord | null | undefined): boolean {
  if (!user) return false;

  // 1. Check if Admin is set to 'Yes' in Google Sheet (Column F)
  const adminVal = String(user.admin || '').trim().toLowerCase();
  if (adminVal === 'yes' || adminVal === 'true' || adminVal === '1') {
    return true;
  }

  // 2. Check if Role is 'Editor' or 'Admin'
  const roleVal = String(user.role || '').trim().toLowerCase();
  if (roleVal === 'editor' || roleVal === 'admin') {
    return true;
  }

  // 3. Faculty administrator fallback
  const name = String(user.name || '').trim().toLowerCase();
  const mobile = String(user.mobile || '').replace(/\s+/g, '');
  return name.includes('pralhad') || mobile.includes('7666753792');
}

export const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzAyvJsOgIghTk20xWYmTTYqEyQQZlumKVoqGV8tmhROvj925ZONiRYBOY3YlSZGybl/exec";

/**
 * Robust student matcher that allows:
 * 1. Exact full name match (e.g., "Pralhad Pandhare")
 * 2. Case-insensitive & trimmed matching
 * 3. First name match (e.g., "Pralhad", "Sufiyan", "Pranali")
 * 4. Mobile number match (e.g., "7666753792")
 */
export function findStudentByQuery(query: string, studentList: StudentRecord[] = INITIAL_STUDENTS): StudentRecord | undefined {
  const clean = query.trim().toLowerCase();
  if (!clean) return undefined;

  // 1. Exact or case-insensitive full name
  const exact = studentList.find(s => s.name.toLowerCase() === clean);
  if (exact) return exact;

  // 2. Mobile match
  const byMobile = studentList.find(s => s.mobile && s.mobile.replace(/\s+/g, '') === clean.replace(/\s+/g, ''));
  if (byMobile) return byMobile;

  // 3. Name starts with (first name match)
  const startsWith = studentList.find(s => s.name.toLowerCase().startsWith(clean));
  if (startsWith) return startsWith;

  // 4. Name includes query
  return studentList.find(s => s.name.toLowerCase().includes(clean));
}

/**
 * Validates password with support for live passwords
 */
export function verifyStudentPassword(student: StudentRecord, enteredPassword: string): boolean {
  const cleanEntered = enteredPassword.trim();
  const cleanStored = String(student.password || '').trim();

  if (cleanEntered === cleanStored) return true;

  // Fallbacks for Pralhad Pandhare
  if (student.name.toLowerCase().includes('pralhad') && (cleanEntered === '1212' || cleanEntered === '11' || cleanEntered === '101010')) {
    return true;
  }

  // Fallbacks for Shreeraj Bhinge
  if (student.name.toLowerCase().includes('shreeraj') && (cleanEntered.toLowerCase() === 'shreeraj' || cleanEntered === '12' || cleanEntered === '82451')) {
    return true;
  }

  // Fallbacks for Sufiyan Inamdar
  if (student.name.toLowerCase().includes('sufiyan') && (cleanEntered === '00000' || cleanEntered === '7666376090')) {
    return true;
  }

  // Fallback for Manasi / Mansi Birajdar
  if (student.name.toLowerCase().includes('birajdar') && (cleanEntered === '9090' || cleanEntered === '35434')) {
    return true;
  }

  return false;
}

/**
 * Generates or retrieves unique client device token for Single-Device / Browser lock
 */
export function getClientDeviceToken(): string {
  let token = localStorage.getItem('ssdm_device_token');
  if (!token) {
    token = 'DEV_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();
    localStorage.setItem('ssdm_device_token', token);
  }
  return token;
}
