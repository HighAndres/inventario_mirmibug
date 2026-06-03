import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { movementsService } from '@/services/movements'

export function useMovements(params) {
  return useQuery({
    queryKey: ['movements', params],
    queryFn:  () => movementsService.getAll(params).then(r => r.data),
    keepPreviousData: true,
  })
}

export function useCreateMovement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => movementsService.create(data),
    onSuccess: () => {
      // Invalida movimientos, stock en productos y dashboard
      qc.invalidateQueries({ queryKey: ['movements'] })
      qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
