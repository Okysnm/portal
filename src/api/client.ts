/**
 * Cliente HTTP para consumir la API
 * NewsPro Portal - API Client
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>;
  pagination?: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  timestamp: string;
}

export class ApiClient {
  static getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  static setToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('token', token);
  }

  static clearToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('token');
  }

  static getHeaders(includeAuth = true): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (includeAuth) {
      const token = this.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  static async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    const includeAuth = options.headers ? !(options.headers as any).noAuth : true;

    const response = await fetch(url, {
      ...options,
      headers: this.getHeaders(includeAuth),
    });

    const data: ApiResponse<T> = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Error en la solicitud');
    }

    return data;
  }

  // === AUTENTICACIÓN ===
  static async register(payload: {
    nombre: string;
    email: string;
    password: string;
    telefono?: string;
  }): Promise<ApiResponse<any>> {
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (res.data?.token) {
      this.setToken(res.data.token);
    }

    return res;
  }

  static async login(email: string, password: string): Promise<ApiResponse<any>> {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (res.data?.token) {
      this.setToken(res.data.token);
    }

    return res;
  }

  static async googleLogin(googleToken: string): Promise<ApiResponse<any>> {
    const res = await this.request('/auth/google-login', {
      method: 'POST',
      body: JSON.stringify({ googleToken }),
    });

    if (res.data?.token) {
      this.setToken(res.data.token);
    }

    return res;
  }

  static async logout(): Promise<ApiResponse> {
    const res = await this.request('/auth/logout', { method: 'POST' });
    this.clearToken();
    return res;
  }

  static async getProfile(): Promise<ApiResponse<any>> {
    return this.request('/auth/profile');
  }

  // === NOTICIAS ===
  static async getNews(page = 1, pageSize = 10, filters?: any): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams({
      page: page.toString(),
      pageSize: pageSize.toString(),
      ...filters,
    });

    return this.request(`/news?${params}`);
  }

  static async getNewsById(id: number): Promise<ApiResponse<any>> {
    return this.request(`/news/${id}`);
  }

  static async getNewsByCategory(slug: string, page = 1): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams({ page: page.toString() });
    return this.request(`/news/category/${slug}?${params}`);
  }

  static async getLatestNews(limit = 5): Promise<ApiResponse<any[]>> {
    return this.request(`/news/latest?limit=${limit}`);
  }

  static async createNews(payload: any): Promise<ApiResponse<any>> {
    return this.request('/news', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  static async updateNews(id: number, payload: any): Promise<ApiResponse> {
    return this.request(`/news/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  static async deleteNews(id: number): Promise<ApiResponse> {
    return this.request(`/news/${id}`, { method: 'DELETE' });
  }

  // === COMENTARIOS ===
  static async getComments(newsId: number, page = 1): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams({ page: page.toString() });
    return this.request(`/comments/${newsId}?${params}`);
  }

  static async createComment(payload: any): Promise<ApiResponse<any>> {
    return this.request('/comments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  static async updateComment(id: number, payload: any): Promise<ApiResponse> {
    return this.request(`/comments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  static async deleteComment(id: number): Promise<ApiResponse> {
    return this.request(`/comments/${id}`, { method: 'DELETE' });
  }

  // === CATEGORÍAS ===
  static async getCategories(): Promise<ApiResponse<any[]>> {
    return this.request('/categories');
  }

  static async getCategoryById(id: number): Promise<ApiResponse<any>> {
    return this.request(`/categories/${id}`);
  }

  // === PUBLICIDAD ===
  static async getAds(posicion?: string): Promise<ApiResponse<any[]>> {
    const params = posicion ? `?posicion=${posicion}` : '';
    return this.request(`/ads${params}`);
  }

  static async recordAdClick(adId: number): Promise<ApiResponse> {
    return this.request(`/ads/${adId}/click`, {
      method: 'POST',
    });
  }

  // === ADMIN ===
  static async getAdminStats(): Promise<ApiResponse<any>> {
    return this.request('/admin/stats');
  }

  static async getAdminUsers(page = 1, rol?: string): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams({ page: page.toString() });
    if (rol) params.append('rol', rol);
    return this.request(`/admin/users?${params}`);
  }

  static async exportUsers(rol?: string): Promise<void> {
    const params = new URLSearchParams();
    if (rol) params.append('rol', rol);

    const response = await fetch(`${API_BASE_URL}/admin/export-users`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({ rol }),
    });

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `usuarios_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  }

  static async getPendingModeration(page = 1): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams({ page: page.toString() });
    return this.request(`/admin/pending-moderation?${params}`);
  }

  static async approveComment(id: number): Promise<ApiResponse> {
    return this.request(`/admin/approve-comment/${id}`, {
      method: 'PUT',
    });
  }

  static async rejectComment(id: number): Promise<ApiResponse> {
    return this.request(`/admin/reject-comment/${id}`, {
      method: 'DELETE',
    });
  }
}

export default ApiClient;
