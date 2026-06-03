import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productsService } from '@/services/products'

export function useProducts(params) {
  return useQuery({
    queryKey: ['products', params],
    queryFn:  () => productsService.getAll(params).then(r => r.data),
    keepPreviousData: true,
  })
}

export function useProduct(id) {
  return useQuery({
    queryKey: ['products', id],
    queryFn:  () => productsService.getOne(id).then(r => r.data),
    enabled:  !!id,
  })
}

export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => productsService.create(data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['products'] }),
  })
}

export function useUpdateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => productsService.update(id, data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['products'] }),
  })
}

export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => productsService.remove(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['products'] }),
  })
}
