// API service for connecting React frontend to backend
// Replace localStorage calls with these API functions

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Helper function to get auth token from localStorage
const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

// Helper function to make API requests
const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response;
};

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    
    // Store token
    if (data.token) {
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
    }
    
    return data;
  },

  logout: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  },

  getCurrentUser: async () => {
    const response = await apiRequest('/auth/me');
    return response.json();
  },
};

// Products API
export const productsAPI = {
  getAll: async () => {
    const response = await apiRequest('/products');
    return response.json();
  },

  getById: async (id: string) => {
    const response = await apiRequest(`/products/${id}`);
    return response.json();
  },

  create: async (product: {
    name: string;
    price: number;
    category: string;
    isAvailable?: boolean;
    image?: string;
    isCustomizable?: boolean;
  }) => {
    const response = await apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
    return response.json();
  },

  update: async (id: string, product: Partial<{
    name: string;
    price: number;
    category: string;
    isAvailable: boolean;
    image: string;
    isCustomizable: boolean;
  }>) => {
    const response = await apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
    return response.json();
  },

  delete: async (id: string) => {
    const response = await apiRequest(`/products/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  },
};

// Orders API
export const ordersAPI = {
  getAll: async () => {
    const response = await apiRequest('/orders');
    return response.json();
  },

  getById: async (id: string) => {
    const response = await apiRequest(`/orders/${id}`);
    return response.json();
  },

  create: async (order: {
    items: Array<{
      productId: string;
      name: string;
      quantity: number;
      customizations?: Array<{
        type: string;
        choice: string;
        price: number;
      }>;
    }>;
    source: 'CUSTOMER_QR' | 'CASHIER';
    tableNumber?: string;
  }) => {
    const response = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
    return response.json();
  },

  updateStatus: async (id: string, status: 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED') => {
    const response = await apiRequest(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return response.json();
  },
};

