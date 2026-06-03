import api from './api'

export const categoriesService = {
  getAll:          ()           => api.get('/v1/categories'),
  getOne:          (id)         => api.get(`/v1/categories/${id}`),
  create:          (data)       => api.post('/v1/categories', data),
  update:          (id, data)   => api.put(`/v1/categories/${id}`, data),
  remove:          (id)         => api.delete(`/v1/categories/${id}`),
  addAttribute:    (id, data)   => api.post(`/v1/categories/${id}/attributes`, data),
}
