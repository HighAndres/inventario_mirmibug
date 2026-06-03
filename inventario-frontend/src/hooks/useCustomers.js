import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { customersService } from '@/services/customers'

export function useCustomers(params) {
  return useQuery({
    queryKey: ['customers', params],
    queryFn:  () => customersService.getAll(params).then(r => r.data),
  })
}

export function useCreateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => customersService.create(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['customers'] }),
  })
}

export function useUpdateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => customersService.update(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['customers'] }),
  })
}

export function useDeleteCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => customersService.remove(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['customers'] }),
  })
}
