import api from './api'

export const productsService = {
  getAll: (params) => api.get('/v1/products', { params }),
  getOne: (id)     => api.get(`/v1/products/${id}`),
  create: (data)   => api.post('/v1/products', data),
  update: (id, data) => api.put(`/v1/products/${id}`, data),
  remove: (id)     => api.delete(`/v1/products/${id}`),
}
