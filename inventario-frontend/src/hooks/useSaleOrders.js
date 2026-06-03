import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { saleOrdersService } from '@/services/saleOrders'

export function useSaleOrders(params) {
  return useQuery({
    queryKey: ['sale-orders', params],
    queryFn:  () => saleOrdersService.getAll(params).then(r => r.data),
    keepPreviousData: true,
  })
}

export function useSaleOrder(id) {
  return useQuery({
    queryKey: ['sale-orders', id],
    queryFn:  () => saleOrdersService.getOne(id).then(r => r.data),
    enabled:  !!id,
  })
}

export function useCreateSaleOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => saleOrdersService.create(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['sale-orders'] }),
  })
}

export function useUpdateSaleOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => saleOrdersService.update(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['sale-orders'] }),
  })
}

export function useDeleteSaleOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => saleOrdersService.remove(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['sale-orders'] }),
  })
}

export function useDispatchSaleOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => saleOrdersService.dispatch(id),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: ['sale-orders'] })
      qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['movements'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
