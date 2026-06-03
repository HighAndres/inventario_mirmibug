import api from './api'

export const dashboardService = {
  getStats: () => api.get('/v1/dashboard'),
}
