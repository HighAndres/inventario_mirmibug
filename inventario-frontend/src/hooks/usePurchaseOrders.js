import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { purchaseOrdersService } from '@/services/purchaseOrders'

export function usePurchaseOrders(params) {
  return useQuery({
    queryKey: ['purchase-orders', params],
    queryFn:  () => purchaseOrdersService.getAll(params).then(r => r.data),
    keepPreviousData: true,
  })
}

export function usePurchaseOrder(id) {
  return useQuery({
    queryKey: ['purchase-orders', id],
    queryFn:  () => purchaseOrdersService.getOne(id).then(r => r.data),
    enabled:  !!id,
  })
}

export function useCreatePurchaseOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => purchaseOrdersService.create(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['purchase-orders'] }),
  })
}

export function useUpdatePurchaseOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => purchaseOrdersService.update(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['purchase-orders'] }),
  })
}

export function useDeletePurchaseOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => purchaseOrdersService.remove(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['purchase-orders'] }),
  })
}

export function useReceivePurchaseOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => purchaseOrdersService.receive(id),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: ['purchase-orders'] })
      qc.invalidateQueries({ queryKey: ['products'] })
      qc.invalidateQueries({ queryKey: ['movements'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
