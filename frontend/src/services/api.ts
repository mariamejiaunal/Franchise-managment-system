// Service layer for Franchise Management API calls and JWT session helpers.
const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5040/api';

const TOKEN_KEY = 'fm_jwt_token';
const USER_KEY = 'fm_auth_user';

export type UserRole = 'Reader' | 'Write' | 'Admin';

export interface AuthUser {
  userId: number;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse extends AuthUser {
  token: string;
}

export interface FranchiseDto {
  id: number;
  name: string;
}

export interface BranchDto {
  id: number;
  franchiseId: number;
  name: string;
  address?: string | null;
}

export interface ProductDto {
  id: number;
  branchId: number;
  name: string;
  stock: number;
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function saveSession(data: AuthResponse): void {
  localStorage.setItem(TOKEN_KEY, data.token);
  const user: AuthUser = {
    userId: data.userId,
    fullName: data.fullName,
    email: data.email,
    role: data.role,
  };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) ?? {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new Error(`API ${response.status}: ${message}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const authApi = {
  register: async (payload: {
    fullName: string;
    email: string;
    password: string;
    role?: UserRole;
  }): Promise<AuthResponse> => {
    const data = await request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    saveSession(data);
    return data;
  },
  login: async (payload: {
    email: string;
    password: string;
  }): Promise<AuthResponse> => {
    const data = await request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    saveSession(data);
    return data;
  },
  logout: () => clearSession(),
};

export const api = {
  getFranchises: () => request<FranchiseDto[]>('/franchises'),
  createFranchise: (name: string) =>
    request<FranchiseDto>('/franchises', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  getBranches: (franchiseId: number) =>
    request<BranchDto[]>(`/franchises/${franchiseId}/branches`),
  createBranch: (franchiseId: number, name: string, address?: string) =>
    request<BranchDto>(`/franchises/${franchiseId}/branches`, {
      method: 'POST',
      body: JSON.stringify({ name, address }),
    }),
  getProducts: (branchId: number) =>
    request<ProductDto[]>(`/branches/${branchId}/products`),
  createProduct: (
    branchId: number,
    name: string,
    stock: number,
    price?: number,
  ) =>
    request<ProductDto>(`/branches/${branchId}/products`, {
      method: 'POST',
      body: JSON.stringify({ name, stock, price }),
    }),
  updateProductStock: (productId: number, stock: number) =>
    request<ProductDto>(`/products/${productId}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stock }),
    }),
};
