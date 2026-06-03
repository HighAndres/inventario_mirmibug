import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { suppliersService } from '@/services/suppliers'

export function useSuppliers(params) {
  return useQuery({
    queryKey: ['suppliers', params],
    queryFn:  () => suppliersService.getAll(params).then(r => r.data),
  })
}

export function useCreateSupplier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => suppliersService.create(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['suppliers'] }),
  })
}

export function useUpdateSupplier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => suppliersService.update(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['suppliers'] }),
  })
}

export function useDeleteSupplier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => suppliersService.remove(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['suppliers'] }),
  })
}
