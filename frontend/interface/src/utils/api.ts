// ✅ API configuration and helper functions
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// JWT token helpers
export const getToken = (): string | null => localStorage.getItem('token');
export const setToken = (token: string): void => localStorage.setItem('token', token);
export const removeToken = (): void => localStorage.removeItem('token');

// General API request helper
const apiRequest = async (endpoint: string, options: RequestInit = {}): Promise<any> => {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
};

// ✅ Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (username: string, email: string, password: string) =>
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) }),
};

// ✅ User/Admin types
export type User = {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  active: boolean;
};

export type CreateUserData = {
  username: string;
  email: string;
  password: string;
  isAdmin?: boolean;
  active?: boolean;
};

export type UpdateUserData = {
  username?: string;
  email?: string;
  password?: string;
  isAdmin?: boolean;
  active?: boolean;
};

// ✅ Admin/User API
export const adminAPI = {
  getUsers: (): Promise<User[]> => apiRequest('/users', { method: 'GET' }),
  getUserById: (id: string): Promise<User> => apiRequest(`/users/${id}`, { method: 'GET' }),
  createUser: (data: CreateUserData) =>
    apiRequest('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: string, data: UpdateUserData) =>
    apiRequest(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id: string) => apiRequest(`/users/${id}`, { method: 'DELETE' }),
};

// ✅ Projects API
export const projectsAPI = {
  getAll: () => apiRequest('/projects', { method: 'GET' }),
  create: (title: string) => apiRequest('/projects', { method: 'POST', body: JSON.stringify({ title }) }),
  delete: (id: string) => apiRequest(`/projects/${id}`, { method: 'DELETE' }),
};

// ✅ Files API
export const filesAPI = {
  getByProject: (projectId: string) => apiRequest(`/files/${projectId}`, { method: 'GET' }),
  update: (id: string, code: string) =>
    apiRequest(`/files/${id}`, { method: 'PUT', body: JSON.stringify({ code }) }),
  resetToDefault: (projectId: string) => apiRequest(`/files/${projectId}`, { method: 'POST' }),
};

// ✅ Collaborations API
export const collaborationsAPI = {
  addCollaborator: (projectId: string, email: string, role: string) =>
    apiRequest(`/collaborations/${projectId}`, { method: 'POST', body: JSON.stringify({ email, role }) }),
  getCollaborators: (projectId: string) => apiRequest(`/collaborations/${projectId}`, { method: 'GET' }),
  updateRole: (projectId: string, userId: string, role: string) =>
    apiRequest(`/collaborations/${projectId}/${userId}`, { method: 'PUT', body: JSON.stringify({ role }) }),
  removeCollaborator: (projectId: string, userId: string) =>
    apiRequest(`/collaborations/${projectId}/${userId}`, { method: 'DELETE' }),
};
