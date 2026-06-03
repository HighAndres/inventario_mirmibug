import api from './api'

export const movementsService = {
  getAll: (params) => api.get('/v1/movements', { params }),
  getOne: (id)     => api.get(`/v1/movements/${id}`),
  create: (data)   => api.post('/v1/movements', data),
}
