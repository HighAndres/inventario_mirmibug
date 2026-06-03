import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { categoriesService } from '@/services/categories'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn:  () => categoriesService.getAll().then(r => r.data),
    staleTime: 1000 * 60 * 10, // 10 min — las categorías no cambian frecuente
  })
}

export function useCategory(id) {
  return useQuery({
    queryKey: ['categories', id],
    queryFn:  () => categoriesService.getOne(id).then(r => r.data),
    enabled:  !!id,
  })
}
