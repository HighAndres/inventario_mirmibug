import { useQuery } from '@tanstack/react-query'
import { warehousesService } from '@/services/warehouses'

export function useWarehouses() {
  return useQuery({
    queryKey: ['warehouses'],
    queryFn:  () => warehousesService.getAll().then(r => r.data),
    staleTime: 1000 * 60 * 15,
  })
}
