import {
  User,
  Student,
  Course,
  Semester,
  ResultItem,
  AcademicSummary,
  RetakeItem,
  RetakePolicy,
  ExamScheduleItem,
  NotificationItem,
  StudentAnalytics,
} from '../types';

const TOKEN_KEY = 'uniresult_auth_token';

export const authStorage = {
  getToken: (): string | null => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials: { identifier: string; password: string }) =>
    request<{ success: boolean; token: string; user: User; student: Student | null }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  getMe: () =>
    request<{ success: boolean; user: User; student: Student | null }>('/api/auth/me'),

  resetDemoData: () =>
    request<{ success: boolean; message: string }>('/api/auth/reset-demo', {
      method: 'POST',
    }),

  // Student Profile & Academic Data
  getStudentById: (id: string) =>
    request<{ success: boolean; data: Student }>(`/api/students/${id}`),

  updateStudent: (id: string, update: Partial<Student>) =>
    request<{ success: boolean; data: Student }>(`/api/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(update),
    }),

  getStudentAcademicSummary: (id: string) =>
    request<{ success: boolean; data: AcademicSummary }>(`/api/students/${id}/academic-summary`),

  getStudentResults: (id: string, semesterId?: string) => {
    const q = semesterId && semesterId !== 'ALL' ? `?semesterId=${semesterId}` : '';
    return request<{ success: boolean; count: number; data: ResultItem[] }>(`/api/students/${id}/results${q}`);
  },

  getStudentPerformance: (id: string) =>
    request<{ success: boolean; data: StudentAnalytics }>(`/api/students/${id}/performance`),

  getStudentRetakes: (id: string) =>
    request<{ success: boolean; count: number; data: RetakeItem[] }>(`/api/students/${id}/retakes`),

  registerForRetake: (studentId: string, retakeId: string, formData?: any) =>
    request<{ success: boolean; data: RetakeItem; message: string }>(
      `/api/students/${studentId}/retakes/${retakeId}/register`,
      {
        method: 'POST',
        body: formData ? JSON.stringify(formData) : undefined,
      }
    ),

  getStudentNotifications: (id: string) =>
    request<{ success: boolean; count: number; data: NotificationItem[] }>(`/api/students/${id}/notifications`),

  markNotificationAsRead: (studentId: string, notifId: string) =>
    request<{ success: boolean }>(`/api/students/${studentId}/notifications/${notifId}/read`, {
      method: 'PUT',
    }),

  markAllNotificationsAsRead: (studentId: string) =>
    request<{ success: boolean }>(`/api/students/${studentId}/notifications/read-all`, {
      method: 'PUT',
    }),

  // Read-only Catalog, Semesters, Policies & Schedules
  getCourses: (params?: { department?: string; semester?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.department) q.append('department', params.department);
    if (params?.semester) q.append('semester', params.semester);
    if (params?.search) q.append('search', params.search);
    return request<{ success: boolean; count: number; data: Course[] }>(`/api/courses?${q.toString()}`);
  },

  getSemesters: () =>
    request<{ success: boolean; count: number; data: Semester[] }>('/api/semesters'),

  getRetakePolicy: () =>
    request<{ success: boolean; data: RetakePolicy }>('/api/retakes/policies'),

  getExamSchedules: () =>
    request<{ success: boolean; count: number; data: ExamScheduleItem[] }>('/api/schedules'),
};
