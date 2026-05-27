import axios from 'axios';
import { clearToken, getToken, setToken } from './authStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const sellerClient = axios.create({
  baseURL: API_BASE_URL,
});

sellerClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function normalizeError(error) {
  return new Error(
    error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Request failed'
  );
}

async function sellerRequest(request) {
  try {
    const response = await request();
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function loginAdmin(email, password) {
  const auth = await sellerRequest(() => sellerClient.post('/auth/login', { email, password }));
  setToken(auth.token);

  const profile = await getAdminProfile();
  if (profile.role !== 'ADMIN') {
    clearToken();
    throw new Error('Admin access is required for seller console');
  }

  return profile;
}

export function hasSellerToken() {
  return Boolean(getToken());
}

export function clearSellerSession() {
  clearToken();
  localStorage.removeItem('sellerDetails');
}

export async function getAdminProfile() {
  return sellerRequest(() => sellerClient.get('/users/me'));
}

export async function listAdminProductsPage({ page = 0, size = 10, sortBy = 'createdAt', direction = 'desc' } = {}) {
  return sellerRequest(() =>
    sellerClient.get('/admin/products', {
      params: { page, size, sortBy, direction },
    })
  );
}

export async function listAdminOrdersPage({ page = 0, size = 10, sortBy = 'createdAt', direction = 'desc' } = {}) {
  return sellerRequest(() =>
    sellerClient.get('/admin/orders', {
      params: { page, size, sortBy, direction },
    })
  );
}

export async function listAdminReviewsPage({ page = 0, size = 10, sortBy = 'id', direction = 'desc' } = {}) {
  return sellerRequest(() =>
    sellerClient.get('/admin/reviews', {
      params: { page, size, sortBy, direction },
    })
  );
}

export async function listAdminPaymentsPage({ page = 0, size = 10, sortBy = 'createdAt', direction = 'desc' } = {}) {
  return sellerRequest(() =>
    sellerClient.get('/admin/payments', {
      params: { page, size, sortBy, direction },
    })
  );
}

export async function createAdminProduct(product, images = []) {
  if (!images.length) {
    return sellerRequest(() => sellerClient.post('/admin/products', product));
  }

  const formData = new FormData();
  formData.append(
    'product',
    new Blob([JSON.stringify(product)], { type: 'application/json' })
  );
  images.forEach((image) => formData.append('images', image));

  return sellerRequest(() => sellerClient.post('/admin/products', formData));
}

export async function listProductCategories() {
  return sellerRequest(() => sellerClient.get('/products/categories/all'));
}

export async function updateProductInventory(productId, delta) {
  return sellerRequest(() => sellerClient.put(`/admin/products/${productId}/inventory`, { delta }));
}

export async function deleteAdminProduct(productId) {
  return sellerRequest(() => sellerClient.delete(`/admin/products/${productId}`));
}

export async function getAdminDashboard() {
  return sellerRequest(() => sellerClient.get('/admin/dashboard/stats'));
}
