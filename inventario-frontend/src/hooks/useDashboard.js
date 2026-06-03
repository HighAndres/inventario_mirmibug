import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '@/services/dashboard'

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn:  () => dashboardService.getStats().then(r => r.data),
    refetchInterval: 1000 * 60 * 5, // refresca cada 5 min
  })
}
