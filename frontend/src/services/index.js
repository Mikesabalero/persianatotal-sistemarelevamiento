import api from './api';

// ============================================
// AUTH
// ============================================
export const authService = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

// ============================================
// USUARIOS
// ============================================
export const usuariosService = {
  getAll: () => api.get('/usuarios'),
  create: (data) => api.post('/usuarios', data),
  update: (id, data) => api.put(`/usuarios/${id}`, data),
  changePassword: (id, password) => api.put(`/usuarios/${id}/password`, { password }),
  delete: (id) => api.delete(`/usuarios/${id}`)
};

// ============================================
// OBRAS
// ============================================
export const obrasService = {
  getAll: (params) => api.get('/obras', { params }),
  getById: (id) => api.get(`/obras/${id}`),
  create: (data) => api.post('/obras', data),
  update: (id, data) => api.put(`/obras/${id}`, data),
  changeEstado: (id, estado) => api.put(`/obras/${id}/estado`, { estado }),
  delete: (id) => api.delete(`/obras/${id}`)
};

// ============================================
// ITEMS (Cortinas)
// ============================================
export const itemsService = {
  getByObra: (obraId) => api.get(`/obras/${obraId}/items`),
  getById: (id) => api.get(`/items/${id}`),
  create: (obraId, data) => api.post(`/obras/${obraId}/items`, data),
  update: (id, data) => api.put(`/items/${id}`, data),
  delete: (id) => api.delete(`/items/${id}`),
  copiar: (id) => api.post(`/items/${id}/copiar`)
};

// ============================================
// CATÁLOGO
// ============================================
export const catalogoService = {
  getMateriales: (tipo) => api.get('/catalogo/materiales', { params: { tipo } }),
  createMaterial: (data) => api.post('/catalogo/materiales', data),
  updateMaterial: (id, data) => api.put(`/catalogo/materiales/${id}`, data),
  getPesos: () => api.get('/catalogo/pesos'),
  updatePesos: (data) => api.put('/catalogo/pesos', data)
};

// ============================================
// MOTOR
// ============================================
export const motorService = {
  recomendar: (data) => api.post('/motor/recomendar', data)
};

export default {
  auth: authService,
  usuarios: usuariosService,
  obras: obrasService,
  items: itemsService,
  catalogo: catalogoService,
  motor: motorService
};
