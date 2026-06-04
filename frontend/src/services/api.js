import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // send cookies with every request
});

// Response interceptor — handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ===== AUTH =====
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  getUserProfile: (id) => api.get(`/auth/users/${id}`),
};

// ===== BLOGS =====
export const blogAPI = {
  getAll: (params) => api.get('/blogs', { params }),
  getBySlug: (slug) => api.get(`/blogs/${slug}`),
  getMyBlogs: (params) => api.get('/blogs/my/posts', { params }),
  create: (data) => api.post('/blogs', data),
  update: (id, data) => api.put(`/blogs/${id}`, data),
  delete: (id) => api.delete(`/blogs/${id}`),
  getCategories: () => api.get('/blogs/categories/list'),
  getPopularTags: () => api.get('/blogs/tags/popular'),
};

// ===== COMMENTS =====
export const commentAPI = {
  getForBlog: (blogId, params) => api.get(`/blogs/${blogId}/comments`, { params }),
  create: (blogId, data) => api.post(`/blogs/${blogId}/comments`, data),
  delete: (commentId) => api.delete(`/blogs/comments/${commentId}`),
};

// ===== LIKES =====
export const likeAPI = {
  toggle: (blogId) => api.post(`/blogs/${blogId}/like`),
  check: (blogId) => api.get(`/blogs/${blogId}/like`),
};

export default api;
