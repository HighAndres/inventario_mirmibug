import api from './api'

export const warehousesService = {
  getAll: () => api.get('/v1/warehouses'),
}
