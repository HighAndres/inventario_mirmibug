import api from './api'
export const suppliersService = {
  getAll:  (params) => api.get('/v1/suppliers', { params }),
  getOne:  (id)     => api.get(`/v1/suppliers/${id}`),
  create:  (data)   => api.post('/v1/suppliers', data),
  update:  (id, d)  => api.put(`/v1/suppliers/${id}`, d),
  remove:  (id)     => api.delete(`/v1/suppliers/${id}`),
}
