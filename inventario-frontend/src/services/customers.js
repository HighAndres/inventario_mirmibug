import api from './api'
export const customersService = {
  getAll:  (params) => api.get('/v1/customers', { params }),
  getOne:  (id)     => api.get(`/v1/customers/${id}`),
  create:  (data)   => api.post('/v1/customers', data),
  update:  (id, d)  => api.put(`/v1/customers/${id}`, d),
  remove:  (id)     => api.delete(`/v1/customers/${id}`),
}
