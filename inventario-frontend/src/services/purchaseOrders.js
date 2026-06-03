import api from './api'
export const purchaseOrdersService = {
  getAll:      (params) => api.get('/v1/purchase-orders', { params }),
  getOne:      (id)     => api.get(`/v1/purchase-orders/${id}`),
  create:      (data)   => api.post('/v1/purchase-orders', data),
  update:      (id, d)  => api.put(`/v1/purchase-orders/${id}`, d),
  remove:      (id)     => api.delete(`/v1/purchase-orders/${id}`),
  receive:     (id)     => api.post(`/v1/purchase-orders/${id}/receive`),
  updateStatus:(id, s)  => api.patch(`/v1/purchase-orders/${id}/status`, { status: s }),
  getPdfUrl:   (id)     => `${api.defaults.baseURL}/v1/purchase-orders/${id}/pdf`,
}
