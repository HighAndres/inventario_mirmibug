import api from './api'
export const saleOrdersService = {
  getAll:      (params) => api.get('/v1/sale-orders', { params }),
  getOne:      (id)     => api.get(`/v1/sale-orders/${id}`),
  create:      (data)   => api.post('/v1/sale-orders', data),
  update:      (id, d)  => api.put(`/v1/sale-orders/${id}`, d),
  remove:      (id)     => api.delete(`/v1/sale-orders/${id}`),
  dispatch:    (id)     => api.post(`/v1/sale-orders/${id}/dispatch`),
  updateStatus:(id, s)  => api.patch(`/v1/sale-orders/${id}/status`, { status: s }),
  getPdfUrl:   (id)     => `${api.defaults.baseURL}/v1/sale-orders/${id}/pdf`,
}
